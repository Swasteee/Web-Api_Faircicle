// Admin: Get all users

import axios from "axios";

const API_BASE_URL = "http://localhost:3000/api";

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth services
export const authService = {
  // Register user
  register: async (userData) => {
    const formData = new FormData();
    Object.keys(userData).forEach((key) => {
      if (userData[key] !== null && userData[key] !== undefined) {
        formData.append(key, userData[key]);
      }
    });

    const response = await api.post("/auth/register", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  // Verify OTP
  verifyOtp: async (email, otp) => {
    const response = await api.post("/auth/verify", { email, otp });
    return response.data;
  },

  // Login user
  login: async (email, password) => {
    const response = await api.post("/auth/login", { email, password });
    if (response.data.token) {
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data));
    }
    return response.data;
  },
  // Admin get all
  getAllUsers: async (params = {}) => {
    const response = await api.get("/auth/admin/users", { params });
    return response.data;
  },
  // Logout user
  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },

  // Get current user
  getCurrentUser: () => {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    return !!localStorage.getItem("token");
  },

  // Forgot password
  forgotPassword: async (email) => {
    const response = await api.post("/auth/forgot-password", { email });
    return response.data;
  },

  // Reset password
  resetPassword: async (email, otp, newPassword) => {
    const response = await api.post("/auth/reset-password", {
      email,
      otp,
      newPassword,
    });
    return response.data;
  },

  // Update profile
  updateProfile: async (userData) => {
    const formData = new FormData();
    Object.keys(userData).forEach((key) => {
      if (userData[key] !== null && userData[key] !== undefined) {
        formData.append(key, userData[key]);
      }
    });

    const response = await api.put("/auth/update-profile", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    // Update local storage with new user data
    if (response.data.user) {
      const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
      const updatedUser = { ...currentUser, ...response.data.user };
      localStorage.setItem("user", JSON.stringify(updatedUser));
    }

    return response.data;
  },

  // Get user profile
  getProfile: async () => {
    const response = await api.get("/auth/profile");
    return response.data;
  },
};

