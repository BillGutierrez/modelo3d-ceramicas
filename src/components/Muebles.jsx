import { Suspense, useMemo } from 'react';
import { Box3, Vector3 } from 'three';
import { useGLTF } from '@react-three/drei';

function Caja({ ancho, alto, fondo, x = 0, y, z = 0, color = '#b9a489', roughness = 0.72, metalness = 0 }) {
  return (
    <mesh position={[x, y, z]} castShadow receiveShadow>
      <boxGeometry args={[ancho, alto, fondo]} />
      <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} />
    </mesh>
  );
}

function Cilindro({ radio, alto, x = 0, y = 0, z = 0, color = '#eeeae2', roughness = 0.35, radioSuperior }) {
  return (
    <mesh position={[x, y, z]} castShadow receiveShadow>
      <cylinderGeometry args={[radioSuperior ?? radio, radio, alto, 24]} />
      <meshStandardMaterial color={color} roughness={roughness} />
    </mesh>
  );
}

function Esfera({ radio, x = 0, y = 0, z = 0, escala = [1, 1, 1], color = '#ffffff', roughness = 0.3 }) {
  return (
    <mesh position={[x, y, z]} scale={escala} castShadow receiveShadow>
      <sphereGeometry args={[radio, 24, 16]} />
      <meshStandardMaterial color={color} roughness={roughness} />
    </mesh>
  );
}

function Pata({ x, z, alto = 0.42, color = '#5a4334' }) {
  return <Cilindro radio={0.018} alto={alto} x={x} y={alto / 2} z={z} color={color} roughness={0.5} />;
}

function Sofa({ ancho, fondo, alto }) {
  const tela = '#9e927f';
  const telaClaro = '#b1a691';
  return (
    <group>
      <Caja ancho={ancho} alto={0.18} fondo={fondo} y={0.22} color="#766956" roughness={0.82} />
      <Caja ancho={ancho - 0.08} alto={0.28} fondo={fondo - 0.12} y={0.42} z={fondo * 0.04} color={telaClaro} roughness={0.92} />
      {[-1, 1].map((lado) => (
        <Caja key={lado} ancho={0.16} alto={alto - 0.18} fondo={fondo} x={lado * (ancho / 2 - 0.08)} y={alto * 0.5} color={tela} roughness={0.9} />
      ))}
      {[-1, 0, 1].map((parte) => (
        <group key={parte}>
          <Caja ancho={ancho * 0.29} alto={0.14} fondo={fondo * 0.62} x={parte * ancho * 0.31} y={0.58} z={fondo * 0.08} color={telaClaro} roughness={0.98} />
          <Caja ancho={ancho * 0.29} alto={alto * 0.42} fondo={0.11} x={parte * ancho * 0.31} y={alto * 0.68} z={-fondo * 0.34} color={tela} roughness={0.96} />
        </group>
      ))}
      {[-1, 1].map((lado) => (
        <Esfera key={lado} radio={0.10} x={lado * ancho * 0.23} y={0.75} z={-fondo * 0.22} escala={[1, 0.22, 0.85]} color="#c7bdac" roughness={0.98} />
      ))}
      {[-1, 1].map((lado) => <Pata key={lado} x={lado * (ancho * 0.42)} z={fondo * 0.34} alto={0.12} />)}
    </group>
  );
}

