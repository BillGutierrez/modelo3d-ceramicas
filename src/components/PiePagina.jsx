import { Link } from 'react-router-dom';
import { WHATSAPP_TIENDA } from '../config.js';
import { LOGO_FERRETERIA_URL } from '../lib/branding.js';

const mensajeContacto = encodeURIComponent('Hola, quisiera información sobre los materiales y diseños de E&K Rojitas.');
const urlWhatsApp = `https://wa.me/${WHATSAPP_TIENDA}?text=${mensajeContacto}`;

export default function PiePagina() {
  const anio = new Date().getFullYear();

  return (
    <footer className="site-footer no-print">
      <div className="site-footer-inner">
        <div className="site-footer-brand">
          <div className="site-footer-brand-heading">
            <img src={LOGO_FERRETERIA_URL} alt="" className="site-footer-logo" />
            <div>
              <strong>E&amp;K Rojitas</strong>
              <span>Revestimientos · Diseño de interiores</span>
            </div>
          </div>
          <p>Materiales y propuestas para renovar tus espacios.</p>
        </div>

        <nav className="site-footer-links" aria-label="Enlaces del pie de página">
          <strong>Explora</strong>
          <Link to="/">Diseño</Link>
          <Link to="/catalogo">Catálogo</Link>
          <Link to="/costos">Calculadora y cotización</Link>
        </nav>

        <div className="site-footer-contact">
          <strong>¿Te ayudamos con tu proyecto?</strong>
          <a href={urlWhatsApp} target="_blank" rel="noopener noreferrer">
            WhatsApp · +51 990 782 288
          </a>
          <span>Escríbenos para consultar materiales y renovar tu espacio.</span>
        </div>

        <div className="site-footer-bottom">
          <span>© {anio} E&amp;K Rojitas. Todos los derechos reservados.</span>
          <span>Sitio creado para E&amp;K Rojitas · Visualizador de cerámicas.</span>
        </div>
      </div>
    </footer>
  );
}
