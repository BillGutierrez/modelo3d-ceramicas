import { useEffect, useMemo, useState } from 'react';
import { calcularInforme } from '../lib/calculos.js';
import {
  calcularTotalesCotizacion,
  crearNumeroCotizacion,
  generarPdfCotizacion,
} from '../lib/cotizacionPdf.js';
import { HABITACIONES } from '../lib/habitaciones.js';
import { useCatalogo, useMaterial } from '../store/useCatalogo.js';
import { useStore } from '../store/useStore.js';
import { WHATSAPP_TIENDA } from '../config.js';

const moneda = (valor) => `S/ ${Number(valor || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const fechaCodigo = (fecha) => `${fecha.getFullYear()}${String(fecha.getMonth() + 1).padStart(2, '0')}${String(fecha.getDate()).padStart(2, '0')}`;

function sumarDias(fecha, dias) {
  const vencimiento = new Date(fecha);
  vencimiento.setDate(vencimiento.getDate() + dias);
  return vencimiento;
}

function numeroWhatsAppInternacional(telefono) {
  const digitos = telefono.replace(/\D/g, '');
  if (digitos.length === 9) return `51${digitos}`;
  return digitos.startsWith('00') ? digitos.slice(2) : digitos;
}

function siguienteFolio(fecha) {
  const clave = `ek-cotizacion-${fechaCodigo(fecha)}`;
  const guardada = localStorage.getItem(clave);
  const ultimaSecuencia = guardada === null ? 0 : Number(guardada);
  if (!Number.isSafeInteger(ultimaSecuencia) || ultimaSecuencia < 0) {
    throw new Error('El contador local de cotizaciones no es válido. Borra el dato de cotización diaria del navegador y vuelve a intentar.');
  }
  const secuencia = ultimaSecuencia + 1;
  if (!Number.isSafeInteger(secuencia)) throw new Error('Se alcanzó el límite del contador diario de cotizaciones.');
  localStorage.setItem(clave, String(secuencia));
  return crearNumeroCotizacion(fecha, secuencia);
}

export default function SeccionCotizacion({ capturar }) {
  const store = useStore();
  const cargando = useCatalogo((state) => state.cargando);
  const piso = useMaterial(store.pisoId);
  const pared = useMaterial(store.paredId);
  const [cliente, setCliente] = useState({ nombre: '', telefono: '', documento: '' });
  const [contactoTienda, setContactoTienda] = useState(WHATSAPP_TIENDA);
  const [vigenciaDias, setVigenciaDias] = useState('7');
  const [preciosIncluyenIgv, setPreciosIncluyenIgv] = useState(false);
  const [generando, setGenerando] = useState(false);
  const [compartiendo, setCompartiendo] = useState(false);
  const [error, setError] = useState('');
  const [avisoWhatsApp, setAvisoWhatsApp] = useState('');
  const [resultado, setResultado] = useState(null);
  const [archivoPdf, setArchivoPdf] = useState(null);

  const informe = useMemo(() => calcularInforme({
    room: store.room, piso, pared, revestidas: store.revestidas, zocalo: store.zocalo, enchape: store.enchape,
    aberturas: store.aberturas, calc: store.calc, junta: store.junta,
  }), [store.room, piso, pared, store.revestidas, store.zocalo, store.enchape, store.aberturas, store.calc, store.junta]);
  const totales = calcularTotalesCotizacion(informe.total, preciosIncluyenIgv);
  const areaPared = informe.superficies.find((superficie) => superficie.tipoSuperficie === 'pared')?.areaNetaM2 || 0;
  const preset = HABITACIONES[store.habitacionId];
  const telefonoWhatsApp = contactoTienda.replace(/\D/g, '');
  const telefonoClienteWhatsApp = numeroWhatsAppInternacional(cliente.telefono);
  const textoWhatsApp = [
    `Hola${cliente.nombre.trim() ? `, ${cliente.nombre.trim()}` : ''}. Esta es la cotización que solicitaste de E&K Rojitas.`,
    `Folio: ${resultado?.folio || 'Cotización de materiales'}.`,
    `Ambiente: ${store.ambiente} · ${preset?.nombre || 'Personalizado'}.`,
    ...informe.superficies.map((superficie) => (
      `${superficie.nombre}: ${superficie.mat.nombre} · ${superficie.cajas} cajas`
    )),
    `Total estimado: ${moneda(totales.total)}.`,
    'Esperamos tu visita y que pronto podamos ayudarte a renovar tu espacio. ¿Podrían confirmar stock y precio vigente?',
  ].join('\n');
  const textoWhatsAppCliente = [
    `Hola${cliente.nombre.trim() ? `, ${cliente.nombre.trim()}` : ''}`,
    '',
    'Te comparto la cotización que preparé para ti:',
    '',
    `*Folio:* ${resultado?.folio || 'Cotización de materiales'}`,
    `*Ambiente:* ${store.ambiente} · ${preset?.nombre || 'Personalizado'}`,
    '',
    '*Materiales:*',
    ...informe.superficies.map((superficie) => (
      `- ${superficie.nombre}: ${superficie.mat.nombre} (${superficie.cajas} cajas)`
    )),
    '',
    `*Total estimado: ${moneda(totales.total)}*`,
    '',
    'El stock y los precios están sujetos a confirmación.',
    '',
    '¡Gracias por confiar en E&K Rojitas!',
  ].join('\n');
  const urlWhatsApp = `https://wa.me/${telefonoWhatsApp}?text=${encodeURIComponent(textoWhatsApp)}`;
  const urlWhatsAppCliente = `https://wa.me/${telefonoClienteWhatsApp}?text=${encodeURIComponent(textoWhatsAppCliente)}`;

  useEffect(() => {
    setResultado(null);
    setArchivoPdf(null);
    setAvisoWhatsApp('');
  }, [cliente, contactoTienda, informe, preciosIncluyenIgv, store.ambiente, store.habitacionId, vigenciaDias]);

  const cambiarCliente = (campo, valor) => {
    setCliente((actual) => ({ ...actual, [campo]: valor }));
  };

  const generar = async (event) => {
    event.preventDefault();
    setError('');
    setAvisoWhatsApp('');
    setResultado(null);
    setArchivoPdf(null);
    if (!cliente.nombre.trim() || !cliente.telefono.trim()) {
      setError('Completa el nombre y el teléfono del cliente para generar la cotización.');
      return;
    }
    if (!Number.isInteger(Number(vigenciaDias)) || Number(vigenciaDias) < 1 || Number(vigenciaDias) > 365) {
      setError('La vigencia debe ser un número entero entre 1 y 365 días.');
      return;
    }
    if (!piso || !pared) {
      setError('Espera a que el catálogo termine de cargar para incluir los materiales seleccionados.');
      return;
    }
    if (informe.superficies.length === 0) {
      setError('El cálculo no tiene superficies con material. Selecciona un piso y revisa el revestimiento de las paredes.');
      return;
    }

    setGenerando(true);
    try {
      const capturaModelo = capturar ? capturar() : store.captura;
      const fechaEmision = new Date();
      const dias = Number(vigenciaDias);
      const folio = siguienteFolio(fechaEmision);
      const pdf = await generarPdfCotizacion({
        cliente,
        contactoTienda,
        folio,
        fecha: fechaEmision,
        vigencia: sumarDias(fechaEmision, dias),
        vigenciaDias: dias,
        ambiente: store.ambiente,
        nombrePreset: preset?.nombre || 'Personalizado',
        room: store.room,
        informe,
        captura: capturaModelo,
        piso,
        pared,
        preciosIncluyenIgv,
      });
      setArchivoPdf(pdf.blob);
      setResultado({ folio: pdf.folio, archivo: pdf.archivo, paginas: pdf.paginas });
    } catch (generacionError) {
      setError(generacionError.message || 'No se pudo generar la cotización PDF.');
    } finally {
      setGenerando(false);
    }
  };

  const descargarPdf = () => {
    if (!archivoPdf || !resultado) return;
    const url = URL.createObjectURL(archivoPdf);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = resultado.archivo;
    enlace.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const compartirWhatsApp = async () => {
    setError('');
    setAvisoWhatsApp('');
    if (!archivoPdf || !resultado) {
      setError('Primero prepara la cotización PDF.');
      return;
    }
    if (telefonoWhatsApp.length < 8 || telefonoWhatsApp.length > 15) {
      setError('Ingresa el número de WhatsApp de destino con código de país.');
      return;
    }

    if (
      typeof navigator.share === 'function'
      && typeof navigator.canShare === 'function'
      && typeof File !== 'undefined'
    ) {
      const archivo = new File([archivoPdf], resultado.archivo, { type: 'application/pdf' });
      let puedeCompartirArchivo = false;
      try {
        puedeCompartirArchivo = navigator.canShare({ files: [archivo] });
      } catch (errorCompatibilidad) {
        if (errorCompatibilidad.name !== 'TypeError') {
          setError(`No se pudo comprobar si este navegador comparte archivos: ${errorCompatibilidad.message || 'inténtalo de nuevo.'}`);
          return;
        }
      }
      if (puedeCompartirArchivo) {
        setCompartiendo(true);
        try {
          await navigator.share({
            files: [archivo],
            title: `Cotización ${resultado.folio} · E&K Rojitas`,
            text: textoWhatsApp,
          });
          setAvisoWhatsApp('Se abrió el menú para compartir. Elige WhatsApp y confirma el envío.');
        } catch (errorCompartir) {
          if (errorCompartir.name !== 'AbortError') {
            setError(`No se pudo compartir el archivo: ${errorCompartir.message || 'inténtalo de nuevo.'}`);
          }
        } finally {
          setCompartiendo(false);
        }
        return;
      }
    }

    descargarPdf();
    window.open(urlWhatsApp, '_blank', 'noopener,noreferrer');
    setAvisoWhatsApp('Descargamos el PDF y abrimos WhatsApp con el mensaje listo. Adjunta el archivo descargado antes de enviarlo.');
  };

  const abrirChatCliente = () => {
    setError('');
    setAvisoWhatsApp('');
    if (!archivoPdf || !resultado) {
      setError('Primero prepara la cotización PDF.');
      return;
    }
    if (telefonoClienteWhatsApp.length < 8 || telefonoClienteWhatsApp.length > 15) {
      setError('Ingresa un teléfono válido del cliente con código de país. Para Perú, puedes ingresar los 9 dígitos locales.');
      return;
    }

    descargarPdf();
    window.open(urlWhatsAppCliente, '_blank', 'noopener,noreferrer');
    setAvisoWhatsApp('Descargamos el PDF y abrimos el chat del cliente. Adjunta el archivo descargado antes de enviarlo.');
  };

  return (
    <div className="quote-layout">
      <form className="quote-form" onSubmit={generar}>
        <div className="quote-fields">
          <label className="quote-field">
            <span>Nombre del cliente</span>
            <input className="campo" autoComplete="name" required maxLength={100} value={cliente.nombre} onChange={(event) => cambiarCliente('nombre', event.target.value)} />
          </label>
          <label className="quote-field">
            <span>Teléfono del cliente</span>
            <input className="campo" type="tel" autoComplete="tel" required maxLength={30} value={cliente.telefono} onChange={(event) => cambiarCliente('telefono', event.target.value)} />
          </label>
          <label className="quote-field">
            <span>DNI / RUC <small>Opcional</small></span>
            <input className="campo" inputMode="numeric" maxLength={20} value={cliente.documento} onChange={(event) => cambiarCliente('documento', event.target.value)} />
          </label>
          <label className="quote-field">
            <span>WhatsApp de destino alternativo <small>Para navegadores que no comparten archivos</small></span>
            <input className="campo" type="tel" autoComplete="tel" maxLength={30} value={contactoTienda} onChange={(event) => setContactoTienda(event.target.value)} />
          </label>
          <label className="quote-field">
            <span>Vigencia de la cotización · días</span>
            <input className="campo" type="number" min="1" max="365" step="1" required value={vigenciaDias} onChange={(event) => setVigenciaDias(event.target.value)} />
          </label>
        </div>
        <label className="quote-switch">
          <input type="checkbox" checked={preciosIncluyenIgv} onChange={(event) => setPreciosIncluyenIgv(event.target.checked)} />
          <span>Los precios por caja ya incluyen IGV (18 %)</span>
        </label>
        <p className="quote-tax-note">
          Por defecto se asume que los precios no incluyen IGV. El PDF mostrará claramente la opción elegida.
        </p>
        <div className="quote-live-summary">
          <div><span>Área de piso</span><strong>{informe.areaPisoM2.toFixed(2)} m²</strong></div>
          <div><span>Pared revestida neta</span><strong>{areaPared.toFixed(2)} m²</strong></div>
          <div><span>Costo de materiales</span><strong>{moneda(informe.total)}</strong></div>
          <div><span>{preciosIncluyenIgv ? 'Total (IGV incluido)' : 'Total con IGV'}</span><strong>{moneda(totales.total)}</strong></div>
        </div>
        <div className="quote-lines">
          {informe.superficies.map((superficie) => (
            <div key={superficie.nombre}>
              <span>{superficie.nombre} · {superficie.mat.nombre}</span>
              <strong>{superficie.areaNetaM2.toFixed(2)} m² · {superficie.cajas} cajas · {moneda(superficie.costo)}</strong>
            </div>
          ))}
        </div>
        {error && <p className="quote-error" role="alert">{error}</p>}
        {resultado && <p className="quote-success" role="status">PDF generado: {resultado.folio} · {resultado.paginas} página(s).</p>}
        <div className="quote-actions">
          <button type="submit" className="btn btn-primario" disabled={generando || cargando}>
            {generando ? 'Preparando PDF…' : 'Preparar cotización PDF'}
          </button>
          {resultado && archivoPdf && (
            <>
              <button type="button" className="btn" onClick={descargarPdf}>Descargar PDF</button>
              <button
                type="button"
                className="btn btn-whatsapp"
                onClick={compartirWhatsApp}
                disabled={compartiendo}
              >
                {compartiendo ? 'Abriendo compartir…' : 'Compartir PDF (elegir destinatario)'}
              </button>
              <button type="button" className="btn" onClick={abrirChatCliente}>
                Abrir chat del cliente
              </button>
            </>
          )}
        </div>
        {avisoWhatsApp && <p className="quote-success" role="status">{avisoWhatsApp}</p>}
        <p className="quote-disclaimer">
          Compartir PDF lo adjunta, pero debes elegir el destinatario en WhatsApp. «Abrir chat del cliente» usa el teléfono indicado (a números peruanos de 9 dígitos se les antepone +51), descarga el PDF y requiere adjuntarlo manualmente. El PDF se crea en este navegador.
        </p>
        {resultado && <p className="quote-filename">Archivo: {resultado.archivo}</p>}
      </form>

      <aside className="quote-side-note">
        <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-cobalto-700">Incluido en el documento</div>
        <ul>
          <li>Identificador consecutivo y vigencia configurable.</li>
          <li>Datos del cliente, habitación y superficies actuales.</li>
          <li>Captura del modelo 3D y paleta de los materiales.</li>
          <li>Rendimiento, merma, cajas, precio por caja y subtotales.</li>
          <li>Resumen de IGV y total calculado a partir del informe actual.</li>
        </ul>
        <p>La cotización refleja el mismo número de cajas y subtotales de la calculadora. Los datos permanecen en el navegador; el PDF se crea localmente.</p>
      </aside>
    </div>
  );
}