// Artisan services
export const artisanService = {
  // Create/Update artisan profile
  createProfile: async (profileData) => {
    const formData = new FormData();

    // Map form fields to API fields
    const apiData = {
      shopName: profileData.shopName,
      artisanStory: profileData.bio || profileData.artisanStory, // Use bio as artisanStory
      location:
        profileData.location || `${profileData.city}, ${profileData.state}`,
      specialty:
        profileData.specializations?.join(", ") || profileData.specialty,
      facebook: profileData.facebook,
      instagram: profileData.instagram,
      website: profileData.website,
    };

    // Add only non-empty fields to formData
    Object.keys(apiData).forEach((key) => {
      if (apiData[key] && apiData[key].trim() !== "") {
        formData.append(key, apiData[key]);
      }
    });

    // Add cover image if provided (map from shopBanner or coverImage)
    if (profileData.coverImage) {
      formData.append("coverImage", profileData.coverImage);
    } else if (profileData.shopBanner) {
      formData.append("coverImage", profileData.shopBanner);
    }

    const response = await api.post("/artisan/profile", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  // Get my artisan profile
  getMyProfile: async () => {
    const response = await api.get("/artisan/my-profile");
    return response.data;
  },

  // Get all artisans (admin only)
  getAllArtisans: async () => {
    const response = await api.get("/artisan/admin/all");
    return response.data;
  },
  // Get admin analytics (dashboard stats)
  getAdminAnalytics: async () => {
    const response = await api.get("/orders/admin/analytics");
    return response.data;
  },

  // Get all public artisans (for Artisans page)
  getPublicArtisans: async (filters = {}) => {
    const response = await api.get("/artisan/public", { params: filters });
    return response.data;
  },

  // Get a specific artisan by ID (public)
  getArtisanById: async (artisanId) => {
    const response = await api.get(`/artisan/${artisanId}`);
    return response.data;
  },

  // Get all artisans (public)
  getPublicArtisans: async (params = {}) => {
    const response = await api.get("/artisan", { params });
    return response.data;
  },

  // Get artisan profile by ID (public)
  getArtisanProfile: async (artisanId) => {
    const response = await api.get(`/artisan/${artisanId}`);
    return response.data;
  },

  // Approve/Reject artisan (admin only)
  approveArtisan: async (profileId, approved, rejectionReason = "") => {
    const response = await api.put(`/artisan/admin/approve/${profileId}`, {
      approved,
      rejectionReason,
    });
    return response.data;
  },
};

// Product services
export const productService = {
  // Get all products (public)
  getAllProducts: async (params = {}) => {
    const response = await api.get("/products", { params });
    return response.data;
  },

  // Get single product (public)
  getProduct: async (id) => {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },

  // Get products by artisan (public)
  getProductsByArtisan: async (artisanId, params = {}) => {
    const response = await api.get(`/products/artisan/${artisanId}`, {
      params,
    });
    return response.data;
  },

  // Get products by category (public)
  getProductsByCategory: async (category, params = {}) => {
    const response = await api.get(`/products/category/${category}`, {
      params,
    });
    return response.data;
  },

  // Search products (public)
  searchProducts: async (query, params = {}) => {
    const response = await api.get(`/products/search/query`, {
      params: { q: query, ...params },
    });
    return response.data;
  },

  // Get featured products (public)
  getFeaturedProducts: async (limit = 8) => {
    const response = await api.get(`/products/featured/list`, {
      params: { limit },
    });
    return response.data;
  },

  // ARTISAN METHODS

  // Add new product (artisan only)
  addProduct: async (productData) => {
    const formData = new FormData();

    // Handle regular fields
    Object.keys(productData).forEach((key) => {
      if (productData[key] !== null && productData[key] !== undefined) {
        if (
          key !== "images" &&
          key !== "dimensions" &&
          key !== "tags" &&
          key !== "materials"
        ) {
          formData.append(key, productData[key]);
        }
      }
    });

    // Handle arrays (tags, materials)
    if (productData.tags) {
      if (Array.isArray(productData.tags)) {
        formData.append("tags", productData.tags.join(","));
      } else {
        formData.append("tags", productData.tags);
      }
    }

    if (productData.materials) {
      if (Array.isArray(productData.materials)) {
        formData.append("materials", productData.materials.join(","));
      } else {
        formData.append("materials", productData.materials);
      }
    }

    // Handle objects (dimensions)
    if (productData.dimensions) {
      formData.append("dimensions", JSON.stringify(productData.dimensions));
    }

    // Handle image files
    if (productData.images && productData.images.length > 0) {
      for (let i = 0; i < productData.images.length; i++) {
        formData.append("images", productData.images[i]);
      }
    }

    const response = await api.post("/products/artisan/add", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  // Get my products (artisan only)
  getMyProducts: async (params = {}) => {
    const response = await api.get("/products/artisan/my-products", { params });
    return response.data;
  },

  // Get my product by ID (artisan only)
  getMyProductById: async (id) => {
    const response = await api.get(`/products/artisan/my-products/${id}`);
    return response.data;
  },

  // Update product (artisan only)
  updateProduct: async (id, productData) => {
    const formData = new FormData();

    // Handle regular fields
    Object.keys(productData).forEach((key) => {
      if (productData[key] !== null && productData[key] !== undefined) {
        if (
          key !== "images" &&
          key !== "dimensions" &&
          key !== "tags" &&
          key !== "materials" &&
          key !== "removeImages"
        ) {
          formData.append(key, productData[key]);
        }
      }
    });

    // Handle arrays (tags, materials, removeImages)
    if (productData.tags) {
      if (Array.isArray(productData.tags)) {
        formData.append("tags", productData.tags.join(","));
      } else {
        formData.append("tags", productData.tags);
      }
    }

    if (productData.materials) {
      if (Array.isArray(productData.materials)) {
        formData.append("materials", productData.materials.join(","));
      } else {
        formData.append("materials", productData.materials);
      }
    }

    if (productData.removeImages && productData.removeImages.length > 0) {
      formData.append("removeImages", JSON.stringify(productData.removeImages));
    }

    // Handle objects (dimensions)
    if (productData.dimensions) {
      formData.append("dimensions", JSON.stringify(productData.dimensions));
    }

    // Handle image files
    if (productData.images && productData.images.length > 0) {
      for (let i = 0; i < productData.images.length; i++) {
        formData.append("images", productData.images[i]);
      }
    }

    const response = await api.put(`/products/artisan/${id}`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  // Delete product (artisan only)
  deleteProduct: async (id) => {
    const response = await api.delete(`/products/artisan/${id}`);
    return response.data;
  },

  // Update stock (artisan only)
  updateStock: async (id, stock, operation = "set") => {
    const response = await api.patch(`/products/artisan/${id}/stock`, {
      stock,
      operation,
    });
    return response.data;
  },

  // Update discount (artisan only)
  updateDiscount: async (id, discountData) => {
    const response = await api.patch(
      `/products/artisan/${id}/discount`,
      discountData
    );
    return response.data;
  },

  // Update product status (artisan only)
  updateStatus: async (id, status) => {
    const response = await api.patch(`/products/artisan/${id}/status`, {
      status,
    });
    return response.data;
  },

  // ADMIN METHODS

  // Get pending products (admin only)
  getPendingProducts: async (params = {}) => {
    const response = await api.get("/products/admin/pending", { params });
    return response.data;
  },

  // Approve/reject product (admin only)
  approveProduct: async (id, approved, rejectionReason = "") => {
    const response = await api.put(`/products/admin/${id}/approve`, {
      approved,
      rejectionReason,
    });
    return response.data;
  },

  // Get all products - admin view (admin only)
  getAllProductsAdmin: async (params = {}) => {
    const response = await api.get("/products/admin/all", { params });
    return response.data;
  },

  // Delete product - admin (admin only)
  deleteProductAdmin: async (id) => {
    const response = await api.delete(`/products/admin/${id}`);
    return response.data;
  },

  // Get product analytics (admin only)
  getProductAnalytics: async () => {
    const response = await api.get("/products/admin/analytics/overview");
    return response.data;
  },
};

// Cart services
export const cartService = {
  // Add item to cart
  addToCart: async (productId, quantity = 1) => {
    const response = await api.post("/cart/add", { productId, quantity });
    return response.data;
  },

  // Get user's cart
  getCart: async () => {
    const response = await api.get("/cart");
    return response.data;
  },

  // Update item quantity in cart
  updateCartItem: async (itemId, quantity) => {
    const response = await api.put(`/cart/item/${itemId}`, { quantity });
    return response.data;
  },

  // Remove item from cart
  removeCartItem: async (itemId) => {
    const response = await api.delete(`/cart/item/${itemId}`);
    return response.data;
  },

  // Clear entire cart
  clearCart: async () => {
    const response = await api.delete("/cart/clear");
    return response.data;
  },

  // Get cart items count
  getCartCount: async () => {
    const response = await api.get("/cart/count");
    return response.data;
  },

  // Validate cart
  validateCart: async () => {
    const response = await api.post("/cart/validate");
    return response.data;
  },
};

// Order services
export const orderService = {
  // Get artisan's orders
  getArtisanOrders: async (params = {}) => {
    const response = await api.get("/orders/artisan/orders", { params });
    return response.data;
  },

  // Update artisan order status
  updateArtisanOrderStatus: async (orderId, status) => {
    const response = await api.put(`/orders/artisan/orders/${orderId}/status`, {
      status,
    });
    return response.data;
  },
  // Create order and initiate payment
  createOrder: async (orderData) => {
    const response = await api.post("/orders/create", orderData);
    return response.data;
  },

  // Get user's orders
  getMyOrders: async (params = {}) => {
    const response = await api.get("/orders/my-orders", { params });
    return response.data;
  },

  // Get single order details
  getOrderById: async (orderId) => {
    const response = await api.get(`/orders/${orderId}`);
    return response.data;
  },

  // Cancel order
  cancelOrder: async (orderId, reason) => {
    const response = await api.put(`/orders/${orderId}/cancel`, { reason });
    return response.data;
  },

  // Verify Khalti payment
  verifyKhaltiPayment: async (paymentData) => {
    const response = await api.post("/orders/khalti/verify", paymentData, {
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  },

  // Get artisan analytics (dashboard stats)
  getArtisanAnalytics: async () => {
    const response = await api.get("/orders/artisan/analytics");
    return response.data;
  },
};

export default api;
