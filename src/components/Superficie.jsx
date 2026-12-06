import { useEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { obtenerTextura, TEXTURA_BLANCA } from '../lib/texturas3d.js';
import { claveMaterial } from '../lib/texturas/render.js';
import { ACABADOS } from '../config.js';

function actualizarRepeticion(uniforms, modulo, ancho, alto, giro) {
  if (!modulo) return;
  const anchoCm = ancho * 100;
  const altoCm = alto * 100;
  uniforms.uSwap.value = giro ? 1 : 0;
  if (giro) uniforms.uRepeat.value.set(altoCm / modulo.ancho, anchoCm / modulo.largo);
  else uniforms.uRepeat.value.set(anchoCm / modulo.ancho, altoCm / modulo.largo);
}

export default function Superficie({
  material,
  ancho,
  alto,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  side = THREE.FrontSide,
  giro = false,
  junta,
}) {
  const { gl, invalidate } = useThree();
  const maxAnisotropia = Math.min(16, gl.capabilities.getMaxAnisotropy());
  const textura = useRef(null);
  const uniforms = useMemo(() => ({
    uRepeat: { value: new THREE.Vector2(1, 1) },
    uSwap: { value: 0 },
  }), []);
  const mat3 = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({
      map: TEXTURA_BLANCA,
      roughness: 0.5,
      metalness: 0,
      envMapIntensity: 0.6,
    });
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
uniform vec2 uRepeat;
uniform float uSwap;`)
        .replace('#include <map_fragment>', `
vec2 uvTile = mix(vMapUv, vMapUv.yx, uSwap) * uRepeat;
vec4 tileColor = texture2D(map, uvTile);
diffuseColor *= tileColor;`);
    };
    m.customProgramCacheKey = () => 'ceramica-estatica-v1';
    return m;
  }, [uniforms]);

  useEffect(() => () => mat3.dispose(), [mat3]);

  useEffect(() => {
    mat3.side = side;
    mat3.needsUpdate = true;
    invalidate();
  }, [side, mat3, invalidate]);

  useEffect(() => {
    const acabado = ACABADOS[material?.acabado] || ACABADOS.Satinado;
    mat3.roughness = acabado.rugosidad;
    mat3.envMapIntensity = acabado.env;
    invalidate();
  }, [material?.acabado, mat3, invalidate]);

  const clave = material ? claveMaterial(material) : '';
  useEffect(() => {
    if (!material) return undefined;
    let cancelado = false;
    obtenerTextura(material, junta, maxAnisotropia).then(({ tex, modulo }) => {
      if (cancelado) return;
      textura.current = { tex, modulo };
      mat3.map = tex;
      mat3.needsUpdate = true;
      actualizarRepeticion(uniforms, modulo, ancho, alto, giro);
      invalidate();
    }).catch((error) => console.error('No se pudo crear la textura del material:', error));
    return () => { cancelado = true; };
  }, [clave, junta.mm, junta.color, maxAnisotropia, mat3, uniforms, invalidate]);

  useEffect(() => {
    actualizarRepeticion(uniforms, textura.current?.modulo, ancho, alto, giro);
    invalidate();
  }, [ancho, alto, giro, uniforms, invalidate]);

  return (
    <mesh position={position} rotation={rotation} material={mat3} castShadow receiveShadow>
      <planeGeometry args={[ancho, alto]} />
    </mesh>
  );
}

export function Lisa({
  ancho,
  alto,
  color,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  side = THREE.FrontSide,
  rugosidad = 0.9,
}) {
  return (
    <mesh position={position} rotation={rotation} receiveShadow>
      <planeGeometry args={[ancho, alto]} />
      <meshStandardMaterial color={color} roughness={rugosidad} metalness={0} side={side} envMapIntensity={0.35} />
    </mesh>
  );
}
