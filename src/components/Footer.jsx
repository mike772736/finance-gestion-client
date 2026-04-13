// src/components/Footer.jsx
function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="app-footer">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
        {/* Brand */}
        <div className="d-flex align-items-center gap-2">
          <div
            style={{
              width: 28, height: 28, borderRadius: "50%",
              background: "var(--clr-brand-muted)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 14,
            }}
          >
            💰
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--clr-text)" }}>
              FinanceApp
            </div>
            <div style={{ fontSize: 11, color: "var(--clr-text-muted)" }}>
              Gestion financière simplifiée
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div style={{ fontSize: 12, color: "var(--clr-text-sec)", textAlign: "center" }}>
          © {currentYear} — Créé par{" "}
          <span style={{ fontWeight: 600, color: "var(--clr-text)" }}>Michayoul BAZIE &amp; Arlette SAWADOGO</span>
        </div>

        {/* Version */}
        <div style={{ fontSize: 11, color: "var(--clr-text-muted)" }}>v1.0.0</div>
      </div>

      <div className="footer-divider" />
    </footer>
  );
}

export default Footer;
