import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { path: '/dashboard', label: 'Dashboard',   icon: '▦' },
  { path: '/orders',    label: 'All Orders',   icon: '≡' },
  { path: '/orders/new',label: 'New Order',    icon: '+' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-text">O2C TRACKER</div>
          <div className="logo-sub">SAP SD — Sales Cycle</div>
        </div>
        <nav className="sidebar-nav">
          {NAV.map(n => (
            <button key={n.path}
              className={`nav-item ${location.pathname === n.path || (n.path !== '/dashboard' && location.pathname.startsWith(n.path) && n.path !== '/orders/new') ? 'active' : ''}`}
              onClick={() => navigate(n.path)}>
              <span className="nav-icon">{n.icon}</span>
              {n.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="avatar">{user?.name?.charAt(0).toUpperCase()}</div>
          <div className="avatar-info">
            <div className="avatar-name">{user?.name}</div>
            <div className="avatar-role">{user?.role?.replace('_', ' ')}</div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={logout} title="Logout"
            style={{padding:'4px 8px',fontSize:'16px',border:'none',background:'none',color:'var(--text3)'}}>↩</button>
        </div>
      </aside>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