function Butaca({ ancho, fondo, alto }) {
  const madera = '#80694f';
  const tela = '#a99d8b';
  return (
    <group>
      <Caja ancho={ancho - 0.10} alto={0.16} fondo={fondo - 0.14} y={0.24} color={madera} roughness={0.78} />
      <Caja ancho={ancho - 0.18} alto={0.20} fondo={fondo * 0.68} y={0.43} z={0.06} color="#c0b4a2" roughness={0.94} />
      <Caja ancho={ancho - 0.16} alto={alto * 0.48} fondo={0.12} y={alto * 0.67} z={-fondo * 0.34} color={tela} roughness={0.94} />
      {[-1, 1].map((lado) => (
        <group key={lado}>
          <Caja ancho={0.10} alto={0.43} fondo={fondo * 0.72} x={lado * (ancho / 2 - 0.05)} y={0.43} color={tela} roughness={0.92} />
          <Pata x={lado * (ancho * 0.38)} z={fondo * 0.34} alto={0.13} color={madera} />
        </group>
      ))}
    </group>
  );
}
function Cama({ ancho, fondo, alto }) {
  return (
    <group>
      <Caja ancho={ancho} alto={0.24} fondo={fondo} y={0.24} color="#80664e" roughness={0.82} />
      <Caja ancho={ancho - 0.08} alto={0.21} fondo={fondo - 0.10} y={0.43} z={fondo * 0.02} color="#eee9df" roughness={0.98} />
      <Caja ancho={ancho} alto={alto * 0.72} fondo={0.12} y={alto * 0.5} z={-fondo / 2 + 0.06} color="#a78f74" roughness={0.88} />
      <Caja ancho={ancho - 0.12} alto={0.14} fondo={fondo * 0.68} y={0.59} z={fondo * 0.05} color="#b8aa98" roughness={0.98} />
      <Caja ancho={ancho - 0.12} alto={0.10} fondo={fondo * 0.27} y={0.66} z={fondo * 0.36} color="#d9d1c4" roughness={0.98} />
      {[-1, 1].map((lado) => (
        <Esfera key={lado} radio={0.23} x={lado * ancho * 0.23} y={alto - 0.11} z={-fondo * 0.28} escala={[1, 0.35, 0.72]} color="#f7f4ec" roughness={0.99} />
      ))}
    </group>
  );
}

function Mesa({ ancho, fondo, alto }) {
  return (
    <group>
      <Caja ancho={ancho} alto={0.055} fondo={fondo} y={alto - 0.0275} color="#cfc7b9" roughness={0.38} />
      {[-1, 1].flatMap((lado) => [-1, 1].map((fin) => (
        <Pata key={`${lado}-${fin}`} x={lado * (ancho / 2 - 0.08)} z={fin * (fondo / 2 - 0.08)} alto={alto - 0.04} />
      )))}
    </group>
  );
}

function Silla({ ancho, fondo, alto, taburete = false }) {
  const asiento = taburete ? alto - 0.08 : 0.46;
  const respaldoAlto = alto - asiento;
  return (
    <group>
      <Caja ancho={ancho} alto={0.09} fondo={fondo} y={asiento} color="#a78a68" roughness={0.72} />
      {[-1, 1].flatMap((lado) => [-1, 1].map((fin) => (
        <Pata key={`${lado}-${fin}`} x={lado * (ancho * 0.38)} z={fin * (fondo * 0.38)} alto={asiento - 0.04} />
      )))}
      {!taburete && (
        <Caja ancho={ancho} alto={respaldoAlto} fondo={0.055} y={asiento + respaldoAlto / 2} z={-fondo * 0.43} color="#92775d" roughness={0.78} />
      )}
    </group>
  );
}

function Ducha({ ancho, fondo, alto }) {
  return (
    <group>
      <Caja ancho={ancho} alto={0.09} fondo={fondo} y={0.045} color="#dedad1" roughness={0.35} />
      <mesh position={[0, alto / 2, fondo / 2 - 0.02]} castShadow>
        <boxGeometry args={[ancho, alto, 0.018]} />
        <meshPhysicalMaterial color="#b9d8df" transparent opacity={0.28} roughness={0.12} metalness={0.08} depthWrite={false} />
      </mesh>
      {[-1, 1].map((lado) => (
        <Caja key={lado} ancho={0.025} alto={alto} fondo={0.035} x={lado * (ancho / 2 - 0.012)} y={alto / 2} z={fondo / 2 - 0.02} color="#aebbc0" metalness={0.25} roughness={0.25} />
      ))}
      <Cilindro radio={0.045} alto={0.07} x={-ancho * 0.28} y={alto - 0.20} z={-fondo * 0.48} color="#8e9a9c" roughness={0.25} />
    </group>
  );
}

