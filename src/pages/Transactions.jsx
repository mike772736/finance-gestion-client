// src/pages/Transactions.jsx
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ExpenseForm from "../components/forms/ExpenseForm";
import IncomeForm from "../components/forms/IncomeForm";
import DebtForm from "../components/forms/DebtForm";
import {
  LuPlus, LuPencil, LuTrash2,
  LuWallet, LuDollarSign,
  LuX, LuCreditCard, LuCheck,
} from "react-icons/lu";
import { FaExclamationTriangle } from "react-icons/fa";
import { useFinance } from "../contexts/FinanceContext";
import { useNotification } from "../contexts/NotificationContext";

const TABS = [
  { key: "depense", label: "Dépenses", Icon: LuWallet },
  { key: "revenu",  label: "Revenus",  Icon: LuDollarSign },
  { key: "dette",   label: "Dettes",   Icon: FaExclamationTriangle },
];

function Transactions() {
  const { search } = useLocation();
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  
  const { 
    transactions = [], 
    budgets = [], 
    addTransaction, 
    updateTransaction, 
    deleteTransaction, 
    refreshAllData 
  } = useFinance();

  const [activeTab, setActiveTab] = useState("depense");
  const [showForm, setShowForm]   = useState(false);
  const [editing, setEditing]     = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 768);
  const [isMobile, setIsMobile]       = useState(window.innerWidth < 768);

  // Sync URL
  useEffect(() => {
    const params = new URLSearchParams(search);
    const action = params.get("action");
    const type = params.get("type");
    if (action === "new" && type && TABS.some(t => t.key === type)) {
      setActiveTab(type); 
      setShowForm(true);
      navigate("/transactions", { replace: true });
    }
  }, [search, navigate]);

  // Responsive
  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) setSidebarOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  /* ──── ACTIONS ──── */

  const handleAdd = async (formData) => {
    try {
      await addTransaction({ ...formData, type: activeTab });
      closeModal();
      showNotification("✓ Ajouté avec succès !", "success");
    } catch (error) {
      showNotification("✕ Erreur lors de l'ajout", "error");
    }
  };

  const handleEdit = async (formData) => {
    try {
      await updateTransaction(editing.id, { ...formData, type: editing.type });
      closeModal();
      showNotification("✓ Modifié !", "success");
    } catch (error) {
      showNotification("✕ Erreur lors de la modification", "error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer cette transaction ?")) return;
    try {
      await deleteTransaction(id);
      showNotification("✓ Supprimé !", "success");
    } catch (error) {
      showNotification("✕ Erreur", "error");
    }
  };

  // FONCTION SOLDER (Dette -> Dépense)
  const handleSettleDebt = async (debt) => {
    if (!window.confirm(`Solder la dette "${debt.description}" ?\nCeci créera une dépense de ${Number(debt.amount).toLocaleString()} FCFA.`)) return;
    try {
      const expensePayload = {
        description: `Remboursement : ${debt.description}`,
        amount: debt.amount,
        type: 'depense',
        transaction_date: new Date().toISOString().split('T')[0],
        category_id: null
      };
      await addTransaction(expensePayload);
      await deleteTransaction(debt.id);
      showNotification("✓ Dette soldée avec succès !", "success");
    } catch (error) {
      showNotification("✕ Erreur lors du règlement", "error");
    }
  };

  /* ──── UI HELPERS ──── */
  const openAdd = () => { setEditing(null); setShowForm(true); };
  const openEdit = (t) => { setEditing(t); setActiveTab(t.type); setShowForm(true); };
  const closeModal = () => { setShowForm(false); setEditing(null); };

  const filtered = transactions.filter(t => t.type === activeTab);
  const total    = filtered.reduce((s, t) => s + Number(t.amount || 0), 0);
  const onSubmit = editing ? handleEdit : handleAdd;

  const tabColor = { depense: "var(--clr-danger)", revenu: "var(--clr-success)", dette: "var(--clr-warning-dk)" };

  return (
    <div className="app-layout">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className={`app-main${sidebarOpen && !isMobile ? "" : " sidebar-closed"}`}>
        <Navbar onMenuClick={() => setSidebarOpen(v => !v)} />

        <div className="page-content">
          <div className="page-header d-flex flex-wrap justify-content-between align-items-start gap-3">
            <div>
              <h1 className="page-title">
                <LuCreditCard size={22} style={{ color: "var(--clr-brand)" }} /> Gestion des Transactions
              </h1>
              <p className="page-subtitle">Suivez vos finances</p>
            </div>
            <button className="btn btn-primary d-flex align-items-center gap-2" onClick={openAdd}>
              <LuPlus size={17} /> Nouvelle transaction
            </button>
          </div>

          <div className="tab-pills mb-4">
            {TABS.map(({ key, label, Icon }) => (
              <button
                key={key}
                className={`tab-pill ${activeTab === key ? `active--${key}` : ""}`}
                onClick={() => setActiveTab(key)}
              >
                <Icon size={15} /> {label}
                <span style={{
                    background: activeTab === key ? tabColor[key] : "var(--clr-border)",
                    color: "#fff", borderRadius: 999, fontSize: 11, padding: "1px 7px", marginLeft: 6
                }}>
                  {transactions.filter(t => t.type === key).length}
                </span>
              </button>
            ))}
          </div>

          <div className="alert shadow-sm mb-4 d-flex justify-content-between align-items-center" 
               style={{ background: "var(--clr-card)", borderLeft: `4px solid ${tabColor[activeTab]}` }}>
            <span className="fw-bold text-uppercase" style={{ fontSize: 12 }}>Total {activeTab} :</span>
            <span className="h4 mb-0 fw-bold" style={{ color: tabColor[activeTab] }}>{total.toLocaleString("fr-FR")} FCFA</span>
          </div>

          <div className="section-card">
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Description</th>
                    <th className="text-end">Montant</th>
                    <th className="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(t => (
                    <tr key={t.id}>
                      <td style={{ color: "var(--clr-text-muted)", fontSize: 13 }}>
                        {t.transaction_date ? new Date(t.transaction_date).toLocaleDateString("fr-FR") : '-'}
                      </td>
                      <td className="fw-medium">{t.description}</td>
                      <td className="text-end fw-bold" style={{ color: tabColor[t.type] }}>
                        {Number(t.amount).toLocaleString("fr-FR")} FCFA
                      </td>
                      <td>
                        <div className="d-flex gap-2 justify-content-center">
                          {t.type === "dette" && (
                            <button className="btn-icon text-success" title="Solder" onClick={() => handleSettleDebt(t)}>
                              <LuCheck size={16} />
                            </button>
                          )}
                          <button className="btn-icon" onClick={() => openEdit(t)}><LuPencil size={14} /></button>
                          <button className="btn-icon text-danger" onClick={() => handleDelete(t.id)}><LuTrash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <Footer />
      </main>

      {showForm && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-panel" onClick={e => e.stopPropagation()} style={{ maxWidth: 480 }}>
            <div className="modal-header">
              <h4 className="modal-title">{editing ? "Modifier" : "Ajouter"}</h4>
              <button className="btn-icon" onClick={closeModal}><LuX size={14} /></button>
            </div>
            <div className="modal-body">
              {activeTab === "depense" && <ExpenseForm onSubmit={onSubmit} budgets={budgets} initialData={editing} />}
              {activeTab === "revenu" && <IncomeForm onSubmit={onSubmit} initialData={editing} />}
              {activeTab === "dette" && <DebtForm onSubmit={onSubmit} initialData={editing} />}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Transactions;