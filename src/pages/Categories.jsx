// src/pages/Categories.jsx
import { useEffect, useState } from "react";
import axios from "axios";
import { API_URL } from "../config";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [showForm, setShowForm] = useState(false);
  const [newCategory, setNewCategory] = useState({
    name: "",
    type: "depense",
    budget: ""
  });
  const [editingId, setEditingId] = useState(null);

  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${API_URL}/categories`);
      setCategories(res.data);
    } catch (err) {
      console.error("Erreur chargement catégories:", err);
      alert("Erreur lors du chargement des catégories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (isMobile) setSidebarOpen(false);
  }, [isMobile]);

  const handleAddCategory = async () => {
    if (!newCategory.name.trim()) {
      alert("Veuillez entrer un nom de catégorie");
      return;
    }

    try {
      const payload = {
        name: newCategory.name,
        type: newCategory.type,
        budget: newCategory.budget ? parseFloat(newCategory.budget) : null,
      };

      if (editingId) {
        const res = await axios.put(`${API_URL}/categories/${editingId}`, payload);
        setCategories(
          categories.map((cat) => (cat.id === editingId ? res.data : cat))
        );
      } else {
        const res = await axios.post(`${API_URL}/categories`, payload);
        setCategories([...categories, res.data]);
      }

      setShowForm(false);
      setNewCategory({ name: "", type: "depense", budget: "" });
      setEditingId(null);
    } catch (err) {
      console.error("Erreur:", err);
      alert("Erreur lors de la sauvegarde");
    }
  };

  const handleEditCategory = (category) => {
    setNewCategory({
      name: category.name,
      type: category.type,
      budget: category.budget || "",
    });
    setEditingId(category.id);
    setShowForm(true);
  };

  const handleDeleteCategory = async (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cette catégorie ?")) {
      try {
        await axios.delete(`${API_URL}/categories/${id}`);
        setCategories(categories.filter((cat) => cat.id !== id));
      } catch (err) {
        console.error("Erreur suppression:", err);
        alert("Erreur lors de la suppression");
      }
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setNewCategory({ name: "", type: "depense", budget: "" });
    setEditingId(null);
  };

  if (loading) return <div className="container mt-5"><p>Chargement...</p></div>;

  return (
    <div className="d-flex flex-column">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div
        className="flex-grow-1 d-flex flex-column"
        style={{
          minHeight: "100vh",
          marginLeft: sidebarOpen && !isMobile ? 250 : 0,
          transition: "margin-left 0.3s",
          backgroundColor: "#f8f9fa",
        }}
      >
        <Navbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

        <div className="container mt-4 mb-5 flex-grow-1">
          <div className="row mb-4">
            <div className="col">
              <h2>Gestion des Catégories & Budgets</h2>
            </div>
            <div className="col-auto">
              <button
                className="btn btn-primary"
                onClick={() => {
                  setEditingId(null);
                  setNewCategory({ name: "", type: "depense", budget: "" });
                  setShowForm(!showForm);
                }}
              >
                ➕ Nouvelle Catégorie
              </button>
            </div>
          </div>

          {/* Formulaire */}
          {showForm && (
            <div className="card mb-4">
              <div className="card-body">
                <h5 className="card-title">
                  {editingId ? "Modifier une catégorie" : "Créer une nouvelle catégorie"}
                </h5>

                <div className="row">
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Nom</label>
                    <input
                      type="text"
                      className="form-control"
                      value={newCategory.name}
                      onChange={(e) =>
                        setNewCategory({ ...newCategory, name: e.target.value })
                      }
                      placeholder="ex: Alimentation"
                    />
                  </div>

                  <div className="col-md-4 mb-3">
                    <label className="form-label">Type</label>
                    <select
                      className="form-select"
                      value={newCategory.type}
                      onChange={(e) =>
                        setNewCategory({ ...newCategory, type: e.target.value })
                      }
                    >
                      <option value="revenu">Revenu</option>
                      <option value="depense">Dépense</option>
                    </select>
                  </div>

                  <div className="col-md-4 mb-3">
                    <label className="form-label">Budget Mensuel (optionnel)</label>
                    <input
                      type="number"
                      className="form-control"
                      value={newCategory.budget}
                      onChange={(e) =>
                        setNewCategory({ ...newCategory, budget: e.target.value })
                      }
                      placeholder="ex: 50000"
                      min="0"
                    />
                  </div>
                </div>

                <div className="gap-2 d-flex">
                  <button className="btn btn-success" onClick={handleAddCategory}>
                    {editingId ? "✓ Mettre à jour" : "✓ Ajouter"}
                  </button>
                  <button className="btn btn-secondary" onClick={closeForm}>
                    Annuler
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Tableau */}
          <div className="card">
            <div className="card-header">
              <h6 className="mb-0">Catégories ({categories.length})</h6>
            </div>
            <div className="card-body table-responsive">
              {categories.length === 0 ? (
                <p className="text-muted text-center">Aucune catégorie créée</p>
              ) : (
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th>Nom</th>
                      <th>Type</th>
                      <th>Budget Mensuel</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((cat) => (
                      <tr key={cat.id}>
                        <td className="fw-bold">{cat.name}</td>
                        <td>
                          <span
                            className={`badge ${
                              cat.type === "revenu"
                                ? "bg-success"
                                : "bg-danger"
                            }`}
                          >
                            {cat.type === "revenu" ? "Revenu" : "Dépense"}
                          </span>
                        </td>
                        <td>
                          {cat.budget
                            ? `${Number(cat.budget).toLocaleString()} FCFA`
                            : "-"}
                        </td>
                        <td>
                          <button
                            className="btn btn-sm btn-warning me-2"
                            onClick={() => handleEditCategory(cat)}
                          >
                            ✏ Edit
                          </button>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => handleDeleteCategory(cat.id)}
                          >
                            🗑 Supprimer
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>

        <Footer />
      </div>
    </div>
  );
}

export default Categories;