function Banera({ ancho, fondo, alto }) {
  return (
    <group>
      <Caja ancho={ancho} alto={0.10} fondo={fondo} y={0.05} color="#eeeae2" roughness={0.24} />
      <Caja ancho={0.10} alto={alto} fondo={fondo} x={-ancho / 2 + 0.05} y={alto / 2} color="#eeeae2" roughness={0.24} />
      <Caja ancho={0.10} alto={alto} fondo={fondo} x={ancho / 2 - 0.05} y={alto / 2} color="#eeeae2" roughness={0.24} />
      <Caja ancho={ancho} alto={alto} fondo={0.10} z={-fondo / 2 + 0.05} y={alto / 2} color="#eeeae2" roughness={0.24} />
      <Caja ancho={ancho} alto={alto} fondo={0.10} z={fondo / 2 - 0.05} y={alto / 2} color="#eeeae2" roughness={0.24} />
      <Caja ancho={ancho - 0.20} alto={0.025} fondo={fondo - 0.20} y={0.11} color="#ddd9d1" roughness={0.2} />
    </group>
  );
}

function Lavatorio({ ancho, fondo, alto }) {
  return (
    <group>
      <Caja ancho={ancho} alto={alto - 0.07} fondo={fondo} y={(alto - 0.07) / 2} color="#9d876b" roughness={0.72} />
      <Caja ancho={ancho} alto={0.07} fondo={fondo} y={alto - 0.035} color="#ece8dc" roughness={0.24} />
      <Esfera radio={1} x={0} y={alto - 0.055} z={0} escala={[ancho * 0.25, 0.055, fondo * 0.24]} color="#f7f6f1" roughness={0.18} />
      <Cilindro radio={0.018} alto={0.18} x={0} y={alto - 0.09} z={-fondo * 0.20} color="#777b79" metalness={0.6} roughness={0.20} />
      <Caja ancho={0.035} alto={0.20} fondo={0.035} x={-ancho * 0.16} y={alto - 0.10} z={-fondo * 0.20} color="#777b79" metalness={0.6} roughness={0.20} />
      <Espejo ancho={ancho} />
    </group>
  );
}

function Espejo({ ancho }) {
  return (
    <group position={[0, 1.18, -0.13]}>
      <Caja ancho={ancho * 0.84} alto={0.70} fondo={0.025} y={0} color="#80694f" roughness={0.55} />
      <mesh position={[0, 0, 0.016]} castShadow>
        <boxGeometry args={[ancho * 0.76, 0.62, 0.012]} />
        <meshPhysicalMaterial color="#aebdbb" metalness={0.55} roughness={0.14} clearcoat={1} />
      </mesh>
    </group>
  );
}

function MuebleBano({ ancho, fondo, alto }) {
  const frente = fondo / 2 - 0.02;
  return (
    <group>
      <Caja ancho={ancho} alto={alto} fondo={fondo} y={alto / 2} color="#b8aa96" roughness={0.78} />
      <Caja ancho={ancho - 0.07} alto={alto - 0.10} fondo={0.025} y={alto / 2} z={frente} color="#cbbda8" roughness={0.78} />
      {[0.42, 0.82, 1.22].map((y) => (
        <Caja key={y} ancho={ancho - 0.10} alto={0.018} fondo={0.03} y={y} z={frente} color="#a18b70" roughness={0.72} />
      ))}
      <Caja ancho={0.018} alto={0.20} fondo={0.025} x={ancho * 0.28} y={alto * 0.5} z={frente} color="#777b79" metalness={0.55} roughness={0.24} />
    </group>
  );
}

function Escritorio({ ancho, fondo, alto }) {
  const cubierta = 0.055;
  return (
    <group>
      <Caja ancho={ancho} alto={cubierta} fondo={fondo} y={alto - cubierta / 2} color="#d4c8b7" roughness={0.48} />
      <Caja ancho={ancho * 0.45} alto={0.20} fondo={0.025} x={-ancho * 0.24} y={alto - 0.16} z={fondo / 2 - 0.015} color="#9b8265" roughness={0.75} />
      <Caja ancho={0.12} alto={0.018} fondo={0.025} x={-ancho * 0.24} y={alto - 0.16} z={fondo / 2 - 0.025} color="#777b79" metalness={0.55} roughness={0.24} />
      {[-1, 1].flatMap((lado) => [-1, 1].map((fin) => (
        <Pata
          key={`${lado}-${fin}`}
          x={lado * (ancho / 2 - 0.055)}
          z={fin * (fondo / 2 - 0.055)}
          alto={alto - cubierta}
          color="#80694f"
        />
      )))}
    </group>
  );
}

