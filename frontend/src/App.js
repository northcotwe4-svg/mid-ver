import React from 'react';
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from './context/AuthContext';

// Import pages
import Login from './pages/Login';
import Register from './pages/Register';
import SurveyorDashboard from './pages/SurveyorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import OperatorDashboard from './pages/OperatorDashboard';
import CreateOrder from './pages/CreateOrder';
import OrderDetails from './pages/OrderDetails';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import SurveyorReports from './pages/SurveyorReports';
import SurveyorProfile from './pages/SurveyorProfile';
import OperatorProfile from './pages/OperatorProfile';
import PaymentPage from './pages/PaymentPage';
import InvoicePage from './pages/InvoicePage';

// Protected Route Component
const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (requiredRole && user.role !== requiredRole) {
    // Redirect to correct dashboard based on role
    if (user.role === 'admin') return <Navigate to="/admin" />;
    if (user.role === 'cad_operator') return <Navigate to="/operator" />;
    if (user.role === 'surveyor') return <Navigate to="/surveyor" />;
  }

  return children;
};

// Landing/Home page
const Home = () => {
  const { user } = useAuth();

  if (user) {
    if (user.role === 'admin') return <Navigate to="/admin" />;
    if (user.role === 'cad_operator') return <Navigate to="/operator" />;
    if (user.role === 'surveyor') return <Navigate to="/surveyor" />;
  }

  return <Navigate to="/login" />;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Surveyor Routes */}
          <Route
            path="/surveyor"
            element={
              <ProtectedRoute requiredRole="surveyor">
                <SurveyorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/surveyor/create-order"
            element={
              <ProtectedRoute requiredRole="surveyor">
                <CreateOrder />
              </ProtectedRoute>
            }
          />
          <Route
            path="/surveyor/order/:orderId"
            element={
              <ProtectedRoute requiredRole="surveyor">
                <OrderDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="/surveyor/reports"
            element={
              <ProtectedRoute requiredRole="surveyor">
                <SurveyorReports />
              </ProtectedRoute>
            }
          />
          <Route
            path="/surveyor/profile"
            element={
              <ProtectedRoute requiredRole="surveyor">
                <SurveyorProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/surveyor/payment/:orderId"
            element={
              <ProtectedRoute requiredRole="surveyor">
                <PaymentPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/surveyor/invoice/:orderId"
            element={
              <ProtectedRoute requiredRole="surveyor">
                <InvoicePage />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/order/:orderId"
            element={
              <ProtectedRoute requiredRole="admin">
                <OrderDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/analytics"
            element={
              <ProtectedRoute requiredRole="admin">
                <AnalyticsDashboard />
              </ProtectedRoute>
            }
          />

          {/* CAD Operator Routes */}
          <Route
            path="/operator"
            element={
              <ProtectedRoute requiredRole="cad_operator">
                <OperatorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/operator/profile"
            element={
              <ProtectedRoute requiredRole="cad_operator">
                <OperatorProfile />
              </ProtectedRoute>
            }
          />

          {/* Catch all - redirect to home */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
