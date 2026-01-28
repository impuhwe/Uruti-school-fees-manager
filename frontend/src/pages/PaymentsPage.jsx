import React, { useState, useEffect } from "react";
import PaymentsFilter from "../components/PaymentsFilter";
import { Toaster, toast } from 'sonner';

const PaymentsPage = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formMode, setFormMode] = useState("add"); // "add" or "edit"
  const [formData, setFormData] = useState({
    payment_id: "",
    enrollment_id: "",
    amount: "",
    payment_date: "",
  });
  const [filteredPayments, setFilteredPayments] = useState([]);
  const [dateFilter, setDateFilter] = useState({ startDate: "", endDate: "" });
  const [enrollmentPreview, setEnrollmentPreview] = useState(null);

  // Fetch payments from backend
  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const paymentsRes = await fetch("http://localhost:5000/payments");
      const paymentsData = await paymentsRes.json();
      setPayments(paymentsData);
      setError(null);
    } catch (err) {
      setError("Failed to load data.");
    }
    setLoading(false);
  };

  // Handle form open for add or edit
  const openForm = (mode, payment = null) => {
    setFormMode(mode);
    if (mode === "edit" && payment) {
      setFormData({
        payment_id: payment.payment_id,
        enrollment_id: payment.enrollment_id,
        amount: payment.amount,
        payment_date: payment.payment_date ? payment.payment_date.slice(0, 10) : "",
      });
    } else {
      setFormData({
        payment_id: "",
        enrollment_id: "",
        amount: "",
        payment_date: "",
      });
    }
    setShowForm(true);
  };

  // Handle form input change
  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    if (e.target.name === 'enrollment_id') {
      const value = e.target.value;
      if (!value) {
        setEnrollmentPreview(null);
      } else {
        // Fire and forget preview fetch
        fetch(`http://localhost:5000/enrollments/${encodeURIComponent(value)}`)
          .then(async (r) => (r.ok ? r.json() : null))
          .then((data) => setEnrollmentPreview(data))
          .catch(() => setEnrollmentPreview(null));
      }
    }
  };

  // Handle form submit for add/edit
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (formMode === "add") {
        const res = await fetch("http://localhost:5000/payments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            enrollment_id: formData.enrollment_id,
            amount: Number(formData.amount),
            payment_date: formData.payment_date || null,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          toast.error(data.message || "Failed to add payment.", { position: 'top-right', richColors: true });
          return;
        }
        toast.success("Payment added successfully!", { position: 'top-right', richColors: true });
      } else if (formMode === "edit") {
        const res = await fetch(`http://localhost:5000/payments/${formData.payment_id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            enrollment_id: formData.enrollment_id || null,
            amount: formData.amount === "" ? null : Number(formData.amount),
            payment_date: formData.payment_date || null,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          toast.error(data.message || "Failed to update payment.", { position: 'top-right', richColors: true });
          return;
        }
        toast.success("Payment updated successfully!", { position: 'top-right', richColors: true });
      }
      setShowForm(false);
      fetchAllData();
    } catch (err) {
      toast.error("Failed to save payment.", { position: 'top-right', richColors: true });
      setError("Failed to save payment.");
    }
  };

  // Handle delete payment
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this payment?")) return;
    try {
      await fetch(`http://localhost:5000/payments/${id}`, { method: "DELETE" });
      fetchAllData();
    } catch (err) {
      setError("Failed to delete payment.");
    }
  };

  // Helper to render payment status with basic color
  const renderStatus = (status) => {
    const color = status === 'Paid' ? 'text-green-600' : status === 'Pending' ? 'text-yellow-600' : status === 'Failed' ? 'text-red-600' : 'text-gray-600';
    return <span className={color}>{status || 'N/A'}</span>;
  };

  // Filter payments by date
  const filterPaymentsByDate = (payments, startDate, endDate) => {
    if (!startDate && !endDate) return payments;

    return payments.filter(payment => {
      const paymentDate = new Date(payment.payment_date);
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;

      if (start && end) {
        return paymentDate >= start && paymentDate <= end;
      } else if (start) {
        return paymentDate >= start;
      } else if (end) {
        return paymentDate <= end;
      }
      return true;
    });
  };

  // Handle filter change
  const handleFilterChange = (filter) => {
    setDateFilter(filter);
    const filtered = filterPaymentsByDate(payments, filter.startDate, filter.endDate);
    setFilteredPayments(filtered);
  };

  // Update filtered payments when payments change
  useEffect(() => {
    const filtered = filterPaymentsByDate(payments, dateFilter.startDate, dateFilter.endDate);
    setFilteredPayments(filtered);
  }, [payments, dateFilter]);

  return (
    <div className="min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Payments</h1>
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
          onClick={() => openForm("add")}
        >
          Add Payment
        </button>
      </div>

      {/* Payments Filter */}
      <PaymentsFilter onFilterChange={handleFilterChange} />

      {loading ? (
        <div className="text-gray-600 dark:text-gray-300">Loading payments...</div>
      ) : error ? (
        <div className="text-red-600 dark:text-red-400">{error}</div>
      ) : (
        <div className="overflow-x-auto bg-white dark:bg-gray-900 rounded-lg shadow">
          <table className="min-w-full text-left">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800">
                <th className="py-2 px-4 text-gray-700 dark:text-gray-200">Payment ID</th>
                <th className="py-2 px-4 text-gray-700 dark:text-gray-200">Student</th>
                <th className="py-2 px-4 text-gray-700 dark:text-gray-200">Amount</th>
                <th className="py-2 px-4 text-gray-700 dark:text-gray-200">Payment Date</th>
                <th className="py-2 px-4 text-gray-700 dark:text-gray-200">Status</th>
                <th className="py-2 px-4 text-gray-700 dark:text-gray-200">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPayments.length > 0 ? (
                filteredPayments.map((payment) => (
                  <tr key={payment.payment_id} className="border-b last:border-b-0 border-gray-200 dark:border-gray-700">
                    <td className="py-2 px-4 text-gray-900 dark:text-gray-100">{payment.payment_id}</td>
                    <td className="py-2 px-4 text-gray-900 dark:text-gray-100">{`${payment.first_name || ''} ${payment.last_name || ''}`.trim()}</td>
                    <td className="py-2 px-4 text-gray-900 dark:text-gray-100">RWF {Number(payment.amount).toLocaleString()}</td>
                    <td className="py-2 px-4 text-gray-900 dark:text-gray-100">
                      {payment.payment_date ? new Date(payment.payment_date).toLocaleDateString() : "N/A"}
                    </td>
                    <td className="py-2 px-4 text-gray-900 dark:text-gray-100">{renderStatus(payment.payment_status)}</td>
                    <td className="py-2 px-4">
                      <div className="flex gap-2">
                        <button
                          className="bg-blue-400 hover:bg-blue-500 text-white px-3 py-1 rounded text-xs font-semibold transition"
                          onClick={() => openForm("edit", payment)}
                        >
                          Edit
                        </button>
                        <button
                          className="bg-red-400 hover:bg-red-500 text-white px-3 py-1 rounded text-xs font-semibold transition"
                          onClick={() => handleDelete(payment.payment_id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-4 px-4 text-center text-gray-500 dark:text-gray-400">
                    {dateFilter.startDate || dateFilter.endDate ? 'No payments found for the selected date range.' : 'No payments available.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Payment Form Modal */}
      {showForm && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-full max-w-md">
            <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-gray-100">
              {formMode === "add" ? "Add Payment" : "Edit Payment"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-gray-700 dark:text-gray-200 mb-1">Enrollment ID</label>
                <input
                  type="text"
                  name="enrollment_id"
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
                  value={formData.enrollment_id}
                  onChange={handleChange}
                  required={formMode === 'add'}
                  disabled={formMode === 'edit'}
                />
                {enrollmentPreview && (
                  <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                    Student: {(enrollmentPreview.first_name || '') + ' ' + (enrollmentPreview.last_name || '')}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-gray-700 dark:text-gray-200 mb-1">Amount</label>
                <input
                  type="number"
                  name="amount"
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
                  value={formData.amount}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 dark:text-gray-200 mb-1">Payment Date</label>
                <input
                  type="date"
                  name="payment_date"
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
                  value={formData.payment_date}
                  onChange={handleChange}
                />
              </div>
              
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500 transition"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
                >
                  {formMode === "add" ? "Add" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <Toaster position="top-right" richColors theme="dark" />
    </div>
  );
};

export default PaymentsPage;
