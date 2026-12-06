import manifest from '../../../assets/texturas/manifest.json';

const urls = import.meta.glob('../../../assets/texturas/**/*.jpg', {
  eager: true,
  import: 'default',
  query: '?url',
});

const familias = {
  madera: 'madera',
  marmol: 'marmol',
  cemento: 'cemento',
  piedra: 'piedra',
};

function colorRgb(value) {
  const match = /^#?([\da-f]{6})$/i.exec(String(value || ''));
  if (!match) return [255, 255, 255];
  return [0, 2, 4].map((index) => parseInt(match[1].slice(index, index + 2), 16));
}

function nearestTexture(textures, colorHex) {
  const target = colorRgb(colorHex);
  return textures.reduce((closest, candidate) => {
    const color = colorRgb(candidate.tintHex);
    const distance = color.reduce((sum, channel, index) => sum + ((channel - target[index]) ** 2), 0);
    return !closest || distance < closest.distance ? { texture: candidate, distance } : closest;
  }, null)?.texture;
}

export function perfilPbr(material, familyOverride) {
  const esLiso = material?.familia === 'liso' || material?.estilo === 'Liso/Diseño';
  const family = familyOverride
    || (esLiso ? (material?.tipo === 'pared' ? 'ceramica' : 'cemento') : null)
    || familias[material?.familia]
    || familias[material?.estilo];
  const candidates = manifest.textures.filter((texture) => texture.family === family);
  const selected = nearestTexture(candidates, material?.colorHex);
  if (!selected) return null;

  const mapUrl = (file) => urls[`../../../assets/texturas/${file}`];
  const color = mapUrl(selected.files.color);
  const normal = mapUrl(selected.files.normal);
  const roughness = mapUrl(selected.files.roughness);
  if (!color || !normal || !roughness) return null;
  return { ...selected, maps: { color, normal, roughness } };
}
