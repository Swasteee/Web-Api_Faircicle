import { useEffect, useState } from "react";
import Footer from "../components/layout/Footer";
import Header from "../components/layout/Header";
import { useAuth } from "../contexts/AuthContext";
import { authService } from "../services/api";
import { showToast } from "../utils/toast";

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    address: "",
    avatar: null,
  });
  const [loading, setLoading] = useState(false);
  const [profileData, setProfileData] = useState(null);

  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName || "",
        phone: user.phone || "",
        address: user.address || "",
        avatar: null,
      });
    }

    // Fetch full profile data
    fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    try {
      const data = await authService.getProfile();
      setProfileData(data);
    } catch (error) {
      console.error("Error fetching profile:", error);
    }
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "avatar") {
      setFormData((prev) => ({
        ...prev,
        [name]: files[0],
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await updateProfile(formData);
      showToast.success(result.message);
      fetchProfile(); // Refresh profile data
    } catch (error) {
      console.error("Profile update error:", error);
      const errorMessage =
        error.response?.data?.message ||
        "Failed to update profile. Please try again.";
      showToast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div>
        <Header />
        <main className="min-h-screen py-10 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="max-w-md mx-auto bg-white p-8 rounded-lg shadow-md text-center">
              <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
              <p className="text-gray-600">
                Please log in to view your profile.
              </p>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div>
      <Header />
      <main className="min-h-screen py-10 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-lg shadow-md p-8">
              <h1 className="text-2xl font-bold mb-6">My Profile</h1>

              {/* Current Profile Info */}
              <div className="mb-8 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-4 mb-4">
                  {user.avatar ? (
                    <img
                      src={`http://localhost:3000${user.avatar}`}
                      alt={user.fullName}
                      className="w-16 h-16 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center">
                      <span className="text-gray-600 text-xl">
                        {user.fullName?.charAt(0)?.toUpperCase()}
                      </span>
                    </div>
                  )}
                  <div>
                    <h2 className="text-xl font-semibold">{user.fullName}</h2>
                    <p className="text-gray-600">{user.email}</p>
                    <p className="text-sm text-emerald-600 capitalize">
                      {user.role}
                    </p>
                  </div>
                </div>
              </div>

              {/* Update Profile Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="fullName"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Full Name
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Phone
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="address"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Address
                  </label>
                  <input
                    id="address"
                    name="address"
                    type="text"
                    value={formData.address}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="avatar"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Profile Picture
                  </label>
                  <input
                    id="avatar"
                    name="avatar"
                    type="file"
                    accept="image/*"
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-emerald-600 text-white py-2 px-4 rounded-md hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? "Updating..." : "Update Profile"}
                </button>
              </form>

              {/* Artisan Profile Section */}
              {user.role === "artisan" && (
                <div className="mt-8 p-4 border-t border-gray-200">
                  <h3 className="text-lg font-semibold mb-4">
                    Artisan Profile
                  </h3>
                  {profileData?.artisanProfile ? (
                    <div className="space-y-2">
                      <p>
                        <strong>Shop Name:</strong>{" "}
                        {profileData.artisanProfile.shopName}
                      </p>
                      <p>
                        <strong>Location:</strong>{" "}
                        {profileData.artisanProfile.location}
                      </p>
                      <p>
                        <strong>Specialty:</strong>{" "}
                        {profileData.artisanProfile.specialty}
                      </p>
                      <p>
                        <strong>Status:</strong>
                        <span
                          className={`ml-2 px-2 py-1 rounded text-sm ${
                            profileData.artisanProfile.isApproved
                              ? "bg-green-100 text-green-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {profileData.artisanProfile.isApproved
                            ? "Approved"
                            : "Pending Approval"}
                        </span>
                      </p>
                      {profileData.artisanProfile.rejectionReason && (
                        <p>
                          <strong>Rejection Reason:</strong>{" "}
                          {profileData.artisanProfile.rejectionReason}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div>
                      <p className="text-gray-600 mb-4">
                        You haven't created your artisan profile yet.
                      </p>
                      <button
                        onClick={() =>
                          (window.location.href = "/artisan/profile/create")
                        }
                        className="px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700 transition-colors"
                      >
                        Create Artisan Profile
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
