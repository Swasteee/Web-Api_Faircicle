import {
  Calendar,
  Eye,
  Loader,
  Package,
  RefreshCw,
  ShoppingBag,
  Truck,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import Footer from "../components/layout/Footer";
import Header from "../components/layout/Header";
import { orderService } from "../services/api";
import { showToast } from "../utils/toast";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelingOrder, setCancelingOrder] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await orderService.getMyOrders();
      setOrders(response.orders || []);
    } catch (error) {
      console.error("Error fetching orders:", error);
      showToast.error("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) {
      return;
    }

    try {
      setCancelingOrder(orderId);
      await orderService.cancelOrder(orderId);
      showToast.success("Order cancelled successfully");

      // Update order status in the list
      setOrders((prev) =>
        prev.map((order) =>
          order._id === orderId ? { ...order, status: "cancelled" } : order
        )
      );
    } catch (error) {
      console.error("Error cancelling order:", error);
      const errorMessage =
        error.response?.data?.message || "Failed to cancel order";
      showToast.error(errorMessage);
    } finally {
      setCancelingOrder(null);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800",
      confirmed: "bg-blue-100 text-blue-800",
      shipped: "bg-purple-100 text-purple-800",
      delivered: "bg-green-100 text-green-800",
      cancelled: "bg-red-100 text-red-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: <Clock className="h-4 w-4" />,
      confirmed: <Package className="h-4 w-4" />,
      shipped: <Truck className="h-4 w-4" />,
      delivered: <ShoppingBag className="h-4 w-4" />,
      cancelled: <X className="h-4 w-4" />,
    };
    return icons[status] || <Package className="h-4 w-4" />;
  };

  const canCancelOrder = (order) => {
    return ["pending", "confirmed"].includes(order.status);
  };

  if (loading) {
    return (
      <div className="bg-[#f9f5ef] min-h-screen">
        <Header />
        <div className="flex justify-center items-center py-24">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-[#c17e30] border-t-transparent"></div>
            <p className="mt-4 text-[#4b3b2b] font-medium">Loading orders...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-[#f9f5ef] min-h-screen">
      <Header />
      <main className="py-12">
        <div className="container mx-auto px-4">
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-[#4b3b2b] mb-4">
              My Orders
            </h1>
            <p className="text-gray-600">Track and manage your orders</p>
          </div>

          {orders.length === 0 ? (
            // Empty State
            <div className="text-center py-16">
              <div className="bg-white rounded-2xl shadow-lg p-12 max-w-md mx-auto">
                <ShoppingBag className="h-16 w-16 text-gray-400 mx-auto mb-6" />
                <h2 className="text-2xl font-bold text-[#4b3b2b] mb-4">
                  No orders yet
                </h2>
                <p className="text-gray-600 mb-8">
                  You haven't placed any orders. Start shopping to see your
                  orders here.
                </p>
                <a
                  href="/shop"
                  className="inline-flex items-center px-6 py-3 bg-[#c17e30] text-white rounded-xl hover:bg-[#a66b26] transition-colors font-medium"
                >
                  Start Shopping
                </a>
              </div>
            </div>
          ) : (
            // Orders List
            <div className="space-y-6">
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="bg-white rounded-2xl shadow-lg overflow-hidden"
                >
                  {/* Order Header */}
                  <div className="p-6 border-b border-gray-100">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                      <div className="flex items-center space-x-4 mb-4 md:mb-0">
                        <div>
                          <h3 className="text-lg font-bold text-[#4b3b2b]">
                            Order #{order._id.slice(-8).toUpperCase()}
                          </h3>
                          <div className="flex items-center text-sm text-gray-600 mt-1">
                            <Calendar className="h-4 w-4 mr-2" />
                            {new Date(order.createdAt).toLocaleDateString(
                              "en-US",
                              {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              }
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-4">
                        <div
                          className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                            order.status
                          )}`}
                        >
                          {getStatusIcon(order.status)}
                          <span className="ml-2 capitalize">
                            {order.status}
                          </span>
                        </div>

                        <div className="text-right">
                          <div className="text-lg font-bold text-[#c17e30]">
                            ${order.totalAmount?.toFixed(2)}
                          </div>
                          <div className="text-sm text-gray-600">
                            {order.paymentMethod === "khalti"
                              ? "Khalti"
                              : "Cash on Delivery"}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                      {order.items?.slice(0, 3).map((item, index) => (
                        <div
                          key={index}
                          className="flex items-center space-x-3"
                        >
                          <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                            {item.productId?.images &&
                            item.productId.images.length > 0 ? (
                              <img
                                src={`http://localhost:3000/api/images/${item.productId.images[0]}`}
                                alt={item.productId.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                                <Package className="h-4 w-4 text-gray-400" />
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-[#4b3b2b] text-sm truncate">
                              {item.productId?.title || "Product"}
                            </h4>
                            <p className="text-xs text-gray-600">
                              Qty: {item.quantity} × ${item.price?.toFixed(2)}
                            </p>
                          </div>
                        </div>
                      ))}

                      {order.items?.length > 3 && (
                        <div className="flex items-center justify-center text-sm text-gray-600">
                          +{order.items.length - 3} more items
                        </div>
                      )}
                    </div>

                    {/* Shipping Address */}
                    <div className="bg-gray-50 rounded-xl p-4 mb-6">
                      <h4 className="font-semibold text-[#4b3b2b] mb-2">
                        Shipping Address
                      </h4>
                      <p className="text-sm text-gray-600">
                        {order.shippingAddress?.fullName}
                        <br />
                        {order.shippingAddress?.address}
                        <br />
                        {order.shippingAddress?.city},{" "}
                        {order.shippingAddress?.state}{" "}
                        {order.shippingAddress?.zipCode}
                        <br />
                        {order.shippingAddress?.country}
                      </p>
                      {order.shippingAddress?.phone && (
                        <p className="text-sm text-gray-600 mt-1">
                          Phone: {order.shippingAddress.phone}
                        </p>
                      )}
                    </div>

                    {/* Order Notes */}
                    {order.buyerNotes && (
                      <div className="bg-blue-50 rounded-xl p-4 mb-6">
                        <h4 className="font-semibold text-[#4b3b2b] mb-2">
                          Order Notes
                        </h4>
                        <p className="text-sm text-gray-600">
                          {order.buyerNotes}
                        </p>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-3">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="flex items-center justify-center px-4 py-2 bg-[#c17e30] text-white rounded-xl hover:bg-[#a66b26] transition-colors"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </button>

                      {canCancelOrder(order) && (
                        <button
                          onClick={() => handleCancelOrder(order._id)}
                          disabled={cancelingOrder === order._id}
                          className="flex items-center justify-center px-4 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {cancelingOrder === order._id ? (
                            <Loader className="animate-spin h-4 w-4 mr-2" />
                          ) : (
                            <X className="h-4 w-4 mr-2" />
                          )}
                          Cancel Order
                        </button>
                      )}

                      {order.status === "delivered" && (
                        <button className="flex items-center justify-center px-4 py-2 border-2 border-[#c17e30] text-[#c17e30] rounded-xl hover:bg-[#c17e30] hover:text-white transition-colors">
                          <RefreshCw className="h-4 w-4 mr-2" />
                          Reorder
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Refresh Button */}
          <div className="text-center mt-8">
            <button
              onClick={fetchOrders}
              disabled={loading}
              className="inline-flex items-center px-6 py-3 bg-white text-[#4b3b2b] rounded-xl hover:bg-gray-50 transition-colors border-2 border-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw
                className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`}
              />
              Refresh Orders
            </button>
          </div>
        </div>
      </main>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-[#4b3b2b]">
                  Order Details
                </h2>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Order Info */}
              <div>
                <h3 className="font-semibold text-[#4b3b2b] mb-3">
                  Order Information
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Order ID:</span>
                    <div className="font-medium">
                      #{selectedOrder._id.slice(-8).toUpperCase()}
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-600">Status:</span>
                    <div
                      className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium mt-1 ${getStatusColor(
                        selectedOrder.status
                      )}`}
                    >
                      {getStatusIcon(selectedOrder.status)}
                      <span className="ml-1 capitalize">
                        {selectedOrder.status}
                      </span>
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-600">Order Date:</span>
                    <div className="font-medium">
                      {new Date(selectedOrder.createdAt).toLocaleDateString(
                        "en-US",
                        {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        }
                      )}
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-600">Payment Method:</span>
                    <div className="font-medium">
                      {selectedOrder.paymentMethod === "khalti"
                        ? "Khalti"
                        : "Cash on Delivery"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Items */}
              <div>
                <h3 className="font-semibold text-[#4b3b2b] mb-3">Items</h3>
                <div className="space-y-3">
                  {selectedOrder.items?.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center space-x-4 p-3 bg-gray-50 rounded-xl"
                    >
                      <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                        {item.productId?.images &&
                        item.productId.images.length > 0 ? (
                          <img
                            src={`http://localhost:3000/api/images/${item.productId.images[0]}`}
                            alt={item.productId.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                            <Package className="h-6 w-6 text-gray-400" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-[#4b3b2b]">
                          {item.productId?.title || "Product"}
                        </h4>
                        <p className="text-sm text-gray-600">
                          ${item.price?.toFixed(2)} × {item.quantity}
                        </p>
                      </div>
                      <div className="font-bold text-[#c17e30]">
                        ${(item.price * item.quantity).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Total */}
              <div className="border-t pt-4">
                <div className="flex justify-between text-lg font-bold text-[#4b3b2b]">
                  <span>Total Amount</span>
                  <span className="text-[#c17e30]">
                    ${selectedOrder.totalAmount?.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

// Add missing Clock import
const Clock = ({ className }) => (
  <svg
    className={className}
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <circle cx="12" cy="12" r="10"></circle>
    <polyline points="12,6 12,12 16,14"></polyline>
  </svg>
);
