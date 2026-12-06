const SEPARACION_MINIMA = 0.05;
const MARGEN_PARED = 0.05;
const TOLERANCIA = 0.000001;
const MEDIDAS_MUEBLES = {
  sofa: { ancho: 2.10, fondo: 0.764, alto: 0.808 },
  'mesa-centro': { ancho: 0.95, fondo: 0.55, alto: 0.42 },
  'mesa-lateral': { ancho: 0.42, fondo: 0.42, alto: 0.50 },
  'mueble-tv': { ancho: 1.45, fondo: 0.38, alto: 1.30 },
  planta: { ancho: 0.40, fondo: 0.40, alto: 1.45 },
  'lampara-pie': { ancho: 0.30, fondo: 0.30, alto: 1.70 },
  butaca: { ancho: 0.88, fondo: 0.88, alto: 0.82 },
  silla: { ancho: 0.46, fondo: 0.46, alto: 0.82 },
  cama: { ancho: 1.327, fondo: 2.00, alto: 0.731 },
  velador: { ancho: 0.42, fondo: 0.42, alto: 0.365 },
  ropero: { ancho: 1.069, fondo: 0.599, alto: 2.05 },
  escritorio: { ancho: 1.10, fondo: 0.55, alto: 0.75 },
  comoda: { ancho: 0.95, fondo: 0.42, alto: 0.85 },
  ducha: { ancho: 0.70, fondo: 0.78, alto: 2.10 },
  banera: { ancho: 0.75, fondo: 1.819, alto: 0.588 },
  lavatorio: { ancho: 0.60, fondo: 0.352, alto: 0.625 },
  inodoro: { ancho: 0.478, fondo: 0.676, alto: 0.76 },
  'mueble-bano': { ancho: 0.42, fondo: 0.38, alto: 1.55 },
  'mueble-cocina': { ancho: 1.10, fondo: 0.62, alto: 0.90 },
  refrigerador: { ancho: 0.714, fondo: 0.716, alto: 1.82 },
  mesa: { ancho: 0.95, fondo: 0.72, alto: 0.75 },
  isla: { ancho: 1.40, fondo: 0.75, alto: 0.90 },
  taburete: { ancho: 0.35, fondo: 0.35, alto: 0.68 },
};

function huella(mueble) {
  const coseno = Math.abs(Math.cos(mueble.rotacion || 0));
  const seno = Math.abs(Math.sin(mueble.rotacion || 0));
  const ancho = coseno * mueble.ancho + seno * mueble.fondo;
  const fondo = seno * mueble.ancho + coseno * mueble.fondo;
  return {
    minX: mueble.x - ancho / 2,
    maxX: mueble.x + ancho / 2,
    minZ: mueble.z - fondo / 2,
    maxZ: mueble.z + fondo / 2,
  };
}

function cabeEnHabitacion(mueble, ancho, largo) {
  const caja = huella(mueble);
  return caja.minX >= -ancho / 2 + MARGEN_PARED - TOLERANCIA
    && caja.maxX <= ancho / 2 - MARGEN_PARED + TOLERANCIA
    && caja.minZ >= -largo / 2 + MARGEN_PARED - TOLERANCIA
    && caja.maxZ <= largo / 2 - MARGEN_PARED + TOLERANCIA;
}

function seTocan(a, b) {
  const cajaA = huella(a);
  const cajaB = huella(b);
  const separacionX = Math.max(0, cajaB.minX - cajaA.maxX, cajaA.minX - cajaB.maxX);
  const separacionZ = Math.max(0, cajaB.minZ - cajaA.maxZ, cajaA.minZ - cajaB.maxZ);
  return separacionX < SEPARACION_MINIMA - TOLERANCIA
    && separacionZ < SEPARACION_MINIMA - TOLERANCIA;
}

