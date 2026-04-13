import { useState, useEffect } from "react";

function IncomeForm({ onSubmit, initialData = null }) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (initialData) {
      setDescription(initialData.description || "");
      setAmount(initialData.amount || "");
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
        type: "revenu",
        category_id: category || null,
        transaction_date: date
      };
      
      await onSubmit(data);
      if (!initialData) {
        setDescription("");
        setAmount("");
        setCategory("");
        setDate(new Date().toISOString().split('T')[0]);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ padding: "20px" }}>
      <h4 style={{ color: "#27AE60", marginBottom: "20px", fontWeight: "bold" }}>
        💰 Nouveau Revenu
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
          placeholder="Ex: Salaire, Freelance, Bonus..."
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
          Catégorie (Optionnel)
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
          placeholder="Ex: Salaire principal..."
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />
      </div>

      <div className="mb-3">
        <label className="form-label" style={{ fontWeight: "500" }}>
          Date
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
          value={date}
          onChange={(e) => setDate(e.target.value)}
          min={today} // <--- Ajoute ceci ici
          required
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        style={{
          backgroundColor: "#27AE60",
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
        {loading ? "Enregistrement..." : "Enregistrer le Revenu"}
      </button>
    </form>
  );
}

export default IncomeForm;
