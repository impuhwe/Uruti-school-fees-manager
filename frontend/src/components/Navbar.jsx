import React from "react";
import ThemeToggle from "./ThemeToggle";

const Navbar = () => {
  return (
    <nav className="flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-900 shadow">
      <div className="flex items-center gap-3">
        <span className="text-xl font-bold text-blue-600 dark:text-blue-300">Fees Manager</span>
        {/* Placeholder for user info/avatar */}
        <span className="ml-2 text-gray-500 dark:text-gray-300 text-sm">Accountant</span>
      </div>
      <ThemeToggle />
    </nav>
  );
};

export default Navbar;