function Comoda({ ancho, fondo, alto }) {
  const alturaCajon = (alto - 0.12) / 3;
  const frente = fondo / 2 - 0.015;
  return (
    <group>
      <Caja ancho={ancho} alto={alto} fondo={fondo} y={alto / 2} color="#9b8265" roughness={0.78} />
      {[0, 1, 2].map((indice) => {
        const y = 0.06 + alturaCajon * (indice + 0.5);
        return (
          <group key={indice}>
            <Caja ancho={ancho - 0.08} alto={alturaCajon - 0.025} fondo={0.025} y={y} z={frente} color="#b19a7b" roughness={0.78} />
            <Caja ancho={0.10} alto={0.018} fondo={0.025} y={y} z={frente - 0.01} color="#777b79" metalness={0.55} roughness={0.24} />
          </group>
        );
      })}
      <Caja ancho={ancho} alto={0.045} fondo={fondo} y={alto - 0.0225} color="#d2c4b0" roughness={0.42} />
    </group>
  );
}

function Inodoro() {
  return (
    <group>
      <Caja ancho={0.38} alto={0.48} fondo={0.22} y={0.32} z={0.24} color="#efeee8" roughness={0.18} />
      <Esfera radio={1} x={0} y={0.44} z={-0.05} escala={[0.22, 0.09, 0.31]} color="#faf9f5" roughness={0.15} />
      <Esfera radio={1} x={0} y={0.47} z={-0.08} escala={[0.16, 0.025, 0.24]} color="#8e9a98" roughness={0.12} />
      <Caja ancho={0.34} alto={0.12} fondo={0.07} y={0.68} z={0.23} color="#f7f6f1" roughness={0.16} />
    </group>
  );
}

function CamaMueble({ ancho, fondo, alto }) {
  return <Cama ancho={ancho} fondo={fondo} alto={alto} />;
}

function Ropero({ ancho, fondo, alto }) {
  return (
    <group>
      <Caja ancho={ancho} alto={alto} fondo={fondo} y={alto / 2} color="#9b8468" roughness={0.76} />
      {[-1, 1].map((lado) => (
        <Caja key={lado} ancho={0.018} alto={alto * 0.82} fondo={0.018} x={lado * ancho * 0.49} y={alto * 0.50} z={fondo / 2 - 0.012} color="#80684e" />
      ))}
      {[-1, 1].map((lado) => (
        <Caja key={`mano-${lado}`} ancho={0.018} alto={0.25} fondo={0.025} x={lado * 0.055} y={alto * 0.52} z={fondo / 2 - 0.02} color="#b2a17b" metalness={0.35} roughness={0.25} />
      ))}
    </group>
  );
}

function Refrigerador({ ancho, fondo, alto }) {
  return (
    <group>
      <Caja ancho={ancho} alto={alto} fondo={fondo} y={alto / 2} color="#c9cbc8" metalness={0.12} roughness={0.22} />
      <Caja ancho={ancho - 0.04} alto={alto * 0.56} fondo={0.018} y={alto * 0.72} z={fondo / 2 - 0.012} color="#d8dad7" roughness={0.22} />
      <Caja ancho={ancho - 0.04} alto={alto * 0.38} fondo={0.018} y={alto * 0.22} z={fondo / 2 - 0.012} color="#bec1bd" roughness={0.22} />
      <Caja ancho={0.018} alto={alto * 0.45} fondo={0.025} x={ancho * 0.36} y={alto * 0.75} z={fondo / 2 - 0.02} color="#777a77" metalness={0.5} roughness={0.18} />
    </group>
  );
}

