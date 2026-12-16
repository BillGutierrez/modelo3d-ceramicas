import { Suspense, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { Link } from 'react-router-dom';
import Cuarto from '../components/Cuarto.jsx';
import PanelMateriales from '../components/PanelMateriales.jsx';
import PanelControles from '../components/PanelControles.jsx';
import SelectorHabitacion from '../components/SelectorHabitacion.jsx';
import CombinacionesSugeridas from '../components/CombinacionesSugeridas.jsx';
import PiePagina from '../components/PiePagina.jsx';
import { useStore } from '../store/useStore.js';
import { useMaterial } from '../store/useCatalogo.js';
import { etiquetaMedida } from '../lib/medidas.js';
import { calcularInforme } from '../lib/calculos.js';

const TABS = [
  ['espacio', 'Espacio'],
  ['dibujo', 'Visualización'],
  ['combinaciones', 'Combinaciones'],
];

const numero = (value) => Number(value || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const dinero = (value) => `S/ ${numero(value)}`;

function EncabezadoSeccion({ etiqueta, titulo, descripcion }) {
  return (
    <header className="board-section-header">
      <div className="section-eyebrow">{etiqueta}</div>
      <h2 className="board-section-title">{titulo}</h2>
      {descripcion && <p className="board-copy">{descripcion}</p>}
    </header>
  );
}

function desplazarA(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export default function Modelo3D() {
  const ctx = useRef(null);
  const [canvasReady, setCanvasReady] = useState(false);
  const [aviso, setAviso] = useState('');
  const [seccionActiva, setSeccionActiva] = useState('espacio');
  const s = useStore();
  const { room } = s;
  const setCaptura = useStore((state) => state.setCaptura);
  const piso = useMaterial(s.pisoId);
  const pared = useMaterial(s.paredId);
  const pisoB = useMaterial(s.pisoBId);
  const paredB = useMaterial(s.paredBId);
  const informe = useMemo(() => calcularInforme({
    room, piso, pared, revestidas: s.revestidas, zocalo: s.zocalo, enchape: s.enchape,
    aberturas: s.aberturas, calc: s.calc, junta: s.junta,
  }), [room, piso, pared, s.revestidas, s.zocalo, s.enchape, s.aberturas, s.calc, s.junta]);
  const areaParedNeta = informe.superficies.find((superficie) => superficie.tipoSuperficie === 'pared')?.areaNetaM2 || 0;
  const anchoEscena = Math.max(room.ancho, 0.1);
  const largoEscena = Math.max(room.largo, 0.1);
  const altoEscena = Math.max(room.alto, 0.1);
  const distancia = (anchoEscena + largoEscena) * 0.55;
  const camara = { position: [(distancia + 1) * 1.2, altoEscena * 1.2 + 1.2, (distancia + 1.6) * 1.2], fov: 42, near: 0.05, far: 200 };
  const capturar = () => {
    if (!ctx.current) throw new Error('La vista 3D aún no está lista para capturar.');
    const { gl, scene, camera } = ctx.current;
    gl.render(scene, camera);
    const imagen = gl.domElement.toDataURL('image/jpeg', 0.9);
    setCaptura(imagen);
    setAviso('Vista guardada para la cotización.');
    window.setTimeout(() => setAviso(''), 3500);
    return imagen;
  };

  return (
    <div className="board-page">
      <div className="board-shell">
        <header className="board-hero">
          <div className="board-hero-mark">E&amp;K Rojitas · Propuesta de interiores</div>
          <h1 className="board-hero-title">Diseño de tu espacio</h1>
          <p className="board-hero-copy">
            Una lámina interactiva para explorar acabados, medidas y costos. Elige un ambiente,
            prueba los materiales y guarda tu propuesta para cotizar.
          </p>
        </header>
      </div>

      <nav className="board-anchor-nav board-shell" aria-label="Secciones de la propuesta">
        {TABS.map(([id, label]) => (
          <a key={id} href={`#${id}`} className={seccionActiva === id ? 'is-active' : ''} onClick={(event) => { event.preventDefault(); setSeccionActiva(id); desplazarA(id); }}>{label}</a>
        ))}
      </nav>

      <main className="board-shell">
        <section id="espacio" className="board-section">
          <SelectorHabitacion />
        </section>

        <section id="dibujo" className="board-section">
          <EncabezadoSeccion
            etiqueta="02 · Drawings"
            titulo="Visualiza el diseño"
            descripcion="Acabados aplicados en una vista axonométrica estática, con iluminación y cámara ajustables."
          />
          <div className="drawing-layout">
            <div className="drawing-stage">
              {!s.comparacionActiva && (
                <div className="drawing-toolbar" role="toolbar" aria-label="Controles de visualización">
                  <div className="drawing-tools" role="group" aria-label="Vistas del modelo">
                    {[
                      ['axo', 'Axonométrica 3D'],
                      ['frontal', 'Pared frontal'],
                    ].map(([vista, texto]) => (
                      <button key={vista} type="button" aria-pressed={s.vista === vista} onClick={() => s.setVista(vista)}>{texto}</button>
                    ))}
                  </div>
                  <div className="stage-actions">
                    <button type="button" className="btn" title="Luz de día aproximada a 5500 K" onClick={() => s.setIluminacion(s.iluminacion === 'dia' ? 'noche' : 'dia')}>
                      {s.iluminacion === 'dia' ? 'Día · 5500 K' : 'Noche'}
                    </button>
                    <button type="button" className="btn" aria-label="Comparar dos propuestas" aria-pressed={s.comparacionActiva} onClick={() => s.setComparacionActiva(true)}>
                      Comparar
                    </button>
                  </div>
                </div>
              )}
              {s.comparacionActiva && (
                <div className="comparison-toolbar" role="toolbar" aria-label="Controles de comparación">
                  <div className="comparison-toolbar-title">
                    <span>Comparación 3D</span>
                    <strong>Propuesta {s.propuestaActiva}</strong>
                  </div>
                  <div className="comparison-toolbar-actions">
                    <button type="button" className="btn" onClick={() => s.setIluminacion(s.iluminacion === 'dia' ? 'noche' : 'dia')}>
                      {s.iluminacion === 'dia' ? 'Día · 5500 K' : 'Noche'}
                    </button>
                    <button type="button" className="btn btn-primario" onClick={() => s.setComparacionActiva(false)}>
                      Salir de comparación
                    </button>
                  </div>
                </div>
              )}
              {s.comparacionActiva ? (
                <div className="comparison-grid">
                  {[
                    ['A', piso?.id || s.pisoId, pared?.id || s.paredId, piso, pared],
                    ['B', s.pisoBId, s.paredBId, pisoB, paredB],
                  ].map(([propuesta, pisoIdComparar, paredIdComparar, pisoComparar, paredComparar]) => (
                    <div
                      key={propuesta}
                      className={`comparison-view ${s.propuestaActiva === propuesta ? 'is-selected' : ''}`}
                      onClick={() => s.setPropuestaActiva(propuesta)}
                    >
                      <div className="comparison-view-header">
                        <span>Propuesta {propuesta}</span>
                        {s.propuestaActiva === propuesta && <small>Editando</small>}
                      </div>
                      <div className="comparison-canvas">
                        <Canvas
                          frameloop="demand"
                          dpr={[1, 1.25]}
                          shadows
                          camera={camara}
                          gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0, outputColorSpace: THREE.SRGBColorSpace }}
                          onCreated={(state) => {
                            if (propuesta === 'A') ctx.current = state;
                            state.gl.shadowMap.enabled = true;
                            state.gl.shadowMap.type = THREE.PCFSoftShadowMap;
                            setCanvasReady(true);
                          }}
                        >
                          <Suspense fallback={null}>
                            <Cuarto pisoIdOverride={pisoIdComparar} paredIdOverride={paredIdComparar} vistaOverride={s.vista} />
                          </Suspense>
                        </Canvas>
                      </div>
                      <div className="comparison-materials">
                        <strong>{pisoComparar?.nombre || 'Sin piso seleccionado'}</strong>
                        <span>{paredComparar?.nombre || 'Sin pared seleccionada'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <Canvas
                  frameloop="demand"
                  dpr={[1, 1.5]}
                  shadows
                  camera={camara}
                  gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0, outputColorSpace: THREE.SRGBColorSpace }}
                  onCreated={(state) => {
                    ctx.current = state;
                    state.gl.shadowMap.enabled = true;
                    state.gl.shadowMap.type = THREE.PCFSoftShadowMap;
                    setCanvasReady(true);
                  }}
                >
                  <Suspense fallback={null}><Cuarto /></Suspense>
                </Canvas>
              )}
              {!canvasReady && <div className="stage-skeleton" role="status">Preparando visualización 3D…</div>}
              {aviso && <div role="status" className="stage-toast">{aviso}</div>}
            </div>
            <PanelMateriales />
          </div>
          <details className="stage-settings">
            <summary>Medidas, revestimientos y detalles de instalación</summary>
            <div className="stage-settings-content"><PanelControles /></div>
          </details>
          <div className="model-shortcuts">
            <button type="button" className="btn" onClick={() => capturar()}>Guardar vista</button>
            <Link className="btn" to="/costos">Abrir calculadora y cotización</Link>
          </div>
        </section>

        <section id="combinaciones" className="board-section">
          <EncabezadoSeccion
            etiqueta="03 · Combinaciones"
            titulo="Combinaciones sugeridas"
            descripcion="Cinco estilos variados, filtrados por ambiente y compatibles con el presupuesto."
          />
          <CombinacionesSugeridas />
        </section>
        {/* <div className="design-summary">
          <span>Propuesta actual</span>
          <strong>{piso?.nombre || 'Sin piso'} · {pared?.nombre || 'Sin pared'}</strong>
        </div> */}
      </main>
      <PiePagina />
    </div>
  );
}
