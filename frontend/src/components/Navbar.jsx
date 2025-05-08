import React from "react";
import { useNavigate } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";

const Navbar = () => {
  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.removeItem("isAuthenticated");
    navigate("/login");
  };

  return (
    <nav className="flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-900 shadow">
      <div className="flex items-center gap-3">
        <span className="text-xl font-bold text-blue-600 dark:text-blue-300">Fees Manager</span>
        {/* Placeholder for user info/avatar */}
        <span className="ml-2 text-gray-500 dark:text-gray-300 text-sm">Accountant</span>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={handleLogout}
          className="px-3 py-1 rounded bg-red-500 text-white text-sm font-semibold hover:bg-red-600 transition"
        >
          Logout
        </button>
        <ThemeToggle />
      </div>
    </nav>
  );
};

export default Navbar;