function Cocina({ ancho, fondo, alto, equipamiento = 'preparacion', aereo = false }) {
  const cubierta = 0.055;
  const altoCuerpo = alto - cubierta;
  const frente = fondo / 2 + 0.014;
  const compacto = equipamiento === 'compacto';
  const fregadero = equipamiento === 'fregadero' || compacto;
  const coccion = equipamiento === 'coccion' || compacto;
  const xFregadero = compacto ? -ancho * 0.23 : 0;
  const xCoccion = compacto ? ancho * 0.23 : 0;
  const anchoFregadero = compacto ? 0.40 : 0.52;
  const anchoCoccion = compacto ? 0.40 : 0.56;
  const puertas = (ancho - 0.12) / 2;

  return (
    <group>
      <Caja ancho={ancho - 0.06} alto={0.08} fondo={fondo - 0.08} y={0.04} color="#8c7862" roughness={0.82} />
      <Caja ancho={ancho} alto={altoCuerpo} fondo={fondo} y={altoCuerpo / 2 + 0.04} color="#cbb99f" roughness={0.78} />
      {equipamiento === 'isla' ? (
        [-1, 1].map((lado) => (
          <group key={lado}>
            {[-1, 1].map((puerta) => (
              <Caja
                key={puerta}
                ancho={puertas}
                alto={0.59}
                fondo={0.025}
                x={puerta * (ancho * 0.25)}
                y={0.38}
                z={lado * (fondo / 2 + 0.014)}
                color="#b5a187"
                roughness={0.82}
              />
            ))}
          </group>
        ))
      ) : (
        <>
          {[-1, 1].map((puerta) => (
            <Caja
              key={puerta}
              ancho={puertas}
              alto={0.55}
              fondo={0.025}
              x={puerta * (ancho * 0.25)}
              y={0.36}
              z={frente}
              color="#b7a58d"
              roughness={0.82}
            />
          ))}
          <Caja ancho={ancho - 0.08} alto={0.14} fondo={0.025} y={0.72} z={frente} color="#d3c4ad" roughness={0.82} />
          {[-1, 1].map((lado) => (
            <Caja
              key={lado}
              ancho={0.025}
              alto={0.12}
              fondo={0.025}
              x={lado * (ancho * 0.20)}
              y={0.36}
              z={frente + 0.016}
              color="#747875"
              metalness={0.55}
              roughness={0.24}
            />
          ))}
          <Caja ancho={0.12} alto={0.018} fondo={0.025} x={-ancho * 0.23} y={0.72} z={frente + 0.016} color="#747875" metalness={0.55} roughness={0.24} />
          <Caja ancho={0.12} alto={0.018} fondo={0.025} x={ancho * 0.23} y={0.72} z={frente + 0.016} color="#747875" metalness={0.55} roughness={0.24} />
        </>
      )}
      <Caja ancho={ancho} alto={cubierta} fondo={fondo} y={alto + 0.0275} color="#e1ddd3" roughness={0.28} />
      {fregadero && (
        <group position={[xFregadero, 0, 0]}>
          <Caja ancho={anchoFregadero} alto={0.022} fondo={0.38} y={alto + 0.041} color="#aeb4b1" roughness={0.3} metalness={0.35} />
          <Caja ancho={anchoFregadero - 0.055} alto={0.014} fondo={0.32} y={alto + 0.054} color="#606a69" roughness={0.25} metalness={0.18} />
          <Cilindro radio={0.012} alto={0.22} x={0} y={alto + 0.16} z={-0.22} color="#737b79" roughness={0.2} />
          <Caja ancho={0.13} alto={0.018} fondo={0.025} x={0} y={alto + 0.26} z={-0.16} color="#737b79" metalness={0.55} roughness={0.2} />
        </group>
      )}
      {coccion && (
        <group position={[xCoccion, 0, 0]}>
          <Caja ancho={anchoCoccion} alto={0.018} fondo={0.43} y={alto + 0.039} color="#292d2e" roughness={0.2} metalness={0.18} />
          {(compacto ? [-1, 1] : [-1, 1].flatMap((x) => [-1, 1].map((z) => [x, z]))).map((posicion, index) => {
            const x = compacto ? 0 : posicion[0] * 0.14;
            const z = compacto ? posicion * 0.10 : posicion[1] * 0.105;
            return <Cilindro key={index} radio={0.065} alto={0.012} x={x} y={alto + 0.054} z={z} color="#414647" roughness={0.25} />;
          })}
          {!compacto && (
            <group>
              <Caja ancho={0.62} alto={0.36} fondo={0.025} y={0.34} z={frente + 0.018} color="#3a4141" roughness={0.24} metalness={0.18} />
              <Caja ancho={0.46} alto={0.22} fondo={0.012} y={0.34} z={frente + 0.035} color="#202626" roughness={0.18} />
              <Caja ancho={0.42} alto={0.018} fondo={0.025} y={0.57} z={frente + 0.036} color="#a8afac" metalness={0.62} roughness={0.2} />
            </group>
          )}
        </group>
      )}
      {aereo && equipamiento === 'coccion' && (
        <group>
          <Caja ancho={0.68} alto={0.12} fondo={0.40} y={1.53} z={-fondo / 2 + 0.21} color="#b8b7b0" roughness={0.45} metalness={0.14} />
          <Caja ancho={0.18} alto={0.32} fondo={0.18} y={1.76} z={-fondo / 2 + 0.18} color="#979b97" roughness={0.48} metalness={0.18} />
        </group>
      )}
      {aereo && equipamiento !== 'coccion' && (
        <group>
          {[-1, 1].map((lado) => (
            <group key={lado}>
              <Caja ancho={0.52} alto={0.64} fondo={0.32} x={lado * 0.265} y={1.66} z={-fondo / 2 + 0.16} color="#c5b69f" roughness={0.78} />
              <Caja ancho={0.49} alto={0.58} fondo={0.022} x={lado * 0.265} y={1.66} z={-fondo / 2 + 0.33} color="#b6a48b" roughness={0.82} />
              <Caja ancho={0.018} alto={0.11} fondo={0.025} x={lado * 0.265 - lado * 0.17} y={1.66} z={-fondo / 2 + 0.35} color="#747875" metalness={0.55} roughness={0.24} />
            </group>
          ))}
        </group>
      )}
    </group>
  );
}

