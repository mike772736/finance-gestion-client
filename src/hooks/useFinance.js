// src/hooks/useFinance.js
import { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import { API_URL } from '../config';
import { useNavigate } from 'react-router-dom';

export const useFinance = () => {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [budgetSummary, setBudgetSummary] = useState(null);
  const [debts, setDebts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error] = useState(null);
  // 1. Configuration globale d'Axios (Token)
  const token = localStorage.getItem('token');
  if (token) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }

  // 2. Gestionnaire d'erreur d'authentification
  const handleAuthError = useCallback((err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      navigate('/login');
      return true;
    }
    return false;
  }, [navigate]);

  // 3. Récupération des données (Fetchers)
  const fetchTransactions = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/transactions`);
      setTransactions(res.data);
    } catch (err) {
      handleAuthError(err);
    }
  }, [handleAuthError]);

  const fetchBudgets = useCallback(async () => {
    try {
      const [budgetsRes, summaryRes] = await Promise.all([
        axios.get(`${API_URL}/categories`),
        axios.get(`${API_URL}/categories/summary/budgets`),
      ]);
      setBudgets(budgetsRes.data);
      setBudgetSummary(summaryRes.data);
    } catch (err) {
      handleAuthError(err);
    }
  }, [handleAuthError]);

  const fetchDebts = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/debts`);
      setDebts(res.data || []);
    } catch (err) {
      handleAuthError(err);
    }
  }, [handleAuthError]);

  const refreshAllData = useCallback(async () => {
    setLoading(true);
    const currentToken = localStorage.getItem('token');
    if (currentToken) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${currentToken}`;
    }
    try {
      await Promise.all([fetchTransactions(), fetchBudgets(), fetchDebts()]);
    } finally {
      setLoading(false);
    }
  }, [fetchTransactions, fetchBudgets, fetchDebts]);

  useEffect(() => {
    const initData = async () => {
      const currentToken = localStorage.getItem("token");
      
      if (!currentToken) {
        // SI PAS DE TOKEN : On vide tout pour éviter de voir les données de l'ancien compte
        setTransactions([]);
        setBudgets([]);
        setBudgetSummary(null);
        setDebts([]);
        setLoading(false);
        return;
      }

      // SI TOKEN PRÉSENT : On appelle la BONNE fonction
      await refreshAllData(); 
    };

    initData();
  }, [refreshAllData]); // refreshAllData est stable grâce au useCallback

  // 4. Calculs mémoïsés
  const revenus = useMemo(() => 
    transactions.filter(t => t.type === 'revenu').reduce((sum, t) => sum + Number(t.amount || 0), 0), 
    [transactions]);

  const depenses = useMemo(() => 
    transactions.filter(t => t.type === 'depense').reduce((sum, t) => sum + Number(t.amount || 0), 0), 
    [transactions]);

  const solde = useMemo(() => revenus - depenses, [revenus, depenses]);

  const dettesTotal = useMemo(() => {
    const totalDebts = debts.filter(d => (d.status ?? 'pending') !== 'paid').reduce((sum, d) => sum + Number(d.amount || 0), 0);
    const totalTransacDettes = transactions.filter(t => t.type === 'dette').reduce((sum, t) => sum + Number(t.amount || 0), 0);
    return totalDebts + totalTransacDettes;
  }, [debts, transactions]);

  // 5. Actions CRUD (CORRIGÉES avec la structure de ta table)
  
 // Remplace uniquement la fonction addTransaction dans useFinance.js
const addTransaction = useCallback(async (data) => {
  try {
    const amountFloat = parseFloat(data.amount) || 0;
    
    const payload = {
      description: data.description,
      amount: amountFloat,
      type: data.type.toLowerCase(), // Sécurité pour l'enum
      transaction_date: data.transaction_date 
        ? new Date(data.transaction_date).toISOString().split('T')[0] 
        : new Date().toISOString().split('T')[0],
      // FORCE budget_impact car ta table l'exige en NOT NULL
      budget_impact: data.budget_impact ? parseFloat(data.budget_impact) : amountFloat,
    };

    // Gestion propre des IDs (null si vide, sinon entier)
    payload.category_id = (data.category_id && data.category_id !== "0") ? parseInt(data.category_id) : null;
    payload.budget_id = (data.budget_id && data.budget_id !== "0") ? parseInt(data.budget_id) : null;

    const res = await axios.post(`${API_URL}/transactions`, payload);
    await refreshAllData();
    return res.data;
  } catch (err) {
    // Affiche l'erreur exacte de Laravel dans ta console (F12 > Console)
    console.error("ERREUR SERVEUR LARAVEL:", err.response?.data);
    handleAuthError(err);
    throw err; 
  }
}, [refreshAllData, handleAuthError]);

  const updateTransaction = useCallback(async (id, data) => {
    try {
      const payload = {
        description: data.description,
        amount: parseFloat(data.amount) || 0,
        type: data.type,
        transaction_date: data.transaction_date 
          ? new Date(data.transaction_date).toISOString().split('T')[0] 
          : new Date().toISOString().split('T')[0],
        budget_impact: parseFloat(data.amount) || 0
      };

      if (data.category_id && data.category_id !== "" && data.category_id !== "0") {
        payload.category_id = parseInt(data.category_id);
      } else {
        payload.category_id = null;
      }

      const res = await axios.put(`${API_URL}/transactions/${id}`, payload);
      await refreshAllData();
      return res.data;
    } catch (err) {
      handleAuthError(err);
      throw err;
    }
  }, [refreshAllData, handleAuthError]);

  const deleteTransaction = useCallback(async (id) => {
    try {
      await axios.delete(`${API_URL}/transactions/${id}`);
      await refreshAllData();
    } catch (err) {
      handleAuthError(err);
      throw err;
    }
  }, [refreshAllData, handleAuthError]);
  // Dans src/hooks/useFinance.js

// ... (garder le code existant et ajouter ces fonctions avant le "return")

const addBudget = useCallback(async (payload) => {
  try {
    const res = await axios.post(`${API_URL}/categories`, payload);
    await refreshAllData(); // Pour mettre à jour la liste et le résumé
    return res.data;
  } catch (err) {
    handleAuthError(err);
    throw err;
  }
}, [refreshAllData, handleAuthError]);

const updateBudget = useCallback(async (id, payload) => {
  try {
    const res = await axios.put(`${API_URL}/categories/${id}`, payload);
    await refreshAllData();
    return res.data;
  } catch (err) {
    handleAuthError(err);
    throw err;
  }
}, [refreshAllData, handleAuthError]);

const deleteBudget = useCallback(async (id) => {
  try {
    await axios.delete(`${API_URL}/categories/${id}`);
    await refreshAllData();
  } catch (err) {
    handleAuthError(err);
    throw err;
  }
}, [refreshAllData, handleAuthError]);

// TRÈS IMPORTANT : Ajoute-les dans le return à la fin du fichier
return {
  transactions, budgets, budgetSummary, debts, loading, error,
  revenus, depenses, solde, dettesTotal,
  addTransaction, updateTransaction, deleteTransaction, 
  addBudget, updateBudget, deleteBudget, refreshAllData // <--- ICI
};
};