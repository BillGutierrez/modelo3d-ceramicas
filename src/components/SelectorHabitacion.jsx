import { useEffect, useState } from 'react';
import { AREA_PISO_PRESET, PRESETS_POR_AMBIENTE, TIPOS_HABITACION } from '../lib/habitaciones.js';
import { useStore } from '../store/useStore.js';

const numero = (valor) => valor.toLocaleString('es-PE', { maximumFractionDigits: 2 });

function MiniPlano({ preset }) {
  const colores = ['#dbeafe', '#e7e5e4', '#dcfce7'];
  return (
    <svg viewBox="0 0 100 76" className="h-16 w-full rounded bg-plano-50" role="img" aria-label={`Plano de ${preset.nombre}`}>
      <rect x="11" y="9" width="78" height="58" rx="3" fill="#fff" stroke="#64748b" strokeWidth="2" />
      {preset.muebles.map((mueble, index) => {
        const ancho = Math.max(5, Math.min(42, (mueble.ancho / preset.ancho) * 76));
        const alto = Math.max(4, Math.min(32, (mueble.fondo / preset.largo) * 56));
        const x = Math.max(13, Math.min(87 - ancho, 50 + (mueble.x / preset.ancho) * 76 - ancho / 2));
        const y = Math.max(11, Math.min(65 - alto, 38 + (mueble.z / preset.largo) * 56 - alto / 2));
        return <rect key={`${mueble.tipo}-${index}`} x={x} y={y} width={ancho} height={alto} rx="2" fill={colores[index % colores.length]} stroke="#64748b" strokeWidth="1" />;
      })}
      <path d="M47 67h12M53 67v-5" fill="none" stroke="#1f4cbd" strokeWidth="2" />
      <text x="50" y="75" textAnchor="middle" fontSize="5" fill="#64748b">PLANTA</text>
    </svg>
  );
}

export default function SelectorHabitacion() {
  const ambienteActual = useStore((s) => s.ambiente);
  const habitacionId = useStore((s) => s.habitacionId);
  const setAmbiente = useStore((s) => s.setAmbiente);
  const setHabitacion = useStore((s) => s.setHabitacion);
  const [ambiente, setAmbienteLocal] = useState(ambienteActual);
  const presets = PRESETS_POR_AMBIENTE(ambiente);

  useEffect(() => { setAmbienteLocal(ambienteActual); }, [ambienteActual]);

  const elegirAmbiente = (nuevo) => {
    setAmbienteLocal(nuevo);
    setAmbiente(nuevo);
  };

  return (
    <section className="seccion">
      <h3>Habitación predeterminada</h3>
      <p className="mb-2 text-xs text-plano-500">1. Elige el espacio</p>
      <div className="grid grid-cols-2 gap-1.5">
        {TIPOS_HABITACION.map((tipo) => (
          <button key={tipo} type="button" aria-pressed={ambiente === tipo} onClick={() => elegirAmbiente(tipo)}
            className={`rounded-md border px-2 py-1.5 text-xs font-medium ${ambiente === tipo ? 'border-cobalto-600 bg-cobalto-50 text-cobalto-700' : 'border-plano-200 text-plano-700 hover:bg-plano-50'}`}>
            {tipo}
          </button>
        ))}
      </div>
      <p className="mb-2 mt-3 text-xs text-plano-500">2. Elige una medida ({ambiente})</p>
      <div className="grid grid-cols-3 gap-1.5">
        {presets.map((preset) => {
          const seleccionado = habitacionId === preset.id;
          return (
            <button key={preset.id} type="button" aria-pressed={seleccionado} onClick={() => setHabitacion(preset.id)}
              className={`min-w-0 rounded-md border p-1.5 text-left ${seleccionado ? 'border-cobalto-600 ring-1 ring-cobalto-600' : 'border-plano-200 hover:border-plano-400'}`}>
              <MiniPlano preset={preset} />
              <span className="mt-1 block truncate text-[11px] font-semibold">{preset.id} · {preset.nombre}</span>
              <span className="mt-0.5 block text-[10px] leading-snug text-plano-500">
                {numero(preset.largo)} × {numero(preset.ancho)} × {numero(preset.alto)} m
              </span>
              <span className="block text-[10px] font-medium text-cobalto-700">{numero(AREA_PISO_PRESET(preset))} m² piso</span>
            </button>
          );
        })}
      </div>
      <button type="button" aria-pressed={habitacionId === 'personalizado'} onClick={() => setHabitacion('personalizado')}
        className={`mt-2 w-full rounded-md border px-2.5 py-1.5 text-left text-xs font-medium ${habitacionId === 'personalizado' ? 'border-cobalto-600 bg-cobalto-50 text-cobalto-700' : 'border-plano-200 text-plano-700 hover:bg-plano-50'}`}>
        Personalizado · medidas libres
      </button>
    </section>
  );
}
