// src/components/ProfessionalClock.jsx
import { useState, useEffect } from "react";

function ProfessionalClock({ className = "" }) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const offset = now.getTimezoneOffset();
  const utcSign = offset <= 0 ? "+" : "-";
  const utcHours = Math.abs(offset / 60);

  return (
    <div className={`clock-widget ${className}`}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontSize: 15, fontWeight: 600, color: "var(--clr-text)", lineHeight: 1.2 }}>
          {now.toLocaleDateString("fr-FR", { weekday: "short", day: "2-digit", month: "short" })}
        </div>
        <div style={{ fontSize: 12, color: "var(--clr-text-sec)", marginTop: 2 }}>
          {now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })}
        </div>
      </div>

      <div className="clock-divider" />

      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontSize: 11, color: "var(--clr-text-muted)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
          {now.getFullYear()}
        </div>
        <div style={{ fontSize: 11, color: "var(--clr-text-sec)" }}>
          UTC{utcSign}{utcHours}
        </div>
      </div>
    </div>
  );
}

export default ProfessionalClock;
