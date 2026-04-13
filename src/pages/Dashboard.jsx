// src/pages/Dashboard.jsx
import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  LuDollarSign, LuChartBar, LuSparkles, LuTrendingUp,
  LuTrendingDown, LuWallet, LuPlus,
} from "react-icons/lu";
import { useSmartAlerts } from "../hooks/useSmartAlerts";
import { FaExclamationTriangle } from "react-icons/fa";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ProfessionalClock from "../components/ProfessionalClock";
import { useFinance } from "../contexts/FinanceContext";

function Dashboard() {
  useSmartAlerts();
  const navigate = useNavigate();
  const {
    revenus, depenses, solde, dettesTotal,
    transactions, budgets, budgetSummary,
  } = useFinance();

  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 768);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    if (!localStorage.getItem("token")) navigate("/login");
  }, [navigate]);

  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      setSidebarOpen(!mobile);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // LOGIQUE DE TRI : On crée une copie, on trie par date, et on prend les 6 premières
  const recentTransactions = useMemo(() => {
    return [...transactions]
      .sort((a, b) => new Date(b.transaction_date) - new Date(a.transaction_date))
      .slice(0, 6);
  }, [transactions]);

  const isNegBalance = solde < 0;

  return (
    <div className="app-layout">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className={`app-main${sidebarOpen && !isMobile ? "" : " sidebar-closed"}`}>
        <Navbar onMenuClick={() => setSidebarOpen(v => !v)} />

        <div className="page-content">
          {/* Header */}
          <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 page-header">
            <div>
              <h1 className="page-title">
                <LuChartBar size={24} style={{ color: "var(--clr-brand)" }} />
                Tableau de Bord
              </h1>
              <p className="page-subtitle">Vue d'ensemble de votre situation financière</p>
            </div>
            <ProfessionalClock />
          </div>

          {/* Stat cards */}
          <div className="row g-4 mb-4">
            <div className="col-xl-3 col-md-6">
              <div className="stat-card stat-card--income">
                <div className="stat-card__icon"><LuTrendingUp size={20} /></div>
                <div className="stat-card__label">Revenus totaux</div>
                <div className="stat-card__value">
                  {revenus.toLocaleString("fr-FR")}
                  <span className="stat-card__unit">FCFA</span>
                </div>
                <div className="stat-card__deco" />
              </div>
            </div>
            <div className="col-xl-3 col-md-6">
              <div className="stat-card stat-card--expense">
                <div className="stat-card__icon"><LuTrendingDown size={20} /></div>
                <div className="stat-card__label">Dépenses totales</div>
                <div className="stat-card__value">
                  {depenses.toLocaleString("fr-FR")}
                  <span className="stat-card__unit">FCFA</span>
                </div>
                <div className="stat-card__deco" />
              </div>
            </div>
            <div className="col-xl-3 col-md-6">
              <div className={`stat-card ${isNegBalance ? "stat-card--bal-neg" : "stat-card--balance"}`}>
                <div className="stat-card__icon"><LuWallet size={20} /></div>
                <div className="stat-card__label">Solde actuel</div>
                <div className="stat-card__value">
                  {solde.toLocaleString("fr-FR")}
                  <span className="stat-card__unit">FCFA</span>
                </div>
                <div className="stat-card__deco" />
              </div>
            </div>
            <div className="col-xl-3 col-md-6">
                <div className={`stat-card ${dettesTotal > 0 ? "stat-card--debt" : "stat-card--income"}`}>
                  <div className="stat-card__icon"><FaExclamationTriangle size={20} /></div>
                <div className="stat-card__label">Dettes totales</div>
                <div className="stat-card__value">
                  {dettesTotal.toLocaleString("fr-FR")}
                  <span className="stat-card__unit">FCFA</span>
                </div>
                <div className="stat-card__sub">{dettesTotal > 0 ? "À rembourser" : "Aucune dette"}</div>
                <div className="stat-card__deco" />
              </div>
            </div>
          </div>

          {/* Budget Summary */}
          {budgetSummary && budgets.length > 0 && (
            <div className="mb-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="page-title" style={{ fontSize: "1.125rem" }}>
                  <LuChartBar size={18} style={{ color: "var(--clr-brand)" }} />
                  Suivi des Budgets
                </h2>
                <button
                  className="btn btn-sm"
                  style={{ color: "var(--clr-brand)", fontSize: 13, border: "none", background: "none", fontWeight: 600 }}
                  onClick={() => navigate("/budgets")}
                >
                  Voir tout →
                </button>
              </div>
              <div className="row g-3">
                <BudgetSummaryCard
                  label="Budget Total"     value={budgetSummary.total_budget}
                  icon={<LuDollarSign size={20} />} gradient="var(--grad-balance)"
                />
                <BudgetSummaryCard
                  label="Dépensé ce mois"  value={budgetSummary.total_spent}
                  icon={<LuChartBar size={20} />}   gradient="var(--grad-expense)"
                />
                <BudgetSummaryCard
                  label="Reste disponible" value={budgetSummary.total_remaining}
                  icon={<LuSparkles size={20} />}   gradient="var(--grad-income)"
                />
                <BudgetSummaryCard
                  label="Taux d'utilisation"
                  value={`${Math.round(budgetSummary.overall_percentage)}%`}
                  isPercent
                  progress={budgetSummary.overall_percentage}
                  icon={<LuTrendingUp size={20} />} gradient="var(--grad-purple)"
                />
              </div>
            </div>
          )}

          {/* Quick add */}
          <div className="mb-3 d-flex justify-content-end">
            <button
              className="btn btn-primary d-flex align-items-center gap-2"
              onClick={() => navigate("/transactions?action=new")}
              style={{ fontWeight: 600 }}
            >
              <LuPlus size={18} />
              Nouvelle transaction
            </button>
          </div>

          {/* Recent transactions */}
          <div className="section-card">
            <div className="section-card__header">
              <h3 className="section-card__title">Transactions récentes</h3>
              <button
                className="btn btn-sm"
                style={{ color: "var(--clr-brand)", fontSize: 13, border: "none", background: "none", fontWeight: 600 }}
                onClick={() => navigate("/transactions")}
              >
                Voir tout →
              </button>
            </div>

            {transactions.length === 0 ? (
              <div className="empty-state">
                <span className="empty-state__icon">💳</span>
                <div className="empty-state__title">Aucune transaction</div>
                <p className="empty-state__text">Vos transactions apparaîtront ici une fois ajoutées.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead>
                    <tr>
                      <th>Description</th>
                      <th>Montant</th>
                      <th>Type</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentTransactions.map(t => (
                      <tr key={t.id}>
                        <td style={{ fontWeight: 500 }}>{t.description}</td>
                        <td style={{ fontWeight: 600, color: t.type === "revenu" ? "var(--clr-success)" : t.type === "depense" ? "var(--clr-danger)" : "var(--clr-warning-dk)" }}>
                          {t.type === "revenu" ? "+" : t.type === "depense" ? "−" : ""}
                          {Number(t.amount).toLocaleString("fr-FR")} FCFA
                        </td>
                        <td>
                          <span className={`type-badge type-badge--${t.type}`}>{t.type}</span>
                        </td>
                        <td style={{ color: "var(--clr-text-muted)", fontSize: 13 }}>
                          {new Date(t.transaction_date).toLocaleDateString("fr-FR")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <Footer />
      </main>
    </div>
  );
}

export default Dashboard;

function BudgetSummaryCard({ label, value, icon, gradient, progress, isPercent }) {
  return (
    <div className="col-md-6 col-lg-3">
      <div
        className="stat-card"
        style={{ background: gradient, border: "none" }}
      >
        <div className="stat-card__icon">{icon}</div>
        <div className="stat-card__label">{label}</div>
        <div className="stat-card__value" style={{ fontSize: "1.5rem" }}>
          {isPercent ? value : (
            <>
              {Number(value).toLocaleString("fr-FR")}
              <span className="stat-card__unit">FCFA</span>
            </>
          )}
        </div>
        {progress !== undefined && (
          <div className="progress-track" style={{ marginTop: "0.875rem", background: "rgba(255,255,255,0.25)" }}>
            <div
              className="progress-fill"
              style={{ width: `${Math.min(100, progress)}%`, background: "rgba(255,255,255,0.9)" }}
            />
          </div>
        )}
        <div className="stat-card__deco" />
      </div>
    </div>
  );
}