import React, { useState, useEffect } from "react";
import StudentProfileModal from "../components/StudentProfileModal";
import { Toaster, toast } from 'sonner';

const statusColors = {
  Paid: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200",
  "Partially Paid": "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-200",
  Unpaid: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200",
};

// Utility function to sort students by the numeric part of student_id
const sortByStudentId = (students) =>
  [...students].sort((a, b) => {
    const strA = String(a.student_id ?? '');
    const strB = String(b.student_id ?? '');
    const numA = parseInt(strA.replace(/\D/g, ''), 10);
    const numB = parseInt(strB.replace(/\D/g, ''), 10);
    if (Number.isNaN(numA) && Number.isNaN(numB)) return 0;
    if (Number.isNaN(numA)) return 1;
    if (Number.isNaN(numB)) return -1;
    return numA - numB;
  });

const StudentsPage = () => {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    student_id: "",
    first_name: "",
    last_name: "",
    age: "",
    gender: "",
  });
  const [showEditForm, setShowEditForm] = useState(false);
  const [editData, setEditData] = useState({
    student_id: "",
    first_name: "",
    last_name: "",
    age: "",
    gender: "",
  });
  const [editTargetId, setEditTargetId] = useState(null);
  const [success, setSuccess] = useState("");
  const [formLoading, setFormLoading] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/students');
      const data = await response.json();
      setStudents(sortByStudentId(data)); // Sort after fetching
      setError(null);
    } catch (err) {
      setError('Error loading students. Please try again later.');
    }
    setLoading(false);
  };

  const filteredStudents = students.filter((student) => {
    const searchTerm = search.trim().toLowerCase();
    if (!searchTerm) return true;
    return (
      `${student.first_name || ""} ${student.last_name || ""}`.toLowerCase().includes(searchTerm) ||
      String(student.student_id ?? "").toLowerCase().includes(searchTerm)
    );
  });

  // Handle form input change
  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // Handle edit form input change
  const handleEditChange = (e) => {
    setEditData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setError("");
    setSuccess("");
    // Basic validation
    if (!formData.student_id || !formData.first_name || !formData.last_name || formData.age === "" || !formData.gender) {
      setError("student_id, first_name, last_name, age, and gender are required.");
      setFormLoading(false);
      return;
    }
    try {
      const res = await fetch("http://localhost:5000/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_id: formData.student_id,
          first_name: formData.first_name,
          last_name: formData.last_name,
          age: Number(formData.age),
          gender: formData.gender,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Failed to add student.");
        setFormLoading(false);
        toast.error(data.message || "Failed to add student.", { position: 'top-right', richColors: true });
        return;
      }
      setShowForm(false);
      setFormData({ student_id: "", first_name: "", last_name: "", age: "", gender: "" });
      
      // Append new student to state
      setStudents((prev) => sortByStudentId([...prev, data]));
      toast.success("Student added successfully!", { position: 'top-right', richColors: true });
    } catch (err) {
      setError("Failed to add student.");
      toast.error("Failed to add student.", { position: 'top-right', richColors: true });
      console.error(err);
    }
    setFormLoading(false);
  };

  // Handle edit button click
  const handleEditClick = (student) => {
    setEditTargetId(student.student_id);
    setEditData({
      student_id: student.student_id,
      first_name: student.first_name || "",
      last_name: student.last_name || "",
      age: student.age != null ? String(student.age) : "",
      gender: student.gender || "",
    });
    setShowEditForm(true);
  };

  // Handle edit form submit
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setError("");
    setSuccess("");
    // Basic validation
    if (!editData.student_id || !editData.first_name || !editData.last_name || editData.age === "" || !editData.gender) {
      setError("student_id, first_name, last_name, age, and gender are required.");
      setFormLoading(false);
      return;
    }
    try {
      const res = await fetch(`http://localhost:5000/students/${editTargetId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_id: editData.student_id,
          first_name: editData.first_name,
          last_name: editData.last_name,
          age: Number(editData.age),
          gender: editData.gender,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Failed to update student.");
        setFormLoading(false);
        toast.error(data.message || "Failed to update student.", { position: 'top-right', richColors: true });
        return;
      }
      setShowEditForm(false);
      setEditTargetId(null);
      setEditData({ student_id: "", first_name: "", last_name: "", age: "", gender: "" });
      
      // Replace the edited student in state
      setStudents((prev) =>
        sortByStudentId(
          prev.map((student) => {
            if (String(student.student_id) === String(editTargetId)) {
              return { ...student, ...data };
            }
            return student;
          })
        )
      );
      toast.success("Student updated successfully!", { position: 'top-right', richColors: true });
    } catch (err) {
      setError("Failed to update student.");
      toast.error("Failed to update student.", { position: 'top-right', richColors: true });
      console.error(err);
    }
    setFormLoading(false);
  };

  // Handle student name click to show profile
  const handleStudentClick = (student) => {
    // Derive fields expected by the profile modal to avoid changing unrelated code
    const derived = {
      ...student,
      full_name: `${student.first_name || ''} ${student.last_name || ''}`.trim(),
      grade: '-',
      status: student.status || 'Unpaid',
      total_amount_paid: student.total_amount_paid || 0,
    };
    setSelectedStudent(derived);
    setShowProfileModal(true);
  };

  // Handle edit from profile modal
  const handleEditFromProfile = (student) => {
    setShowProfileModal(false);
    handleEditClick(student);
  };

  return (
    <div className="min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Students</h1>
        <div className="flex items-center gap-2">
          <span className="text-gray-600 dark:text-gray-300 text-sm">Total: {filteredStudents.length}</span>
          <input
            type="text"
            placeholder="Search students..."
            className="px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-gray-900 dark:text-gray-100 dark:border-gray-700"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
            onClick={() => setShowForm(true)}
          >
            Add Student
          </button>
        </div>
      </div>
      {loading ? (
        <div className="text-gray-600 dark:text-gray-300">Loading students...</div>
      ) : error ? (
        <div className="text-red-600 dark:text-red-400">{error}</div>
      ) : (
        <div className="overflow-x-auto bg-white dark:bg-gray-900 rounded-lg shadow">
          <table className="min-w-full text-left">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800">
                <th className="py-2 px-4 text-gray-700 dark:text-gray-200">Student ID</th>
                <th className="py-2 px-4 text-gray-700 dark:text-gray-200">First Name</th>
                <th className="py-2 px-4 text-gray-700 dark:text-gray-200">Last Name</th>
                <th className="py-2 px-4 text-gray-700 dark:text-gray-200">Age</th>
                <th className="py-2 px-4 text-gray-700 dark:text-gray-200">Gender</th>
                <th className="py-2 px-4 text-gray-700 dark:text-gray-200">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student) => (
                  <tr key={student.student_id} className="border-b last:border-b-0 border-gray-200 dark:border-gray-700">
                    <td className="py-2 px-4 text-gray-900 dark:text-gray-100">{student.student_id}</td>
                    <td className="py-2 px-4 text-gray-900 dark:text-gray-100">
                      <button
                        onClick={() => handleStudentClick(student)}
                        className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-200 font-medium hover:underline transition"
                      >
                        {student.first_name}
                      </button>
                    </td>
                    <td className="py-2 px-4 text-gray-900 dark:text-gray-100">{student.last_name}</td>
                    <td className="py-2 px-4 text-gray-900 dark:text-gray-100">{student.age}</td>
                    <td className="py-2 px-4 text-gray-900 dark:text-gray-100">{student.gender}</td>
                    <td className="py-2 px-4">
                      <button
                        className="bg-yellow-400 hover:bg-yellow-500 text-white px-3 py-1 rounded text-xs font-semibold transition"
                        onClick={() => handleEditClick(student)}
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-4 px-4 text-center text-gray-500 dark:text-gray-400">
                    {search ? 'No students found matching your search.' : 'No students available.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {success && <div className="text-green-600 dark:text-green-400 mb-2">{success}</div>}
      {error && <div className="text-red-600 dark:text-red-400 mb-2">{error}</div>}

      {/* Add Student Modal */}
      {showForm && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-full max-w-md">
            <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-gray-100">
              Add Student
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
                <label className="block text-gray-700 dark:text-gray-200 mb-1">First Name</label>
                <input
                  type="text"
                  name="first_name"
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
                  value={formData.first_name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 dark:text-gray-200 mb-1">Last Name</label>
                <input
                  type="text"
                  name="last_name"
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
                  value={formData.last_name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 dark:text-gray-200 mb-1">Age</label>
                <input
                  type="number"
                  name="age"
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
                  value={formData.age}
                  onChange={handleChange}
                  required
                  min="0"
                />
              </div>
              <div>
                <label className="block text-gray-700 dark:text-gray-200 mb-1">Gender</label>
                <select
                  name="gender"
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
                  value={formData.gender}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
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
                  disabled={formLoading}
                >
                  {formLoading ? "Saving..." : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Student Modal */}
      {showEditForm && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-full max-w-md">
            <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-gray-100">
              Edit Student
            </h2>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-gray-700 dark:text-gray-200 mb-1">Student ID</label>
                <input
                  type="text"
                  name="student_id"
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
                  value={editData.student_id}
                  onChange={handleEditChange}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 dark:text-gray-200 mb-1">First Name</label>
                <input
                  type="text"
                  name="first_name"
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
                  value={editData.first_name}
                  onChange={handleEditChange}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 dark:text-gray-200 mb-1">Last Name</label>
                <input
                  type="text"
                  name="last_name"
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
                  value={editData.last_name}
                  onChange={handleEditChange}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 dark:text-gray-200 mb-1">Age</label>
                <input
                  type="number"
                  name="age"
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
                  value={editData.age}
                  onChange={handleEditChange}
                  required
                  min="0"
                />
              </div>
              <div>
                <label className="block text-gray-700 dark:text-gray-200 mb-1">Gender</label>
                <select
                  name="gender"
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
                  value={editData.gender}
                  onChange={handleEditChange}
                  required
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500 transition"
                  onClick={() => setShowEditForm(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition disabled:opacity-50"
                  disabled={formLoading}
                >
                  {formLoading ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Student Profile Modal */}
      <StudentProfileModal
        student={selectedStudent}
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        onEdit={handleEditFromProfile}
      />
      <Toaster position="top-right" richColors theme="dark" />
    </div>
  );
};

export default StudentsPage;
