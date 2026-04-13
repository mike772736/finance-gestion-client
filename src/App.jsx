
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home.jsx";
import Register from "./pages/Register.jsx";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Transactions from "./pages/Transactions.jsx";
import Budgets from "./pages/Budgets.jsx";
import Reports from "./pages/Reports.jsx";
import Settings from "./pages/Settings.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import NotificationCenter from "./components/NotificationCenter.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { FinanceProvider } from "./contexts/FinanceContext.jsx";
import { NotificationProvider } from "./contexts/NotificationContext.jsx";

function App() {
  return (
    <BrowserRouter>
      <NotificationProvider>
        <FinanceProvider>
          <ErrorBoundary>
            <NotificationCenter />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/register" element={<Register />} />
              <Route path="/login" element={<Login />} />
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/transactions" element={<ProtectedRoute><Transactions /></ProtectedRoute>} />
              <Route path="/budgets" element={<ProtectedRoute><Budgets /></ProtectedRoute>} />
              <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
            </Routes>
          </ErrorBoundary>
        </FinanceProvider>
      </NotificationProvider>
    </BrowserRouter>
  );
}

export default App;