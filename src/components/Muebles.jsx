function Caja({ ancho, alto, fondo, x = 0, y, z = 0, color = '#b9a489', roughness = 0.72 }) {
  return (
    <mesh position={[x, y, z]} castShadow receiveShadow>
      <boxGeometry args={[ancho, alto, fondo]} />
      <meshStandardMaterial color={color} roughness={roughness} />
    </mesh>
  );
}

function Cilindro({ radio, alto, x = 0, y, z = 0, color = '#f1f0eb' }) {
  return (
    <mesh position={[x, y, z]} castShadow receiveShadow>
      <cylinderGeometry args={[radio, radio, alto, 20]} />
      <meshStandardMaterial color={color} roughness={0.28} />
    </mesh>
  );
}

function Mueble({ mueble }) {
  const { tipo, x, z, ancho, fondo, alto } = mueble;
  const madera = '#92765b';
  const blanco = '#eeeae2';
  const piedra = '#d7d2c8';

  if (tipo === 'sofa') {
    return (
      <group position={[x, 0, z]}>
        <Caja ancho={ancho} alto={0.28} fondo={fondo} y={0.3} color="#9b8876" />
        <Caja ancho={ancho} alto={alto * 0.72} fondo={0.2} y={alto * 0.55} z={-fondo * 0.38} color="#b5a28f" />
        {[-1, 1].map((lado) => <Caja key={lado} ancho={0.16} alto={0.48} fondo={fondo} x={lado * (ancho / 2 - 0.08)} y={0.42} color="#8f7965" />)}
      </group>
    );
  }
  if (tipo === 'cama') {
    return (
      <group position={[x, 0, z]}>
        <Caja ancho={ancho} alto={0.25} fondo={fondo} y={0.2} color={madera} />
        <Caja ancho={ancho - 0.06} alto={0.22} fondo={fondo - 0.08} y={0.42} color="#f0eee8" roughness={0.92} />
        {[-1, 1].map((lado) => <Caja key={lado} ancho={ancho * 0.4} alto={0.09} fondo={0.32} x={lado * ancho * 0.24} y={0.58} z={-fondo * 0.32} color="#fffdf8" roughness={0.95} />)}
      </group>
    );
  }
  if (tipo === 'mesa') {
    return (
      <group position={[x, 0, z]}>
        <Caja ancho={ancho} alto={0.08} fondo={fondo} y={alto - 0.04} color={piedra} />
        {[-1, 1].flatMap((a) => [-1, 1].map((b) => (
          <Caja key={`${a}-${b}`} ancho={0.06} alto={alto - 0.08} fondo={0.06} x={a * (ancho / 2 - 0.08)} y={(alto - 0.08) / 2} z={b * (fondo / 2 - 0.08)} color={madera} />
        )))}
      </group>
    );
  }
  if (tipo === 'ducha') {
    return (
      <group position={[x, 0, z]}>
        <Caja ancho={ancho} alto={0.1} fondo={fondo} y={0.05} color="#f5f3ed" />
        <Caja ancho={0.035} alto={alto} fondo={fondo} x={ancho / 2} y={alto / 2} color="#b6c4ca" />
        <Caja ancho={ancho} alto={alto} fondo={0.035} z={-fondo / 2} y={alto / 2} color="#b6c4ca" />
        <Caja ancho={ancho - 0.05} alto={alto - 0.06} fondo={0.012} z={-fondo / 2 + 0.025} y={alto / 2} color="#c6e0e9" roughness={0.18} />
        <Cilindro radio={0.035} alto={0.06} x={ancho * 0.3} y={1.05} z={-fondo * 0.43} color="#9ba6a8" />
      </group>
    );
  }
  if (tipo === 'lavatorio') {
    return (
      <group position={[x, 0, z]}>
        <Caja ancho={ancho} alto={0.72} fondo={fondo} y={0.36} color={madera} />
        <Caja ancho={ancho + 0.06} alto={0.08} fondo={fondo + 0.06} y={0.76} color={piedra} />
        <Cilindro radio={Math.min(ancho, fondo) * 0.22} alto={0.1} y={0.83} color={blanco} />
        <Cilindro radio={0.018} alto={0.22} x={ancho * 0.28} y={0.91} z={-fondo * 0.2} color="#a6a6a0" />
      </group>
    );
  }
  if (tipo === 'inodoro') {
    return (
      <group position={[x, 0, z]}>
        <Cilindro radio={ancho * 0.44} alto={0.36} y={0.18} />
        <Caja ancho={ancho * 0.86} alto={0.12} fondo={fondo * 0.66} y={0.4} color="#faf9f5" />
        <Caja ancho={ancho * 0.82} alto={0.62} fondo={0.16} y={0.42} z={-fondo * 0.36} color="#f1f0eb" />
      </group>
    );
  }
  if (tipo === 'refrigerador') {
    return (
      <group position={[x, 0, z]}>
        <Caja ancho={ancho} alto={alto} fondo={fondo} y={alto / 2} color="#e5e7e7" roughness={0.3} />
        <Caja ancho={0.025} alto={alto * 0.42} fondo={0.025} x={ancho * 0.36} y={alto * 0.72} color="#929a9c" />
        <Caja ancho={0.025} alto={alto * 0.3} fondo={0.025} x={ancho * 0.36} y={alto * 0.22} color="#929a9c" />
      </group>
    );
  }
  if (tipo === 'mueble-cocina' || tipo === 'isla' || tipo === 'mueble-tv' || tipo === 'ropero' || tipo === 'velador') {
    return (
      <group position={[x, 0, z]}>
        <Caja ancho={ancho} alto={alto} fondo={fondo} y={alto / 2} color={tipo === 'ropero' ? '#aa987f' : madera} />
        {tipo !== 'ropero' && <Caja ancho={ancho + 0.04} alto={0.055} fondo={fondo + 0.04} y={alto + 0.025} color={piedra} />}
        {(tipo === 'mueble-cocina' || tipo === 'isla') && (
          <>
            <Caja ancho={ancho * 0.32} alto={0.38} fondo={0.012} x={-ancho * 0.31} y={0.46} z={fondo / 2 + 0.01} color="#c6b59d" />
            <Caja ancho={ancho * 0.32} alto={0.38} fondo={0.012} x={ancho * 0.31} y={0.46} z={fondo / 2 + 0.01} color="#c6b59d" />
          </>
        )}
      </group>
    );
  }
  return null;
}

export default function Muebles({ muebles = [] }) {
  return <group>{muebles.map((mueble, index) => <Mueble key={`${mueble.tipo}-${index}`} mueble={mueble} />)}</group>;
}
