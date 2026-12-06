// Panel izquierdo del modelo 3D: elegir material de piso o de pared.
import { useEffect, useMemo, useState } from 'react';
import Miniatura from './Miniatura.jsx';
import { useStore } from '../store/useStore.js';
import { useMateriales, useCatalogo } from '../store/useCatalogo.js';
import { etiquetaMedida, precioM2 } from '../lib/medidas.js';
import { MONEDA } from '../config.js';
import { compatibleConAmbiente } from '../lib/productos.js';

export default function PanelMateriales() {
  const [tipo, setTipo] = useState('piso');
  const [q, setQ] = useState('');
  const materiales = useMateriales();
  const cargando = useCatalogo((s) => s.cargando);
  const pisoId = useStore((s) => s.pisoId);
  const paredId = useStore((s) => s.paredId);
  const setPiso = useStore((s) => s.setPiso);
  const setPared = useStore((s) => s.setPared);
  const ambiente = useStore((s) => s.ambiente);
  const [verTodos, setVerTodos] = useState(false);
  const [limite, setLimite] = useState(24);
  const elegido = tipo === 'piso' ? pisoId : paredId;

  const lista = useMemo(() => {
    const t = q.trim().toLowerCase();
    const encontrados = materiales.filter((m) => m.tipo === tipo && (
      !t || `${m.nombre} ${m.codigo || ''} ${m.marca || ''}`.toLowerCase().includes(t)
    ));
    const recomendados = encontrados.filter((m) => compatibleConAmbiente(m, ambiente));
    const otros = encontrados.filter((m) => !compatibleConAmbiente(m, ambiente));
    return { recomendados, otros, visibles: verTodos ? [...recomendados, ...otros] : recomendados };
  }, [materiales, tipo, q, ambiente, verTodos]);

  useEffect(() => { setLimite(24); }, [tipo, q, ambiente, verTodos]);

  return (
    <div className="flex h-full min-h-0 flex-col bg-white">
      <div className="border-b border-plano-200 p-3">
        <div className="mb-3 grid grid-cols-2 rounded-md bg-plano-100 p-1" role="tablist" aria-label="Tipo de material">
          {['piso', 'pared'].map((t) => (
            <button
              key={t} role="tab" aria-selected={tipo === t} onClick={() => setTipo(t)}
              className={`rounded px-3 py-1.5 text-sm font-medium transition-colors ${tipo === t ? 'bg-white text-cobalto-700 shadow-sm' : 'text-plano-500 hover:text-plano-900'}`}
            >
              {t === 'piso' ? 'Pisos' : 'Paredes'}
            </button>
          ))}
        </div>
        <input className="campo" placeholder="Buscar por nombre, código o marca" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar material" />
        <div className="mt-2 flex items-center justify-between gap-2 text-xs text-plano-500">
          <span>{cargando ? 'Cargando…' : `${lista.visibles.length} modelos para ${ambiente}`}</span>
          <button type="button" className="font-medium text-cobalto-700 underline" onClick={() => setVerTodos((value) => !value)}>
            {verTodos ? 'Solo recomendados' : `Ver todos (${lista.recomendados.length + lista.otros.length})`}
          </button>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {lista.visibles.length === 0 && <p className="py-6 text-center text-sm text-plano-500">No hay materiales recomendados para {ambiente}. Usa «Ver todos» para explorar el catálogo completo.</p>}
        <ul className="grid grid-cols-2 gap-2.5">
          {lista.visibles.slice(0, limite).map((m) => {
            const sel = m.id === elegido;
            return (
              <li key={m.id}>
                <button
                  onClick={() => (tipo === 'piso' ? setPiso(m.id) : setPared(m.id))}
                  aria-pressed={sel}
                  className={`group block w-full overflow-hidden rounded-md border text-left transition-shadow ${sel ? 'border-cobalto-600 ring-2 ring-cobalto-600' : 'border-plano-200 hover:border-plano-300 hover:shadow-sm'}`}
                >
                  <Miniatura material={m} />
                  <div className="p-2">
                    <div className="line-clamp-2 text-[13px] font-medium leading-tight">{m.nombre}</div>
                    <div className="mt-1 flex items-center gap-1.5 text-xs text-plano-500">
                      {m.colorHex && <span className="h-3 w-3 rounded-full border border-plano-300" style={{ backgroundColor: m.colorHex }} aria-label={`Color ${m.colorBase}`} />}
                      {m.formatoCm || etiquetaMedida(m)}
                    </div>
                    {m.precioCaja > 0 && <div className="text-xs text-plano-500">{MONEDA} {precioM2(m).toFixed(0)}/m²</div>}
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
        {lista.visibles.length > limite && (
          <button type="button" className="btn mt-3 w-full" onClick={() => setLimite((actual) => actual + 24)}>
            Mostrar más materiales ({lista.visibles.length - limite} restantes)
          </button>
        )}
      </div>
    </div>
  );
}
