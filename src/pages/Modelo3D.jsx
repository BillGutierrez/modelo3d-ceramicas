import { Suspense, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { Link } from 'react-router-dom';
import Cuarto from '../components/Cuarto.jsx';
import PanelMateriales from '../components/PanelMateriales.jsx';
import PanelControles from '../components/PanelControles.jsx';
import { useStore } from '../store/useStore.js';
import { useMaterial } from '../store/useCatalogo.js';
import { etiquetaMedida } from '../lib/medidas.js';
import { calcularInforme } from '../lib/calculos.js';

export default function Modelo3D() {
  const ctx = useRef(null);
  const [aviso, setAviso] = useState('');
  const [mostrarMateriales, setMostrarMateriales] = useState(false);
  const s = useStore();
  const { room } = s;
  const setCaptura = useStore((s) => s.setCaptura);
  const piso = useMaterial(s.pisoId);
  const pared = useMaterial(s.paredId);
  const informe = useMemo(() => calcularInforme({
    room, piso, pared, revestidas: s.revestidas, zocalo: s.zocalo, enchape: s.enchape,
    aberturas: s.aberturas, calc: s.calc, junta: s.junta,
  }), [room, piso, pared, s.revestidas, s.zocalo, s.enchape, s.aberturas, s.calc, s.junta]);
  const areaParedNeta = informe.superficies.find((superficie) => superficie.tipoSuperficie === 'pared')?.areaNetaM2 || 0;

  const d = (room.ancho + room.largo) * 0.55;
  const aspecto = (typeof window !== 'undefined' ? window.innerWidth : 1200) / (typeof window !== 'undefined' && window.innerWidth < 1024 ? window.innerHeight * 0.62 : window.innerHeight);
  const k = aspecto < 1.3 ? Math.min(2.4, 1.3 / aspecto) : 1;
  const camara = { position: [(d + 1) * k, room.alto * 1.2 * k + 1.2, (d + 1.6) * k], fov: 42, near: 0.05, far: 200 };
  const superficiePiso = informe.superficies.find((superficie) => superficie.tipoSuperficie === 'piso');
  const superficiePared = informe.superficies.find((superficie) => superficie.tipoSuperficie === 'pared');
  const dinero = (valor) => `S/ ${valor.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const resumenMateriales = (
    <>
      <h2 className="mb-2 text-sm font-semibold">Materiales en escena</h2>
      {superficiePiso ? (
        <div className="mb-2 border-b border-plano-100 pb-2">
          <div className="font-medium">Piso · {piso.nombre}</div>
          <div className="mt-1 flex justify-between text-plano-600"><span>{superficiePiso.areaNetaM2.toFixed(2)} m² · {superficiePiso.cajas} cajas</span><span>{dinero(superficiePiso.costo)}</span></div>
        </div>
      ) : <p className="mb-2 text-plano-500">Sin piso seleccionado.</p>}
      {superficiePared ? (
        <div>
          <div className="font-medium">Pared · {pared.nombre}</div>
          <div className="mt-1 flex justify-between text-plano-600"><span>{superficiePared.areaNetaM2.toFixed(2)} m² · {superficiePared.cajas} cajas</span><span>{dinero(superficiePared.costo)}</span></div>
        </div>
      ) : <p className="text-plano-500">Sin pared revestida.</p>}
    </>
  );

  const capturar = () => {
    if (!ctx.current) return;
    const { gl, scene, camera } = ctx.current;
    gl.render(scene, camera);
    setCaptura(gl.domElement.toDataURL('image/jpeg', 0.9));
    setAviso('Vista guardada. Aparecerá en el informe de costos.');
    setTimeout(() => setAviso(''), 3500);
  };

  return (
    <div className="grid h-full grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)_300px] lg:grid-rows-1">
      <div className="relative order-1 h-[62vh] bg-[radial-gradient(ellipse_at_50%_35%,#ffffff,#dfe5ec)] lg:order-2 lg:h-auto">
        <Canvas
          frameloop="demand" dpr={[1, 1.5]} shadows camera={camara}
          gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0, outputColorSpace: THREE.SRGBColorSpace }}
          onCreated={(state) => {
            ctx.current = state;
            state.gl.shadowMap.enabled = true;
            state.gl.shadowMap.type = THREE.PCFSoftShadowMap;
          }}
        >
          <Suspense fallback={null}>
            <Cuarto />
          </Suspense>
        </Canvas>

        <div className="pointer-events-none absolute bottom-3 left-3 max-w-[52%] space-y-1 lg:bottom-auto lg:top-16 lg:max-w-[60%]">
          <div className="pointer-events-auto rounded-md bg-white/90 px-3 py-2 text-xs shadow-sm backdrop-blur">
            <div><span className="text-plano-500">Piso: </span><span className="font-medium">{piso ? `${piso.nombre} · ${etiquetaMedida(piso)}` : '—'}</span></div>
            <div><span className="text-plano-500">Pared: </span><span className="font-medium">{pared ? `${pared.nombre} · ${etiquetaMedida(pared)}` : '—'}</span></div>
          </div>
          <div className="pointer-events-auto rounded-md bg-plano-900/90 px-3 py-2 text-[11px] text-white shadow backdrop-blur">
            <div className="font-semibold tracking-wide">ÁREA NETA</div>
            <div>Piso: {informe.areaPisoM2.toFixed(2)} m² · Pared revestida: {areaParedNeta.toFixed(2)} m²</div>
          </div>
        </div>
        <div className="absolute inset-x-3 top-3 z-10 flex flex-col items-start gap-1.5">
          <div className="flex w-full gap-1 rounded-md bg-white/90 p-1 shadow-sm backdrop-blur" role="group" aria-label="Vistas del modelo">
            {[
              ['axo', 'Axonométrica 3D'],
              ['frontal', 'Pared frontal'],
              ['cenital', 'Cenital piso'],
            ].map(([vista, texto]) => (
              <button key={vista} type="button" aria-pressed={s.vista === vista} onClick={() => s.setVista(vista)}
                className={`flex-1 whitespace-nowrap rounded px-1.5 py-1.5 text-[10px] font-medium sm:text-[11px] ${s.vista === vista ? 'bg-cobalto-600 text-white' : 'text-plano-700 hover:bg-plano-100'}`}>
                {texto}
              </button>
            ))}
          </div>
          <div className="flex max-w-full flex-wrap gap-1.5">
            <button className="btn px-2 py-1 text-[11px]" title="Luz de día aproximada a 5500 K" onClick={() => s.setIluminacion(s.iluminacion === 'dia' ? 'noche' : 'dia')}>
              {s.iluminacion === 'dia' ? 'Día · 5500 K' : 'Noche'}
            </button>
            <button className="btn px-2 py-1 text-[11px]" aria-label="Comparar con original" onClick={() => s.setCompararOriginal(!s.compararOriginal)}>
              {s.compararOriginal ? 'Volver al diseño' : 'Comparar'}
            </button>
            <button className="btn px-2 py-1 text-[11px]" onClick={capturar}>Guardar vista</button>
            <Link className="btn btn-primario px-2 py-1 text-[11px]" to="/costos">Costos</Link>
          </div>
        </div>
        <section className="absolute bottom-3 right-3 hidden w-[min(19rem,calc(100%-1.5rem))] rounded-md border border-plano-200 bg-white/95 p-3 text-xs shadow-md backdrop-blur lg:block" aria-label="Materiales en escena">
          {resumenMateriales}
        </section>
        {mostrarMateriales && (
          <section className="absolute bottom-12 right-3 z-10 w-[min(19rem,calc(100%-1.5rem))] rounded-md border border-plano-200 bg-white/95 p-3 text-xs shadow-md backdrop-blur lg:hidden" aria-label="Materiales en escena">
            {resumenMateriales}
          </section>
        )}
        <button type="button" className="btn absolute bottom-3 right-3 z-10 px-2 py-1 text-xs lg:hidden" onClick={() => setMostrarMateriales((value) => !value)} aria-expanded={mostrarMateriales}>
          {mostrarMateriales ? 'Cerrar materiales' : 'Materiales en escena'}
        </button>
        {aviso && <div role="status" className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-md bg-plano-900 px-3 py-2 text-sm text-white shadow">{aviso}</div>}
      </div>

      <aside className="order-2 min-h-0 border-t border-plano-200 lg:order-1 lg:border-r lg:border-t-0 max-lg:h-[70vh]"><PanelMateriales /></aside>
      <aside className="order-3 min-h-0 border-t border-plano-200 lg:border-l lg:border-t-0"><PanelControles /></aside>
    </div>
  );
}
