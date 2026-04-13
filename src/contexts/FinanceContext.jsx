// src/contexts/FinanceContext.jsx
import React, { createContext, useContext } from "react";
// On importe "useFinance" depuis le hook (le nouveau nom qu'on a choisi)
import { useFinance as useFinanceHook } from "../hooks/useFinance";

const FinanceContext = createContext();

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error("useFinance must be used within a FinanceProvider");
  }
  return context;
};

export const FinanceProvider = ({ children }) => {
  // On appelle notre hook personnalisé ici
  const financeData = useFinanceHook();

  return (
    <FinanceContext.Provider value={financeData}>
      {children}
    </FinanceContext.Provider>
  );
};