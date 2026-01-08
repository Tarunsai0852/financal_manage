import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';

import AuthLayout from './layouts/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout';
import Login from './pages/auth/Login';
import SignUp from './pages/auth/SignUp';
//import ForgotPassword from './pages/auth/ForgotPassword';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Budget from './pages/Budget';

import Profile from './pages/Profile';
import AddCardForm from './pages/payments/AddCardForm';
import ProtectedRoute from './components/ProtectedRoute';
import SavingGoalsPage from './pages/Savinggoals'
import AddRemoveCardsPage from './pages/AddRemoveCardsPage'
import BudgetPredictionPage from './pages/BudgetPredictionPage'



function App() {
  return (
    <>
      <Router>
        <Routes>
          {/* Auth Routes */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />
          </Route>
BudgetPredictionPage
          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/transactions" element={<Transactions />} />
              <Route path="/budgets" element={<Budget />} />
               <Route path="/SavingGoalsPage" element={<SavingGoalsPage />} />
               <Route path="/AddRemoveCardsPage" element={<AddRemoveCardsPage />} />
                <Route path="/BudgetPredictionPage" element={<BudgetPredictionPage />} />
              <Route path="/profile" element={<Profile />} />
            </Route>
          </Route>
        </Routes>
      </Router>
      <Toaster
  position="top-center"
  toastOptions={{
    style: {
      background: "blue",
      color: "white",
      fontSize: "18px", // Increase text size
      padding: "12px",  // Add spacing
    },
  }}
/>;
    </>
  );
}

export default App;