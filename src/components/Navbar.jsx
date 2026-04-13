// src/components/Navbar.jsx
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import axios from "axios";
import { API_URL } from "../config";
import { LuMenu, LuBell, LuUser, LuX } from "react-icons/lu";

function Navbar({ onMenuClick }) {
  const [name, setName] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user")) || {};
    if (user.name) setName(user.name);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await axios.get(`${API_URL}/notifications`);
      setNotifications(res.data || []);
    } catch {
      /* silent */
    }
  };

  useEffect(() => {
    fetchNotifications();
    const t = setInterval(fetchNotifications, 15000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close dropdown when route changes
  useEffect(() => setOpen(false), [location.pathname]);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <nav className="app-navbar">
      {/* Hamburger (mobile) */}
      <button
        className="btn btn-sm d-md-none"
        style={{ border: "1px solid var(--clr-border)", color: "var(--clr-text-sec)" }}
        onClick={onMenuClick}
        aria-label="Menu"
      >
        <LuMenu size={20} />
      </button>

      {/* Welcome */}
      <div className="navbar-welcome d-none d-md-block">
        Bienvenue,&nbsp;<strong>{name || "Utilisateur"}</strong>
      </div>

      {/* Spacer */}
      <div style={{ flex: 1 }} />

      {/* Notifications */}
      <div className="position-relative">
        <button
          className="btn btn-sm position-relative"
          style={{ border: "1px solid var(--clr-border)", color: "var(--clr-text-sec)" }}
          onClick={() => setOpen(v => !v)}
          aria-label="Notifications"
        >
          <LuBell size={17} />
          {unreadCount > 0 && (
            <span
              className="position-absolute top-0 start-100 translate-middle badge rounded-pill"
              style={{ background: "var(--clr-danger)", fontSize: "10px" }}
            >
              {unreadCount}
            </span>
          )}
        </button>

        {open && (
          <div
            className="dropdown-menu dropdown-menu-end show p-2 shadow"
            style={{
              minWidth: 320, maxWidth: 420,
              borderRadius: "var(--radius-lg)",
              border: "1px solid var(--clr-border)",
              marginTop: "0.5rem",
            }}
          >
            <div className="d-flex justify-content-between align-items-center px-2 mb-1">
              <span className="fw-semibold" style={{ fontSize: 14, color: "var(--clr-text)" }}>
                Notifications
              </span>
              <button
                className="btn-icon"
                onClick={() => setOpen(false)}
                aria-label="Fermer"
              >
                <LuX size={14} />
              </button>
            </div>
            <div className="dropdown-divider my-1" />

            {notifications.length === 0 ? (
              <div className="px-2 py-3 text-center" style={{ fontSize: 13, color: "var(--clr-text-muted)" }}>
                Aucune notification
              </div>
            ) : (
              <div style={{ maxHeight: 320, overflow: "auto" }}>
                {notifications.slice(0, 10).map(n => (
                  <div
                    key={n.id}
                    className="px-2 py-2"
                    style={{
                      borderRadius: "var(--radius-sm)",
                      marginBottom: 2,
                      background: n.read ? "transparent" : "var(--clr-brand-muted)",
                    }}
                  >
                    <div style={{ fontSize: 13, color: "var(--clr-text)", whiteSpace: "normal" }}>
                      {n.message}
                    </div>
                    <div className="d-flex justify-content-between align-items-center mt-1">
                      <span style={{ fontSize: 11, color: "var(--clr-text-muted)" }}>
                        {n.created_at ? new Date(n.created_at).toLocaleString("fr-FR") : ""}
                      </span>
                      {!n.read ? (
                        <button
                          className="btn btn-sm"
                          style={{ fontSize: 11, padding: "2px 8px", border: "1px solid var(--clr-brand)", color: "var(--clr-brand)" }}
                          onClick={async () => {
                            try {
                              await axios.put(`${API_URL}/notifications/${n.id}/read`);
                              fetchNotifications();
                            } catch { /* silent */ }
                          }}
                        >
                          Marquer lu
                        </button>
                      ) : (
                        <span className="badge" style={{ background: "var(--clr-border)", color: "var(--clr-text-sec)", fontWeight: 500 }}>
                          Lu
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="dropdown-divider my-1" />
            <Link
              className="dropdown-item"
              style={{ fontSize: 13, color: "var(--clr-brand)", borderRadius: "var(--radius-sm)" }}
              to="/settings"
              onClick={() => setOpen(false)}
            >
              Gérer les alertes →
            </Link>
          </div>
        )}
      </div>

      {/* Profile icon */}
      <Link
        to="/settings"
        className="d-inline-flex align-items-center justify-content-center"
        style={{
          width: 34, height: 34,
          borderRadius: "50%",
          border: `1px solid ${location.pathname === "/settings" ? "var(--clr-brand)" : "var(--clr-border)"}`,
          background: location.pathname === "/settings" ? "var(--clr-brand-muted)" : "transparent",
          color: location.pathname === "/settings" ? "var(--clr-brand)" : "var(--clr-text-sec)",
          transition: "all 0.15s",
        }}
        aria-label="Profil"
      >
        <LuUser size={17} />
      </Link>
    </nav>
  );
}

export default Navbar;
