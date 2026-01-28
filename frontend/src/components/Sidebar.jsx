import React from "react";
import { NavLink } from "react-router-dom";
import AccountantProfile from "./AccountantProfile";
import { useTheme } from "../context/ThemeContext";

const navLinks = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/students", label: "Students" },
  { to: "/payments", label: "Payments" },
  { to: "/enrollments", label: "Enrollments" },
];

const Sidebar = () => {
  const { theme } = useTheme();
  return (
    <aside className="hidden md:flex flex-col w-56 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 min-h-screen p-4">
      <div className="text-2xl font-bold text-blue-600 dark:text-blue-300 mb-0 text-center">URUTI TSS</div>
      <div className="flex justify-center items-center mt-1 mb-4">
        <img
          src={theme === 'dark' ? '/Logo-blue.png' : '/Logo.png'}
          alt="Uruti Logo"
          className="w-16 h-16 select-none transition-transform duration-300"
        />
      </div>
      {/* Accountant Profile in Sidebar */}
      <div className="mb-6 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <AccountantProfile />
      </div>
      <nav className="flex flex-col gap-2">
        {navLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `px-4 py-2 rounded transition font-medium ${
                isActive
                  ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200"
                  : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
