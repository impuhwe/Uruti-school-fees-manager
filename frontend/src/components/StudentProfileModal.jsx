import React, { useEffect, useState } from "react";
import { User, CreditCard, Calendar, Edit2 } from "lucide-react";

const StudentProfileModal = ({ student, isOpen, onClose, onEdit }) => {
  const [financials, setFinancials] = useState({ total_paid: 0, payments_count: 0 });
  const [basic, setBasic] = useState({ first_name: "", last_name: "", age: null, gender: "" });

  useEffect(() => {
    if (!isOpen || !student?.student_id) return;
    // Fetch financial summary
    fetch(`http://localhost:5000/students/${encodeURIComponent(student.student_id)}/financials`)
      .then(async (r) => (r.ok ? r.json() : { total_paid: 0, payments_count: 0 }))
      .then(setFinancials)
      .catch(() => setFinancials({ total_paid: 0, payments_count: 0 }));
    // Fetch latest basic info
    fetch(`http://localhost:5000/students/${encodeURIComponent(student.student_id)}`)
      .then(async (r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setBasic({ first_name: data.first_name, last_name: data.last_name, age: data.age, gender: data.gender });
      })
      .catch(() => {});
  }, [isOpen, student?.student_id]);

  if (!isOpen || !student) return null;

  const formatDate = (dateString) => {
    if (!dateString) return "No payments yet";
    return new Date(dateString).toLocaleDateString();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Paid":
        return "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200";
      case "Partially Paid":
        return "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-200";
      case "Unpaid":
        return "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200";
      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-200";
    }
  };

  const totalDue = 120000; // Fixed amount per student
  const totalPaid = Number(financials.total_paid || 0);
  const balance = totalDue - totalPaid;

  return (
    <div 
      className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Student Profile
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <User className="w-5 h-5" />
              Basic Information
            </h3>
            
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400">First Name</label>
                <p className="text-gray-900 dark:text-gray-100 font-medium">{basic.first_name || ''}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Last Name</label>
                <p className="text-gray-900 dark:text-gray-100 font-medium">{basic.last_name || ''}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Student ID</label>
                <p className="text-gray-900 dark:text-gray-100 font-medium">{student.student_id}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Age</label>
                <p className="text-gray-900 dark:text-gray-100 font-medium">{basic.age != null ? basic.age : '-'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Gender</label>
                <p className="text-gray-900 dark:text-gray-100 font-medium">{basic.gender || '-'}</p>
              </div>
              
              
            </div>
          </div>

          {/* Financial Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              Financial Information
            </h3>
            
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Due</label>
                <p className="text-gray-900 dark:text-gray-100 font-medium">RWF {totalDue.toLocaleString()}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Paid</label>
                <p className="text-green-600 dark:text-green-400 font-medium">RWF {totalPaid.toLocaleString()}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Balance</label>
                <p className={`font-medium ${balance > 0 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
                  RWF {balance.toLocaleString()}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Payments Made</label>
                <p className="text-gray-900 dark:text-gray-100 font-medium">{financials.payments_count}</p>
              </div>
              
              
            </div>
          </div>
        </div>

        <div className="flex justify-end mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudentProfileModal; 