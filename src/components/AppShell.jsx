import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Logo from './Logo';
import Icon from './Icon';

/* Layout das páginas autenticadas — sidebar + topbar.
   Portado de buildSidebar / buildTopbar / mountShell (app.js).
   As páginas filhas são renderizadas via <Outlet />. */
export default function AppShell() {
  const { user, logout, showToast } = useApp();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const u = user || {};

  function handleLogout() {
    logout();
    showToast({ variant: 'info', title: 'Você saiu da conta', message: 'Até logo!' });
    setTimeout(() => navigate('/'), 400);
  }

  const navClass = ({ isActive }) => 'nav-link-app' + (isActive ? ' active' : '');

  return (
    <div id="appRoot" className="app-shell">
      <div
        className={'sidebar-backdrop' + (sidebarOpen ? ' show' : '')}
        onClick={() => setSidebarOpen(false)}
      />
      <aside className={'app-sidebar' + (sidebarOpen ? ' open' : '')}>
        <Logo />
        <NavLink to="/agendamento" className={navClass} onClick={() => setSidebarOpen(false)}>
          <span className="icon"><Icon name="calendar" /></span> Agendamento
        </NavLink>
        <NavLink to="/relatorio" className={navClass} onClick={() => setSidebarOpen(false)}>
          <span className="icon"><Icon name="bar-chart" /></span> Relatório
        </NavLink>
        <NavLink to="/perfil" className={navClass} onClick={() => setSidebarOpen(false)}>
          <span className="icon"><Icon name="user" /></span> Perfil
        </NavLink>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="avatar">{(u.avatarInitials || 'U').slice(0, 2)}</div>
            <div className="who">
              <div className="name">
                {(u.name || 'Usuária').split(' ').slice(0, 2).join(' ')}
              </div>
              <div className="id">{u.id || 'HT-0000-00000'}</div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-outline-soft w-100 d-flex align-items-center justify-content-center gap-2"
            onClick={handleLogout}
          >
            <Icon name="log-out" size={16} /> Sair
          </button>
        </div>
      </aside>

      <div className="app-topbar">
        <button
          type="button"
          className="btn-menu"
          aria-label="Abrir menu"
          onClick={() => setSidebarOpen(true)}
        >
          <Icon name="menu" size={20} />
        </button>
        <Logo size="sm" />
        <div style={{ width: 38 }} />
      </div>

      <Outlet />
    </div>
  );
}
