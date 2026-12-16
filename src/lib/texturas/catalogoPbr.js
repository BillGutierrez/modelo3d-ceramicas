import manifest from '../../../assets/texturas/manifest.json';

const imagenes = import.meta.glob('../../../assets/texturas/**/*.jpg', {
  eager: true,
  import: 'default',
  query: '?url',
});

const formatos = {
  madera: { ancho: 20, largo: 120, piezas: 6, precioM2: 118, acabado: 'Mate' },
  marmol: { ancho: 60, largo: 60, piezas: 4, precioM2: 145, acabado: 'Satinado' },
  cemento: { ancho: 60, largo: 60, piezas: 4, precioM2: 96, acabado: 'Mate' },
  piedra: { ancho: 60, largo: 60, piezas: 4, precioM2: 148, acabado: 'Rústico' },
  ceramica: { ancho: 10, largo: 20, piezas: 50, precioM2: 118, acabado: 'Brillante' },
  pintura: { ancho: 60, largo: 60, piezas: 4, precioM2: 72, acabado: 'Mate' },
};

const familiaCatalogo = { ceramica: 'subway', pintura: 'enlucido' };

export const CATALOGO_PBR = manifest.textures.map((textura) => {
  const formato = formatos[textura.family];
  const ruta = `../../../assets/texturas/${textura.files.color}`;
  const imagen = imagenes[ruta];
  if (!formato || !imagen) {
    throw new Error(`No se pudo preparar la textura PBR "${textura.key}" para el catálogo.`);
  }

  const rendimientoM2Caja = (formato.ancho * formato.largo * formato.piezas) / 10000;
  const familia = familiaCatalogo[textura.family] || textura.family;

  return {
    id: `pbr-${textura.key}`,
    codigo: `PBR-${textura.key.toUpperCase()}`,
    nombre: textura.label,
    tipo: 'pared',
    categoria: 'Revestimiento digital',
    marca: 'Colección PBR · precio estimado',
    formatoCm: `${formato.ancho} × ${formato.largo} cm`,
    rendimientoM2Caja,
    precioM2Catalogo: formato.precioM2,
    precioCaja: Math.round(formato.precioM2 * rendimientoM2Caja * 100) / 100,
    precioEstimado: true,
    colorBase: textura.tintHex,
    colorHex: textura.tintHex,
    estilo: familia,
    familia,
    ambientes: ['Sala', 'Baño', 'Cocina', 'Dormitorio'],
    origen: 'pbr',
    pbrTextureKey: textura.key,
    imagen,
    pieza: { ancho: formato.ancho, largo: formato.largo },
    modulo: { cols: 1, filas: 1 },
    piezasPorCaja: formato.piezas,
    acabado: formato.acabado,
    calculo: 'grilla',
    fuente: textura.provider,
    fuenteUrl: textura.sourceUrl,
    licencia: manifest.license,
  };
});
