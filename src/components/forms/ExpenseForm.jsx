import { useState, useEffect } from "react";

function ExpenseForm({ onSubmit, initialData = null, budgets = [] }) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [budgetId, setBudgetId] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (initialData) {
      setDescription(initialData.description || "");
      setAmount(initialData.amount || "");
      setBudgetId(initialData.budget_id || "");
      setCategory(initialData.category_id || "");
      setDate(initialData.transaction_date || new Date().toISOString().split('T')[0]);
    }
  }, [initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const data = {
        description,
        amount: parseFloat(amount),
        type: "depense",
        budget_id: budgetId || null,
        category_id: category || budgetId || null,
        transaction_date: date
      };
      
      await onSubmit(data);
      if (!initialData) {
        setDescription("");
        setAmount("");
        setBudgetId("");
        setCategory("");
        setDate(new Date().toISOString().split('T')[0]);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ padding: "20px" }}>
      <h4 style={{ color: "#E74C3C", marginBottom: "20px", fontWeight: "bold" }}>
        📊 Nouvelle Dépense
      </h4>

      <div className="mb-3">
        <label className="form-label" style={{ fontWeight: "500" }}>
          Description
        </label>
        <input
          type="text"
          className="form-control"
          style={{
            borderRadius: "8px",
            border: "1px solid #E0E0E0",
            padding: "10px 12px",
            fontSize: "14px"
          }}
          placeholder="Ex: Épicerie, Essence..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
      </div>

      <div className="mb-3">
        <label className="form-label" style={{ fontWeight: "500" }}>
          Montant (FCFA)
        </label>
        <input
          type="number"
          className="form-control"
          style={{
            borderRadius: "8px",
            border: "1px solid #E0E0E0",
            padding: "10px 12px",
            fontSize: "14px"
          }}
          placeholder="0.00"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
      </div>

      <div className="mb-3">
        <label className="form-label" style={{ fontWeight: "500" }}>
          Lier au Budget
        </label>
        <select
          className="form-control"
          style={{
            borderRadius: "8px",
            border: "1px solid #E0E0E0",
            padding: "10px 12px",
            fontSize: "14px"
          }}
          value={budgetId}
          onChange={(e) => setBudgetId(e.target.value)}
        >
          <option value="">-- Sélectionnez un budget --</option>
          {budgets.map((budget) => (
            <option key={budget.id} value={budget.id}>
              {budget.name} (Budget: {budget.budget_amount} FCFA)
            </option>
          ))}
        </select>
      </div>

      <div className="mb-3">
        <label className="form-label" style={{ fontWeight: "500" }}>
          Date
        </label>
       {/* 1. On récupère la date du jour au format ISO (YYYY-MM-DD) */}

{/* 2. Ton input mis à jour */}
<input
  type="date"
  className="form-control"
  style={{
    borderRadius: "8px",
    border: "1px solid #E0E0E0",
    padding: "10px 12px",
    fontSize: "14px"
  }}
  value={date}
  onChange={(e) => setDate(e.target.value)}
  min={today} // <--- C'est cette ligne qui bloque les dates anciennes
  required
/>
      </div>

      <button
        type="submit"
        disabled={loading}
        style={{
          backgroundColor: "#E74C3C",
          color: "white",
          border: "none",
          padding: "10px 20px",
          borderRadius: "8px",
          fontWeight: "500",
          cursor: loading ? "not-allowed" : "pointer",
          width: "100%",
          opacity: loading ? 0.7 : 1
        }}
      >
        {loading ? "Enregistrement..." : "Enregistrer la Dépense"}
      </button>
    </form>
  );
}

export default ExpenseForm;
