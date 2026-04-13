// src/components/Sidebar.jsx
import { NavLink } from "react-router-dom";
import {
  LuLayoutDashboard,
  LuCreditCard,
  LuChartPie,
  LuChartBar,
  LuSettings,
  LuPower,
} from "react-icons/lu";

const navItems = [
  { to: "/dashboard",    label: "Dashboard",    Icon: LuLayoutDashboard },
  { to: "/transactions", label: "Transactions", Icon: LuCreditCard },
  { to: "/budgets",      label: "Budgets",      Icon: LuChartPie },
  { to: "/reports",      label: "Rapports",     Icon: LuChartBar },
  { to: "/settings",     label: "Paramètres",   Icon: LuSettings },
];

function Sidebar({ open, onClose }) {
  const closeIfMobile = () => {
    if (window.innerWidth < 768) onClose?.();
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="d-md-none sidebar-overlay"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar${open ? "" : " sidebar--hidden"}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">💰</div>
          <span className="sidebar-logo-text">FinanceApp</span>
        </div>

        {/* Navigation */}
        <ul className="sidebar-nav">
          {navItems.map(({ to, label, Icon }) => (
            <li key={to} className="sidebar-nav-item">
              <NavLink
                to={to}
                onClick={closeIfMobile}
                className={({ isActive }) =>
                  "sidebar-nav-link" + (isActive ? " active" : "")
                }
              >
                <Icon size={17} />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Logout */}
        <div className="sidebar-footer">
          <button
            className="sidebar-nav-link"
            onClick={handleLogout}
            aria-label="Déconnexion"
          >
            <LuPower size={17} />
            Déconnexion
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
