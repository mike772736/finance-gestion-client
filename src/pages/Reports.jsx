// src/pages/Reports.jsx
import { useEffect, useState, useRef, useCallback } from "react";
import axios from "axios";
import { API_URL } from "../config";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Toast from "../components/Toast";
import { Bar, Line } from "react-chartjs-2";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
  ArcElement
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, PointElement, LineElement, ArcElement);

function Reports() {
  const [monthly, setMonthly] = useState([]);
  const [yearly, setYearly] = useState([]);
  const [daily, setDaily] = useState({ summary: [], transactions: [], from: null, to: null });
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [notification, setNotification] = useState(null);
  const [filterPeriod, setFilterPeriod] = useState("monthly"); // monthly | yearly | daily
  const [loading, setLoading] = useState(true);
  const reportRef = useRef(null);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR').format(amount) + " FCFA";
  };
  const formatDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR'); // Transforme 2026-04-11T... en 11/04/2026
};

  const fetchReports = useCallback(async () => {
  const token = localStorage.getItem("token");
  if (!token) return; // Sécurité supplémentaire

  setLoading(true);
  try {
    const resMonth = await axios.get(`${API_URL}/reports/monthly`);
    const resYear = await axios.get(`${API_URL}/reports/yearly`);
    const resDaily = await axios.get(`${API_URL}/reports/daily`);
    setMonthly(resMonth.data);
    setYearly(resYear.data);
    setDaily(resDaily.data);
  } catch(err) {
    console.error(err);
    // Évite d'afficher une notification si c'est juste une 401 au chargement
    if (err.response?.status !== 401) {
      showNotification("Erreur lors du chargement des rapports", "error");
    }
  } finally {
    setLoading(false);
  }
}, []); // [] signifie que la fonction ne change jamais

