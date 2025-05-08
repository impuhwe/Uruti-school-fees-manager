import React from "react";

// Dummy payment data (replace with API data in the future)
const payments = [
  { id: "P-001", name: "Alice Uwimana", amount: 100000, date: "2025-04-28", status: "Successful" },
  { id: "P-002", name: "Jean Bosco", amount: 150000, date: "2025-04-27", status: "Pending" },
  { id: "P-003", name: "Grace Mukamana", amount: 200000, date: "2025-04-26", status: "Successful" },
  { id: "P-004", name: "Eric Niyonzima", amount: 50000, date: "2025-04-25", status: "Failed" },
  { id: "P-005", name: "Claudine Ingabire", amount: 120000, date: "2025-04-24", status: "Successful" },
  { id: "P-006", name: "Patrick Mugisha", amount: 80000, date: "2025-04-23", status: "Pending" },
  { id: "P-007", name: "Sandrine Uwase", amount: 90000, date: "2025-04-22", status: "Successful" },
  { id: "P-008", name: "Emmanuel Habimana", amount: 110000, date: "2025-04-21", status: "Failed" },
  { id: "P-009", name: "Diane Umutoni", amount: 130000, date: "2025-04-20", status: "Successful" },
  { id: "P-010", name: "Samuel Nshimiyimana", amount: 70000, date: "2025-04-19", status: "Pending" },
  { id: "P-011", name: "Josiane Mukeshimana", amount: 95000, date: "2025-04-18", status: "Successful" },
  { id: "P-012", name: "Jean Claude", amount: 60000, date: "2025-04-17", status: "Successful" },
];

const statusColors = {
  Successful: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200",
  Pending: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-200",
  Failed: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200",
};

const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

const PaymentsPage = () => (
  <div className="min-h-screen">
    <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Payments</h1>
      <div className="flex items-center gap-2">
        <span className="text-gray-600 dark:text-gray-300 text-sm">Showing {payments.length} recent payments</span>
        {/* Optional: Date filter dropdown (non-functional) */}
        <select
          className="px-2 py-1 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-gray-900 dark:text-gray-100 dark:border-gray-700"
          disabled
        >
          <option>All Dates</option>
        </select>
      </div>
    </div>
    <div className="overflow-x-auto bg-white dark:bg-gray-900 rounded-lg shadow">
      <table className="min-w-full text-left">
        <thead>
          <tr className="bg-gray-50 dark:bg-gray-800">
            <th className="py-2 px-4 text-gray-700 dark:text-gray-200 cursor-pointer select-none">Payment ID <span className="text-xs">▲▼</span></th>
            <th className="py-2 px-4 text-gray-700 dark:text-gray-200 cursor-pointer select-none">Student Name <span className="text-xs">▲▼</span></th>
            <th className="py-2 px-4 text-gray-700 dark:text-gray-200 cursor-pointer select-none">Amount Paid <span className="text-xs">▲▼</span></th>
            <th className="py-2 px-4 text-gray-700 dark:text-gray-200 cursor-pointer select-none">Payment Date <span className="text-xs">▲▼</span></th>
            <th className="py-2 px-4 text-gray-700 dark:text-gray-200 cursor-pointer select-none">Status <span className="text-xs">▲▼</span></th>
          </tr>
        </thead>
        <tbody>
          {payments.map((payment) => (
            <tr key={payment.id} className="border-b last:border-b-0 border-gray-200 dark:border-gray-700">
              <td className="py-2 px-4 text-gray-900 dark:text-gray-100">{payment.id}</td>
              <td className="py-2 px-4 text-gray-900 dark:text-gray-100">{payment.name}</td>
              <td className="py-2 px-4 text-gray-900 dark:text-gray-100">RWF{payment.amount.toLocaleString()}</td>
              <td className="py-2 px-4 text-gray-900 dark:text-gray-100">{formatDate(payment.date)}</td>
              <td className="py-2 px-4">
                <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${statusColors[payment.status]}`}>{payment.status}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    {/* Optional: Pagination or filter controls can be added here */}
  </div>
);

export default PaymentsPage;
