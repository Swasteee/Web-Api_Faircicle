import { ArrowLeft, Upload, X } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Footer from "../../components/layout/Footer";
import Header from "../../components/layout/Header";
import { useAuth } from "../../contexts/AuthContext";
import { artisanService } from "../../services/api";
import { showToast } from "../../utils/toast";

export default function ArtisanProfileSetup() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [profileImagePreview, setProfileImagePreview] = useState("");
  const [shopBanner, setShopBanner] = useState(null);
  const [shopBannerPreview, setShopBannerPreview] = useState("");

  const [formData, setFormData] = useState({
    // Core API fields
    shopName: "",
    bio: "", // Will map to artisanStory
    location: "",
    specialty: "",

    // Social media
    facebook: "",
    instagram: "",
    website: "",

    // Additional helper fields for building location
    city: "",
    state: "",

    // Specializations (will be joined into specialty)
    specializations: [],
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

  const validateStep = (step) => {
    switch (step) {
      case 1:
        return formData.shopName.trim() && formData.bio.trim();
      case 2:
        return formData.city.trim() && formData.state.trim();
      case 3:
        return formData.specializations.length > 0;
      default:
        return true;
    }
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 4));
    } else {
      showToast.error("Please fill in all required fields");
    }
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateStep(3)) {
      showToast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);

    try {
      const profileData = {
        shopName: formData.shopName,
        bio: formData.bio, // Will map to artisanStory in API
        location: formData.location || `${formData.city}, ${formData.state}`,
        specialty: formData.specializations.join(", "),
        facebook: formData.facebook,
        instagram: formData.instagram,
        website: formData.website,
      };

      if (shopBanner) {
        profileData.coverImage = shopBanner;
      }

      await artisanService.createProfile(profileData);
      showToast.success(
        "Profile created successfully! Please wait for admin approval."
      );
      navigate("/dashboard/artisan");
    } catch (error) {
      console.error("Profile creation error:", error);
      showToast.error(
        error.response?.data?.message || "Failed to create profile"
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

  const steps = [
    { number: 1, title: "Basic Information" },
    { number: 2, title: "Location" },
    { number: 3, title: "Craft Details" },
    { number: 4, title: "Review & Submit" },
  ];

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
            <h1 className="text-3xl font-bold mb-2">
              Complete Your Artisan Profile
            </h1>
            <p className="text-gray-600">
              Please provide the following information to set up your artisan
              shop.
            </p>
          </div>

          {/* Progress Indicator */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              {steps.map((step, index) => (
                <div key={step.number} className="flex items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                      currentStep >= step.number
                        ? "bg-emerald-600 text-white"
                        : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {step.number}
                  </div>
                  <div className="ml-2 hidden sm:block">
                    <div
                      className={`text-sm font-medium ${
                        currentStep >= step.number
                          ? "text-emerald-600"
                          : "text-gray-500"
                      }`}
                    >
                      {step.title}
                    </div>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={`hidden sm:block w-8 h-0.5 mx-4 ${
                        currentStep > step.number
                          ? "bg-emerald-600"
                          : "bg-gray-200"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              {/* Step 1: Basic Information */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold mb-4">
                    Basic Information
                  </h2>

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
                      placeholder="Enter your shop name"
                      required
                    />
                  </div>

                  <div>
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
                    <p className="text-sm text-gray-500 mt-1">
                      Share your story, experience, and what makes your craft
                      special.
                    </p>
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
                            <p className="text-xs text-gray-400">
                              This will be the banner for your shop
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
                        Choose Cover Image
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Location */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold mb-4">Location</h2>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Location *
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
                    <p className="text-sm text-gray-500 mt-1">
                      Enter your city and country (e.g., "Kathmandu, Nepal")
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        City *
                      </label>
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="Enter city"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        State/Province *
                      </label>
                      <input
                        type="text"
                        name="state"
                        value={formData.state}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="Enter state/province"
                        required
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Craft Details */}
              {currentStep === 3 && (
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold mb-4">Craft Details</h2>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Specializations * (Select all that apply)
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

                  <div>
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
                    <p className="text-sm text-gray-500 mt-1">
                      What is your main craft specialty?
                    </p>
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
              )}

              {/* Step 4: Review & Submit */}
              {currentStep === 4 && (
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold mb-4">
                    Review & Submit
                  </h2>
                  <p className="text-sm text-gray-600 mb-6">
                    Please review your information before submitting. You can
                    edit any section by going back to the previous steps.
                  </p>

                  <div className="space-y-6">
                    <div className="border rounded-lg p-4">
                      <h3 className="font-medium text-gray-900 mb-2">
                        Basic Information
                      </h3>
                      <div className="text-sm space-y-2">
                        <div>
                          <span className="font-medium">Shop Name:</span>{" "}
                          {formData.shopName}
                        </div>
                        <div>
                          <span className="font-medium">Story:</span>{" "}
                          {formData.bio}
                        </div>
                        {shopBannerPreview && (
                          <div>
                            <span className="font-medium">Cover Image:</span>{" "}
                            Uploaded
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="border rounded-lg p-4">
                      <h3 className="font-medium text-gray-900 mb-2">
                        Location
                      </h3>
                      <div className="text-sm">
                        {formData.location ||
                          `${formData.city}, ${formData.state}`}
                      </div>
                    </div>

                    <div className="border rounded-lg p-4">
                      <h3 className="font-medium text-gray-900 mb-2">
                        Craft Details
                      </h3>
                      <div className="text-sm space-y-2">
                        <div>
                          <span className="font-medium">Specializations:</span>{" "}
                          {formData.specializations.join(", ")}
                        </div>
                        {formData.specialty && (
                          <div>
                            <span className="font-medium">
                              Primary Specialty:
                            </span>{" "}
                            {formData.specialty}
                          </div>
                        )}
                        {(formData.website ||
                          formData.facebook ||
                          formData.instagram) && (
                          <div>
                            <span className="font-medium">Social Links:</span>
                            <ul className="ml-4 mt-1">
                              {formData.website && (
                                <li>Website: {formData.website}</li>
                              )}
                              {formData.facebook && (
                                <li>Facebook: {formData.facebook}</li>
                              )}
                              {formData.instagram && (
                                <li>Instagram: {formData.instagram}</li>
                              )}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h3 className="font-medium text-blue-900 mb-2">
                      What happens next?
                    </h3>
                    <ul className="text-sm text-blue-800 space-y-1">
                      <li>• Your profile will be reviewed by our admin team</li>
                      <li>• This typically takes 1-2 business days</li>
                      <li>
                        • You'll receive an email notification once approved
                      </li>
                      <li>
                        • After approval, you can start adding products to your
                        shop
                      </li>
                    </ul>
                  </div>
                </div>
              )}
            </div>

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={prevStep}
                disabled={currentStep === 1}
                className={`px-6 py-2 border border-gray-300 rounded-md text-sm font-medium ${
                  currentStep === 1
                    ? "text-gray-400 cursor-not-allowed"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                Previous
              </button>

              {currentStep < 4 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="px-6 py-2 bg-emerald-600 text-white rounded-md text-sm font-medium hover:bg-emerald-700"
                >
                  Next
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 bg-emerald-600 text-white rounded-md text-sm font-medium hover:bg-emerald-700 disabled:opacity-50"
                >
                  {loading ? "Submitting..." : "Submit Profile"}
                </button>
              )}
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
