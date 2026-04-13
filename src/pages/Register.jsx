// src/pages/Register.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { API_URL } from "../config";
import { LuUser, LuMail, LuLock, LuArrowRight } from "react-icons/lu";

function Register() {
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await axios.post(`${API_URL}/register`, formData);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      localStorage.setItem("token", res.data.token);
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      if (err.response?.data?.errors) {
        setError(Object.values(err.response.data.errors).flat().join(" "));
      } else {
        setError(err.response?.data?.message || "Erreur lors de l'inscription.");
      }
    } finally {
      setLoading(false);
    }
  };

  const iconStyle = { background: "var(--clr-muted-bg)", border: "1px solid var(--clr-border)", borderRight: "none" };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        {/* Logo */}
        <div className="auth-logo">
          <div className="auth-logo-icon">💰</div>
          <div className="auth-logo-name">FinanceApp</div>
        </div>

        <h1 className="auth-title">Créer un compte</h1>
        <p className="auth-subtitle">Commencez à gérer vos finances dès aujourd'hui</p>

        {error && (
          <div className="alert alert-danger" style={{ fontSize: 13, borderRadius: "var(--radius-md)", marginBottom: "1.25rem" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Nom complet</label>
            <div className="input-group">
              <span className="input-group-text" style={iconStyle}>
                <LuUser size={15} style={{ color: "var(--clr-text-muted)" }} />
              </span>
              <input
                className="form-control"
                placeholder="Jean Dupont"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                required
                style={{ borderLeft: "none" }}
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label">Adresse email</label>
            <div className="input-group">
              <span className="input-group-text" style={iconStyle}>
                <LuMail size={15} style={{ color: "var(--clr-text-muted)" }} />
              </span>
              <input
                type="email"
                className="form-control"
                placeholder="vous@exemple.com"
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
                required
                style={{ borderLeft: "none" }}
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="form-label">Mot de passe</label>
            <div className="input-group">
              <span className="input-group-text" style={iconStyle}>
                <LuLock size={15} style={{ color: "var(--clr-text-muted)" }} />
              </span>
              <input
                type="password"
                className="form-control"
                placeholder="Minimum 8 caractères"
                value={formData.password}
                onChange={e => setFormData({ ...formData, password: e.target.value })}
                required
                minLength={8}
                style={{ borderLeft: "none" }}
              />
            </div>
          </div>

          <button
            className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
            type="submit"
            disabled={loading}
            style={{ padding: "0.75rem", fontWeight: 600, fontSize: 15 }}
          >
            {loading ? "Inscription en cours…" : (<>Créer mon compte <LuArrowRight size={17} /></>)}
          </button>
        </form>

        <p className="text-center mt-4" style={{ fontSize: 14, color: "var(--clr-text-sec)" }}>
          Déjà inscrit ?{" "}
          <Link to="/login" style={{ color: "var(--clr-brand)", fontWeight: 600 }}>
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
