// src/pages/Budgets.jsx
import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  LuPlus, LuPencil, LuTrash2, LuDollarSign,
  LuChartBar, LuSparkles, LuTrendingUp, LuCheck, LuX,
} from "react-icons/lu";
import { useFinance } from "../contexts/FinanceContext";
import { useNotification } from "../contexts/NotificationContext";

const EMPTY_BUDGET = { name: "", nature: "", description: "", budget_amount: "" };

function Budgets() {
  const { showNotification } = useNotification();
  const {
    budgets, budgetSummary, loading,
    addBudget, updateBudget, deleteBudget, addTransaction,
  } = useFinance();

  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 768);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [showForm, setShowForm] = useState(false);
  const [viewMode, setViewMode] = useState("cards");
  const [newBudget, setNewBudget] = useState(EMPTY_BUDGET);
  const [editingId, setEditingId] = useState(null);

  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [selectedBudget, setSelectedBudget] = useState(null);
  const [expenseForm, setExpenseForm] = useState({ description: "", amount: "" });

  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) setSidebarOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  /* ──── Budget CRUD ──── */
  const handleSaveBudget = async () => {
    if (!newBudget.name.trim()) {
      showNotification("Veuillez entrer un nom de budget", "warning");
      return;
    }
    try {
      const payload = {
        name: newBudget.name,
        nature: newBudget.nature || null,
        description: newBudget.description || null,
        budget_amount: newBudget.budget_amount ? parseFloat(newBudget.budget_amount) : 0,
      };
      if (editingId) {
        await updateBudget(editingId, payload);
        showNotification("✓ Budget modifié avec succès !", "success");
      } else {
        await addBudget(payload);
        showNotification("✓ Nouveau budget créé !", "success");
      }
      closeForm();
    } catch (err) {
      console.error(err);
      showNotification("✕ Erreur lors de la sauvegarde", "error");
    }
  };

  const handleEditBudget = (budget) => {
    setNewBudget({
      name: budget.name,
      nature: budget.nature || "",
      description: budget.description || "",
      budget_amount: budget.budget_amount || "",
    });
    setEditingId(budget.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteBudget = async (id) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce budget ?")) return;
    try {
      await deleteBudget(id);
      showNotification("✓ Budget supprimé !", "success");
    } catch (err) {
      console.error(err);
      showNotification("✕ Erreur lors de la suppression", "error");
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setNewBudget(EMPTY_BUDGET);
  };

  /* ──── Expense quick-add ──── */
  const handleOpenExpense = (budget) => {
    setSelectedBudget(budget);
    setExpenseForm({ description: "", amount: "" });
    setShowExpenseForm(true);
  };


const handleAddExpense = async () => {
  if (!expenseForm.description.trim() || !expenseForm.amount) {
    showNotification("Veuillez entrer une description et un montant", "warning");
    return;
  }
  try {
    const today = new Date().toISOString().split("T")[0]; 

    await addTransaction({
      description: expenseForm.description,
      amount: parseFloat(expenseForm.amount),
      type: "depense",
      category_id: selectedBudget.id,
      budget_id: selectedBudget.id,
      transaction_date: today,
    });
    
    setShowExpenseForm(false);
    setSelectedBudget(null);
    showNotification("✓ Dépense ajoutée avec succès !", "success");
  } catch (err) {
    console.error(err);
    showNotification("✕ Erreur lors de l'ajout de la dépense", "error");
  }
};

  /* ──── Helpers ──── */
  const pct = (p) => Math.min(100, p || 0);
  const progressClass = (p) =>
    p >= 100 ? "progress-fill--over" : p >= 80 ? "progress-fill--warn" : "progress-fill--ok";
  const valueClass = (p) =>
    p >= 100 ? "budget-stat-value--danger" : p >= 80 ? "budget-stat-value--warn" : "budget-stat-value--ok";

  if (loading) {
    return (
      <div className="app-layout">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <main className={`app-main${sidebarOpen && !isMobile ? "" : " sidebar-closed"}`}>
          <Navbar onMenuClick={() => setSidebarOpen(v => !v)} />
          <div className="page-content d-flex align-items-center justify-content-center" style={{ minHeight: 300 }}>
            <div className="text-center">
              <div className="spinner-border" style={{ color: "var(--clr-brand)" }} role="status" />
              <p className="mt-3" style={{ color: "var(--clr-text-sec)" }}>Chargement des budgets…</p>
            </div>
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
          {/* Header */}
          <div className="page-header d-flex flex-wrap justify-content-between align-items-start gap-3">
            <div>
              <h1 className="page-title">
                <LuChartBar size={22} style={{ color: "var(--clr-brand)" }} />
                Suivi des Budgets
              </h1>
              <p className="page-subtitle">Gérez vos budgets et suivez vos dépenses en temps réel</p>
            </div>
            <button
              className="btn btn-primary d-flex align-items-center gap-2"
              style={{ fontWeight: 600 }}
              onClick={() => { setEditingId(null); setNewBudget(EMPTY_BUDGET); setShowForm(v => !v); }}
            >
              <LuPlus size={17} />
              {showForm && !editingId ? "Annuler" : "Nouveau Budget"}
            </button>
          </div>

          {/* Global summary cards */}
          {budgetSummary && (
            <div className="row g-3 mb-4">
              {[
                { label: "Budget Total",       value: budgetSummary.total_budget,     icon: <LuDollarSign size={20} />, gradient: "var(--grad-balance)" },
                { label: "Dépensé ce mois",    value: budgetSummary.total_spent,      icon: <LuChartBar size={20} />,   gradient: "var(--grad-expense)" },
                { label: "Reste disponible",   value: budgetSummary.total_remaining,  icon: <LuSparkles size={20} />,   gradient: "var(--grad-income)" },
                { label: "Taux d'utilisation", value: `${Math.round(budgetSummary.overall_percentage)}%`, icon: <LuTrendingUp size={20} />, gradient: "var(--grad-purple)", isPercent: true, progress: budgetSummary.overall_percentage },
              ].map(card => (
                <div key={card.label} className="col-md-6 col-lg-3">
                  <div className="stat-card" style={{ background: card.gradient, border: "none" }}>
                    <div className="stat-card__icon">{card.icon}</div>
                    <div className="stat-card__label">{card.label}</div>
                    <div className="stat-card__value" style={{ fontSize: "1.5rem" }}>
                      {card.isPercent ? card.value : (
                        <>{Number(card.value).toLocaleString("fr-FR")} <span className="stat-card__unit">FCFA</span></>
                      )}
                    </div>
                    {card.progress !== undefined && (
                      <div className="progress-track" style={{ marginTop: "0.875rem", background: "rgba(255,255,255,0.25)" }}>
                        <div className="progress-fill" style={{ width: `${pct(card.progress)}%`, background: "rgba(255,255,255,0.9)" }} />
                      </div>
                    )}
                    <div className="stat-card__deco" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Create / Edit form */}
          {showForm && (
            <div className="section-card mb-4">
              <div className="section-card__header">
                <h3 className="section-card__title">
                  {editingId ? "✏️ Modifier le budget" : "➕ Nouveau budget"}
                </h3>
                <button className="btn-icon" onClick={closeForm} aria-label="Fermer"><LuX size={14} /></button>
              </div>
              <div className="section-card__body">
                <div className="row g-3">
                  <div className="col-md-3">
                    <label className="form-label">Nom du Budget *</label>
                    <input
                      type="text" className="form-control"
                      value={newBudget.name}
                      onChange={e => setNewBudget({ ...newBudget, name: e.target.value })}
                      placeholder="ex: Alimentation"
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">Nature</label>
                    <input
                      type="text" className="form-control"
                      value={newBudget.nature}
                      onChange={e => setNewBudget({ ...newBudget, nature: e.target.value })}
                      placeholder="ex: Dépenses alimentaires"
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">Budget Mensuel (FCFA)</label>
                    <input
                      type="number" className="form-control"
                      value={newBudget.budget_amount}
                      onChange={e => setNewBudget({ ...newBudget, budget_amount: e.target.value })}
                      placeholder="ex: 150000"
                      min="0" step="0.01"
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">Description</label>
                    <input
                      type="text" className="form-control"
                      value={newBudget.description}
                      onChange={e => setNewBudget({ ...newBudget, description: e.target.value })}
                      placeholder="Détails du budget"
                    />
                  </div>
                </div>
                <div className="d-flex gap-2 mt-3">
                  <button className="btn btn-primary d-flex align-items-center gap-2" onClick={handleSaveBudget}>
                    <LuCheck size={15} />
                    {editingId ? "Mettre à jour" : "Créer le budget"}
                  </button>
                  <button className="btn btn-secondary d-flex align-items-center gap-2" onClick={closeForm}>
                    <LuX size={15} /> Annuler
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* View toggle */}
          <div className="d-flex justify-content-end mb-3 gap-2">
            {["cards", "table"].map(mode => (
              <button
                key={mode}
                className="btn btn-sm"
                style={{
                  border: `1.5px solid ${viewMode === mode ? "var(--clr-brand)" : "var(--clr-border)"}`,
                  color: viewMode === mode ? "var(--clr-brand)" : "var(--clr-text-sec)",
                  background: viewMode === mode ? "var(--clr-brand-muted)" : "var(--clr-card)",
                  fontWeight: 500,
                }}
                onClick={() => setViewMode(mode)}
              >
                {mode === "cards" ? "📇 Cartes" : "📋 Tableau"}
              </button>
            ))}
          </div>

          {/* Empty state */}
          {budgets.length === 0 ? (
            <div className="section-card">
              <div className="empty-state">
                <span className="empty-state__icon">📭</span>
                <div className="empty-state__title">Aucun budget créé</div>
                <p className="empty-state__text">
                  Cliquez sur "Nouveau Budget" pour commencer à gérer vos dépenses.
                </p>
              </div>
            </div>
          ) : viewMode === "cards" ? (
            /* ── Cards view ── */
            <div className="row g-3">
              {budgets.map(budget => {
                const percentage = budget.percentage_spent || 0;
                return (
                  <div key={budget.id} className="col-md-6 col-lg-4">
                    <div className="budget-card">
                      {/* Card header */}
                      <div className="budget-card__header">
                        <div className="d-flex justify-content-between align-items-start">
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 16, color: "var(--clr-text)", marginBottom: 2 }}>
                              {budget.name}
                            </div>
                            {budget.nature && (
                              <div style={{ fontSize: 12, color: "var(--clr-text-muted)" }}>{budget.nature}</div>
                            )}
                          </div>
                          <span
                            className={`type-badge ${percentage >= 100 ? "type-badge--depense" : percentage >= 80 ? "type-badge--dette" : "type-badge--revenu"}`}
                          >
                            {Math.round(percentage)}%
                          </span>
                        </div>
                      </div>

                      {/* Card body */}
                      <div className="budget-card__body">
                        {budget.description && (
                          <p style={{ fontSize: 12, color: "var(--clr-text-sec)", fontStyle: "italic", marginBottom: "0.875rem" }}>
                            "{budget.description}"
                          </p>
                        )}

                        <div className="mb-3">
                          <div className="budget-stat-row">
                            <span className="budget-stat-label">Budget</span>
                            <span className="budget-stat-value">{Number(budget.budget_amount).toLocaleString("fr-FR")} FCFA</span>
                          </div>
                          <div className="budget-stat-row">
                            <span className="budget-stat-label">Dépensé</span>
                            <span className={`budget-stat-value ${valueClass(percentage)}`}>
                              {Number(budget.spent_this_month).toLocaleString("fr-FR")} FCFA
                            </span>
                          </div>
                          <div className="budget-stat-row">
                            <span className="budget-stat-label">Reste</span>
                            <span className="budget-stat-value budget-stat-value--ok">
                              {Number(budget.remaining_budget).toLocaleString("fr-FR")} FCFA
                            </span>
                          </div>
                        </div>

                        {/* Progress */}
                        <div className="progress-track mb-3">
                          <div className={`progress-fill ${progressClass(percentage)}`} style={{ width: `${pct(percentage)}%` }} />
                        </div>

                        {/* Alert */}
                        {percentage >= 100 && (
                          <div className="budget-alert budget-alert--over">
                            ⚠️ Budget dépassé de {(percentage - 100).toFixed(0)}%
                          </div>
                        )}
                        {percentage >= 80 && percentage < 100 && (
                          <div className="budget-alert budget-alert--warn">
                            ⚠️ {Math.round(percentage)}% du budget utilisé
                          </div>
                        )}

                        {/* Actions */}
                        <div className="d-flex gap-2 mt-3">
                          <button
                            className="btn btn-success btn-sm flex-fill d-flex align-items-center justify-content-center gap-1"
                            style={{ fontWeight: 500 }}
                            onClick={() => handleOpenExpense(budget)}
                          >
                            <LuPlus size={14} /> Dépense
                          </button>
                          <button
                            className="btn btn-sm flex-fill d-flex align-items-center justify-content-center gap-1"
                            style={{ border: "1px solid var(--clr-border)", color: "var(--clr-text-sec)", fontWeight: 500 }}
                            onClick={() => handleEditBudget(budget)}
                          >
                            <LuPencil size={14} /> Modifier
                          </button>
                          <button
                            className="btn btn-sm btn-icon btn-icon--danger"
                            onClick={() => handleDeleteBudget(budget.id)}
                            aria-label="Supprimer"
                          >
                            <LuTrash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* ── Table view ── */
            <div className="section-card">
              <div className="section-card__header">
                <h3 className="section-card__title">Budgets ({budgets.length})</h3>
              </div>
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead>
                    <tr>
                      <th>Nom</th>
                      <th>Nature</th>
                      <th className="text-end">Budget</th>
                      <th className="text-end">Dépensé</th>
                      <th className="text-end">Reste</th>
                      <th className="text-center">Utilisation</th>
                      <th className="text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {budgets.map(budget => (
                      <tr key={budget.id}>
                        <td style={{ fontWeight: 600 }}>{budget.name}</td>
                        <td style={{ color: "var(--clr-text-sec)" }}>{budget.nature || "—"}</td>
                        <td className="text-end" style={{ fontWeight: 500 }}>
                          {Number(budget.budget_amount).toLocaleString("fr-FR")} FCFA
                        </td>
                        <td className="text-end" style={{ color: "var(--clr-danger)", fontWeight: 500 }}>
                          {Number(budget.spent_this_month).toLocaleString("fr-FR")} FCFA
                        </td>
                        <td className="text-end" style={{ color: "var(--clr-success)", fontWeight: 500 }}>
                          {Number(budget.remaining_budget).toLocaleString("fr-FR")} FCFA
                        </td>
                        <td className="text-center">
                          <span className={`type-badge ${budget.percentage_spent >= 100 ? "type-badge--depense" : budget.percentage_spent >= 80 ? "type-badge--dette" : "type-badge--revenu"}`}>
                            {Math.round(budget.percentage_spent)}%
                          </span>
                        </td>
                        <td>
                          <div className="d-flex gap-1 justify-content-center">
                            <button className="btn-icon" onClick={() => handleOpenExpense(budget)} title="Ajouter dépense" style={{ color: "var(--clr-success)", borderColor: "var(--clr-success-bg)" }}>
                              <LuDollarSign size={14} />
                            </button>
                            <button className="btn-icon" onClick={() => handleEditBudget(budget)} title="Modifier">
                              <LuPencil size={14} />
                            </button>
                            <button className="btn-icon btn-icon--danger" onClick={() => handleDeleteBudget(budget.id)} title="Supprimer">
                              <LuTrash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <Footer />
      </main>

      {/* Expense quick-add modal */}
      {showExpenseForm && selectedBudget && (
        <div className="modal-overlay" onClick={() => { setShowExpenseForm(false); setSelectedBudget(null); }}>
          <div className="modal-panel" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h4 className="modal-title">
                <LuDollarSign size={17} style={{ color: "var(--clr-danger)", marginRight: 6 }} />
                Ajouter une dépense — <em>{selectedBudget.name}</em>
              </h4>
              <button className="btn-icon" onClick={() => { setShowExpenseForm(false); setSelectedBudget(null); }} aria-label="Fermer">
                <LuX size={14} />
              </button>
            </div>
            <div className="modal-body">
              <div className="mb-3">
                <label className="form-label">Description</label>
                <input
                  className="form-control"
                  value={expenseForm.description}
                  onChange={e => setExpenseForm({ ...expenseForm, description: e.target.value })}
                  placeholder="ex: courses, carburant…"
                />
              </div>
              <div className="mb-2">
                <label className="form-label">Montant (FCFA)</label>
                <input
                  type="number" min="0" className="form-control"
                  value={expenseForm.amount}
                  onChange={e => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                  placeholder="ex: 5000"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => { setShowExpenseForm(false); setSelectedBudget(null); }}>
                Annuler
              </button>
              <button className="btn btn-danger d-flex align-items-center gap-2" onClick={handleAddExpense}>
                <LuCheck size={15} /> Ajouter
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Budgets;
