import { NavLink } from 'react-router-dom';
import { LOGO_FERRETERIA_URL } from '../lib/branding.js';

const enlaces = [
  { to: '/', texto: 'Diseño', fin: true },
  { to: '/catalogo', texto: 'Catálogo' },
  { to: '/costos', texto: 'Calculadora' },
];

export default function NavBar() {
  return (
    <header className="site-header no-print flex shrink-0 items-center gap-3 px-4">
      <div className="site-brand flex items-center gap-2.5">
        <img src={LOGO_FERRETERIA_URL} alt="" className="site-brand-logo" />
        <span className="brand-lockup"><strong>E&amp;K Rojitas</strong><small>Revestimientos · Diseño</small></span>
      </div>
      <nav className="site-nav flex h-full items-stretch gap-1" aria-label="Principal">
        {enlaces.map((e) => (
          <NavLink
            key={e.to}
            to={e.to}
            end={e.fin}
            className={({ isActive }) =>
              `site-nav-link flex items-center whitespace-nowrap border-b-2 px-2.5 text-sm font-medium sm:px-3 transition-colors ${
                isActive ? 'is-active' : ''
              }`
            }
          >
            {e.texto}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
