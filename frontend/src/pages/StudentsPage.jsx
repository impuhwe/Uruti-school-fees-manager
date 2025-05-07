import React from "react";

// Dummy student data (replace with API data in the future)
const students = [
  { id: "S001", name: "Alice Uwimana", class: "P6A", feesPaid: true, amountPaid: 50000, status: "Paid" },
  { id: "S002", name: "Jean Bosco", class: "P6B", feesPaid: false, amountPaid: 20000, status: "Partially Paid" },
  { id: "S003", name: "Grace Mukamana", class: "P5A", feesPaid: false, amountPaid: 0, status: "Unpaid" },
  { id: "S004", name: "Eric Niyonzima", class: "P4A", feesPaid: true, amountPaid: 50000, status: "Paid" },
  { id: "S005", name: "Claudine Ingabire", class: "P5B", feesPaid: false, amountPaid: 10000, status: "Partially Paid" },
  { id: "S006", name: "Patrick Mugisha", class: "P6A", feesPaid: true, amountPaid: 50000, status: "Paid" },
  { id: "S007", name: "Sandrine Uwase", class: "P4B", feesPaid: false, amountPaid: 0, status: "Unpaid" },
];

const statusColors = {
  Paid: "bg-green-100 text-green-700",
  "Partially Paid": "bg-yellow-100 text-yellow-700",
  Unpaid: "bg-red-100 text-red-700",
};

const StudentsPage = () => (
  <div className="min-h-screen">
    <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Students</h1>
      <div className="flex items-center gap-2">
        <span className="text-gray-600 dark:text-gray-300 text-sm">Total: {students.length}</span>
        <input
          type="text"
          placeholder="Search students..."
          className="px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-gray-900 dark:text-gray-100 dark:border-gray-700"
          disabled // Non-functional for now
        />
      </div>
    </div>
    <div className="overflow-x-auto bg-white dark:bg-gray-900 rounded-lg shadow">
      <table className="min-w-full text-left">
        <thead>
          <tr className="bg-gray-50 dark:bg-gray-800">
            <th className="py-2 px-4">Student ID</th>
            <th className="py-2 px-4">Name</th>
            <th className="py-2 px-4">Class</th>
            <th className="py-2 px-4">Fees Paid</th>
            <th className="py-2 px-4">Amount Paid</th>
            <th className="py-2 px-4">Status</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <tr key={student.id} className="border-b last:border-b-0 border-gray-200 dark:border-gray-700">
              <td className="py-2 px-4">{student.id}</td>
              <td className="py-2 px-4">{student.name}</td>
              <td className="py-2 px-4">{student.class}</td>
              <td className="py-2 px-4">
                <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${student.feesPaid ? "bg-green-200 text-green-800" : "bg-red-200 text-red-800"}`}>
                  {student.feesPaid ? "Yes" : "No"}
                </span>
              </td>
              <td className="py-2 px-4">RWF{student.amountPaid.toLocaleString()}</td>
              <td className="py-2 px-4">
                <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${statusColors[student.status]}`}>{student.status}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    {/* Optional: Pagination or filter controls can be added here */}
  </div>
);

export default StudentsPage;