function Planta({ ancho, alto }) {
  return (
    <group>
      <Cilindro radio={ancho * 0.45} alto={0.32} y={0.16} color="#b09a7e" roughness={0.86} radioSuperior={ancho * 0.34} />
      <Cilindro radio={0.018} alto={alto * 0.62} y={0.48 + alto * 0.31} color="#66745d" roughness={0.82} />
      {[
        [-0.13, 0.78, -0.04, -0.45], [0.13, 0.92, 0.04, 0.50],
        [0, 1.08, -0.08, 0], [-0.16, 1.19, 0.05, -0.70],
        [0.16, 1.28, 0.02, 0.70], [0.04, 0.68, 0.10, 0.30],
      ].map(([x, y, z, giro], index) => (
        <Esfera key={index} radio={0.14} x={x} y={y} z={z} escala={[0.25, 1.15, 0.08]} rotation={[0.4, 0, giro]} color={index % 2 ? '#788a6c' : '#617759'} roughness={0.78} />
      ))}
    </group>
  );
}

function Lampara({ alto }) {
  return (
    <group>
      <Cilindro radio={0.14} alto={0.035} y={0.018} color="#55483d" roughness={0.50} />
      <Cilindro radio={0.018} alto={alto * 0.76} y={alto * 0.38} color="#796950" roughness={0.42} />
      <Cilindro radio={0.12} radioSuperior={0.15} alto={0.30} y={alto * 0.88} color="#eee5d7" roughness={0.82} />
    </group>
  );
}

function Cortina({ ancho, alto }) {
  const panel = Math.max(0.18, ancho * 0.22);
  const altoPanel = alto - 0.12;
  return (
    <group>
      <Caja ancho={ancho} alto={0.025} fondo={0.035} y={alto - 0.0125} color="#786f61" roughness={0.60} />
      {[-1, 1].map((lado) => (
        <Caja key={lado} ancho={panel} alto={altoPanel * 0.72} fondo={0.035} x={lado * ancho * 0.30} y={altoPanel * 0.36 + 0.05} color="#e4ded1" roughness={0.96} />
      ))}
    </group>
  );
}

