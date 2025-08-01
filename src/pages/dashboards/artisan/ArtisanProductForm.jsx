import {
  AlertTriangle,
  ChevronLeft,
  Image,
  Plus,
  Save,
  X,
} from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { showToast } from "../../../utils/toast";
import { productService } from "../../../services/api";
import React from 'react';

const CATEGORIES = [
  "Textiles",
  "Pottery",
  "Jewelry",
  "Wood Crafts",
  "Metal Works",
  "Paintings",
  "Sculptures",
  "Home Decor",
  "Bags & Accessories",
  "Traditional Wear",
  "Other",
];

export default function ArtisanProductForm() {
  const { productId } = useParams();
  const [loading, setLoading] = useState(!!productId);
  const [saving, setSaving] = useState(false);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [errors, setErrors] = useState({});
  const isEditMode = !!productId;
  const navigate = useNavigate();

  // Product form data
  const [productData, setProductData] = useState({
    title: "",
    description: "",
    price: "",
    discountPrice: "",
    category: CATEGORIES[0],
    tags: "",
    stock: 1,
    isFairTrade: false,
    isEcoFriendly: false,
    materials: "",
    dimensions: {
      length: "",
      width: "",
      height: "",
      weight: "",
      unit: "cm",
    },
    images: [],
    _id: undefined,
  });

  // For existing product images
  const [existingImages, setExistingImages] = useState([]);
  const [imagesToRemove, setImagesToRemove] = useState([]);

  // Fetch product for edit mode
  React.useEffect(() => {
    if (isEditMode) {
      setLoading(true);
      productService
        .getMyProductById(productId)
        .then((res) => {
          setProductData({
            ...res,
            tags: Array.isArray(res.tags) ? res.tags.join(", ") : res.tags || "",
            materials: Array.isArray(res.materials)
              ? res.materials.join(", ")
              : res.materials || "",
            images: [], // new uploads only
          });
          setExistingImages(res.images || []);
        })
        .catch(() => {
          showToast.error("Failed to load product");
          navigate("/dashboard/artisan/products");
        })
        .finally(() => setLoading(false));
    }
    // eslint-disable-next-line
  }, [isEditMode, productId]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (type === "checkbox") {
      setProductData({ ...productData, [name]: checked });
    } else if (name.startsWith("dimensions.")) {
      const dimensionKey = name.split(".")[1];
      setProductData({
        ...productData,
        dimensions: { ...productData.dimensions, [dimensionKey]: value },
      });
    } else {
      setProductData({ ...productData, [name]: value });
    }

    // Clear error when field is modified
    if (errors[name]) {
      setErrors({ ...errors, [name]: undefined });
    }
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);

    if (files.length === 0) return;

    // Validate file types
    const validFiles = files.filter((file) => {
      const isValid = file.type.startsWith("image/");
      if (!isValid) {
        alert(`${file.name} is not a valid image file`);
      }
      return isValid;
    });

    if (validFiles.length === 0) return;

    // Generate preview URLs for the images
    const newPreviewUrls = validFiles.map((file) => URL.createObjectURL(file));

    setProductData({
      ...productData,
      images: [...productData.images, ...validFiles],
    });

    setPreviewUrls([...previewUrls, ...newPreviewUrls]);
  };

  const removeImage = (index) => {
    const newImages = [...productData.images];
    const newPreviewUrls = [...previewUrls];

    // Revoke object URL to avoid memory leaks
    URL.revokeObjectURL(newPreviewUrls[index]);

    newImages.splice(index, 1);
    newPreviewUrls.splice(index, 1);

    setProductData({ ...productData, images: newImages });
    setPreviewUrls(newPreviewUrls);
  };

  const toggleRemoveExistingImage = (imageUrl) => {
    if (imagesToRemove.includes(imageUrl)) {
      setImagesToRemove(imagesToRemove.filter((img) => img !== imageUrl));
    } else {
      setImagesToRemove([...imagesToRemove, imageUrl]);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!productData.title.trim()) {
      newErrors.title = "Title is required";
    }

    if (!productData.description.trim()) {
      newErrors.description = "Description is required";
    }

    if (
      !productData.price ||
      isNaN(productData.price) ||
      parseFloat(productData.price) <= 0
    ) {
      newErrors.price = "Valid price is required";
    }

    if (
      productData.discountPrice &&
      (isNaN(productData.discountPrice) ||
        parseFloat(productData.discountPrice) <= 0 ||
        parseFloat(productData.discountPrice) >= parseFloat(productData.price))
    ) {
      newErrors.discountPrice =
        "Discount price must be less than regular price";
    }

    if (
      !productData.stock ||
      isNaN(productData.stock) ||
      parseInt(productData.stock) < 0
    ) {
      newErrors.stock = "Valid stock quantity is required";
    }

    if (!productData.category) {
      newErrors.category = "Category is required";
    }

    // Only require images for new products
    if (!isEditMode && productData.images.length === 0) {
      newErrors.images = "At least one product image is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      showToast.error("Please correct the errors in the form");
      return;
    }
    setSaving(true);
    try {
      // Prepare tags/materials as arrays for API
      const payload = {
        ...productData,
        tags: typeof productData.tags === "string" ? productData.tags.split(",").map(t => t.trim()).filter(Boolean) : productData.tags,
        materials: typeof productData.materials === "string" ? productData.materials.split(",").map(m => m.trim()).filter(Boolean) : productData.materials,
      };
      if (isEditMode) {
        await productService.updateProduct(productId, {
          ...payload,
          removeImages: imagesToRemove,
        });
        showToast.success("Product updated successfully!");
      } else {
        await productService.addProduct(payload);
        showToast.success("Product added successfully!");
      }
      setPreviewUrls([]);
      setImagesToRemove([]);
      navigate("/dashboard/artisan/products");
    } catch (err) {
      showToast.error(
        err?.response?.data?.message || "Failed to save product. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleBack = () => {
    navigate("/dashboard/artisan/products");
  };

  const handleCancel = () => {
    navigate("/dashboard/artisan/products");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
          <p className="mt-4 text-gray-600">Loading product data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <ChevronLeft className="h-5 w-5 mr-1" />
            Back to Products
          </button>

          <h1 className="text-3xl font-bold text-gray-900">
            {isEditMode ? "Edit Product" : "Add New Product"}
          </h1>
          <p className="mt-2 text-gray-600">
            {isEditMode
              ? "Update your product details and inventory information."
              : "Create a new product listing for your artisan shop."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Basic Information</h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="lg:col-span-2">
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                  Product Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={productData.title}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 ${errors.title ? "border-red-300" : "border-gray-300"
                    }`}
                  placeholder="e.g. Handwoven Pashmina Shawl"
                />
                {errors.title && (
                  <p className="mt-1 text-sm text-red-600">{errors.title}</p>
                )}
              </div>

              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  id="category"
                  name="category"
                  value={productData.category}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 ${errors.category ? "border-red-300" : "border-gray-300"
                    }`}
                >
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <p className="mt-1 text-sm text-red-600">{errors.category}</p>
                )}
              </div>

              <div>
                <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-2">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  id="tags"
                  name="tags"
                  value={productData.tags}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  placeholder="e.g. handmade, winter, gift"
                />
              </div>

              <div className="lg:col-span-2">
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={4}
                  value={productData.description}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 ${errors.description ? "border-red-300" : "border-gray-300"
                    }`}
                  placeholder="Describe your product in detail..."
                />
                {errors.description && (
                  <p className="mt-1 text-sm text-red-600">{errors.description}</p>
                )}
              </div>
            </div>
          </div>

          {/* Pricing & Inventory */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Pricing & Inventory</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">
                  Regular Price <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">Rs.</span>
                  <input
                    type="number"
                    id="price"
                    name="price"
                    min="0.01"
                    step="0.01"
                    value={productData.price}
                    onChange={handleInputChange}
                    className={`w-full pl-12 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 ${errors.price ? "border-red-300" : "border-gray-300"
                      }`}
                    placeholder="0.00"
                  />
                </div>
                {errors.price && (
                  <p className="mt-1 text-sm text-red-600">{errors.price}</p>
                )}
              </div>

              <div>
                <label htmlFor="discountPrice" className="block text-sm font-medium text-gray-700 mb-2">
                  Sale Price (Optional)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">Rs.</span>
                  <input
                    type="number"
                    id="discountPrice"
                    name="discountPrice"
                    min="0.01"
                    step="0.01"
                    value={productData.discountPrice}
                    onChange={handleInputChange}
                    className={`w-full pl-12 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 ${errors.discountPrice ? "border-red-300" : "border-gray-300"
                      }`}
                    placeholder="0.00"
                  />
                </div>
                {errors.discountPrice && (
                  <p className="mt-1 text-sm text-red-600">{errors.discountPrice}</p>
                )}
              </div>

              <div>
                <label htmlFor="stock" className="block text-sm font-medium text-gray-700 mb-2">
                  Stock Quantity <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  id="stock"
                  name="stock"
                  min="0"
                  value={productData.stock}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 ${errors.stock ? "border-red-300" : "border-gray-300"
                    }`}
                />
                {errors.stock && (
                  <p className="mt-1 text-sm text-red-600">{errors.stock}</p>
                )}
              </div>
            </div>
          </div>

          {/* Product Details */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Product Details</h2>

            <div className="space-y-6">
              <div>
                <label htmlFor="materials" className="block text-sm font-medium text-gray-700 mb-2">
                  Materials (comma separated)
                </label>
                <input
                  type="text"
                  id="materials"
                  name="materials"
                  value={productData.materials}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  placeholder="e.g. cotton, wool, natural dyes"
                />
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-3">Dimensions (Optional)</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Length (cm)</label>
                    <input
                      type="number"
                      name="dimensions.length"
                      min="0"
                      step="0.1"
                      value={productData.dimensions.length}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Width (cm)</label>
                    <input
                      type="number"
                      name="dimensions.width"
                      min="0"
                      step="0.1"
                      value={productData.dimensions.width}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Height (cm)</label>
                    <input
                      type="number"
                      name="dimensions.height"
                      min="0"
                      step="0.1"
                      value={productData.dimensions.height}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Weight (g)</label>
                    <input
                      type="number"
                      name="dimensions.weight"
                      min="0"
                      step="0.1"
                      value={productData.dimensions.weight}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-3">Product Features</h3>
                <div className="flex flex-wrap gap-6">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="isFairTrade"
                      checked={productData.isFairTrade}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-amber-600 focus:ring-amber-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-700">Fair Trade</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="isEcoFriendly"
                      checked={productData.isEcoFriendly}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-amber-600 focus:ring-amber-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-700">Eco-Friendly</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Product Images */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Product Images</h2>

            {errors.images && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center">
                  <AlertTriangle className="h-5 w-5 text-red-400 mr-2" />
                  <p className="text-sm text-red-700">{errors.images}</p>
                </div>
              </div>
            )}

            {/* Image upload */}
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-amber-400 transition-colors">
              <Image className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <div className="space-y-2">
                <label
                  htmlFor="images"
                  className="cursor-pointer inline-flex items-center px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Upload Images
                  <input
                    id="images"
                    name="images"
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageChange}
                    className="sr-only"
                  />
                </label>
                <p className="text-sm text-gray-500">PNG, JPG, GIF up to 10MB each</p>
              </div>
            </div>

            {/* New image previews */}
            {previewUrls.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-medium text-gray-700 mb-3">New Images</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {previewUrls.map((url, index) => (
                    <div key={index} className="relative group">
                      <div className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                        <img
                          src={url}
                          alt={`New upload ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Existing images (for edit mode) */}
            {isEditMode && existingImages.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-medium text-gray-700 mb-3">Current Images</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {existingImages.map((imageUrl, index) => (
                    <div key={index} className="relative group">
                      <div className={`aspect-square rounded-lg overflow-hidden bg-gray-100 ${imagesToRemove.includes(imageUrl) ? "opacity-50" : ""
                        }`}>
                        <img
                          src={`http://localhost:3000${imageUrl.startsWith("/api/images/")
                              ? imageUrl
                              : "/api/images/" + imageUrl.replace(/^\\+|^\/+/, "")
                            }`}
                          alt={`Product image ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleRemoveExistingImage(imageUrl)}
                        className={`absolute -top-2 -right-2 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity text-white ${imagesToRemove.includes(imageUrl)
                            ? "bg-green-500 hover:bg-green-600"
                            : "bg-red-500 hover:bg-red-600"
                          }`}
                      >
                        {imagesToRemove.includes(imageUrl) ? (
                          <Plus className="h-4 w-4" />
                        ) : (
                          <X className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 pt-6">
            <button
              type="submit"
              disabled={saving}
              className={`flex-1 inline-flex justify-center items-center px-6 py-3 bg-amber-600 text-white font-medium rounded-lg hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-colors ${saving ? "opacity-75 cursor-not-allowed" : ""
                }`}
            >
              {saving ? (
                <>
                  <div className="mr-2 animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  {isEditMode ? "Updating..." : "Saving..."}
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  {isEditMode ? "Update Product" : "Save Product"}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleCancel}
              className="flex-1 sm:flex-none inline-flex justify-center items-center px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-colors"
            >
              <X className="mr-2 h-4 w-4" />
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}