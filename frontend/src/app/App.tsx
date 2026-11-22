import { Dumbbell, LayoutGrid, Library, Moon, Settings, Sun, TrendingUp } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { NavContext, Tab, TAB_TITLES, useNav, useNavState } from './nav';
import { ICON } from './components/ui';
import { initials, topbarDate } from './lib/format';
import { Inicio } from './screens/Inicio';
import { Entrenos } from './screens/Entrenos';
import { SesionDetalle } from './screens/SesionDetalle';
import { Ejercicios } from './screens/Ejercicios';
import { EjercicioDetalle } from './screens/EjercicioDetalle';
import { Progreso } from './screens/Progreso';
import { RegistrarSesion } from './modals/RegistrarSesion';
import { NuevoEjercicio } from './modals/NuevoEjercicio';
import { Ajustes } from './modals/Ajustes';
import { CalendarioAnual } from './modals/CalendarioAnual';
import { RegistrarPeso } from './modals/RegistrarPeso';

const NAV_ITEMS: { key: Tab; icon: typeof LayoutGrid; short: string }[] = [
  { key: 'inicio', icon: LayoutGrid, short: 'Inicio' },
  { key: 'entrenos', icon: Dumbbell, short: 'Entrenos' },
  { key: 'ejercicios', icon: Library, short: 'Ejercicios' },
  { key: 'progreso', icon: TrendingUp, short: 'Progreso' },
];

function Sidebar() {
  const nav = useNav();
  const { profile } = useApp();
  const since = profile.memberSince ? new Date(profile.memberSince).getFullYear() : null;
  return (
    <aside className="sidebar">
      <div className="logo"><div className="logo-mark" /><span className="logo-text">Training App</span></div>
      <nav className="nav">
        {NAV_ITEMS.map(({ key, icon: Icon }) => (
          <button key={key} className={`nav-item${nav.tab === key ? ' active' : ''}`} onClick={() => nav.goTab(key)}
            aria-current={nav.tab === key ? 'page' : undefined}>
            <Icon size={18} {...ICON} /><span>{TAB_TITLES[key]}</span>
          </button>
        ))}
      </nav>
      <div className="side-foot">
        <button className="profile-chip" onClick={() => nav.openModal('ajustes')} title="Ajustes">
          <div className="avatar">{initials(profile.name)}</div>
          <div className="who">
            <b>{profile.name || 'Tu perfil'}</b>
            <span>{since ? `Socio desde ${since}` : 'Añade tu nombre en Ajustes'}</span>
          </div>
        </button>
      </div>
    </aside>
  );
}

function Topbar() {
  const nav = useNav();
  const { theme, setTheme } = useApp();
  return (
    <header className="topbar">
      <span className="topbar-date">{topbarDate(new Date())}</span>
      <div className="theme-toggle">
        <button className={theme === 'claro' ? 'on' : ''} onClick={() => setTheme('claro')} title="Tema claro" aria-label="Tema claro"><Sun size={16} {...ICON} /></button>
        <button className={theme === 'oscuro' ? 'on' : ''} onClick={() => setTheme('oscuro')} title="Tema oscuro" aria-label="Tema oscuro"><Moon size={16} {...ICON} /></button>
      </div>
      <button className="icon-btn" onClick={() => nav.openModal('ajustes')} title="Ajustes" aria-label="Ajustes"><Settings size={16} {...ICON} /></button>
    </header>
  );
}

function TabBar() {
  const nav = useNav();
  return (
    <nav className="tabbar">
      {NAV_ITEMS.map(({ key, icon: Icon, short }) => (
        <button key={key} className={`tab${nav.tab === key ? ' on' : ''}`} onClick={() => nav.goTab(key)}>
          <Icon size={22} {...ICON} /><span>{short}</span>
        </button>
      ))}
    </nav>
  );
}

function Current() {
  const nav = useNav();
  const top = nav.stack[nav.stack.length - 1];
  if (top?.kind === 'sesion') return <SesionDetalle key={top.id} id={top.id} />;
  if (top?.kind === 'ejercicio') return <EjercicioDetalle key={top.id} id={top.id} />;
  switch (nav.tab) {
    case 'entrenos': return <Entrenos />;
    case 'ejercicios': return <Ejercicios />;
    case 'progreso': return <Progreso />;
    default: return <Inicio />;
  }
}

function Shell() {
  const nav = useNavState();
  return (
    <NavContext.Provider value={nav}>
      <ShellInner />
    </NavContext.Provider>
  );
}

function ShellInner() {
  const nav = useNav();
  const { toast } = useApp();
  return (
    <div className="app">
      <Sidebar />
      <main className="main">
        <Topbar />
        <div className="content"><Current /></div>
      </main>
      <TabBar />
      {nav.modal === 'sesion' && <RegistrarSesion />}
      {nav.modal === 'ejercicio' && <NuevoEjercicio />}
      {nav.modal === 'ajustes' && <Ajustes />}
      {nav.modal === 'anio' && <CalendarioAnual />}
      {nav.modal === 'peso' && <RegistrarPeso />}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
