import React from "react";
import { User, CreditCard, AlertCircle } from "lucide-react";

const stats = [
  {
    label: "Total Students",
    value: 200,
    icon: <User className="w-6 h-6 text-blue-500" />,
    color: "bg-blue-50 text-blue-700",
  },
  {
    label: "Total Fees Collected",
    value: "RWF2,000,000",
    icon: <CreditCard className="w-6 h-6 text-green-500" />,
    color: "bg-green-50 text-green-700",
  },
  {
    label: "Pending Payments",
    value: "RWF500,000",
    icon: <AlertCircle className="w-6 h-6 text-yellow-500" />,
    color: "bg-yellow-50 text-yellow-700",
  },
];

const recentPayments = [
  { id: "P-001", name: "Alice Uwimana", amount: "RWF100,000", date: "2025-05-01" },
  { id: "P-002", name: "Jean Bosco", amount: "RWF150,000", date: "2025-05-02" },
  { id: "P-003", name: "Grace Mukamana", amount: "RWF200,000", date: "2025-05-03" },
];

const DashboardPage = () => (
  <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors">
    <h1 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">Dashboard</h1>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className={`flex items-center p-5 rounded-lg shadow-sm ${stat.color} dark:bg-gray-800 dark:text-gray-100`}
        >
          <div className="mr-4">{stat.icon}</div>
          <div>
            <div className="text-lg font-semibold">{stat.value}</div>
            <div className="text-sm opacity-70">{stat.label}</div>
          </div>
        </div>
      ))}
    </div>
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-4">
      <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">Recent Collections</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-800">
              <th className="py-2 px-4">Payment ID</th>
              <th className="py-2 px-4">Student Name</th>
              <th className="py-2 px-4">Amount</th>
              <th className="py-2 px-4">Date</th>
            </tr>
          </thead>
          <tbody>
            {recentPayments.map((p) => (
              <tr key={p.id} className="border-b last:border-b-0 border-gray-200 dark:border-gray-700">
                <td className="py-2 px-4">{p.id}</td>
                <td className="py-2 px-4">{p.name}</td>
                <td className="py-2 px-4">{p.amount}</td>
                <td className="py-2 px-4">{p.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

export default DashboardPage;