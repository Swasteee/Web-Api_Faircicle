import { useEffect, useState, useRef } from "react";
import { artisanService } from "../../../services/api";
import { showToast } from "../../../utils/toast";

export default function ArtisanProfile() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({
    shopName: "",
    artisanStory: "",
    location: "",
    specialty: "",
    facebook: "",
    instagram: "",
    website: "",
    coverImage: null,
  });
  const [coverPreview, setCoverPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef();

  useEffect(() => {
    fetchProfile();
    // eslint-disable-next-line
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await artisanService.getMyProfile();
      setProfile(res);
      setForm({
        shopName: res.shopName || "",
        artisanStory: res.artisanStory || "",
        location: res.location || "",
        specialty: res.specialty || "",
        facebook: res.socialLinks?.facebook || "",
        instagram: res.socialLinks?.instagram || "",
        website: res.socialLinks?.website || "",
        coverImage: null,
      });
      setCoverPreview(res.coverImage ? `/api/images/${res.coverImage}` : null);
    } catch (err) {
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "coverImage" && files && files[0]) {
      setForm((f) => ({ ...f, coverImage: files[0] }));
      setCoverPreview(URL.createObjectURL(files[0]));
    } else {
      setForm((f) => ({ ...f, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form };
      const res = await artisanService.createProfile(payload);
      showToast.success(res.message || "Profile updated");
      fetchProfile();
    } catch (err) {
      showToast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <span className="animate-spin h-8 w-8 border-4 border-amber-400 border-t-transparent rounded-full inline-block"></span>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow p-8 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-[#4b3b2b] mb-2">My Profile</h2>
      {profile?.isApproved === false && (
        <div className="mb-4 p-3 bg-yellow-50 text-yellow-800 rounded">
          Your profile is pending approval.
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block font-medium mb-1">Shop Name <span className="text-red-500">*</span></label>
          <input
            type="text"
            name="shopName"
            value={form.shopName}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>
        <div>
          <label className="block font-medium mb-1">Artisan Story</label>
          <textarea
            name="artisanStory"
            value={form.artisanStory}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2 min-h-[80px]"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-medium mb-1">Location</label>
            <input
              type="text"
              name="location"
              value={form.location}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Specialty</label>
            <input
              type="text"
              name="specialty"
              value={form.specialty}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>
        </div>
        <div>
          <label className="block font-medium mb-1">Cover Image</label>
          <div className="flex items-center gap-4">
            <input
              type="file"
              name="coverImage"
              accept="image/*"
              ref={fileInputRef}
              onChange={handleChange}
              className="border rounded px-3 py-2"
            />
            {coverPreview && (
              <img src={coverPreview} alt="Cover Preview" className="w-20 h-20 object-cover rounded" />
            )}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block font-medium mb-1">Facebook</label>
            <input
              type="text"
              name="facebook"
              value={form.facebook}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Instagram</label>
            <input
              type="text"
              name="instagram"
              value={form.instagram}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Website</label>
            <input
              type="text"
              name="website"
              value={form.website}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="bg-amber-600 text-white px-6 py-2 rounded font-semibold hover:bg-amber-700 disabled:opacity-50"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </form>
    </div>
  );
}
