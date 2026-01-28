import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import AppShell from "./layouts/AppShell";
import PaymentsPage from "./pages/PaymentsPage";
import StudentsPage from "./pages/StudentsPage";
import EnrollmentsPage from "./pages/EnrollmentsPage";
import ProtectedRoute from "./routes/ProtectedRoute";

const App = () => {
  return (
    <Routes>
      {/* Public route */}
      <Route path="/login" element={<LoginPage />} />
      {/* Private routes wrapped in ProtectedRoute and AppShell */}
      <Route element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/students" element={<StudentsPage />} />
        <Route path="/payments" element={<PaymentsPage />} />
        <Route path="/enrollments" element={<EnrollmentsPage />} />
      </Route>
      {/* Redirect all other routes to login */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default App;
