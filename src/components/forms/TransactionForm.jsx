import { useState } from "react";

function TransactionForm() {

  const [type, setType] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    const transaction = {
      type,
      amount,
      description
    };

    console.log(transaction);
  };

  return (
    <form onSubmit={handleSubmit}>

      <h3>Ajouter transaction</h3>

      <select onChange={(e) => setType(e.target.value)}>
        <option value="">Choisir type</option>
        <option value="income">Revenu</option>
        <option value="expense">Dépense</option>
      </select>

      <input
        type="number"
        placeholder="Montant"
        onChange={(e) => setAmount(e.target.value)}
      />

      <input
        type="text"
        placeholder="Description"
        onChange={(e) => setDescription(e.target.value)}
      />

      <button type="submit">Ajouter</button>

    </form>
  );
}

export default TransactionForm;