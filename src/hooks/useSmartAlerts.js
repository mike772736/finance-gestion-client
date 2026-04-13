import { useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../config';
import { useFinance } from '../contexts/FinanceContext';
import { useNotification } from '../contexts/NotificationContext';

export const useSmartAlerts = () => {
  const { transactions, solde } = useFinance();
  const { showNotification } = useNotification();

  useEffect(() => {
    const triggerServerAnalysis = async () => {
      try {
        const response = await axios.get(`${API_URL}/notifications`);
        
        // OPTIONNEL : Si tu veux afficher un "Toast" (alerte visuelle) 
        // uniquement pour la notification la plus récente
        const latest = response.data[0];
        if (latest && !latest.read) {
           // On n'affiche que si elle a été créée il y a moins de 10 secondes
           const isNew = (new Date() - new Date(latest.created_at)) < 10000;
           if (isNew) {
             showNotification(latest.message, 'warning');
           }
        }
      } catch (err) {
        console.error("Erreur lors de l'analyse automatique", err);
      }
    };

    if (localStorage.getItem("token")) {
      triggerServerAnalysis();
    }
  }, [transactions,solde]); // Déclencheur intelligent
};