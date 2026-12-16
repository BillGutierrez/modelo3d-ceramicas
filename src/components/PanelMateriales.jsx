// Selección y aplicación directa de materiales en el tablero.
import { useEffect, useMemo, useState } from 'react';
import Miniatura from './Miniatura.jsx';
import { useStore } from '../store/useStore.js';
import { useMateriales, useCatalogo } from '../store/useCatalogo.js';
import { etiquetaMedida, precioM2 } from '../lib/medidas.js';
import { MONEDA } from '../config.js';
import { compatibleConAmbiente, ordenarImagenesProyectoPrimero } from '../lib/productos.js';
import { esBillToledo, useHuevoPascua } from '../store/useHuevoPascua.js';

const normalizarBusqueda = (texto) => String(texto || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase('es');

export default function PanelMateriales() {
  const [tipo, setTipo] = useState('piso');
  const [q, setQ] = useState('');
  const materiales = useMateriales();
  const cargando = useCatalogo((s) => s.cargando);
  const pisoId = useStore((s) => s.pisoId);
  const paredId = useStore((s) => s.paredId);
  const pisoBId = useStore((s) => s.pisoBId);
  const paredBId = useStore((s) => s.paredBId);
  const comparacionActiva = useStore((s) => s.comparacionActiva);
  const propuestaActiva = useStore((s) => s.propuestaActiva);
  const setPropuestaActiva = useStore((s) => s.setPropuestaActiva);
  const setPiso = useStore((s) => s.setPiso);
  const setPared = useStore((s) => s.setPared);
  const setPisoB = useStore((s) => s.setPisoB);
  const setParedB = useStore((s) => s.setParedB);
  const registrarClicMaterial = useHuevoPascua((s) => s.registrarClic);
  const ambiente = useStore((s) => s.ambiente);
  const [verTodos, setVerTodos] = useState(false);
  const [limite, setLimite] = useState(8);
  const elegido = tipo === 'piso'
    ? (comparacionActiva && propuestaActiva === 'B' ? pisoBId : pisoId)
    : (comparacionActiva && propuestaActiva === 'B' ? paredBId : paredId);
  const aplicarMaterial = (material) => {
    registrarClicMaterial(material);
    if (comparacionActiva && propuestaActiva === 'B') {
      if (tipo === 'piso') setPisoB(material.id);
      else setParedB(material.id);
      return;
    }
    if (tipo === 'piso') setPiso(material.id);
    else setPared(material.id);
  };

  const lista = useMemo(() => {
    const t = normalizarBusqueda(q.trim());
    const encontrados = materiales.filter((m) => m.tipo === tipo && (
      !t || normalizarBusqueda(`${m.nombre} ${m.codigo || ''} ${m.marca || ''}`).includes(t)
    ));
    const imagenesProyecto = encontrados.filter((m) => m.origen === 'fabrica');
    const recomendados = encontrados.filter((m) => m.origen !== 'fabrica' && compatibleConAmbiente(m, ambiente));
    const otros = encontrados.filter((m) => m.origen !== 'fabrica' && !compatibleConAmbiente(m, ambiente));
    const prioritarios = [...imagenesProyecto, ...recomendados];
    const visibles = ordenarImagenesProyectoPrimero(verTodos || t ? [...prioritarios, ...otros] : prioritarios);
    return { imagenesProyecto, recomendados, otros, visibles };
  }, [materiales, tipo, q, ambiente, verTodos]);

  useEffect(() => { setLimite(8); }, [tipo, q, ambiente, verTodos]);

  return (
    <div className="material-panel">
      <div className="material-panel-header">
        <div className="section-eyebrow">Material selection</div>
        <h3 className="board-heading">Selección de materiales</h3>
        {comparacionActiva && (
          <div className="comparison-proposal-tabs" role="tablist" aria-label="Propuesta a editar">
            {['A', 'B'].map((propuesta) => (
              <button
                key={propuesta}
                type="button"
                role="tab"
                aria-selected={propuestaActiva === propuesta}
                className={propuestaActiva === propuesta ? 'is-selected' : ''}
                onClick={() => setPropuestaActiva(propuesta)}
              >
                Propuesta {propuesta}
              </button>
            ))}
          </div>
        )}
        <div className="material-type-tabs" role="tablist" aria-label="Tipo de material">
          {['piso', 'pared'].map((t) => (
            <button
              key={t} role="tab" aria-selected={tipo === t} onClick={() => setTipo(t)}
              className={`material-type-tab ${tipo === t ? 'is-selected' : ''}`}
            >
              {t === 'piso' ? 'Pisos' : 'Paredes'}
            </button>
          ))}
        </div>
        <input className="campo material-search" placeholder="Buscar nombre, código o marca" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar material" />
        <div className="material-list-meta">
          <span>{cargando ? 'Cargando…' : `${lista.visibles.length} materiales disponibles`}</span>
          {!q.trim() && (
            <button type="button" className="text-link" onClick={() => setVerTodos((value) => !value)}>
              {verTodos ? 'Solo imágenes y recomendaciones' : `Ver todos (${lista.imagenesProyecto.length + lista.recomendados.length + lista.otros.length})`}
            </button>
          )}
        </div>
      </div>
      <div className="material-list-scroll">
        {lista.visibles.length === 0 && (
          <p className="py-6 text-center text-sm text-plano-500">
            {q.trim()
              ? `No se encontraron materiales que coincidan con «${q.trim()}».`
              : `No hay materiales recomendados para ${ambiente}. Usa «Ver todos» para explorar el catálogo completo.`}
          </p>
        )}
        <ul className="material-list">
          {lista.visibles.slice(0, limite).map((m) => {
            const sel = m.id === elegido;
            return (
              <li key={m.id}>
                <div className={`material-option ${sel ? 'is-selected' : ''}`} data-bill-toledo-target={esBillToledo(m) ? '' : undefined}>
                  <button
                    onClick={() => aplicarMaterial(m)}
                    aria-pressed={sel}
                    className="material-card"
                  >
                    <Miniatura material={m} />
                    <div className="material-card-copy">
                      <div className="material-card-name">{m.nombre}</div>
                      <div className="material-card-format">
                        {m.colorHex && <span className="h-3 w-3 rounded-full border border-plano-300" style={{ backgroundColor: m.colorHex }} aria-label={`Color ${m.colorBase}`} />}
                        {m.formatoCm || etiquetaMedida(m)}
                      </div>
                      <div className="material-card-meta">{m.rendimientoM2Caja ? `${m.rendimientoM2Caja.toFixed(2)} m²/caja` : 'Rendimiento por caja no indicado'}</div>
                      {m.precioCaja > 0 && <div className="material-card-price">{MONEDA} {precioM2(m).toFixed(2)}/m²</div>}
                      {m.precioEstimado && <div className="material-card-meta">Precio aproximado · referencial</div>}
                    </div>
                  </button>
                  <button
                    type="button"
                    className="material-apply-one"
                    onClick={() => aplicarMaterial(m)}
                    aria-label={`Aplicar ${m.nombre} a ${tipo}`}
                  >
                    Aplicar a {tipo}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
        {lista.visibles.length > limite && (
          <button type="button" className="btn material-more-button" onClick={() => setLimite((actual) => actual + 8)}>
            Mostrar más materiales ({lista.visibles.length - limite} restantes)
          </button>
        )}
      </div>
    </div>
  );
}
