import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";
import AccountantProfile from "./AccountantProfile";
import LogoutModal from "./LogoutModal";
import { useTheme } from "../context/ThemeContext";

const Navbar = () => {
  const navigate = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const { theme } = useTheme();

  const handleLogout = () => {
    localStorage.removeItem("isAuthenticated");
    navigate("/login");
  };

  return (
    <>
      <nav className="flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-900 shadow">
        <div className="flex items-center gap-3">
          <img
            src={theme === 'dark' ? '/Logo-blue.png' : '/Logo.png'}
            alt="Uruti Logo"
            className="w-14 h-14 mr-3 select-none transition-transform duration-300"
          />
          <span className="text-xl font-bold text-blue-600 dark:text-blue-300">URUTI SCHOOL FEES MANAGER</span>
        </div>
        <div className="flex items-center gap-4">
          <AccountantProfile />
          <button
            onClick={() => setShowLogoutModal(true)}
            className="px-3 py-1 rounded bg-red-500 text-white text-sm font-semibold hover:bg-red-600 transition"
          >
            Logout
          </button>
          <ThemeToggle />
        </div>
      </nav>

      <LogoutModal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        onConfirm={handleLogout}
      />
    </>
  );
};

export default Navbar;
