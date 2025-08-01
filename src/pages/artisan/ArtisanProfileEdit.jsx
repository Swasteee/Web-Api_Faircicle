import { ArrowLeft, Save, Upload, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Footer from "../../components/layout/Footer";
import Header from "../../components/layout/Header";
import { useAuth } from "../../contexts/AuthContext";
import { artisanService } from "../../services/api";
import { showToast } from "../../utils/toast";

export default function ArtisanProfileEdit() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [profileImage, setProfileImage] = useState(null);
  const [profileImagePreview, setProfileImagePreview] = useState("");
  const [shopBanner, setShopBanner] = useState(null);
  const [shopBannerPreview, setShopBannerPreview] = useState("");

  const [formData, setFormData] = useState({
    shopName: "",
    bio: "", // Maps to artisanStory
    location: "",
    specialty: "",
    facebook: "",
    instagram: "",
    website: "",
    specializations: [], // Helper for building specialty
  });

  const specializationOptions = [
    "Pottery & Ceramics",
    "Textile & Weaving",
    "Woodwork & Carving",
    "Metalwork & Jewelry",
    "Paper & Bamboo Crafts",
    "Leather Work",
    "Traditional Painting",
    "Stone Carving",
    "Embroidery",
    "Other",
  ];

  useEffect(() => {
    if (user?.role !== "artisan") {
      navigate("/");
      return;
    }
    fetchProfile();
  }, [user, navigate]);

  const fetchProfile = async () => {
    try {
      const data = await artisanService.getMyProfile();

      // Populate form with existing data
      setFormData({
        shopName: data.shopName || "",
        bio: data.artisanStory || "", // Map artisanStory to bio
        location: data.location || "",
        specialty: data.specialty || "",
        facebook: data.socialLinks?.facebook || "",
        instagram: data.socialLinks?.instagram || "",
        website: data.socialLinks?.website || "",
        specializations: data.specialty ? data.specialty.split(", ") : [],
      });

      // Set existing images
      if (data.coverImage) {
        setShopBannerPreview(`http://localhost:3000${data.coverImage}`);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
      if (error.response?.status === 404) {
        // Profile doesn't exist, redirect to setup
        navigate("/artisan/profile/setup");
      } else {
        showToast.error("Failed to fetch profile");
      }
    } finally {
      setInitialLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSpecializationToggle = (specialization) => {
    setFormData((prev) => ({
      ...prev,
      specializations: prev.specializations.includes(specialization)
        ? prev.specializations.filter((s) => s !== specialization)
        : [...prev.specializations, specialization],
    }));
  };

  const handleImageChange = (e, type) => {
    const file = e.target.files[0];
    if (file) {
      if (type === "profile") {
        setProfileImage(file);
        setProfileImagePreview(URL.createObjectURL(file));
      } else if (type === "banner") {
        setShopBanner(file);
        setShopBannerPreview(URL.createObjectURL(file));
      }
    }
  };

  const removeImage = (type) => {
    if (type === "profile") {
      setProfileImage(null);
      setProfileImagePreview("");
    } else if (type === "banner") {
      setShopBanner(null);
      setShopBannerPreview("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const profileData = {
        shopName: formData.shopName,
        bio: formData.bio, // Will map to artisanStory in API
        location: formData.location,
        specialty:
          formData.specializations.length > 0
            ? formData.specializations.join(", ")
            : formData.specialty,
        facebook: formData.facebook,
        instagram: formData.instagram,
        website: formData.website,
      };

      // Only include cover image if new one was uploaded
      if (shopBanner) {
        profileData.coverImage = shopBanner;
      }

      await artisanService.createProfile(profileData);
      showToast.success("Profile updated successfully!");
      navigate("/dashboard/artisan");
    } catch (error) {
      console.error("Profile update error:", error);
      showToast.error(
        error.response?.data?.message || "Failed to update profile"
      );
    } finally {
      setLoading(false);
    }
  };

  if (user?.role !== "artisan") {
    return (
      <div>
        <Header />
        <main className="min-h-screen py-10 bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Access Denied
            </h1>
            <p className="text-gray-600 mb-6">
              Only artisans can access this page.
            </p>
            <Link
              to="/"
              className="px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700"
            >
              Go Home
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (initialLoading) {
    return (
      <div>
        <Header />
        <main className="min-h-screen py-10 bg-gray-50">
          <div className="container mx-auto px-4 text-center">
            <div className="text-lg">Loading profile...</div>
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
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Header */}
          <div className="mb-8">
            <Link
              to="/dashboard/artisan"
              className="flex items-center gap-2 text-emerald-600 hover:text-emerald-700 mb-4"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
            <h1 className="text-3xl font-bold mb-2">Edit Artisan Profile</h1>
            <p className="text-gray-600">
              Update your artisan profile information.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Basic Information */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-6">Basic Information</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Shop Name *
                  </label>
                  <input
                    type="text"
                    name="shopName"
                    value={formData.shopName}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location *
                  </label>
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="e.g., Bhaktapur, Nepal"
                    required
                  />
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Artisan Story *
                </label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleInputChange}
                  rows={6}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Tell customers about yourself, your craft, and your journey as an artisan..."
                  required
                />
              </div>

              {/* Cover Image */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Shop Cover Image
                </label>
                <div className="space-y-4">
                  {shopBannerPreview ? (
                    <div className="relative">
                      <img
                        src={shopBannerPreview}
                        alt="Cover preview"
                        className="w-full h-48 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage("banner")}
                        className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-full h-48 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                      <div className="text-center">
                        <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-500">
                          Upload shop cover image
                        </p>
                      </div>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageChange(e, "banner")}
                    className="hidden"
                    id="banner-image"
                  />
                  <label
                    htmlFor="banner-image"
                    className="inline-flex px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
                  >
                    Choose New Cover Image
                  </label>
                </div>
              </div>
            </div>

            {/* Craft Details */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-6">Craft Details</h2>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Primary Specialty
                </label>
                <input
                  type="text"
                  name="specialty"
                  value={formData.specialty}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="e.g., Traditional Pottery, Handwoven Textiles"
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Specializations (Select all that apply)
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {specializationOptions.map((spec) => (
                    <label key={spec} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.specializations.includes(spec)}
                        onChange={() => handleSpecializationToggle(spec)}
                        className="mr-2 h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
                      />
                      <span className="text-sm text-gray-700">{spec}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Website
                  </label>
                  <input
                    type="url"
                    name="website"
                    value={formData.website}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="https://your-website.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Facebook
                  </label>
                  <input
                    type="url"
                    name="facebook"
                    value={formData.facebook}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Facebook profile URL"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Instagram
                  </label>
                  <input
                    type="url"
                    name="instagram"
                    value={formData.instagram}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Instagram profile URL"
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-6 py-2 bg-emerald-600 text-white rounded-md text-sm font-medium hover:bg-emerald-700 disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