function MuebleProcedural({ mueble }) {
  const { tipo, ancho, fondo, alto } = mueble;
  if (tipo === 'sofa') return <Sofa ancho={ancho} fondo={fondo} alto={alto} />;
  if (tipo === 'butaca') return <Butaca ancho={ancho} fondo={fondo} alto={alto} />;
  if (tipo === 'cama') return <CamaMueble ancho={ancho} fondo={fondo} alto={alto} />;
  if (tipo === 'mesa' || tipo === 'mesa-centro') return <Mesa ancho={ancho} fondo={fondo} alto={alto} />;
  if (tipo === 'mesa-lateral') return (
    <group>
      <Caja ancho={ancho} alto={alto - 0.045} fondo={fondo} y={(alto - 0.045) / 2} color="#9b8265" roughness={0.76} />
      <Caja ancho={ancho} alto={0.045} fondo={fondo} y={alto - 0.0225} color="#d5c7b4" roughness={0.42} />
      <Caja ancho={ancho * 0.68} alto={0.018} fondo={0.025} y={alto * 0.55} z={fondo / 2 - 0.025} color="#777b79" metalness={0.55} roughness={0.24} />
    </group>
  );
  if (tipo === 'escritorio') return <Escritorio ancho={ancho} fondo={fondo} alto={alto} />;
  if (tipo === 'comoda') return <Comoda ancho={ancho} fondo={fondo} alto={alto} />;
  if (tipo === 'mueble-bano') return <MuebleBano ancho={ancho} fondo={fondo} alto={alto} />;
  if (tipo === 'silla') return <Silla ancho={ancho} fondo={fondo} alto={alto} />;
  if (tipo === 'taburete') return <Silla ancho={ancho} fondo={fondo} alto={alto} taburete />;
  if (tipo === 'ducha') return <Ducha ancho={ancho} fondo={fondo} alto={alto} />;
  if (tipo === 'banera') return <Banera ancho={ancho} fondo={fondo} alto={alto} />;
  if (tipo === 'lavatorio') return <Lavatorio ancho={ancho} fondo={fondo} alto={alto} />;
  if (tipo === 'inodoro') return <Inodoro />;
  if (tipo === 'mueble-cocina') return <Cocina ancho={ancho} fondo={fondo} alto={alto} equipamiento={mueble.equipamiento} aereo={mueble.aereo} />;
  if (tipo === 'isla') return <Cocina ancho={ancho} fondo={fondo} alto={alto} equipamiento="isla" />;
  if (tipo === 'refrigerador') return <Refrigerador ancho={ancho} fondo={fondo} alto={alto} />;
  if (tipo === 'ropero') return <Ropero ancho={ancho} fondo={fondo} alto={alto} />;
  if (tipo === 'velador') return (
    <group>
      <Caja ancho={ancho} alto={alto} fondo={fondo} y={alto / 2} color="#a58b6c" roughness={0.78} />
      <Caja ancho={ancho} alto={0.045} fondo={fondo} y={alto - 0.0225} color="#d7d1c4" roughness={0.35} />
    </group>
  );
  if (tipo === 'mueble-tv') {
    const altoConsola = 0.58;
    return (
      <group>
        <Caja ancho={ancho} alto={altoConsola} fondo={fondo} y={altoConsola / 2} color="#887057" roughness={0.78} />
        <Caja ancho={ancho} alto={0.045} fondo={fondo} y={altoConsola - 0.0225} color="#d7d1c4" roughness={0.35} />
        <group position={[0, altoConsola + 0.48, -0.02]}>
          <Caja ancho={ancho * 0.82} alto={0.48} fondo={0.055} y={0} z={-0.02} color="#202426" roughness={0.12} />
          <Caja ancho={0.028} alto={0.09} fondo={0.04} y={-0.31} z={0} color="#55514a" metalness={0.25} />
        </group>
      </group>
    );
  }
  if (tipo === 'planta') return <Planta ancho={ancho} alto={alto} />;
  if (tipo === 'lampara-pie') return <Lampara alto={alto} />;
  if (tipo === 'cortina') return <Cortina ancho={ancho} alto={alto} />;
  return null;
}