export function crearMuebles(ambiente, ancho, largo, ventana, offsetVentana = 0) {
  const muebles = [];
  const agregar = (tipo, posiciones) => {
    const medidas = MEDIDAS_MUEBLES[tipo] || {};
    for (const posicion of posiciones) {
      const mueble = { tipo, ...medidas, ...posicion };
      if (!cabeEnHabitacion(mueble, ancho, largo)) continue;
      if (muebles.some((otro) => seTocan(mueble, otro))) continue;
      muebles.push(mueble);
      return true;
    }
    return false;
  };
  const agregarCortina = () => {
    if (!ventana || !['Sala', 'Dormitorio'].includes(ambiente)) return;
    agregar('cortina', [{
      x: offsetVentana,
      z: -largo / 2 + 0.07,
      ancho: ventana.ancho + 0.18,
      fondo: 0.04,
      alto: ventana.alto + 0.12,
    }]);
  };

  if (ambiente === 'Sala') {
    const sofaX = ancho / 2 - MARGEN_PARED - MEDIDAS_MUEBLES.sofa.fondo / 2;
    const tvX = -ancho / 2 + MARGEN_PARED + MEDIDAS_MUEBLES['mueble-tv'].fondo / 2;
    agregar('sofa', [{ x: sofaX, z: 0, rotacion: -Math.PI / 2 }]);
    agregar('mueble-tv', [{ x: tvX, z: 0, rotacion: Math.PI / 2 }]);
    agregar('mesa-centro', [{ x: 0, z: 0 }]);
    agregar('lampara-pie', [{
      x: sofaX,
      z: MEDIDAS_MUEBLES.sofa.ancho / 2 + MEDIDAS_MUEBLES['lampara-pie'].fondo / 2 + SEPARACION_MINIMA,
    }]);
    agregar('planta', [{
      x: -ancho / 2 + MARGEN_PARED + MEDIDAS_MUEBLES.planta.ancho / 2,
      z: -largo / 2 + MARGEN_PARED + MEDIDAS_MUEBLES.planta.fondo / 2,
    }]);
    if (ancho * largo >= 14) {
      agregar('butaca', [{
        x: 0,
        z: largo / 2 - MARGEN_PARED - MEDIDAS_MUEBLES.butaca.fondo / 2 - 0.16,
        rotacion: Math.PI,
      }]);
      agregar('mesa-lateral', [{
        x: sofaX - MEDIDAS_MUEBLES.sofa.fondo / 2 - SEPARACION_MINIMA
          - MEDIDAS_MUEBLES['mesa-lateral'].ancho / 2,
        z: 0,
      }]);
    }
    if (ancho * largo >= 24) {
      agregar('butaca', [{
        x: 0,
        z: -largo / 2 + MARGEN_PARED + MEDIDAS_MUEBLES.butaca.fondo / 2 + 0.25,
      }]);
    }
    agregarCortina();
    return muebles;
  }

  if (ambiente === 'Baño') {
    const banera = ancho * largo >= 8;
    const zonaAgua = banera ? 'banera' : 'ducha';
    const medidasAgua = MEDIDAS_MUEBLES[zonaAgua];
    const lavatorioX = ancho / 2 - MARGEN_PARED - MEDIDAS_MUEBLES.lavatorio.fondo / 2;
    const inodoroX = ancho / 2 - MARGEN_PARED - MEDIDAS_MUEBLES.inodoro.fondo / 2;
    agregar(zonaAgua, [{
      x: -ancho / 2 + MARGEN_PARED + medidasAgua.ancho / 2,
      z: -largo / 2 + MARGEN_PARED + medidasAgua.fondo / 2,
    }]);
    agregar('lavatorio', [{
      x: lavatorioX,
      z: -largo / 2 + MARGEN_PARED + MEDIDAS_MUEBLES.lavatorio.ancho / 2,
      rotacion: -Math.PI / 2,
    }]);
    agregar('inodoro', [{
      x: inodoroX,
      z: largo / 2 - MARGEN_PARED - MEDIDAS_MUEBLES.inodoro.ancho / 2,
      rotacion: -Math.PI / 2,
    }]);
    if (ancho * largo >= 4) {
      const muebleBano = MEDIDAS_MUEBLES['mueble-bano'];
      agregar('mueble-bano', [{
        x: ancho / 2 - MARGEN_PARED - muebleBano.fondo / 2,
        z: 0,
        rotacion: -Math.PI / 2,
      }]);
    }
    if (ancho * largo >= 8) {
      agregar('planta', [{
        x: -ancho / 2 + MARGEN_PARED + MEDIDAS_MUEBLES.planta.ancho / 2,
        z: 0.50,
      }]);
    }
    return muebles;
  }

  if (ambiente === 'Cocina') {
    const medidasBase = MEDIDAS_MUEBLES['mueble-cocina'];
    const medidasRefri = MEDIDAS_MUEBLES.refrigerador;
    const zFondo = -largo / 2 + MARGEN_PARED + medidasBase.fondo / 2;
    const anchoUtil = ancho - MARGEN_PARED * 2;
    const maxModulos = Math.max(1, Math.min(3, Math.floor(
      (anchoUtil + SEPARACION_MINIMA + TOLERANCIA) / (medidasBase.ancho + SEPARACION_MINIMA),
    )));
    const tieneIsla = ancho * largo >= 12 && ancho >= 3.4 && largo >= 2.8;
    const islaCompacta = tieneIsla && ancho < 3.8;
    const cantidadModulos = ancho * largo < 7 ? 1 : Math.min(maxModulos, islaCompacta ? 2 : maxModulos);
    const inicioFila = -ancho / 2 + MARGEN_PARED;
    const agregarModulo = (x, z, equipamiento) => {
      const ventanaMin = offsetVentana - (ventana?.ancho || 0) / 2;
      const ventanaMax = offsetVentana + (ventana?.ancho || 0) / 2;
      const moduloMin = x - medidasBase.ancho / 2;
      const moduloMax = x + medidasBase.ancho / 2;
      const cruceVentana = Math.max(0, Math.min(ventanaMax, moduloMax) - Math.max(ventanaMin, moduloMin));
      return agregar('mueble-cocina', [{
        x,
        z,
        equipamiento,
        aereo: cruceVentana < 0.12,
      }]);
    };

    if (cantidadModulos === 1) {
      const xRefri = inicioFila + medidasRefri.ancho / 2;
      const xModulo = inicioFila + medidasRefri.ancho + SEPARACION_MINIMA + medidasBase.ancho / 2;
      const zRefri = -largo / 2 + MARGEN_PARED + medidasRefri.fondo / 2;
      agregar('refrigerador', [{ x: xRefri, z: zRefri }]);
      agregar('mueble-cocina', [{ x: xModulo, z: zFondo, equipamiento: 'compacto', aereo: false }]);
    } else if (islaCompacta) {
      const zRefri = -largo / 2 + MARGEN_PARED + medidasRefri.fondo / 2;
      const xRefri = inicioFila + medidasRefri.ancho / 2;
      const inicioModulos = inicioFila + medidasRefri.ancho + SEPARACION_MINIMA + medidasBase.ancho / 2;
      agregar('refrigerador', [{ x: xRefri, z: zRefri }]);
      agregarModulo(inicioModulos, zFondo, 'coccion');
      agregarModulo(inicioModulos + medidasBase.ancho + SEPARACION_MINIMA, zFondo, 'fregadero');
    } else {
      const equipamientos = cantidadModulos === 2
        ? ['coccion', 'fregadero']
        : ['coccion', 'preparacion', 'fregadero'];

      for (let indice = 0; indice < cantidadModulos; indice += 1) {
        const x = inicioFila + medidasBase.ancho / 2
          + indice * (medidasBase.ancho + SEPARACION_MINIMA);
        agregarModulo(x, zFondo, equipamientos[indice]);
      }

      const xRefriIzquierda = -ancho / 2 + MARGEN_PARED + medidasRefri.fondo / 2;
      const xRefriDerecha = ancho / 2 - MARGEN_PARED - medidasRefri.fondo / 2;
      const zRefri = cantidadModulos === 2
        ? Math.min(0.75, largo / 2 - MARGEN_PARED - medidasRefri.ancho / 2)
        : 0;
      agregar('refrigerador', [
        { x: xRefriIzquierda, z: zRefri, rotacion: Math.PI / 2 },
        { x: xRefriDerecha, z: 0, rotacion: -Math.PI / 2 },
      ]);

      if (cantidadModulos === 2 || !tieneIsla) {
        const xRetorno = -ancho / 2 + MARGEN_PARED + medidasBase.fondo / 2;
        const zRetorno = zFondo + medidasBase.fondo / 2
          + SEPARACION_MINIMA + 0.001 + medidasBase.ancho / 2;
        agregar('mueble-cocina', [{
          x: xRetorno,
          z: zRetorno,
          rotacion: Math.PI / 2,
          equipamiento: 'preparacion',
          aereo: true,
        }]);
      }

    }

    if (tieneIsla) {
      const islaX = 0;
      const islaZ = Math.min(0.35, largo / 2 - MARGEN_PARED
        - MEDIDAS_MUEBLES.isla.fondo / 2
        - SEPARACION_MINIMA - MEDIDAS_MUEBLES.taburete.fondo);
      agregar('isla', [{ x: islaX, z: islaZ }]);
      const tabureteZ = islaZ + MEDIDAS_MUEBLES.isla.fondo / 2
        + SEPARACION_MINIMA + MEDIDAS_MUEBLES.taburete.fondo / 2;
      agregar('taburete', [{ x: islaX - 0.20, z: tabureteZ }]);
      agregar('taburete', [{ x: islaX + 0.20, z: tabureteZ }]);
    }
    return muebles;
  }

  const camaX = 0;
  const camaZ = -largo / 2 + 0.15 + MEDIDAS_MUEBLES.cama.fondo / 2;
  const veladorX = MEDIDAS_MUEBLES.cama.ancho / 2
    + SEPARACION_MINIMA
    + MEDIDAS_MUEBLES.velador.ancho / 2;
  const veladorZ = camaZ - MEDIDAS_MUEBLES.cama.fondo / 2 + 0.30;
  const roperoX = -ancho / 2 + MARGEN_PARED + MEDIDAS_MUEBLES.ropero.fondo / 2;
  agregar('cama', [{ x: camaX, z: camaZ }]);
  agregar('ropero', [{ x: roperoX, z: 0.20, rotacion: Math.PI / 2 }]);
  agregar('velador', [
    { x: -veladorX, z: veladorZ },
    { x: -veladorX, z: camaZ + MEDIDAS_MUEBLES.cama.fondo / 2 - MEDIDAS_MUEBLES.velador.fondo / 2 - 0.10 },
  ]);
  agregar('velador', [{ x: veladorX, z: veladorZ }]);
  if (ancho * largo >= 10 && ancho * largo < 12) {
    agregar('silla', [{
      x: ancho / 2 - MARGEN_PARED - MEDIDAS_MUEBLES.silla.ancho / 2,
      z: largo / 2 - MARGEN_PARED - MEDIDAS_MUEBLES.silla.fondo / 2,
    }]);
  }
  if (ancho * largo >= 12) {
    const escritorio = MEDIDAS_MUEBLES.escritorio;
    const escritorioX = ancho / 2 - MARGEN_PARED - escritorio.fondo / 2;
    const escritorioZ = largo / 2 - MARGEN_PARED - escritorio.ancho / 2 - 0.35;
    agregar('escritorio', [{ x: escritorioX, z: escritorioZ, rotacion: -Math.PI / 2 }]);
    agregar('silla', [{
      x: escritorioX - escritorio.fondo / 2 - SEPARACION_MINIMA - MEDIDAS_MUEBLES.silla.ancho / 2,
      z: escritorioZ,
      rotacion: Math.PI / 2,
    }]);
  }
  if (ancho * largo >= 18) {
    agregar('comoda', [{
      x: 0,
      z: largo / 2 - MARGEN_PARED - MEDIDAS_MUEBLES.comoda.fondo / 2,
    }]);
  }
  agregarCortina();
  return muebles;
}

