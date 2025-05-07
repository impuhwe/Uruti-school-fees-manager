import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import AppShell from "./layouts/AppShell";
// Placeholder imports for future pages
// import StudentsPage from "./pages/StudentsPage";
// import PaymentsPage from "./pages/PaymentsPage";

const App = () => {
  return (
    <Routes>
      {/* Public route */}
      <Route path="/login" element={<LoginPage />} />
      {/* Private routes wrapped in AppShell */}
      <Route element={<AppShell />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        {/* <Route path="/students" element={<StudentsPage />} /> */}
        {/* <Route path="/payments" element={<PaymentsPage />} /> */}
      </Route>
      {/* Redirect all other routes to login */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default App;
