import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import './appShell.css';

type NavItem = { to: string; label: string };

const navItems: NavItem[] = [
  { to: '/', label: 'Dashboard' },
  { to: '/customers', label: 'Customers' },
  { to: '/products', label: 'Products' },
  { to: '/inventory', label: 'Inventory' },
  { to: '/challans', label: 'Challans' },
  { to: '/challans/new', label: 'Create Challan' },
];

export function AppShell() {
  const navigate = useNavigate();
  const { state, clearToken } = useAuth();

  const userLabel = state.status === 'authenticated' ? `${state.user.fullName} (${state.user.role})` : '';

  return (
    <div className="appShell">
      <aside className="sidebar" aria-label="Navigation">
        <div className="brand">Mini ERP + CRM</div>
        <nav className="nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `navLink ${isActive ? 'active' : ''}`}
              end={item.to === '/'}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="topbarLeft" />
          <div className="topbarRight">
            <div className="userLabel" title={userLabel}>
              {userLabel}
            </div>
            <button
              type="button"
              className="logoutButton"
              onClick={() => {
                clearToken();
                navigate('/login', { replace: true });
              }}
            >
              Logout
            </button>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

