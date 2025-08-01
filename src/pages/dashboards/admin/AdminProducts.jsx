import {
  Check,
  ExternalLink,
  Eye,
  Filter,
  Package,
  Search,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../../../contexts/AuthContext";
import { productService } from "../../../services/api";
import { showToast } from "../../../utils/toast";

const CATEGORIES = [
  "All Categories",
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

const STATUS_OPTIONS = [
  { value: "all", label: "All Status" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "pending", label: "Pending Approval" },
  { value: "Not Approved", label: "Not Approved" },
  { value: "out_of_stock", label: "Out of Stock" },
];

export default function AdminProducts() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [statistics, setStatistics] = useState({
    totalProducts: 0,
    approvedProducts: 0,
    pendingProducts: 0,
    activeProducts: 0,
    outOfStockProducts: 0,
  });

  // Filter states
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  // Approval modal states
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [approvalAction, setApprovalAction] = useState(null);

  // Batch selection and actions
  const [selectedProductIds, setSelectedProductIds] = useState([]);
  const [batchActionModalVisible, setBatchActionModalVisible] = useState(false);
  const [batchApprovalAction, setBatchApprovalAction] = useState(true);

  useEffect(() => {
    if (user?.role !== "admin") {
      window.location.href = "/";
      return;
    }
    fetchProducts();
  }, [user, currentPage, selectedCategory, selectedStatus]);

  // Reset selections when filters change
  useEffect(() => {
    setSelectedProductIds([]);
  }, [selectedStatus, selectedCategory]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        limit: 10,
        search: search || undefined,
        category:
          selectedCategory === "All Categories" ? undefined : selectedCategory,
        status: selectedStatus === "all" ? undefined : selectedStatus,
      };

      const data = await productService.getAllProductsAdmin(params);
      setProducts(data.products);
      setStatistics(data.statistics);
      setTotalPages(data.pagination.totalPages);
    } catch (error) {
      console.error("Error fetching products:", error);
      showToast.error("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchProducts();
  };

  const resetFilters = () => {
    setSearch("");
    setSelectedCategory("All Categories");
    setSelectedStatus("all");
    setCurrentPage(1);
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm("Are you sure you want to delete this product?"))
      return;

    try {
      await productService.deleteProductAdmin(productId);
      showToast.success("Product deleted successfully");
      fetchProducts();
    } catch (error) {
      console.error("Error deleting product:", error);
      showToast.error("Failed to delete product");
    }
  };

  const openApprovalModal = (product, isApproved) => {
    setSelectedProduct(product);
    setApprovalAction(isApproved);
    setRejectionReason("");
    setModalVisible(true);
  };

  const handleApproveProduct = async () => {
    // Validate: if rejecting, a reason must be provided
    if (!approvalAction && !rejectionReason.trim()) {
      showToast.error("Please provide a reason for rejection");
      return;
    }

    try {
      await productService.approveProduct(
        selectedProduct._id,
        approvalAction,
        approvalAction ? "" : rejectionReason
      );

      showToast.success(
        approvalAction
          ? "Product approved successfully"
          : "Product Not Approved successfully"
      );

      setModalVisible(false);
      fetchProducts();

      // Reset form data
      setSelectedProduct(null);
      setRejectionReason("");
      setApprovalAction(null);
    } catch (error) {
      console.error("Error updating product status:", error);
      showToast.error("Failed to update product status");
    }
  };

  // Batch selection methods
  const toggleSelectProduct = (productId) => {
    if (selectedProductIds.includes(productId)) {
      setSelectedProductIds(
        selectedProductIds.filter((id) => id !== productId)
      );
    } else {
      setSelectedProductIds([...selectedProductIds, productId]);
    }
  };

  const toggleSelectAll = () => {
    if (selectedProductIds.length === products.length) {
      setSelectedProductIds([]);
    } else {
      setSelectedProductIds(products.map((product) => product._id));
    }
  };

  // Handle batch approval/rejection
  const openBatchActionModal = (approve) => {
    if (selectedProductIds.length === 0) {
      showToast.error("Please select at least one product");
      return;
    }

    setBatchApprovalAction(approve);
    setBatchActionModalVisible(true);
  };

  const handleBatchAction = async () => {
    // Validate: if rejecting, a reason must be provided
    if (!batchApprovalAction && !rejectionReason.trim()) {
      showToast.error("Please provide a reason for rejection");
      return;
    }

    try {
      // In a real app, this would be a batch API call
      // For now, we'll process them sequentially
      let successCount = 0;

      for (const productId of selectedProductIds) {
        await productService.approveProduct(
          productId,
          batchApprovalAction,
          batchApprovalAction ? "" : rejectionReason
        );
        successCount++;
      }

      showToast.success(
        batchApprovalAction
          ? `${successCount} products approved successfully`
          : `${successCount} products Not Approved successfully`
      );

      setBatchActionModalVisible(false);
      setSelectedProductIds([]);
      setRejectionReason("");
      fetchProducts();
    } catch (error) {
      console.error("Error processing batch action:", error);
      showToast.error("Failed to process some products");
    }
  };

  const formatCurrency = (amount) => {
    return `Rs. ${parseFloat(amount).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  // For pagination
  const pageNumbers = [];
  for (let i = 1; i <= totalPages; i++) {
    pageNumbers.push(i);
  }

  // Get status badge color
  const getStatusBadgeClass = (status, isApproved) => {
    if (isApproved === false) return "bg-red-100 text-red-800";
    if (isApproved === null) return "bg-yellow-100 text-yellow-800";

    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "inactive":
        return "bg-gray-100 text-gray-800";
      case "out_of_stock":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-blue-100 text-blue-800";
    }
  };

  // Get status label
  const getStatusLabel = (status, isApproved) => {
    if (isApproved === false) return "Not Approved";
    if (isApproved === null) return "Pending Approval";
    return status.charAt(0).toUpperCase() + status.slice(1).replace("_", " ");
  };

  return (
    <div>
      <div className="px-4 sm:px-6 lg:px-8">
        {/* Page header */}
        <div className="sm:flex sm:items-center sm:justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              Products Management
            </h1>
            <p className="mt-2 text-sm text-gray-700">
              Manage all artisan products on the platform.
            </p>
          </div>
          <div className="mt-4 sm:mt-0">
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 mr-3"
            >
              <Filter className="h-4 w-4 mr-2" aria-hidden="true" />
              Filters
            </button>
          </div>
        </div>

        {/* Stats Overview */}
        {/* Status Tabs */}
        <div className="mb-4 border-b border-gray-200">
          <nav className="-mb-px flex space-x-8" aria-label="Tabs">
            <button
              className={`${
                selectedStatus === "all"
                  ? "border-amber-500 text-amber-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
              onClick={() => setSelectedStatus("all")}
            >
              All Products
              <span className="ml-2 bg-gray-100 text-gray-600 py-0.5 px-2 rounded-full text-xs">
                {statistics.totalProducts}
              </span>
            </button>

            <button
              className={`${
                selectedStatus === "pending"
                  ? "border-amber-500 text-amber-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
              onClick={() => setSelectedStatus("pending")}
            >
              Pending Approval
              <span className="ml-2 bg-yellow-100 text-yellow-600 py-0.5 px-2 rounded-full text-xs">
                {statistics.pendingProducts}
              </span>
            </button>

            <button
              className={`${
                selectedStatus === "active"
                  ? "border-amber-500 text-amber-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
              onClick={() => setSelectedStatus("active")}
            >
              Active
              <span className="ml-2 bg-green-100 text-green-600 py-0.5 px-2 rounded-full text-xs">
                {statistics.activeProducts}
              </span>
            </button>
          </nav>
        </div>

        {/* Stats Overview */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          <StatsCard
            title="Total Products"
            value={statistics.totalProducts}
            icon={Package}
            bgColor="bg-amber-50"
            textColor="text-amber-700"
            iconColor="text-amber-500"
          />
          <StatsCard
            title="Active Products"
            value={statistics.activeProducts}
            icon={Check}
            bgColor="bg-green-50"
            textColor="text-green-700"
            iconColor="text-green-500"
          />
          <StatsCard
            title="Pending Approval"
            value={statistics.pendingProducts}
            icon={Eye}
            bgColor="bg-yellow-50"
            textColor="text-yellow-700"
            iconColor="text-yellow-500"
          />
          <StatsCard
            title="Out of Stock"
            value={statistics.outOfStockProducts}
            icon={Trash2}
            bgColor="bg-orange-50"
            textColor="text-orange-700"
            iconColor="text-orange-500"
          />
          <StatsCard
            title="Not Approved Products"
            value={
              statistics.totalProducts -
              statistics.approvedProducts -
              statistics.pendingProducts
            }
            icon={X}
            bgColor="bg-red-50"
            textColor="text-red-700"
            iconColor="text-red-500"
          />
        </div>

        {/* Search and filters */}
        <div className="bg-white shadow-sm rounded-md p-4 mb-6">
          <form onSubmit={handleSearch} className="flex items-center space-x-2">
            <div className="flex-1 min-w-0">
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="focus:ring-amber-500 focus:border-amber-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md"
                  placeholder="Search products..."
                />
              </div>
            </div>
            <button
              type="submit"
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-amber-600 hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500"
            >
              Search
            </button>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500"
            >
              Reset
            </button>
          </form>

          {showFilters && (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="category"
                  className="block text-sm font-medium text-gray-700"
                >
                  Category
                </label>
                <select
                  id="category"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-amber-500 focus:border-amber-500 sm:text-sm rounded-md"
                >
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="status"
                  className="block text-sm font-medium text-gray-700"
                >
                  Status
                </label>
                <div className="mt-1 grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedStatus("pending")}
                    className={`px-3 py-2 text-xs font-medium rounded ${
                      selectedStatus === "pending"
                        ? "bg-yellow-100 text-yellow-800 border border-yellow-300"
                        : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    Pending
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedStatus("active")}
                    className={`px-3 py-2 text-xs font-medium rounded ${
                      selectedStatus === "active"
                        ? "bg-green-100 text-green-800 border border-green-300"
                        : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    Active
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedStatus("all")}
                    className={`px-3 py-2 text-xs font-medium rounded ${
                      selectedStatus === "all"
                        ? "bg-amber-100 text-amber-800 border border-amber-300"
                        : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    All
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Products table */}
        <div className="bg-white shadow-sm rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                      checked={
                        selectedProductIds.length > 0 &&
                        selectedProductIds.length === products.length
                      }
                      onChange={toggleSelectAll}
                      title="Select all products"
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Product
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Artisan
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Stock
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Added
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan="8" className="px-6 py-4 text-center">
                      <div className="flex justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-600"></div>
                      </div>
                      <p className="mt-2 text-sm text-gray-500">
                        Loading products...
                      </p>
                    </td>
                  </tr>
                ) : products.length > 0 ? (
                  products.map((product) => (
                    <tr key={product._id} className="hover:bg-gray-50">
                      <td className="px-3 py-4 whitespace-nowrap">
                        <input
                          type="checkbox"
                          className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                          checked={selectedProductIds.includes(product._id)}
                          onChange={() => toggleSelectProduct(product._id)}
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-12 w-12 rounded-md overflow-hidden">
                            {product.images && product.images.length > 0 ? (
                              <img
                                src={`http://localhost:3000/api/images/${product.images[0]}`}
                                alt={product.title}
                                className="h-12 w-12 object-cover"
                              />
                            ) : (
                              <div className="h-12 w-12 bg-gray-200 flex items-center justify-center">
                                <Package className="h-6 w-6 text-gray-400" />
                              </div>
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900 truncate max-w-xs">
                              {product.title}
                            </div>
                            <div className="text-sm text-gray-500">
                              ID: {product._id.substring(0, 8)}...
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">
                          {product.artisanProfile?.shopName || "Unknown"}
                        </div>
                        <div className="text-sm text-gray-500">
                          {product.artisanId?.fullName || "Unknown"}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">
                          {product.category}
                        </div>
                        {product.tags && product.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {product.tags.slice(0, 2).map((tag) => (
                              <span
                                key={tag}
                                className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-800"
                              >
                                <Tag className="h-3 w-3 mr-1" />
                                {tag}
                              </span>
                            ))}
                            {product.tags.length > 2 && (
                              <span className="text-xs text-gray-500">
                                +{product.tags.length - 2}
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {formatCurrency(product.effectivePrice)}
                        </div>
                        {product.discountPrice && (
                          <div className="flex items-center">
                            <span className="text-xs text-gray-500 line-through mr-1">
                              {formatCurrency(product.price)}
                            </span>
                            <span className="text-xs font-medium text-green-600">
                              {product.discountPercentage}% off
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {product.stock}
                        </div>
                        <div className="text-xs text-gray-500">
                          {product.stockStatus}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadgeClass(
                            product.status,
                            product.isApproved
                          )}`}
                        >
                          {getStatusLabel(product.status, product.isApproved)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(product.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() =>
                              window.open(`/products/${product._id}`, "_blank")
                            }
                            className="text-amber-600 hover:text-amber-900"
                            title="View Details"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </button>

                          {product.isApproved === null && (
                            <>
                              <button
                                onClick={() => openApprovalModal(product, true)}
                                className="text-green-600 hover:text-green-900 px-2 py-1 text-xs bg-green-50 rounded"
                                title="Approve"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() =>
                                  openApprovalModal(product, false)
                                }
                                className="text-red-600 hover:text-red-900 px-2 py-1 text-xs bg-red-50 rounded"
                                title="Reject"
                              >
                                Reject
                              </button>
                            </>
                          )}

                          <button
                            onClick={() => handleDeleteProduct(product._id)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="px-6 py-12 text-center">
                      <Package className="mx-auto h-12 w-12 text-gray-400" />
                      <h3 className="mt-2 text-sm font-medium text-gray-900">
                        No products found
                      </h3>
                      <p className="mt-1 text-sm text-gray-500">
                        No products match your filters. Try adjusting your
                        search criteria.
                      </p>
                      <div className="mt-6">
                        <button
                          type="button"
                          onClick={resetFilters}
                          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500"
                        >
                          Reset Filters
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Batch Actions */}
            {selectedProductIds.length > 0 && (
              <div className="bg-gray-50 px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                <div className="flex-1 flex justify-between sm:hidden">
                  <span className="text-sm text-gray-700">
                    {selectedProductIds.length} product
                    {selectedProductIds.length !== 1 ? "s" : ""} selected
                  </span>
                </div>
                <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">
                        {selectedProductIds.length}
                      </span>{" "}
                      product{selectedProductIds.length !== 1 ? "s" : ""}{" "}
                      selected
                    </p>
                  </div>
                  <div className="flex space-x-3">
                    <button
                      type="button"
                      onClick={() => openBatchActionModal(true)}
                      className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                    >
                      <Check className="h-4 w-4 mr-1" />
                      Approve Selected
                    </button>
                    <button
                      type="button"
                      onClick={() => openBatchActionModal(false)}
                      className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                    >
                      <X className="h-4 w-4 mr-1" />
                      Reject Selected
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Pagination */}
          {!loading && products.length > 0 && (
            <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700">
                    Showing{" "}
                    <span className="font-medium">
                      {(currentPage - 1) * 10 + 1}
                    </span>{" "}
                    to{" "}
                    <span className="font-medium">
                      {Math.min(currentPage * 10, statistics.totalProducts)}
                    </span>{" "}
                    of{" "}
                    <span className="font-medium">
                      {statistics.totalProducts}
                    </span>{" "}
                    results
                  </p>
                </div>
                <div>
                  <nav
                    className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px"
                    aria-label="Pagination"
                  >
                    <button
                      onClick={() =>
                        setCurrentPage(Math.max(1, currentPage - 1))
                      }
                      disabled={currentPage === 1}
                      className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 ${
                        currentPage === 1 ? "cursor-not-allowed opacity-50" : ""
                      }`}
                    >
                      <span className="sr-only">Previous</span>
                      {/* Chevron left icon */}
                      <svg
                        className="h-5 w-5"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path
                          fillRule="evenodd"
                          d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>

                    {pageNumbers.map((number) => (
                      <button
                        key={number}
                        onClick={() => setCurrentPage(number)}
                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                          currentPage === number
                            ? "z-10 bg-amber-50 border-amber-500 text-amber-600"
                            : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50"
                        }`}
                      >
                        {number}
                      </button>
                    ))}

                    <button
                      onClick={() =>
                        setCurrentPage(Math.min(totalPages, currentPage + 1))
                      }
                      disabled={currentPage === totalPages}
                      className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 ${
                        currentPage === totalPages
                          ? "cursor-not-allowed opacity-50"
                          : ""
                      }`}
                    >
                      <span className="sr-only">Next</span>
                      {/* Chevron right icon */}
                      <svg
                        className="h-5 w-5"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path
                          fillRule="evenodd"
                          d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Approval Modal */}
      {modalVisible && selectedProduct && (
        <div className="fixed z-10 inset-0 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            {/* Background overlay */}
            <div
              className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
              onClick={() => setModalVisible(false)}
            ></div>

            {/* Modal panel */}
            <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
              <div>
                <div className="mt-3 text-center sm:mt-5">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">
                    {approvalAction ? "Approve Product" : "Reject Product"}
                  </h3>
                  <div className="mt-4">
                    <div className="flex items-center p-4 bg-gray-50 rounded-lg mb-4">
                      <div className="flex-shrink-0 h-12 w-12 rounded-md overflow-hidden">
                        {selectedProduct.images &&
                        selectedProduct.images.length > 0 ? (
                          <img
                            src={`http://localhost:3000${selectedProduct.images[0]}`}
                            alt={selectedProduct.title}
                            className="h-12 w-12 object-cover"
                          />
                        ) : (
                          <div className="h-12 w-12 bg-gray-200 flex items-center justify-center">
                            <Package className="h-6 w-6 text-gray-400" />
                          </div>
                        )}
                      </div>
                      <div className="ml-4 text-left">
                        <div className="text-sm font-medium text-gray-900">
                          {selectedProduct.title}
                        </div>
                        <div className="text-sm text-gray-500">
                          By {selectedProduct.artisanProfile?.shopName}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 p-4 bg-gray-50 rounded-md">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-gray-500">Category</p>
                          <p className="text-sm font-medium">
                            {selectedProduct.category}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Price</p>
                          <p className="text-sm font-medium">
                            {formatCurrency(selectedProduct.price)}
                            {selectedProduct.discountPrice && (
                              <span className="ml-2 text-xs text-red-600">
                                Sale:{" "}
                                {formatCurrency(selectedProduct.discountPrice)}
                              </span>
                            )}
                          </p>
                        </div>
                        <div className="col-span-2">
                          <p className="text-xs text-gray-500">Description</p>
                          <p className="text-sm line-clamp-2">
                            {selectedProduct.description}
                          </p>
                        </div>
                      </div>
                    </div>

                    {!approvalAction && (
                      <div className="mt-4">
                        <label
                          htmlFor="rejectionReason"
                          className="block text-sm font-medium text-gray-700 text-left mb-2"
                        >
                          Rejection Reason{" "}
                          <span className="text-red-500">*</span>
                        </label>
                        <textarea
                          id="rejectionReason"
                          name="rejectionReason"
                          rows={3}
                          value={rejectionReason}
                          onChange={(e) => setRejectionReason(e.target.value)}
                          className="shadow-sm focus:ring-amber-500 focus:border-amber-500 block w-full sm:text-sm border-gray-300 rounded-md"
                          placeholder="Provide a reason for rejection. This will be shown to the artisan."
                          required
                        />
                        <p className="mt-1 text-xs text-gray-500">
                          Please provide specific feedback to help the artisan
                          improve their product listing.
                        </p>
                      </div>
                    )}

                    {approvalAction && (
                      <div className="mt-4 p-4 bg-green-50 border border-green-100 rounded-md text-left">
                        <div className="flex">
                          <Check className="h-5 w-5 text-green-500 mr-2" />
                          <p className="text-sm text-green-700">
                            Are you sure you want to approve this product? It
                            will be visible to all users on the platform.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                <button
                  type="button"
                  onClick={handleApproveProduct}
                  className={`w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 text-base font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 sm:col-start-2 sm:text-sm ${
                    approvalAction
                      ? "bg-amber-600 hover:bg-amber-700 focus:ring-amber-500"
                      : "bg-red-600 hover:bg-red-700 focus:ring-red-500"
                  }`}
                >
                  {approvalAction ? "Approve" : "Reject"}
                </button>
                <button
                  type="button"
                  onClick={() => setModalVisible(false)}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 sm:mt-0 sm:col-start-1 sm:text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Batch Action Modal */}
      {batchActionModalVisible && (
        <div className="fixed z-10 inset-0 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div
              className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
              aria-hidden="true"
            ></div>
            <span
              className="hidden sm:inline-block sm:align-middle sm:h-screen"
              aria-hidden="true"
            >
              &#8203;
            </span>
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div
                    className={`mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full sm:mx-0 sm:h-10 sm:w-10 ${
                      batchApprovalAction ? "bg-amber-100" : "bg-red-100"
                    }`}
                  >
                    {batchApprovalAction ? (
                      <Check className="h-6 w-6 text-amber-600" />
                    ) : (
                      <X className="h-6 w-6 text-red-600" />
                    )}
                  </div>
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                    <h3
                      className="text-lg leading-6 font-medium text-gray-900"
                      id="modal-title"
                    >
                      {batchApprovalAction
                        ? "Approve Selected Products"
                        : "Reject Selected Products"}
                    </h3>
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">
                        {batchApprovalAction
                          ? `Are you sure you want to approve ${selectedProductIds.length} selected products?`
                          : `Are you sure you want to reject ${selectedProductIds.length} selected products? Please provide a reason for rejection.`}
                      </p>
                    </div>

                    {!batchApprovalAction && (
                      <div className="mt-4">
                        <label
                          htmlFor="rejection-reason"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Rejection Reason *
                        </label>
                        <textarea
                          id="rejection-reason"
                          name="rejection-reason"
                          rows={3}
                          className="shadow-sm focus:ring-primary focus:border-primary mt-1 block w-full sm:text-sm border border-gray-300 rounded-md"
                          placeholder="Provide a reason why these products are being Not Approved..."
                          value={rejectionReason}
                          onChange={(e) => setRejectionReason(e.target.value)}
                        ></textarea>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  onClick={handleBatchAction}
                  className={`w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 text-base font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 sm:ml-3 sm:w-auto sm:text-sm ${
                    batchApprovalAction
                      ? "bg-amber-600 hover:bg-amber-700 focus:ring-amber-500"
                      : "bg-red-600 hover:bg-red-700 focus:ring-red-500"
                  }`}
                >
                  {batchApprovalAction ? "Approve" : "Reject"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBatchActionModalVisible(false);
                    setRejectionReason("");
                  }}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Stats Card Component
function StatsCard({
  title,
  value,
  icon: Icon,
  bgColor,
  textColor,
  iconColor,
}) {
  return (
    <div className="bg-white overflow-hidden shadow-sm rounded-md">
      <div className="p-5">
        <div className="flex items-center">
          <div className={`flex-shrink-0 ${bgColor} rounded-md p-3`}>
            <Icon className={`h-6 w-6 ${iconColor}`} />
          </div>
          <div className="ml-5">
            <p className="text-sm font-medium text-gray-500">{title}</p>
            <p className={`text-xl font-semibold ${textColor}`}>{value}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
