import { useState, useEffect } from "react";

function DebtForm({ onSubmit, initialData = null }) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [creditor, setCreditor] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(false);
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (initialData) {
      setDescription(initialData.description || "");
      setAmount(initialData.amount || "");
      setCreditor(initialData.category_id || "");
      setDueDate(initialData.transaction_date || "");
    }
  }, [initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const data = {
        description,
        amount: parseFloat(amount),
        type: "dette",
        category_id: creditor || null,
        transaction_date: dueDate
      };
      
      await onSubmit(data);
      if (!initialData) {
        setDescription("");
        setAmount("");
        setCreditor("");
        setDueDate("");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ padding: "20px" }}>
      <h4 style={{ color: "#F39C12", marginBottom: "20px", fontWeight: "bold" }}>
        📋 Nouvelle Dette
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
          placeholder="Ex: Crédit bancaire, Prêt personnel..."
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
          Créancier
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
          placeholder="Ex: Banque ABC, Personne..."
          value={creditor}
          onChange={(e) => setCreditor(e.target.value)}
        />
      </div>

      <div className="mb-3">
        <label className="form-label" style={{ fontWeight: "500" }}>
          Date d'échéance
        </label>
       <input
          type="date"
          className="form-control"
          style={{
            borderRadius: "8px",
            border: "1px solid #E0E0E0",
            padding: "10px 12px",
            fontSize: "14px"
          }}
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          min={today} 
          required
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        style={{
          backgroundColor: "#F39C12",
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
        {loading ? "Enregistrement..." : "Enregistrer la Dette"}
      </button>
    </form>
  );
}

export default DebtForm;
