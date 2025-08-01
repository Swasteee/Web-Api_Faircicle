import {
  CheckCircle,
  Clock,
  Eye,
  Package,
  Printer,
  RefreshCw,
  Truck,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { orderService } from "../../../services/api";
import { showToast } from "../../../utils/toast";

const ORDER_STATUSES = [
  { value: "", label: "All Orders", icon: Package },
  { value: "pending", label: "Pending", icon: Clock },
  { value: "processing", label: "Processing", icon: RefreshCw },
  { value: "confirmed", label: "Confirmed", icon: Package },
  { value: "shipped", label: "Shipped", icon: Truck },
  { value: "delivered", label: "Delivered", icon: CheckCircle },
  { value: "cancelled", label: "Cancelled", icon: XCircle },
];

export default function ArtisanOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line
  }, [status, page]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await orderService.getArtisanOrders({
        status,
        page,
        limit: 10,
      });
      setOrders(res.orders || []);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      showToast.error("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingOrderId(orderId);
    try {
      await orderService.updateArtisanOrderStatus(orderId, newStatus);
      showToast.success("Order status updated");
      fetchOrders();
    } catch (err) {
      showToast.error("Failed to update order status");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Allow changing status in all except pending and cancelled
  const canChangeStatus = (status) => {
    return !["pending", "cancelled"].includes(status);
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: "bg-amber-50 text-amber-700 border-amber-200",
      processing: "bg-blue-50 text-blue-700 border-blue-200",
      shipped: "bg-purple-50 text-purple-700 border-purple-200",
      delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
      cancelled: "bg-red-50 text-red-700 border-red-200",
    };
    return colors[status] || "bg-gray-50 text-gray-700 border-gray-200";
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: Clock,
      processing: RefreshCw,
      shipped: Truck,
      delivered: CheckCircle,
      cancelled: XCircle,
    };
    const Icon = icons[status] || Package;
    return <Icon className="w-3 h-3" />;
  };

  const handlePrintInvoice = (order) => {
    const printWindow = window.open("", "_blank");
    const invoiceHTML = generateInvoiceHTML(order);
    printWindow.document.write(invoiceHTML);
    printWindow.document.close();
    printWindow.print();
  };

  const generateInvoiceHTML = (order) => {
    return `
<!DOCTYPE html>
<html>
<head>
    <title>Invoice - ${order.orderNumber}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .invoice { max-width: 800px; margin: 20px auto; padding: 20px; }
        .header { border-bottom: 2px solid #f59e0b; padding-bottom: 20px; margin-bottom: 30px; }
        .company-info { text-align: center; }
        .company-name { font-size: 28px; font-weight: bold; color: #92400e; margin-bottom: 10px; }
        .invoice-title { font-size: 24px; color: #92400e; margin: 20px 0; }
        .info-section { margin-bottom: 30px; }
        .info-row { display: flex; justify-content: space-between; margin-bottom: 20px; }
        .info-box { flex: 1; margin-right: 20px; }
        .info-box:last-child { margin-right: 0; }
        .info-box h3 { color: #92400e; margin-bottom: 10px; font-size: 16px; }
        .table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
        .table th, .table td { padding: 12px; text-align: left; border-bottom: 1px solid #e5e7eb; }
        .table th { background-color: #fef3c7; color: #92400e; font-weight: bold; }
        .totals { text-align: right; }
        .total-row { display: flex; justify-content: space-between; margin-bottom: 10px; }
        .total-final { font-size: 18px; font-weight: bold; color: #92400e; border-top: 2px solid #f59e0b; padding-top: 10px; }
        .footer { margin-top: 40px; text-align: center; color: #6b7280; font-size: 12px; }
        @media print {
            body { margin: 0; }
            .invoice { margin: 0; box-shadow: none; }
        }
    </style>
</head>
<body>
    <div class="invoice">
        <div class="header">
            <div class="company-info">
                <div class="company-name">Artisan Marketplace</div>
                <p>Handcrafted with Love</p>
            </div>
        </div>
        
        <div class="invoice-title">INVOICE</div>
        
        <div class="info-section">
            <div class="info-row">
                <div class="info-box">
                    <h3>Invoice Details</h3>
                    <p><strong>Invoice #:</strong> ${order.orderNumber}</p>
                    <p><strong>Date:</strong> ${new Date(
                      order.createdAt
                    ).toLocaleDateString()}</p>
                    <p><strong>Status:</strong> ${order.status.toUpperCase()}</p>
                </div>
                <div class="info-box">
                    <h3>Bill To</h3>
                    <p><strong>${order.buyerId?.fullName}</strong></p>
                    <p>${order.buyerId?.email}</p>
                    <p>${order.buyerId?.phone}</p>
                    <p>${order.shippingAddress?.address}</p>
                    <p>${order.shippingAddress?.country}</p>
                </div>
            </div>
        </div>

        <table class="table">
            <thead>
                <tr>
                    <th>Item</th>
                    <th>Quantity</th>
                    <th>Unit Price</th>
                    <th>Total</th>
                </tr>
            </thead>
            <tbody>
                ${order.items
                  .map(
                    (item) => `
                    <tr>
                        <td>${item.title}</td>
                        <td>${item.quantity}</td>
                        <td>NRs. ${item.price?.toFixed(2)}</td>
                        <td>NRs. ${(item.price * item.quantity).toFixed(2)}</td>
                    </tr>
                `
                  )
                  .join("")}
            </tbody>
        </table>

        <div class="totals">
            <div class="total-row">
                <span>Subtotal:</span>
                <span>NRs. ${order.subtotal?.toFixed(2)}</span>
            </div>
            ${
              order.discountAmount > 0
                ? `
            <div class="total-row">
                <span>Discount:</span>
                <span>-NRs. ${order.discountAmount?.toFixed(2)}</span>
            </div>
            `
                : ""
            }
            <div class="total-row">
                <span>Shipping:</span>
                <span>NRs. ${order.shippingCost?.toFixed(2)}</span>
            </div>
            <div class="total-row total-final">
                <span>Total:</span>
                <span>NRs. ${order.totalAmount?.toFixed(2)}</span>
            </div>
        </div>

        ${
          order.buyerNotes
            ? `
        <div style="margin-top: 30px;">
            <h3 style="color: #92400e; margin-bottom: 10px;">Notes:</h3>
            <p style="background-color: #fef3c7; padding: 15px; border-radius: 8px;">${order.buyerNotes}</p>
        </div>
        `
            : ""
        }

        <div class="footer">
            <p>Thank you for your business!</p>
            <p>Generated on ${new Date().toLocaleString()}</p>
        </div>
    </div>
</body>
</html>
    `;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-3xl shadow-xl border border-amber-100 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-amber-600 to-orange-600 p-8">
            <h1 className="text-3xl font-bold text-white mb-2">
              Order Management
            </h1>
            <p className="text-amber-100">
              Manage and track your artisan orders
            </p>
          </div>

          <div className="p-8">
            {/* Filters */}
            <div className="mb-8">
              <div className="flex flex-wrap gap-3">
                {ORDER_STATUSES.map((statusOption) => {
                  const Icon = statusOption.icon;
                  const isActive = status === statusOption.value;
                  return (
                    <button
                      key={statusOption.value}
                      onClick={() => {
                        setStatus(statusOption.value);
                        setPage(1);
                      }}
                      className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                        isActive
                          ? "bg-amber-600 text-white shadow-lg transform scale-105"
                          : "bg-gray-100 text-gray-700 hover:bg-amber-100 hover:text-amber-800"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {statusOption.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Loading State */}
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <div className="animate-spin h-12 w-12 border-4 border-amber-400 border-t-transparent rounded-full mb-4"></div>
                <p className="text-gray-600">Loading orders...</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-20">
                <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">
                  No orders found
                </h3>
                <p className="text-gray-500">
                  There are no orders matching your current filter.
                </p>
              </div>
            ) : (
              <>
                {/* Orders Grid */}
                <div className="grid gap-6">
                  {orders.map((order) => (
                    <div
                      key={order._id}
                      className="bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-lg transition-all duration-200"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        {/* Order Info */}
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <h3 className="text-lg font-bold text-gray-900">
                              #
                              {order.orderNumber ||
                                order._id.slice(-8).toUpperCase()}
                            </h3>
                            <span
                              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold border ${getStatusColor(
                                order.status
                              )}`}
                            >
                              {getStatusIcon(order.status)}
                              {order.status}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                            <div>
                              <p className="text-gray-500 mb-1">Customer</p>
                              <p className="font-semibold">
                                {order.buyerId?.fullName}
                              </p>
                              <p className="text-gray-600">
                                {order.buyerId?.email}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-500 mb-1">Items</p>
                              <p className="font-semibold">
                                {order.items.length} item
                                {order.items.length !== 1 ? "s" : ""}
                              </p>
                              <p className="text-gray-600">
                                {order.items.reduce(
                                  (sum, item) => sum + item.quantity,
                                  0
                                )}{" "}
                                total qty
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-500 mb-1">Total Amount</p>
                              <p className="font-bold text-lg text-amber-700">
                                NRs. {order.totalAmount?.toFixed(2)}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-500 mb-1">Order Date</p>
                              <p className="font-semibold">
                                {new Date(order.createdAt).toLocaleDateString()}
                              </p>
                              <p className="text-gray-600">
                                {new Date(order.createdAt).toLocaleTimeString()}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col sm:flex-row gap-3 lg:flex-col">
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-xl hover:bg-blue-100 transition-colors font-medium"
                          >
                            <Eye className="w-4 h-4" />
                            View Details
                          </button>

                          {(order.status === "delivered" ||
                            order.status === "shipped" ||
                            order.status === "confirmed") && (
                            <button
                              onClick={() => handlePrintInvoice(order)}
                              className="flex items-center justify-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl hover:bg-emerald-100 transition-colors font-medium"
                            >
                              <Printer className="w-4 h-4" />
                              Print Invoice
                            </button>
                          )}

                          {canChangeStatus(order.status) && (
                            <select
                              className="px-3 py-2 border border-gray-300 rounded-xl text-sm font-medium focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                              value={order.status}
                              disabled={updatingOrderId === order._id}
                              onChange={(e) =>
                                handleStatusChange(order._id, e.target.value)
                              }
                            >
                              <option value={order.status}>
                                Change Status
                              </option>
                              {ORDER_STATUSES.filter(
                                (opt) =>
                                  opt.value &&
                                  opt.value !== order.status &&
                                  canChangeStatus(opt.value)
                              ).map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center items-center gap-4 mt-8">
                    <button
                      className="px-6 py-2 rounded-xl border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                      disabled={page === 1}
                      onClick={() => setPage(page - 1)}
                    >
                      Previous
                    </button>
                    <span className="text-sm font-medium text-gray-600">
                      Page {page} of {totalPages}
                    </span>
                    <button
                      className="px-6 py-2 rounded-xl border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                      disabled={page === totalPages}
                      onClick={() => setPage(page + 1)}
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-amber-600 to-orange-600 p-6 rounded-t-3xl">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold text-white mb-1">
                    Order Details
                  </h3>
                  <p className="text-amber-100">
                    #
                    {selectedOrder.orderNumber ||
                      selectedOrder._id.slice(-8).toUpperCase()}
                  </p>
                </div>
                <div className="flex gap-3">
                  {(selectedOrder.status === "delivered" ||
                    selectedOrder.status === "shipped" ||
                    selectedOrder.status === "confirmed") && (
                    <button
                      onClick={() => handlePrintInvoice(selectedOrder)}
                      className="flex items-center gap-2 px-4 py-2 bg-white bg-opacity-20 text-white rounded-xl hover:bg-opacity-30 transition-colors font-medium"
                    >
                      <Printer className="w-4 h-4" />
                      Print Invoice
                    </button>
                  )}
                  <button
                    className="text-white hover:text-gray-200 text-2xl font-bold w-8 h-8 flex items-center justify-center"
                    onClick={() => setSelectedOrder(null)}
                  >
                    ×
                  </button>
                </div>
              </div>
            </div>

            <div className="p-6">
              {/* Order Summary */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-gray-50 rounded-2xl p-4">
                  <p className="text-gray-500 text-sm mb-1">Status</p>
                  <span
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold border ${getStatusColor(
                      selectedOrder.status
                    )}`}
                  >
                    {getStatusIcon(selectedOrder.status)}
                    {selectedOrder.status}
                  </span>
                </div>
                <div className="bg-gray-50 rounded-2xl p-4">
                  <p className="text-gray-500 text-sm mb-1">Order Date</p>
                  <p className="font-semibold">
                    {new Date(selectedOrder.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-2xl p-4">
                  <p className="text-gray-500 text-sm mb-1">Payment Method</p>
                  <p className="font-semibold capitalize">
                    {selectedOrder.paymentMethod?.replace(/_/g, " ")}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-2xl p-4">
                  <p className="text-gray-500 text-sm mb-1">Payment Status</p>
                  <p className="font-semibold capitalize">
                    {selectedOrder.paymentStatus}
                  </p>
                </div>
              </div>

              {/* Customer & Shipping Info */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="bg-blue-50 rounded-2xl p-6">
                  <h4 className="font-bold text-gray-900 mb-4">
                    Customer Information
                  </h4>
                  <div className="space-y-2 text-sm">
                    <p>
                      <span className="font-semibold">Name:</span>{" "}
                      {selectedOrder.buyerId?.fullName}
                    </p>
                    <p>
                      <span className="font-semibold">Email:</span>{" "}
                      {selectedOrder.buyerId?.email}
                    </p>
                    <p>
                      <span className="font-semibold">Phone:</span>{" "}
                      {selectedOrder.buyerId?.phone}
                    </p>
                  </div>
                </div>
                <div className="bg-green-50 rounded-2xl p-6">
                  <h4 className="font-bold text-gray-900 mb-4">
                    Shipping Address
                  </h4>
                  <div className="text-sm">
                    <p>{selectedOrder.shippingAddress?.address}</p>
                    <p>{selectedOrder.shippingAddress?.country}</p>
                  </div>
                </div>
              </div>

              {/* Items */}
              <div className="mb-8">
                <h4 className="font-bold text-gray-900 mb-4">Order Items</h4>
                <div className="space-y-4">
                  {selectedOrder.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex gap-4 p-4 bg-gray-50 rounded-2xl"
                    >
                      <div className="w-16 h-16 bg-gray-200 rounded-xl flex items-center justify-center">
                        <Package className="w-6 h-6 text-gray-400" />
                      </div>
                      <div className="flex-1">
                        <h5 className="font-semibold text-gray-900">
                          {item.title}
                        </h5>
                        <div className="text-sm text-gray-600 mt-1">
                          <span>Quantity: {item.quantity}</span>
                          <span className="mx-2">•</span>
                          <span>Unit Price: NRs. {item.price?.toFixed(2)}</span>
                          {item.discountPrice && (
                            <>
                              <span className="mx-2">•</span>
                              <span className="text-green-600">
                                Discount: NRs. {item.discountPrice?.toFixed(2)}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-lg">
                          NRs. {(item.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Total */}
              <div className="bg-amber-50 rounded-2xl p-6 mb-6">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>NRs. {selectedOrder.subtotal?.toFixed(2)}</span>
                  </div>
                  {selectedOrder.discountAmount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount:</span>
                      <span>-NRs. {selectedOrder.discountAmount?.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Shipping:</span>
                    <span>NRs. {selectedOrder.shippingCost?.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold text-amber-700 pt-2 border-t border-amber-200">
                    <span>Total:</span>
                    <span>NRs. {selectedOrder.totalAmount?.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Buyer Notes */}
              {selectedOrder.buyerNotes && (
                <div className="bg-blue-50 rounded-2xl p-6">
                  <h4 className="font-bold text-gray-900 mb-3">
                    Customer Notes
                  </h4>
                  <p className="text-gray-700 whitespace-pre-line">
                    {selectedOrder.buyerNotes}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
