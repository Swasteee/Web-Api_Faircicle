import {
  Check,
  ChevronLeft,
  Clock,
  Eye,
  Package,
  Ruler,
  ShoppingBag,
  Star,
  Tag,
  Trash2,
  User,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DashboardLayout from "../../../components/layout/DashboardLayout";
import { useAuth } from "../../../contexts/AuthContext";
import { productService } from "../../../services/api";
import { showToast } from "../../../utils/toast";

export default function AdminProductDetail() {
  const { productId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState(null);

  // Modal states
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [approvalAction, setApprovalAction] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");

  useEffect(() => {
    if (user?.role !== "admin") {
      navigate("/");
      return;
    }
    fetchProduct();
  }, [user, productId]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const data = await productService.getProduct(productId);
      setProduct(data);
    } catch (error) {
      console.error("Error fetching product:", error);
      showToast.error("Failed to fetch product details");
    } finally {
      setLoading(false);
    }
  };

  const handleApproveProduct = async () => {
    try {
      await productService.approveProduct(
        productId,
        approvalAction,
        approvalAction ? "" : rejectionReason
      );

      showToast.success(
        approvalAction ? "Product approved successfully" : "Product rejected"
      );

      setShowApprovalModal(false);
      fetchProduct();
    } catch (error) {
      console.error("Error approving/rejecting product:", error);
      showToast.error("Failed to update product status");
    }
  };

  const handleDeleteProduct = async () => {
    if (
      !window.confirm(
        "Are you sure you want to delete this product? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      await productService.deleteProductAdmin(productId);
      showToast.success("Product deleted successfully");
      navigate("/dashboard/admin/products");
    } catch (error) {
      console.error("Error deleting product:", error);
      showToast.error("Failed to delete product");
    }
  };

  const openApprovalModal = (isApproved) => {
    setApprovalAction(isApproved);
    setRejectionReason("");
    setShowApprovalModal(true);
  };

  const formatCurrency = (amount) => {
    return `$${parseFloat(amount).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const getStatusBadge = () => {
    if (product.isApproved === false) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
          Rejected
        </span>
      );
    }

    if (product.isApproved === null) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
          Pending Approval
        </span>
      );
    }

    switch (product.status) {
      case "active":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            Active
          </span>
        );
      case "inactive":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            Inactive
          </span>
        );
      case "out_of_stock":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
            Out of Stock
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            Unknown
          </span>
        );
    }
  };

  if (loading) {
    return (
      <DashboardLayout userRole="admin">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="text-center py-16">
            <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-amber-600"></div>
            <p className="mt-4 text-base text-gray-600">
              Loading product details...
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!product) {
    return (
      <DashboardLayout userRole="admin">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="text-center py-16">
            <Package className="mx-auto h-16 w-16 text-gray-400" />
            <h2 className="mt-2 text-lg font-medium text-gray-900">
              Product not found
            </h2>
            <p className="mt-1 text-base text-gray-500">
              The product you're looking for doesn't exist or has been removed.
            </p>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => navigate("/dashboard/admin/products")}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-amber-600 hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500"
              >
                Back to Products
              </button>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userRole="admin">
      <div className="px-4 sm:px-6 lg:px-8">
        {/* Back button */}
        <div className="mb-6">
          <button
            type="button"
            onClick={() => navigate("/dashboard/admin/products")}
            className="inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500"
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Back to Products
          </button>
        </div>

        {/* Product header */}
        <div className="mb-6 lg:flex lg:items-center lg:justify-between">
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold text-gray-900 sm:truncate">
              {product.title}
            </h1>
            <div className="mt-1 flex flex-col sm:flex-row sm:flex-wrap sm:mt-0 sm:space-x-6">
              <div className="mt-2 flex items-center text-sm text-gray-500">
                <Package className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                {product.category}
              </div>
              <div className="mt-2 flex items-center text-sm text-gray-500">
                <User className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                {product.artisanProfile?.shopName}
              </div>
              <div className="mt-2 flex items-center text-sm text-gray-500">
                <Clock className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                Added {new Date(product.createdAt).toLocaleDateString()}
              </div>
              <div className="mt-2">{getStatusBadge()}</div>
            </div>
          </div>

          <div className="mt-5 flex lg:mt-0 lg:ml-4">
            {product.isApproved === null && (
              <>
                <span className="mr-3">
                  <button
                    type="button"
                    onClick={() => openApprovalModal(true)}
                    className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  >
                    <Check className="-ml-1 mr-2 h-4 w-4" />
                    Approve
                  </button>
                </span>
                <span className="mr-3">
                  <button
                    type="button"
                    onClick={() => openApprovalModal(false)}
                    className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                  >
                    <X className="-ml-1 mr-2 h-4 w-4" />
                    Reject
                  </button>
                </span>
              </>
            )}

            <span>
              <button
                type="button"
                onClick={handleDeleteProduct}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                <Trash2 className="-ml-1 mr-2 h-4 w-4" />
                Delete
              </button>
            </span>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Product images and details */}
          <div className="lg:col-span-2">
            <div className="bg-white shadow-sm rounded-lg overflow-hidden">
              {/* Product images */}
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900 mb-4">
                  Product Images
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {product.images && product.images.length > 0 ? (
                    product.images.map((image, index) => (
                      <div
                        key={index}
                        className="relative aspect-w-1 aspect-h-1"
                      >
                        <img
                          src={`http://localhost:3000${image}`}
                          alt={`${product.title} - Image ${index + 1}`}
                          className="object-cover rounded-md shadow-sm h-32 w-full"
                        />
                      </div>
                    ))
                  ) : (
                    <div className="col-span-4 flex items-center justify-center h-40 bg-gray-100 rounded-md">
                      <div className="text-center">
                        <Package className="mx-auto h-10 w-10 text-gray-400" />
                        <p className="mt-2 text-sm text-gray-500">
                          No images available
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Product description */}
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900 mb-2">
                  Description
                </h2>
                <div className="prose max-w-none text-gray-700">
                  {product.description ? (
                    <p>{product.description}</p>
                  ) : (
                    <p className="text-gray-500 italic">
                      No description provided
                    </p>
                  )}
                </div>
              </div>

              {/* Tags and Materials */}
              <div className="p-6">
                <div className="mb-6">
                  <h2 className="text-lg font-medium text-gray-900 mb-2">
                    Tags
                  </h2>
                  {product.tags && product.tags.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {product.tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center px-2.5 py-0.5 rounded-md text-sm font-medium bg-amber-100 text-amber-800"
                        >
                          <Tag className="h-3 w-3 mr-1" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 italic">No tags specified</p>
                  )}
                </div>

                {product.materials && product.materials.length > 0 && (
                  <div>
                    <h2 className="text-lg font-medium text-gray-900 mb-2">
                      Materials
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {product.materials.map((material) => (
                        <span
                          key={material}
                          className="inline-flex items-center px-2.5 py-0.5 rounded-md text-sm font-medium bg-blue-100 text-blue-800"
                        >
                          {material}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Product features */}
                <div className="mt-6">
                  <h2 className="text-lg font-medium text-gray-900 mb-2">
                    Features
                  </h2>
                  <div className="grid grid-cols-2 gap-4">
                    {product.isFairTrade && (
                      <div className="flex items-center">
                        <Check className="h-4 w-4 text-green-500 mr-2" />
                        <span className="text-sm text-gray-700">
                          Fair Trade
                        </span>
                      </div>
                    )}
                    {product.isEcoFriendly && (
                      <div className="flex items-center">
                        <Check className="h-4 w-4 text-green-500 mr-2" />
                        <span className="text-sm text-gray-700">
                          Eco-Friendly
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Product sidebar (info, metrics, etc.) */}
          <div className="lg:col-span-1 space-y-6">
            {/* Price and inventory */}
            <div className="bg-white shadow-sm rounded-lg overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900 mb-4">
                  Price & Inventory
                </h2>
                <div className="space-y-4">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Current Price
                    </dt>
                    <dd className="mt-1 text-2xl font-semibold text-amber-600">
                      {formatCurrency(product.effectivePrice)}
                    </dd>
                    {product.discountPrice && (
                      <div className="mt-1 flex items-center">
                        <span className="text-sm text-gray-500 line-through mr-2">
                          {formatCurrency(product.price)}
                        </span>
                        <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded">
                          {product.discountPercentage}% OFF
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-gray-200">
                    <dt className="text-sm font-medium text-gray-500">
                      Inventory
                    </dt>
                    <dd className="mt-1 flex items-center">
                      <span className="text-lg font-semibold text-gray-900 mr-2">
                        {product.stock} units
                      </span>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                          product.stockStatus === "in_stock"
                            ? "bg-green-100 text-green-800"
                            : product.stockStatus === "low_stock"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {product.stockStatus.replace("_", " ")}
                      </span>
                    </dd>
                  </div>
                </div>
              </div>
            </div>

            {/* Artisan details */}
            <div className="bg-white shadow-sm rounded-lg overflow-hidden">
              <div className="p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">
                  Artisan Details
                </h2>
                <div className="flex items-center mb-4">
                  <div className="flex-shrink-0 h-12 w-12">
                    {product.artisanId?.avatar ? (
                      <img
                        src={`http://localhost:3000${product.artisanId.avatar}`}
                        alt={product.artisanId.fullName}
                        className="h-12 w-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="h-12 w-12 rounded-full bg-amber-100 flex items-center justify-center">
                        <span className="text-lg font-medium text-amber-600">
                          {product.artisanProfile?.shopName
                            ?.charAt(0)
                            ?.toUpperCase() || "A"}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="ml-4">
                    <h3 className="text-sm font-medium text-gray-900">
                      {product.artisanProfile?.shopName || "Unknown Shop"}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {product.artisanId?.fullName || "Unknown Artisan"}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Location
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {product.artisanProfile?.location || "Not specified"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Specialty
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {product.artisanProfile?.specialty || "Not specified"}
                    </dd>
                  </div>
                </div>
              </div>
            </div>

            {/* Product metrics */}
            <div className="bg-white shadow-sm rounded-lg overflow-hidden">
              <div className="p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">
                  Product Metrics
                </h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Eye className="h-5 w-5 text-amber-500 mr-2" />
                      <span className="text-sm font-medium text-gray-700">
                        Views
                      </span>
                    </div>
                    <span className="text-lg font-semibold text-gray-900">
                      {product.views || 0}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <ShoppingBag className="h-5 w-5 text-amber-500 mr-2" />
                      <span className="text-sm font-medium text-gray-700">
                        Sales
                      </span>
                    </div>
                    <span className="text-lg font-semibold text-gray-900">
                      {product.sales || 0}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Star className="h-5 w-5 text-amber-500 mr-2" />
                      <span className="text-sm font-medium text-gray-700">
                        Rating
                      </span>
                    </div>
                    <span className="text-lg font-semibold text-gray-900">
                      {product.averageRating
                        ? `${product.averageRating.toFixed(1)} / 5`
                        : "No ratings"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Dimensions */}
            {product.dimensions && (
              <div className="bg-white shadow-sm rounded-lg overflow-hidden">
                <div className="p-6">
                  <div className="flex items-center mb-4">
                    <Ruler className="h-5 w-5 text-amber-500 mr-2" />
                    <h2 className="text-lg font-medium text-gray-900">
                      Dimensions
                    </h2>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    {product.dimensions.length && (
                      <div>
                        <dt className="text-sm font-medium text-gray-500">
                          Length
                        </dt>
                        <dd className="mt-1 text-sm text-gray-900">
                          {product.dimensions.length} {product.dimensions.unit}
                        </dd>
                      </div>
                    )}
                    {product.dimensions.width && (
                      <div>
                        <dt className="text-sm font-medium text-gray-500">
                          Width
                        </dt>
                        <dd className="mt-1 text-sm text-gray-900">
                          {product.dimensions.width} {product.dimensions.unit}
                        </dd>
                      </div>
                    )}
                    {product.dimensions.height && (
                      <div>
                        <dt className="text-sm font-medium text-gray-500">
                          Height
                        </dt>
                        <dd className="mt-1 text-sm text-gray-900">
                          {product.dimensions.height} {product.dimensions.unit}
                        </dd>
                      </div>
                    )}
                    {product.dimensions.weight && (
                      <div>
                        <dt className="text-sm font-medium text-gray-500">
                          Weight
                        </dt>
                        <dd className="mt-1 text-sm text-gray-900">
                          {product.dimensions.weight} g
                        </dd>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Approval Modal */}
      {showApprovalModal && (
        <div className="fixed z-10 inset-0 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            {/* Background overlay */}
            <div
              className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
              onClick={() => setShowApprovalModal(false)}
            ></div>

            {/* Modal panel */}
            <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
              <div>
                <div className="mt-3 text-center sm:mt-5">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">
                    {approvalAction ? "Approve Product" : "Reject Product"}
                  </h3>
                  <div className="mt-4">
                    {!approvalAction && (
                      <div className="mt-2">
                        <label
                          htmlFor="rejectionReason"
                          className="block text-sm font-medium text-gray-700 text-left mb-2"
                        >
                          Rejection Reason
                        </label>
                        <textarea
                          id="rejectionReason"
                          name="rejectionReason"
                          rows={3}
                          value={rejectionReason}
                          onChange={(e) => setRejectionReason(e.target.value)}
                          className="shadow-sm focus:ring-amber-500 focus:border-amber-500 block w-full sm:text-sm border-gray-300 rounded-md"
                          placeholder="Provide a reason for rejection..."
                        />
                      </div>
                    )}

                    {approvalAction && (
                      <p className="text-sm text-gray-500 mt-2 text-left">
                        Are you sure you want to approve this product? It will
                        be visible to all users on the platform.
                      </p>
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
                  onClick={() => setShowApprovalModal(false)}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 sm:mt-0 sm:col-start-1 sm:text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
