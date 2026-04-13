// src/pages/Login.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { API_URL } from "../config";
import { LuMail, LuLock, LuArrowRight } from "react-icons/lu";

function Login() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await axios.post(`${API_URL}/login`, formData);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      localStorage.setItem("token", res.data.token);
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || "Email ou mot de passe incorrect."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        {/* Logo */}
        <div className="auth-logo">
          <div className="auth-logo-icon">💰</div>
          <div className="auth-logo-name">FinanceApp</div>
        </div>

        <h1 className="auth-title">Connexion</h1>
        <p className="auth-subtitle">Accédez à votre tableau de bord</p>

        {error && (
          <div className="alert alert-danger" style={{ fontSize: 13, borderRadius: "var(--radius-md)", marginBottom: "1.25rem" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Adresse email</label>
            <div className="input-group">
              <span
                className="input-group-text"
                style={{ background: "var(--clr-muted-bg)", border: "1px solid var(--clr-border)", borderRight: "none" }}
              >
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
              <span
                className="input-group-text"
                style={{ background: "var(--clr-muted-bg)", border: "1px solid var(--clr-border)", borderRight: "none" }}
              >
                <LuLock size={15} style={{ color: "var(--clr-text-muted)" }} />
              </span>
              <input
                type="password"
                className="form-control"
                placeholder="••••••••"
                value={formData.password}
                onChange={e => setFormData({ ...formData, password: e.target.value })}
                required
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
            {loading ? "Connexion en cours…" : (<>Se connecter <LuArrowRight size={17} /></>)}
          </button>
        </form>

        <p className="text-center mt-4" style={{ fontSize: 14, color: "var(--clr-text-sec)" }}>
          Pas encore de compte ?{" "}
          <Link to="/register" style={{ color: "var(--clr-brand)", fontWeight: 600 }}>
            Créer un compte
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