const MODELOS_GLTF = {
  sofa: { archivo: 'sofa.glb', eje: 'ancho' },
  cama: { archivo: 'bed.glb', eje: 'fondo' },
  banera: { archivo: 'bathtub.glb', eje: 'ancho' },
  lavatorio: { archivo: 'bathroom-sink.glb', eje: 'ancho' },
  inodoro: { archivo: 'toilet.glb', eje: 'alto' },
  refrigerador: { archivo: 'fridge.glb', eje: 'alto' },
  ropero: { archivo: 'closet.glb', eje: 'alto' },
  velador: { archivo: 'nightstand.glb', eje: 'ancho' },
};

const COLORES_MODELO = {
  'bed.glb': {
    PillowCover: '#f5f0e7',
    ComforterLight: '#d8cbb8',
    Comforter: '#b8a58d',
    Mattress: '#ece7de',
    DarkWood: '#7c6148',
    Wood: '#a28767',
  },
  'closet.glb': {
    DarkWood: '#80674f',
    Wood: '#a88f70',
  },
  'nightstand.glb': {
    DarkWood: '#80674f',
    Wood: '#a88f70',
  },
};

function ModeloGLB({ modelo, mueble }) {
  const { scene } = useGLTF(`${import.meta.env.BASE_URL}models/${modelo.archivo}`);
  const instancia = useMemo(() => {
    const clon = scene.clone(true);
    const colores = COLORES_MODELO[modelo.archivo];
    if (colores) {
      clon.traverse((objeto) => {
        if (!objeto.isMesh) return;
        const colorear = (material) => {
          const copia = material.clone();
          if (colores[copia.name]) copia.color.set(colores[copia.name]);
          return copia;
        };
        objeto.material = Array.isArray(objeto.material)
          ? objeto.material.map(colorear)
          : colorear(objeto.material);
      });
    }
    return clon;
  }, [scene, modelo.archivo]);
  const transformacion = useMemo(() => {
    instancia.updateMatrixWorld(true);
    const caja = new Box3().setFromObject(instancia);
    const tamano = caja.getSize(new Vector3());
    const medidas = { ancho: tamano.x, alto: tamano.y, fondo: tamano.z };
    const escala = mueble[modelo.eje] / Math.max(medidas[modelo.eje], 0.0001);
    const centro = caja.getCenter(new Vector3());
    return {
      escala: [escala, escala, escala],
      centro: [-centro.x, -caja.min.y, -centro.z],
    };
  }, [instancia, modelo.eje, mueble.ancho, mueble.alto, mueble.fondo]);

  return (
    <group scale={transformacion.escala}>
      <primitive object={instancia} position={transformacion.centro} />
    </group>
  );
}

function Mueble({ mueble }) {
  const modelo = MODELOS_GLTF[mueble.tipo];
  if (!modelo) return <MuebleProcedural mueble={mueble} />;
  if (mueble.tipo === 'lavatorio') {
    return (
      <Suspense fallback={<MuebleProcedural mueble={mueble} />}>
        <group>
          <ModeloGLB modelo={modelo} mueble={mueble} />
          <Espejo ancho={mueble.ancho} />
        </group>
      </Suspense>
    );
  }
  return (
    <Suspense fallback={<MuebleProcedural mueble={mueble} />}>
      <ModeloGLB modelo={modelo} mueble={mueble} />
    </Suspense>
  );
}

export default function Muebles({ muebles = [] }) {
  return (
    <group>
      {muebles.map((mueble, index) => (
        <group key={`${mueble.tipo}-${index}`} position={[mueble.x, 0, mueble.z]} rotation={[0, mueble.rotacion || 0, 0]}>
          <Mueble mueble={mueble} />
        </group>
      ))}
    </group>
  );
}
