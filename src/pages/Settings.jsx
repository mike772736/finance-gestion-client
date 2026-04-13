// src/pages/Settings.jsx
import { useEffect, useState } from "react";
import axios from "axios";
import { API_URL } from "../config";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useNotification } from "../contexts/NotificationContext";
import { LuUser, LuSettings2, LuShieldCheck } from "react-icons/lu";

const TABS = [
  { key: "profile",  label: "Mon Profil",  Icon: LuUser },
  { key: "settings", label: "Paramètres",  Icon: LuSettings2 },
  { key: "security", label: "Sécurité",    Icon: LuShieldCheck },
];

function Settings() {
  const { showNotification } = useNotification();

  const [user, setUser]         = useState({ id: null, name: "", email: "", phone: "", avatar: "" });
  const [settings, setSettings] = useState({
    currency: "FCFA", language: "fr", notifications: true, theme: "light",
    monthly_budget: "", budget_alert_enabled: true,
    low_balance_threshold: "", low_balance_alert_enabled: true,
    due_soon_days: 7, due_soon_alert_enabled: true,
  });
  const [passwordForm, setPasswordForm] = useState({
    current_password: "", password: "", password_confirmation: "",
  });
  const [loading, setLoading]         = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 768);
  const [isMobile, setIsMobile]       = useState(window.innerWidth < 768);
  const [activeTab, setActiveTab]     = useState("profile");
  const [savingUser, setSavingUser]   = useState(false);
  const [savingPass, setSavingPass]   = useState(false);

  /* ──── Init ──── */
  const fetchUser = async () => {
    try {
      const res = await axios.get(`${API_URL}/user`);
      const d = res.data.data || res.data;
      setUser({ id: d.id, name: d.name || "", email: d.email || "", phone: d.phone || "", avatar: d.name ? d.name.substring(0, 2).toUpperCase() : "??" });
    } catch (err) { console.error(err); }
  };

  const fetchSettings = async () => {
    try {
      const res = await axios.get(`${API_URL}/settings`);
      setSettings(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUser(); fetchSettings(); }, []);

  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) setSidebarOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  /* ──── Handlers ──── */
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const val = type === "checkbox" ? checked : value;
    if (activeTab === "profile")   setUser(u => ({ ...u, [name]: val }));
    else if (activeTab === "security") setPasswordForm(f => ({ ...f, [name]: val }));
    else setSettings(s => ({ ...s, [name]: val }));
  };

  const handleSaveUser = async () => {
    setSavingUser(true);
    try {
      const res = await axios.put(`${API_URL}/user`, { name: user.name, email: user.email, phone: user.phone });
      const d = res.data.data || res.data;
      setUser({ ...d, avatar: d.name ? d.name.substring(0, 2).toUpperCase() : "??" });
      showNotification("✓ Profil mis à jour avec succès !", "success");
    } catch (err) {
      showNotification(err.response?.data?.message || "✕ Erreur lors de la mise à jour", "error");
    } finally { setSavingUser(false); }
  };

  const handleSaveSettings = async () => {
  try {
    const res = await axios.put(`${API_URL}/settings`, settings);
    setSettings(res.data);
    showNotification("✓ Paramètres enregistrés !", "success");

    // ASTUCE : On force un appel aux notifications pour recalculer 
    // les alertes avec le nouveau budget immédiatement
    await axios.get(`${API_URL}/notifications`);
    
  } catch (err) {
    console.error(err);
    showNotification("✕ Erreur lors de la sauvegarde", "error");
  }
};

  const handleChangePassword = async () => {
    if (passwordForm.password !== passwordForm.password_confirmation) {
      showNotification("Les mots de passe ne correspondent pas", "warning");
      return;
    }
    if (passwordForm.password.length < 8) {
      showNotification("Le mot de passe doit contenir au moins 8 caractères", "warning");
      return;
    }
    setSavingPass(true);
    try {
      await axios.put(`${API_URL}/user/password`, passwordForm);
      setPasswordForm({ current_password: "", password: "", password_confirmation: "" });
      showNotification("✓ Mot de passe mis à jour !", "success");
    } catch (err) {
      showNotification(err.response?.data?.message || "✕ Erreur lors du changement de mot de passe", "error");
    } finally { setSavingPass(false); }
  };

  if (loading) {
    return (
      <div className="app-layout">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <main className={`app-main${sidebarOpen && !isMobile ? "" : " sidebar-closed"}`}>
          <Navbar onMenuClick={() => setSidebarOpen(v => !v)} />
          <div className="page-content d-flex align-items-center justify-content-center" style={{ minHeight: 300 }}>
            <div className="spinner-border" style={{ color: "var(--clr-brand)" }} role="status" />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className={`app-main${sidebarOpen && !isMobile ? "" : " sidebar-closed"}`}>
        <Navbar onMenuClick={() => setSidebarOpen(v => !v)} />

        <div className="page-content">
          <div className="page-header">
            <h1 className="page-title">Paramètres & Profil</h1>
            <p className="page-subtitle">Gérez votre compte et vos préférences</p>
          </div>

          <div className="row g-4">
            {/* Sidebar tabs */}
            <div className="col-md-3">
              <div className="section-card">
                <div className="section-card__body" style={{ padding: "0.75rem" }}>
                  {TABS.map(({ key, label, Icon }) => (
                    <button
                      key={key}
                      className={`settings-tab-btn${activeTab === key ? " active" : ""}`}
                      onClick={() => setActiveTab(key)}
                    >
                      <Icon size={16} />
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="col-md-9">
              {/* PROFIL */}
              {activeTab === "profile" && (
                <div className="row g-4">
                  <div className="col-md-4">
                    <div className="section-card text-center">
                      <div className="section-card__body">
                        <div
                          style={{
                            width: 80, height: 80, borderRadius: "50%",
                            background: "var(--grad-balance)",
                            color: "#fff", display: "flex",
                            alignItems: "center", justifyContent: "center",
                            fontSize: 28, fontWeight: 700, margin: "0 auto 1rem",
                          }}
                        >
                          {user.avatar}
                        </div>
                        <div style={{ fontWeight: 700, fontSize: 16, color: "var(--clr-text)" }}>{user.name}</div>
                        <div style={{ fontSize: 13, color: "var(--clr-text-muted)", marginTop: 4 }}>{user.email}</div>
                      </div>
                    </div>
                  </div>

                  <div className="col-md-8">
                    <div className="section-card">
                      <div className="section-card__header">
                        <h3 className="section-card__title">Informations personnelles</h3>
                      </div>
                      <div className="section-card__body">
                        <div className="row g-3">
                          <div className="col-md-6">
                            <label className="form-label">Nom complet</label>
                            <input className="form-control" name="name" value={user.name} onChange={handleChange} />
                          </div>
                          <div className="col-md-6">
                            <label className="form-label">Email</label>
                            <input className="form-control" type="email" name="email" value={user.email} onChange={handleChange} />
                          </div>
                          <div className="col-md-6">
                            <label className="form-label">Téléphone</label>
                            <input className="form-control" type="tel" name="phone" value={user.phone} onChange={handleChange} />
                          </div>
                        </div>
                        <div className="mt-4">
                          <button className="btn btn-primary" onClick={handleSaveUser} disabled={savingUser}>
                            {savingUser ? "Enregistrement…" : "Enregistrer les modifications"}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* PARAMÈTRES */}
              {activeTab === "settings" && (
                <div className="row g-4">
                  <div className="col-md-9">
                    <div className="section-card">
                      <div className="section-card__header">
                        <h3 className="section-card__title">Préférences générales</h3>
                      </div>
                      <div className="section-card__body">
                        <div className="row g-3 mb-4">
                          <div className="col-md-6">
                            <label className="form-label">Devise</label>
                            <select className="form-select" name="currency" value={settings.currency} onChange={handleChange}>
                              <option value="FCFA">FCFA</option>
                              <option value="EUR">EUR (€)</option>
                              <option value="USD">USD ($)</option>
                              <option value="GBP">GBP (£)</option>
                            </select>
                          </div>
                          <div className="col-md-6">
                            <label className="form-label">Langue</label>
                            <select className="form-select" name="language" value={settings.language} onChange={handleChange}>
                              <option value="fr">Français</option>
                              <option value="en">English</option>
                              <option value="es">Español</option>
                            </select>
                          </div>
                          <div className="col-md-6">
                            <label className="form-label">Thème</label>
                            <select className="form-select" name="theme" value={settings.theme} onChange={handleChange}>
                              <option value="light">Clair</option>
                              <option value="dark">Sombre</option>
                              <option value="auto">Automatique</option>
                            </select>
                          </div>
                        </div>

                        <hr style={{ borderColor: "var(--clr-border)" }} />
                        <h4 style={{ fontSize: 15, fontWeight: 600, margin: "1.25rem 0 1rem", color: "var(--clr-text)" }}>
                          Alertes intelligentes
                        </h4>
                        <div className="row g-3 mb-3">
                          <div className="col-md-6">
                            <label className="form-label">Budget mensuel (FCFA)</label>
                            <input className="form-control" type="number" name="monthly_budget" value={settings.monthly_budget || ""} onChange={handleChange} placeholder="ex: 150000" />
                          </div>
                          <div className="col-md-6">
                            <label className="form-label">Seuil faible trésorerie (FCFA)</label>
                            <input className="form-control" type="number" name="low_balance_threshold" value={settings.low_balance_threshold || ""} onChange={handleChange} placeholder="ex: 10000" />
                          </div>
                          <div className="col-md-6">
                            <label className="form-label">Jours avant échéance dette</label>
                            <input className="form-control" type="number" name="due_soon_days" value={settings.due_soon_days || ""} onChange={handleChange} placeholder="ex: 7" />
                          </div>
                        </div>

                        <div className="d-flex flex-column gap-2 mb-4">
                          {[
                            { id: "budget_alert_enabled",      label: "Alertes de dépassement de budget" },
                            { id: "low_balance_alert_enabled", label: "Alertes de trésorerie faible" },
                            { id: "due_soon_alert_enabled",    label: "Alertes dettes à venir" },
                          ].map(({ id, label }) => (
                            <div className="form-check" key={id}>
                              <input type="checkbox" className="form-check-input" id={id} name={id} checked={!!settings[id]} onChange={handleChange} />
                              <label className="form-check-label" htmlFor={id} style={{ fontSize: 14, color: "var(--clr-text)" }}>{label}</label>
                            </div>
                          ))}
                        </div>

                        <button className="btn btn-primary" onClick={handleSaveSettings}>
                          Enregistrer les paramètres
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="col-md-3">
                    <div className="section-card">
                      <div className="section-card__body">
                        <div style={{ fontSize: 13, color: "var(--clr-text-sec)", lineHeight: 1.6 }}>
                          <strong style={{ color: "var(--clr-brand)" }}>💡 Conseil</strong><br /><br />
                          Personnalisez vos préférences pour une meilleure expérience. Les modifications sont enregistrées manuellement.
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SÉCURITÉ */}
              {activeTab === "security" && (
                <div className="section-card">
                  <div className="section-card__header">
                    <h3 className="section-card__title">Paramètres de sécurité</h3>
                  </div>
                  <div className="section-card__body">
                    <div
                      className="mb-4 p-3"
                      style={{ background: "var(--clr-muted-bg)", borderRadius: "var(--radius-md)", border: "1px solid var(--clr-border)" }}
                    >
                      <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>🔐 Authentification à deux facteurs</div>
                      <p style={{ fontSize: 13, color: "var(--clr-text-sec)", marginBottom: 10 }}>
                        Ajoutez une couche de sécurité supplémentaire à votre compte.
                      </p>
                      <div className="form-check">
                        <input type="checkbox" className="form-check-input" id="twoFactor" name="twoFactor" checked={!!settings.twoFactor} onChange={handleChange} />
                        <label className="form-check-label" htmlFor="twoFactor" style={{ fontSize: 14 }}>
                          Activer l'authentification à deux facteurs
                        </label>
                      </div>
                    </div>

                    <hr style={{ borderColor: "var(--clr-border)" }} />

                    <h4 style={{ fontSize: 15, fontWeight: 600, margin: "1.25rem 0 1rem", color: "var(--clr-text)" }}>
                      🔑 Changer le mot de passe
                    </h4>
                    <div className="row g-3">
                      {[
                        { name: "current_password", label: "Mot de passe actuel", ph: "••••••••" },
                        { name: "password",         label: "Nouveau mot de passe", ph: "Minimum 8 caractères" },
                        { name: "password_confirmation", label: "Confirmer le mot de passe", ph: "••••••••" },
                      ].map(({ name, label, ph }) => (
                        <div className="col-md-8" key={name}>
                          <label className="form-label">{label}</label>
                          <input
                            type="password" className="form-control"
                            name={name} placeholder={ph}
                            value={passwordForm[name]}
                            onChange={handleChange}
                            disabled={savingPass}
                          />
                        </div>
                      ))}
                    </div>
                    <div className="mt-4">
                      <button className="btn btn-warning" onClick={handleChangePassword} disabled={savingPass}>
                        {savingPass ? "Mise à jour…" : "Mettre à jour le mot de passe"}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <Footer />
      </main>
    </div>
  );
}

export default Settings;