const definiciones = [
  { id: 'S1', ambiente: 'Sala', nombre: 'Compacta', largo: 3.5, ancho: 3, alto: 2.5, ventana: { ancho: 1.4, alto: 1.1, alzado: 0.9 }, alturaRevestimiento: 1.2, revestidas: true },
  { id: 'S2', ambiente: 'Sala', nombre: 'Estándar', largo: 4.5, ancho: 3.8, alto: 2.6, ventana: { ancho: 1.8, alto: 1.2, alzado: 0.9 }, alturaRevestimiento: 1.2, revestidas: true },
  { id: 'S3', ambiente: 'Sala', nombre: 'Amplia', largo: 6, ancho: 4.5, alto: 2.7, ventana: { ancho: 2.2, alto: 1.4, alzado: 0.85 }, alturaRevestimiento: 1.2, revestidas: true },
  { id: 'B1', ambiente: 'Baño', nombre: 'Baño de visita', largo: 1.6, ancho: 1.5, alto: 2.4, ventana: { ancho: 0.45, alto: 0.55, alzado: 1.55 }, alturaRevestimiento: 2.1, revestidas: true },
  { id: 'B2', ambiente: 'Baño', nombre: 'Baño completo', largo: 2.4, ancho: 1.8, alto: 2.4, ventana: { ancho: 0.6, alto: 0.6, alzado: 1.5 }, alturaRevestimiento: 2.1, revestidas: true },
  { id: 'B3', ambiente: 'Baño', nombre: 'Baño principal', largo: 3.6, ancho: 2.4, alto: 2.6, ventana: { ancho: 0.8, alto: 0.7, alzado: 1.55 }, alturaRevestimiento: 2.6, revestimientoCompleto: true, revestidas: true },
  { id: 'C1', ambiente: 'Cocina', nombre: 'Kitchenette', largo: 2.4, ancho: 2, alto: 2.5, ventana: { ancho: 0.9, alto: 0.9, alzado: 1.05 }, alturaRevestimiento: 0.6, revestidas: true },
  { id: 'C2', ambiente: 'Cocina', nombre: 'Cocina en L', largo: 3.2, ancho: 2.8, alto: 2.5, ventana: { ancho: 1.2, alto: 1, alzado: 1 }, alturaRevestimiento: 0.6, revestidas: true },
  { id: 'C3', ambiente: 'Cocina', nombre: 'Cocina amplia con isla', largo: 4.5, ancho: 3.5, alto: 2.6, ventana: { ancho: 1.6, alto: 1.1, alzado: 0.95 }, alturaRevestimiento: 0.6, revestidas: true },
  { id: 'D1', ambiente: 'Dormitorio', nombre: 'Secundario', largo: 3, ancho: 2.8, alto: 2.5, ventana: { ancho: 1.2, alto: 1, alzado: 0.9 }, alturaRevestimiento: 1.2, revestidas: true },
  { id: 'D2', ambiente: 'Dormitorio', nombre: 'Matrimonial', largo: 4, ancho: 3.5, alto: 2.6, ventana: { ancho: 1.6, alto: 1.2, alzado: 0.9 }, alturaRevestimiento: 1.2, revestidas: true },
  { id: 'D3', ambiente: 'Dormitorio', nombre: 'Principal', largo: 5, ancho: 4, alto: 2.7, ventana: { ancho: 1.8, alto: 1.3, alzado: 0.9 }, alturaRevestimiento: 1.2, revestidas: true },
];

export const HABITACIONES = Object.fromEntries(definiciones.map((preset) => {
  return [preset.id, {
    ...preset,
    puertas: [{ tipo: 'puerta', pared: 'frente', ancho: 0.9, alto: 2.1, alzado: 0, cantidad: 1, offset: -preset.ancho * 0.28 }],
    ventanas: [{ tipo: 'ventana', pared: 'fondo', ...preset.ventana, cantidad: 1, offset: preset.ancho * 0.18 }],
    muebles: crearMuebles(preset.ambiente, preset.ancho, preset.largo),
    revestidas: Object.fromEntries(['fondo', 'izquierda', 'derecha', 'frente'].map((pared) => [
      pared,
      Boolean(preset.revestidas),
    ])),
  }];
}));

export const TIPOS_HABITACION = ['Sala', 'Baño', 'Cocina', 'Dormitorio'];
export const PRESETS_POR_AMBIENTE = (ambiente) => Object.values(HABITACIONES).filter((preset) => preset.ambiente === ambiente);
export const AREA_PISO_PRESET = (preset) => preset.largo * preset.ancho;
