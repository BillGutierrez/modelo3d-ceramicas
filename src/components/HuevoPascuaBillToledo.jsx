import { useEffect } from 'react';
import { useHuevoPascua } from '../store/useHuevoPascua.js';

export default function HuevoPascuaBillToledo() {
  const visible = useHuevoPascua((estado) => estado.visible);
  const animacion = useHuevoPascua((estado) => estado.animacion);
  const ocultar = useHuevoPascua((estado) => estado.ocultar);

  useEffect(() => {
    if (!visible) return undefined;
    const temporizador = setTimeout(ocultar, 3400);
    return () => clearTimeout(temporizador);
  }, [visible, animacion, ocultar]);

  if (!visible) return null;

  return (
    <div key={animacion} className="bill-toledo-easter-egg" aria-hidden="true">
      <svg viewBox="0 0 100 100" className="bill-toledo-heart">
        <path
          className="bill-toledo-heart-fill"
          d="M50 24 C50 2 7 6 7 34 C7 58 31 79 50 96 C69 79 93 58 93 34 C93 6 50 2 50 24Z"
        />
        <path
          className="bill-toledo-heart-line"
          pathLength="1"
          d="M50 24 C50 2 7 6 7 34 C7 58 31 79 50 96"
        />
        <path
          className="bill-toledo-heart-line bill-toledo-heart-line-right"
          pathLength="1"
          d="M50 24 C50 2 93 6 93 34 C93 58 69 79 50 96"
        />
      </svg>
    </div>
  );
}
