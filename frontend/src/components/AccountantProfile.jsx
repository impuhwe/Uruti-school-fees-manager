import React, { useState, useEffect } from "react";
import { User, Edit2 } from "lucide-react";

const MAX_IMAGE_SIZE = 1024 * 1024; // 1MB

const AccountantProfile = () => {
  const [profile, setProfile] = useState({
    name: "Accountant",
    avatar: "A",
    photo: null,
  });
  const [showModal, setShowModal] = useState(false);
  const [editName, setEditName] = useState("");
  const [editPhoto, setEditPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    // Load profile from localStorage
    const savedProfile = localStorage.getItem("accountantProfile");
    if (savedProfile) {
      const parsed = JSON.parse(savedProfile);
      setProfile(parsed);
    }
  }, []);

  const handleSaveProfile = () => {
    const newProfile = {
      name: editName.trim() || "Accountant",
      avatar: editName.trim() ? editName.trim().charAt(0).toUpperCase() : "A",
      photo: photoPreview || profile.photo || null,
    };
    setProfile(newProfile);
    localStorage.setItem("accountantProfile", JSON.stringify(newProfile));
    setShowModal(false);
    setError("");
  };

  const openModal = () => {
    setEditName(profile.name);
    setEditPhoto(null);
    setPhotoPreview(profile.photo || null);
    setShowModal(true);
    setError("");
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setError("Image size should be less than 1MB.");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoPreview(reader.result);
      setEditPhoto(file);
      setError("");
    };
    reader.readAsDataURL(file);
  };

  return (
    <>
      <div className="flex items-center gap-3">
        <div className="relative">
          {profile.photo ? (
            <img
              src={profile.photo}
              alt="Profile"
              className="w-8 h-8 rounded-full object-cover border-2 border-blue-400 dark:border-blue-600"
            />
          ) : (
            <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-semibold">
              {profile.avatar}
            </div>
          )}
          <button
            onClick={openModal}
            className="absolute -bottom-1 -right-1 w-4 h-4 bg-gray-600 text-white rounded-full flex items-center justify-center text-xs hover:bg-gray-700 transition"
          >
            <Edit2 className="w-2 h-2" />
          </button>
        </div>
        <span className="text-gray-700 dark:text-gray-200 text-sm font-medium">
          {profile.name}
        </span>
      </div>

      {/* Profile Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-full max-w-md">
            <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-gray-100">
              Edit Profile
            </h2>
            <div className="space-y-4">
              <div className="flex flex-col items-center gap-2">
                {photoPreview ? (
                  <img
                    src={photoPreview}
                    alt="Preview"
                    className="w-16 h-16 rounded-full object-cover border-2 border-blue-400 dark:border-blue-600"
                  />
                ) : (
                  <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold">
                    {editName.trim() ? editName.trim().charAt(0).toUpperCase() : "A"}
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="mt-2 text-sm"
                />
                {error && <div className="text-red-600 text-xs mt-1">{error}</div>}
              </div>
              <div>
                <label className="block text-gray-700 dark:text-gray-200 mb-1">
                  Display Accountant Name
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Enter your name"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveProfile}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AccountantProfile; 