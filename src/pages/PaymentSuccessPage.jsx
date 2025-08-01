import { ArrowRight, CheckCircle, Home, Receipt, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Footer from "../components/layout/Footer";
import Header from "../components/layout/Header";
import { orderService } from "../services/api";
import { showToast } from "../utils/toast";

export default function PaymentSuccessPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [verificationStatus, setVerificationStatus] = useState("verifying"); // verifying, success, failed
  const [orderDetails, setOrderDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  // Get payment parameters from URL
  const pidx = searchParams.get("pidx");
  const transactionId = searchParams.get("transaction_id");
  const tidx = searchParams.get("tidx");
  const amount = searchParams.get("amount");
  const mobile = searchParams.get("mobile");
  const purchaseOrderId = searchParams.get("purchase_order_id");
  const purchaseOrderName = searchParams.get("purchase_order_name");

  useEffect(() => {
    if (pidx) {
      verifyPayment();
    } else {
      setVerificationStatus("failed");
      setLoading(false);
    }
  }, [pidx]);

  const verifyPayment = async () => {
    try {
      setLoading(true);
      const response = await orderService.verifyKhaltiPayment({
        pidx,
      });

      // Check if payment is completed and orders exist
      if (
        response.paymentStatus === "Completed" &&
        response.orders &&
        response.orders.length > 0
      ) {
        setVerificationStatus("success");
        setOrderDetails(response.orders[0]); // Use the first order from the response
        showToast.success("Payment successful! Your order has been confirmed.");
      } else {
        setVerificationStatus("failed");
        showToast.error("Payment verification failed. Please contact support.");
      }
    } catch (error) {
      console.error("Payment verification error:", error);
      setVerificationStatus("failed");
      const errorMessage =
        error.response?.data?.message || "Payment verification failed";
      showToast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleContinueShopping = () => {
    navigate("/shop");
  };

  const handleViewOrders = () => {
    navigate("/orders");
  };

  if (loading || verificationStatus === "verifying") {
    return (
      <div className="bg-[#f9f5ef] min-h-screen">
        <Header />
        <div className="flex justify-center items-center py-24">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-[#c17e30] border-t-transparent mb-6"></div>
            <h2 className="text-2xl font-bold text-[#4b3b2b] mb-4">
              Verifying Payment
            </h2>
            <p className="text-gray-600">
              Please wait while we verify your payment...
            </p>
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
          <div className="max-w-2xl mx-auto">
            {verificationStatus === "success" ? (
              // Success State
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-green-500 to-green-600 p-8 text-center">
                  <CheckCircle className="h-20 w-20 text-white mx-auto mb-4" />
                  <h1 className="text-3xl font-bold text-white mb-2">
                    Payment Successful!
                  </h1>
                  <p className="text-green-100">
                    Your order has been confirmed and is being processed.
                  </p>
                </div>

                <div className="p-8">
                  {orderDetails && (
                    <div className="mb-8">
                      <h2 className="text-2xl font-bold text-[#4b3b2b] mb-6">
                        Order Details
                      </h2>

                      <div className="bg-gray-50 rounded-xl p-6 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <span className="text-sm text-gray-600">
                              Order Number
                            </span>
                            <div className="font-bold text-[#4b3b2b]">
                              {orderDetails.orderNumber || "N/A"}
                            </div>
                          </div>
                          <div>
                            <span className="text-sm text-gray-600">
                              Order Status
                            </span>
                            <div className="font-medium text-[#4b3b2b] capitalize">
                              {orderDetails.status}
                            </div>
                          </div>
                          <div>
                            <span className="text-sm text-gray-600">
                              Payment Status
                            </span>
                            <div className="font-medium text-green-600 capitalize">
                              {orderDetails.paymentStatus}
                            </div>
                          </div>
                          <div>
                            <span className="text-sm text-gray-600">
                              Transaction ID
                            </span>
                            <div className="font-medium text-[#4b3b2b]">
                              {transactionId || "N/A"}
                            </div>
                          </div>
                          <div>
                            <span className="text-sm text-gray-600">
                              Amount Paid
                            </span>
                            <div className="font-bold text-[#c17e30] text-lg">
                              Rs. {amount || "N/A"}
                            </div>
                          </div>
                          <div>
                            <span className="text-sm text-gray-600">
                              Payment Method
                            </span>
                            <div className="font-medium text-[#4b3b2b]">
                              Khalti
                            </div>
                          </div>
                        </div>

                        {mobile && (
                          <div>
                            <span className="text-sm text-gray-600">
                              Mobile Number
                            </span>
                            <div className="font-medium text-[#4b3b2b]">
                              {mobile}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="border-t pt-6">
                    <h3 className="font-semibold text-[#4b3b2b] mb-4">
                      Notes:
                    </h3>
                    <div className="space-y-3 text-sm text-gray-600">
                      <div className="flex items-start">
                        <div className="w-2 h-2 bg-[#c17e30] rounded-full mt-2 mr-3 flex-shrink-0"></div>
                        <p>
                          Your order will be processed and shipped within 2-3
                          business days
                        </p>
                      </div>
                      <div className="flex items-start">
                        <div className="w-2 h-2 bg-[#c17e30] rounded-full mt-2 mr-3 flex-shrink-0"></div>
                        <p>
                          You can track your order status in the "My Orders"
                          section
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 mt-8">
                    <button
                      onClick={handleViewOrders}
                      className="flex items-center justify-center px-6 py-3 bg-[#c17e30] text-white rounded-xl hover:bg-[#a66b26] transition-colors font-medium"
                    >
                      <Receipt className="h-4 w-4 mr-2" />
                      View My Orders
                    </button>
                    <button
                      onClick={handleContinueShopping}
                      className="flex items-center justify-center px-6 py-3 border-2 border-[#c17e30] text-[#c17e30] rounded-xl hover:bg-[#c17e30] hover:text-white transition-colors font-medium"
                    >
                      Continue Shopping
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              // Failed State
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-red-500 to-red-600 p-8 text-center">
                  <XCircle className="h-20 w-20 text-white mx-auto mb-4" />
                  <h1 className="text-3xl font-bold text-white mb-2">
                    Payment Failed
                  </h1>
                  <p className="text-red-100">
                    We couldn't process your payment. Please try again.
                  </p>
                </div>

                <div className="p-8">
                  <div className="mb-8">
                    <h2 className="text-2xl font-bold text-[#4b3b2b] mb-6">
                      What went wrong?
                    </h2>

                    <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-6">
                      <div className="text-sm text-red-700 space-y-2">
                        <p>
                          <strong>Possible reasons:</strong>
                        </p>
                        <ul className="list-disc list-inside space-y-1 ml-4">
                          <li>Insufficient balance in your Khalti wallet</li>
                          <li>Network connectivity issues</li>
                          <li>Payment session expired</li>
                          <li>Invalid payment information</li>
                        </ul>
                      </div>
                    </div>

                    {(pidx || transactionId) && (
                      <div className="bg-gray-50 rounded-xl p-6">
                        <h3 className="font-semibold text-[#4b3b2b] mb-4">
                          Transaction Details
                        </h3>
                        <div className="space-y-2 text-sm">
                          {pidx && (
                            <div>
                              <span className="text-gray-600">Payment ID:</span>
                              <span className="ml-2 font-medium">{pidx}</span>
                            </div>
                          )}
                          {transactionId && (
                            <div>
                              <span className="text-gray-600">
                                Transaction ID:
                              </span>
                              <span className="ml-2 font-medium">
                                {transactionId}
                              </span>
                            </div>
                          )}
                          {amount && (
                            <div>
                              <span className="text-gray-600">Amount:</span>
                              <span className="ml-2 font-medium">
                                Rs. {amount}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="border-t pt-6">
                    <h3 className="font-semibold text-[#4b3b2b] mb-4">
                      Need Help?
                    </h3>
                    <div className="space-y-3 text-sm text-gray-600 mb-6">
                      <div className="flex items-start">
                        <div className="w-2 h-2 bg-[#c17e30] rounded-full mt-2 mr-3 flex-shrink-0"></div>
                        <p>
                          Contact our support team if the amount was deducted
                          from your account
                        </p>
                      </div>
                      <div className="flex items-start">
                        <div className="w-2 h-2 bg-[#c17e30] rounded-full mt-2 mr-3 flex-shrink-0"></div>
                        <p>
                          Try the payment again with a different payment method
                        </p>
                      </div>
                      <div className="flex items-start">
                        <div className="w-2 h-2 bg-[#c17e30] rounded-full mt-2 mr-3 flex-shrink-0"></div>
                        <p>Check your Khalti balance and try again</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 mt-8">
                    <Link
                      to="/cart"
                      className="flex items-center justify-center px-6 py-3 bg-[#c17e30] text-white rounded-xl hover:bg-[#a66b26] transition-colors font-medium"
                    >
                      Try Again
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Link>
                    <Link
                      to="/"
                      className="flex items-center justify-center px-6 py-3 border-2 border-[#c17e30] text-[#c17e30] rounded-xl hover:bg-[#c17e30] hover:text-white transition-colors font-medium"
                    >
                      <Home className="h-4 w-4 mr-2" />
                      Go Home
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
