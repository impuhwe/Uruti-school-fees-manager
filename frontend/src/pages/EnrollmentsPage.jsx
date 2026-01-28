import React, { useEffect, useState } from "react";
import { Toaster, toast } from "sonner";

const EnrollmentsPage = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formMode, setFormMode] = useState("add"); // add | edit
  const [formData, setFormData] = useState({
    enrollment_id: "",
    student_id: "",
    trade_id: "",
    level_id: "",
    term_id: "",
    school_year_id: "",
  });

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const fetchEnrollments = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/enrollments");
      const data = await res.json();
      setEnrollments(data);
      setError(null);
    } catch (err) {
      setError("Failed to load enrollments.");
    }
    setLoading(false);
  };

  const openForm = (mode, enrollment = null) => {
    setFormMode(mode);
    if (mode === "edit" && enrollment) {
      setFormData({
        enrollment_id: enrollment.enrollment_id,
        student_id: enrollment.student_id || "",
        trade_id: enrollment.trade_id || "",
        level_id: enrollment.level_id || "",
        term_id: enrollment.term_id || "",
        school_year_id: enrollment.school_year_id || "",
      });
    } else {
      setFormData({
        enrollment_id: "",
        student_id: "",
        trade_id: "",
        level_id: "",
        term_id: "",
        school_year_id: "",
      });
    }
    setShowForm(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (formMode === "add") {
        const res = await fetch("http://localhost:5000/enrollments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            student_id: formData.student_id,
            trade_id: formData.trade_id,
            level_id: formData.level_id,
            term_id: formData.term_id,
            school_year_id: formData.school_year_id,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          toast.error(data.message || "Failed to add enrollment.");
          return;
        }
        toast.success("Enrollment added successfully!");
      } else {
        const res = await fetch(`http://localhost:5000/enrollments/${formData.enrollment_id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            student_id: formData.student_id,
            trade_id: formData.trade_id,
            level_id: formData.level_id,
            term_id: formData.term_id,
            school_year_id: formData.school_year_id,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          toast.error(data.message || "Failed to update enrollment.");
          return;
        }
        toast.success("Enrollment updated successfully!");
      }
      setShowForm(false);
      fetchEnrollments();
    } catch (err) {
      toast.error("Failed to save enrollment.");
    }
  };

  return (
    <div className="min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Enrollments</h1>
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
          onClick={() => openForm("add")}
        >
          Add Enrollment
        </button>
      </div>

      {loading ? (
        <div className="text-gray-600 dark:text-gray-300">Loading enrollments...</div>
      ) : error ? (
        <div className="text-red-600 dark:text-red-400">{error}</div>
      ) : (
        <div className="overflow-x-auto bg-white dark:bg-gray-900 rounded-lg shadow">
          <table className="min-w-full text-left">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800">
                <th className="py-2 px-4 text-gray-700 dark:text-gray-200">Student ID</th>
                <th className="py-2 px-4 text-gray-700 dark:text-gray-200">Trade ID</th>
                <th className="py-2 px-4 text-gray-700 dark:text-gray-200">Level ID</th>
                <th className="py-2 px-4 text-gray-700 dark:text-gray-200">Term ID</th>
                <th className="py-2 px-4 text-gray-700 dark:text-gray-200">School Year ID</th>
                <th className="py-2 px-4 text-gray-700 dark:text-gray-200">Actions</th>
              </tr>
            </thead>
            <tbody>
              {enrollments.length > 0 ? (
                enrollments.map((enr) => (
                  <tr key={enr.enrollment_id} className="border-b last:border-b-0 border-gray-200 dark:border-gray-700">
                    <td className="py-2 px-4 text-gray-900 dark:text-gray-100">{enr.student_id}</td>
                    <td className="py-2 px-4 text-gray-900 dark:text-gray-100">{enr.trade_id}</td>
                    <td className="py-2 px-4 text-gray-900 dark:text-gray-100">{enr.level_id}</td>
                    <td className="py-2 px-4 text-gray-900 dark:text-gray-100">{enr.term_id}</td>
                    <td className="py-2 px-4 text-gray-900 dark:text-gray-100">{enr.school_year_id}</td>
                    <td className="py-2 px-4">
                      <button
                        className="bg-yellow-400 hover:bg-yellow-500 text-white px-3 py-1 rounded text-xs font-semibold transition"
                        onClick={() => openForm("edit", enr)}
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-4 px-4 text-center text-gray-500 dark:text-gray-400">No enrollments found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-full max-w-md">
            <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-gray-100">
              {formMode === 'add' ? 'Add Enrollment' : 'Edit Enrollment'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-gray-700 dark:text-gray-200 mb-1">Student ID</label>
                <input
                  type="text"
                  name="student_id"
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
                  value={formData.student_id}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 dark:text-gray-200 mb-1">Trade ID</label>
                <input
                  type="text"
                  name="trade_id"
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
                  value={formData.trade_id}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 dark:text-gray-200 mb-1">Level ID</label>
                <input
                  type="text"
                  name="level_id"
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
                  value={formData.level_id}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 dark:text-gray-200 mb-1">Term ID</label>
                <input
                  type="text"
                  name="term_id"
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
                  value={formData.term_id}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 dark:text-gray-200 mb-1">School Year ID</label>
                <input
                  type="text"
                  name="school_year_id"
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
                  value={formData.school_year_id}
                  onChange={handleChange}
                  required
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
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition disabled:opacity-50"
                >
                  {formMode === 'add' ? 'Add' : 'Save'}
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

export default EnrollmentsPage;