// 3. Utilise-la dans le useEffect
useEffect(() => { 
  fetchReports(); 
}, [fetchReports]);

  const showNotification = (message, type = "info") => {
    setNotification({ message, type });
  };

  useEffect(() => { fetchReports() }, []);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (isMobile) setSidebarOpen(false);
  }, [isMobile]);

  const exportToPDF = async () => {
    try {
      const element = reportRef.current;
      const canvas = await html2canvas(element, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const imgWidth = 210 - 20;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      pdf.addImage(imgData, "PNG", 10, 10, imgWidth, imgHeight);
      pdf.save(`rapport-financier-${new Date().toLocaleDateString()}.pdf`);
      showNotification("Rapport exporté en PDF avec succès", "success");
    } catch(err) {
      console.error(err);
      showNotification("Erreur lors de l'export PDF", "error");
    }
  };

  const exportToExcel = () => {
    try {
      let csvContent = "data:text/csv;charset=utf-8,";
      csvContent += "RAPPORT FINANCIER\n";
      csvContent += new Date().toLocaleDateString() + "\n\n";
      
      csvContent += "DONNÉES MENSUELLES\n";
      csvContent += "Mois,Revenus (FCFA),Dépenses (FCFA),Solde (FCFA)\n";
      monthly.forEach(m => {
        csvContent += `${m.month},${m.revenus},${m.depenses},${m.revenus - m.depenses}\n`;
      });
      
      csvContent += "\n\nDONNÉES ANNUELLES\n";
      csvContent += "Année,Revenus (FCFA),Dépenses (FCFA),Solde (FCFA)\n";
      yearly.forEach(y => {
        csvContent += `${y.year},${y.revenus},${y.depenses},${y.revenus - y.depenses}\n`;
      });

      csvContent += "\n\nDONNÉES JOURNALIÈRES\n";
      csvContent += `Période,${daily.from || ""} -> ${daily.to || ""}\n`;
      csvContent += "Jour,Revenus (FCFA),Dépenses (FCFA),Solde (FCFA)\n";
      (daily.summary || []).forEach(d => {
        csvContent += `${d.day},${d.revenus},${d.depenses},${d.revenus - d.depenses}\n`;
      });

      csvContent += "\n\nDÉTAIL TRANSACTIONS (PÉRIODE)\n";
      csvContent += "Date,Heure,Type,Montant,Catégorie,Nature,Description catégorie,Description transaction\n";
      (daily.transactions || []).forEach(t => {
        const createdAt = t.created_at ? new Date(t.created_at) : null;
        const date = t.transaction_date || (createdAt ? createdAt.toLocaleDateString() : "");
        const time = createdAt ? createdAt.toLocaleTimeString() : "";
        const cat = t.category?.name || "";
        const nature = t.category?.nature || "";
        const catDesc = t.category?.description || "";
        csvContent += `${date},${time},${t.type},${t.amount},${cat},${nature},${catDesc},"${(t.description || "").replaceAll('"', '""')}"\n`;
      });
      
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `rapport-financier-${new Date().toLocaleDateString()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showNotification("Rapport exporté en Excel avec succès", "success");
    } catch(err) {
      console.error(err);
      showNotification("Erreur lors de l'export Excel", "error");
    }
  };

  // --- DATA GRAPH - MENSUEL ---
  const monthlyData = {
    labels: monthly.map(m => m.month),
    datasets: [
      { label: 'Revenus', data: monthly.map(m => m.revenus), backgroundColor: '#198754', borderColor: '#198754', borderWidth: 2, fill: false },
      { label: 'Dépenses', data: monthly.map(m => m.depenses), backgroundColor: '#dc3545', borderColor: '#dc3545', borderWidth: 2, fill: false }
    ]
  };

  // --- DATA GRAPH - ANNUEL ---
  const yearlyData = {
    labels: yearly.map(y => y.year),
    datasets: [
      { label: 'Revenus', data: yearly.map(y => y.revenus), backgroundColor: '#198754', borderColor: '#198754', borderWidth: 2, tension: 0.4 },
      { label: 'Dépenses', data: yearly.map(y => y.depenses), backgroundColor: '#dc3545', borderColor: '#dc3545', borderWidth: 2, tension: 0.4 }
    ]
  };

  // --- DATA GRAPH - JOURNALIER ---
  const dailySummary = daily?.summary || [];
  const dailyData = {
    labels: dailySummary.map(d => d.day),
    datasets: [
      { label: 'Revenus', data: dailySummary.map(d => parseFloat(d.revenus) || 0), backgroundColor: '#198754', borderColor: '#198754', borderWidth: 2, tension: 0.3 },
      { label: 'Dépenses', data: dailySummary.map(d => parseFloat(d.depenses) || 0), backgroundColor: '#dc3545', borderColor: '#dc3545', borderWidth: 2, tension: 0.3 }
    ]
  };

  // Calculs des totaux
  const totalMonthlyRevenue = monthly.reduce((sum, m) => sum + m.revenus, 0);
  const totalMonthlyExpense = monthly.reduce((sum, m) => sum + m.depenses, 0);
  const totalYearlyRevenue = yearly.reduce((sum, y) => sum + y.revenus, 0);
  const totalYearlyExpense = yearly.reduce((sum, y) => sum + y.depenses, 0);
  const totalDailyRevenue = dailySummary.reduce((sum, d) => sum + (parseFloat(d.revenus) || 0), 0);
  const totalDailyExpense = dailySummary.reduce((sum, d) => sum + (parseFloat(d.depenses) || 0), 0);

  const currentMonthData = monthly.length > 0 ? monthly[monthly.length - 1] : null;
  const currentYearData = yearly.length > 0 ? yearly[yearly.length - 1] : null;
  const currentDayData = dailySummary.length > 0 ? dailySummary[dailySummary.length - 1] : null;

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false, // Permet de mieux gérer la hauteur
    plugins: {
      legend: { position: 'top', labels: { usePointStyle: true, padding: 15, font: { size: 12, weight: 500 } } }
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div
        className="flex-grow-1 d-flex flex-column"
        style={{
          marginLeft: sidebarOpen && !isMobile ? 250 : 0,
          transition: "margin-left 0.3s",
          backgroundColor: "#f8f9fa"
        }}
      >
        <Navbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

        <div className="container-fluid mt-4 px-4 mb-5 flex-grow-1" ref={reportRef}>
          {/* Header Section */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px", backgroundColor: "white", padding: "20px", borderRadius: "10px", boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}>
            <div>
              <h2 style={{ margin: 0, color: "#333" }}>📊 Rapports Financiers</h2>
              <p style={{ margin: "5px 0 0 0", color: "#666", fontSize: "14px" }}>Analysez vos données financières en détail</p>
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button className="btn btn-primary" onClick={fetchReports} disabled={loading}>
                {loading ? "⏳ Actualisación..." : "🔄 Actualiser"}
              </button>
              <button className="btn btn-success" onClick={exportToPDF}>📄 PDF</button>
              <button className="btn btn-info" onClick={exportToExcel} style={{ color: "white" }}>📊 CSV</button>
            </div>
          </div>

          {/* Filtres de Période */}
          <div style={{ marginBottom: "25px" }}>
            <div className="btn-group" role="group">
              <button type="button" className={`btn ${filterPeriod === "monthly" ? "btn-primary" : "btn-outline-primary"}`} onClick={() => setFilterPeriod("monthly")}>📅 Mensuel</button>
              <button type="button" className={`btn ${filterPeriod === "yearly" ? "btn-primary" : "btn-outline-primary"}`} onClick={() => setFilterPeriod("yearly")}>📈 Annuel</button>
              <button type="button" className={`btn ${filterPeriod === "daily" ? "btn-primary" : "btn-outline-primary"}`} onClick={() => setFilterPeriod("daily")}>🗓️ Journalier</button>
            </div>
          </div>

          {/* Cartes Statistique Dynamiques */}
          <div className="row g-3 mb-4">
            {filterPeriod === "monthly" && currentMonthData && (
              <>
                <div className="col-md-3"><div className="card border-0 shadow-sm" style={{ backgroundColor: "#e7f5e9" }}><div className="card-body"><h6 style={{ color: "#198754", fontWeight: "bold" }}>💰 Revenus ce mois</h6><h3 style={{ color: "#198754", margin: "10px 0 0 0" }}>{formatCurrency(currentMonthData.revenus)}</h3></div></div></div>
                <div className="col-md-3"><div className="card border-0 shadow-sm" style={{ backgroundColor: "#f8d7da" }}><div className="card-body"><h6 style={{ color: "#dc3545", fontWeight: "bold" }}>💸 Dépenses ce mois</h6><h3 style={{ color: "#dc3545", margin: "10px 0 0 0" }}>{formatCurrency(currentMonthData.depenses)}</h3></div></div></div>
                <div className="col-md-3"><div className="card border-0 shadow-sm" style={{ backgroundColor: "#cfe2ff" }}><div className="card-body"><h6 style={{ color: "#0d6efd", fontWeight: "bold" }}>📊 Solde ce mois</h6><h3 style={{ color: "#0d6efd", margin: "10px 0 0 0" }}>{formatCurrency(currentMonthData.revenus - currentMonthData.depenses)}</h3></div></div></div>
                <div className="col-md-3"><div className="card border-0 shadow-sm" style={{ backgroundColor: "#fff3cd" }}><div className="card-body"><h6 style={{ color: "#856404", fontWeight: "bold" }}>📈 Total Revenus</h6><h3 style={{ color: "#856404", margin: "10px 0 0 0" }}>{formatCurrency(totalMonthlyRevenue)}</h3></div></div></div>
              </>
            )}
            {filterPeriod === "yearly" && currentYearData && (
              <>
                <div className="col-md-3"><div className="card border-0 shadow-sm" style={{ backgroundColor: "#e7f5e9" }}><div className="card-body"><h6 style={{ color: "#198754", fontWeight: "bold" }}>💰 Revenus cette année</h6><h3 style={{ color: "#198754", margin: "10px 0 0 0" }}>{formatCurrency(currentYearData.revenus)}</h3></div></div></div>
                <div className="col-md-3"><div className="card border-0 shadow-sm" style={{ backgroundColor: "#f8d7da" }}><div className="card-body"><h6 style={{ color: "#dc3545", fontWeight: "bold" }}>💸 Dépenses cette année</h6><h3 style={{ color: "#dc3545", margin: "10px 0 0 0" }}>{formatCurrency(currentYearData.depenses)}</h3></div></div></div>
                <div className="col-md-3"><div className="card border-0 shadow-sm" style={{ backgroundColor: "#cfe2ff" }}><div className="card-body"><h6 style={{ color: "#0d6efd", fontWeight: "bold" }}>📊 Solde cette année</h6><h3 style={{ color: "#0d6efd", margin: "10px 0 0 0" }}>{formatCurrency(currentYearData.revenus - currentYearData.depenses)}</h3></div></div></div>
                <div className="col-md-3"><div className="card border-0 shadow-sm" style={{ backgroundColor: "#fff3cd" }}><div className="card-body"><h6 style={{ color: "#856404", fontWeight: "bold" }}>📈 Total Revenus</h6><h3 style={{ color: "#856404", margin: "10px 0 0 0" }}>{formatCurrency(totalYearlyRevenue)}</h3></div></div></div>
              </>
            )}
            {filterPeriod === "daily" && currentDayData && (
              <>
                <div className="col-md-3"><div className="card border-0 shadow-sm" style={{ backgroundColor: "#e7f5e9" }}><div className="card-body"><h6 style={{ color: "#198754", fontWeight: "bold" }}>💰 Revenus du jour</h6><h3 style={{ color: "#198754", margin: "10px 0 0 0" }}>{formatCurrency(totalDailyRevenue)}</h3><div className="text-muted small mt-1">{daily.from} → {daily.to}</div></div></div></div>
                <div className="col-md-3"><div className="card border-0 shadow-sm" style={{ backgroundColor: "#f8d7da" }}><div className="card-body"><h6 style={{ color: "#dc3545", fontWeight: "bold" }}>💸 Dépenses du jour</h6><h3 style={{ color: "#dc3545", margin: "10px 0 0 0" }}>{formatCurrency(totalDailyExpense)}</h3></div></div></div>
                <div className="col-md-3"><div className="card border-0 shadow-sm" style={{ backgroundColor: "#cfe2ff" }}><div className="card-body"><h6 style={{ color: "#0d6efd", fontWeight: "bold" }}>📊 Solde du jour</h6><h3 style={{ color: "#0d6efd", margin: "10px 0 0 0" }}>{formatCurrency(totalDailyRevenue - totalDailyExpense)}</h3></div></div></div>
                <div className="col-md-3"><div className="card border-0 shadow-sm" style={{ backgroundColor: "#fff3cd" }}><div className="card-body"><h6 style={{ color: "#856404", fontWeight: "bold" }}>🗓️ Dernier jour</h6><h3 style={{ color: "#856404", margin: "10px 0 0 0" }}>{currentDayData.day}</h3></div></div></div>
              </>
            )}
          </div>

          {/* Graphique Section */}
          <div className="row g-3">
            <div className="col-lg-8">
              <div className="card border-0 shadow-sm">
                <div className="card-body">
                  <h5 className="card-title mb-3">
                    {filterPeriod === "monthly" && "📊 Graphique Mensuel"}
                    {filterPeriod === "yearly" && "📈 Graphique Annuel"}
                    {filterPeriod === "daily" && "🗓️ Graphique Journalier"}
                  </h5>
                  <div style={{ height: "300px" }}>
                    {filterPeriod === "monthly" && <Bar data={monthlyData} options={chartOptions} />}
                    {filterPeriod === "yearly" && <Line data={yearlyData} options={chartOptions} />}
                    {filterPeriod === "daily" && <Line data={dailyData} options={chartOptions} />}
                  </div>
                </div>
              </div>
            </div>
            
            {/* Analyse Rapide */}
            <div className="col-lg-4">
              <div className="card border-0 shadow-sm">
                <div className="card-body">
                  <h5 className="card-title mb-3">💡 Analyse Rapide</h5>
                  <ul style={{ listStyle: "none", padding: 0 }}>
                    <li style={{ marginBottom: "12px", padding: "10px", backgroundColor: "#f8f9fa", borderRadius: "6px" }}>
                      <small><strong>Revenus Totaux:</strong></small><br/>
                      <strong style={{ color: "#198754" }}>
                        {formatCurrency(filterPeriod === "monthly" ? totalMonthlyRevenue : filterPeriod === "yearly" ? totalYearlyRevenue : totalDailyRevenue)}
                      </strong>
                    </li>
                    <li style={{ marginBottom: "12px", padding: "10px", backgroundColor: "#f8f9fa", borderRadius: "6px" }}>
                      <small><strong>Dépenses Totales:</strong></small><br/>
                      <strong style={{ color: "#dc3545" }}>
                        {formatCurrency(filterPeriod === "monthly" ? totalMonthlyExpense : filterPeriod === "yearly" ? totalYearlyExpense : totalDailyExpense)}
                      </strong>
                    </li>
                    <li style={{ marginBottom: "12px", padding: "10px", backgroundColor: "#f8f9fa", borderRadius: "6px" }}>
                      <small><strong>Solde Net:</strong></small><br/>
                      <strong style={{ color: "#0d6efd" }}>
                        {formatCurrency(filterPeriod === "monthly" ? (totalMonthlyRevenue - totalMonthlyExpense) : filterPeriod === "yearly" ? (totalYearlyRevenue - totalYearlyExpense) : (totalDailyRevenue - totalDailyExpense))}
                      </strong>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Tableau de détail */}
          <div className="row mt-4">
            <div className="col-12">
              <div className="card border-0 shadow-sm">
                <div className="card-body">
                  <h5 className="card-title mb-3">
                    {filterPeriod === "monthly" ? "📋 Détail Mensuel" : filterPeriod === "yearly" ? "📋 Détail Annuel" : "📋 Détail Journalier"}
                  </h5>
                  <div className="table-responsive">
                    {filterPeriod !== "daily" ? (
                      <table className="table table-hover">
                        <thead style={{ backgroundColor: "#f8f9fa" }}>
                          <tr>
                            <th>{filterPeriod === "monthly" ? "Mois" : "Année"}</th>
                            <th className="text-end">Revenus</th>
                            <th className="text-end">Dépenses</th>
                            <th className="text-end">Solde</th>
                            <th className="text-end">% Épargne</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(filterPeriod === "monthly" ? monthly : yearly).map((item, index) => (
                            <tr key={index}>
                              <td><strong>{filterPeriod === "monthly" ? item.month : item.year}</strong></td>
                              <td className="text-end" style={{ color: "#198754", fontWeight: "500" }}>{formatCurrency(item.revenus)}</td>
                              <td className="text-end" style={{ color: "#dc3545", fontWeight: "500" }}>{formatCurrency(item.depenses)}</td>
                              <td className="text-end" style={{ fontWeight: "500" }}>{formatCurrency(item.revenus - item.depenses)}</td>
                              <td className="text-end" style={{ color: "#856404", fontWeight: "500" }}>
                                {item.revenus > 0 ? (((item.revenus - item.depenses) / item.revenus) * 100).toFixed(1) : "0.0"}%
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <>
                        <table className="table table-hover">
                          <thead style={{ backgroundColor: "#f8f9fa" }}>
                            <tr>
                              <th>Jour</th>
                              <th className="text-end">Revenus</th>
                              <th className="text-end">Dépenses</th>
                              <th className="text-end">Solde</th>
                            </tr>
                          </thead>
                          <tbody>
                            {dailySummary.map((d, idx) => (
                              <tr key={idx}>
                                <td><strong>{d.day}</strong></td>
                                <td className="text-end" style={{ color: "#198754", fontWeight: 500 }}>{formatCurrency(d.revenus)}</td>
                                <td className="text-end" style={{ color: "#dc3545", fontWeight: 500 }}>{formatCurrency(d.depenses)}</td>
                                <td className="text-end" style={{ fontWeight: 500 }}>{formatCurrency(d.revenus - d.depenses)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        <div className="mt-4">
                          <h6 className="mb-2">Transactions</h6>
                          <div className="table-responsive">
                            <table className="table table-sm table-striped">
                              <thead>
                                <tr>
                                  <th>Date</th>
                                  <th>Heure</th>
                                  <th>Type</th>
                                  <th className="text-end">Montant</th>
                                  <th>Description</th>
                                </tr>
                              </thead>
                              <tbody>
                                {(daily.transactions || []).map((t) => (
                                  <tr key={t.id}>
                                    {/* On applique le formatDate ici */}
                                    <td>{formatDate(t.transaction_date || t.created_at)}</td>
                                    <td>{t.created_at ? new Date(t.created_at).toLocaleTimeString() : ""}</td>
                                    <td>{t.type}</td>
                                    <td className="text-end">{formatCurrency(t.amount)}</td>
                                    {/* Cellule catégorie supprimée ici */}
                                    <td>{t.description}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>

      {notification && (
        <Toast message={notification.message} type={notification.type} onClose={() => setNotification(null)} />
      )}
    </div>
  );
}

export default Reports;