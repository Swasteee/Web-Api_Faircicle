import {
  ArrowLeft,
  CreditCard,
  Loader,
  MapPin,
  Phone,
  Truck,
  User,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Footer from "../components/layout/Footer";
import Header from "../components/layout/Header";
import { useCart } from "../contexts/CartContext";
import { orderService } from "../services/api";
import { showToast } from "../utils/toast";

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, loading: cartLoading, loadCart, clearCart } = useCart();

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    shippingAddress: {
      fullName: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      zipCode: "",
      country: "Nepal",
    },
    buyerNotes: "",
    paymentMethod: "khalti",
  });

  const [errors, setErrors] = useState({});

  // Load cart on mount
  useEffect(() => {
    loadCart();
  }, []);

  // Redirect if cart is empty
  useEffect(() => {
    if (!cartLoading && (!cart || !cart.items || cart.items.length === 0)) {
      showToast.error("Your cart is empty");
      navigate("/cart");
    }
  }, [cart, cartLoading, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name.startsWith("shippingAddress.")) {
      const field = name.split(".")[1];
      setFormData((prev) => ({
        ...prev,
        shippingAddress: {
          ...prev.shippingAddress,
          [field]: value,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    const { shippingAddress } = formData;

    // Validate shipping address
    if (!shippingAddress.fullName.trim()) {
      newErrors["shippingAddress.fullName"] = "Full name is required";
    }
    if (!shippingAddress.phone.trim()) {
      newErrors["shippingAddress.phone"] = "Phone number is required";
    } else if (!/^98\d{8}$/.test(shippingAddress.phone)) {
      newErrors["shippingAddress.phone"] =
        "Please enter a valid Nepali phone number";
    }
    if (!shippingAddress.address.trim()) {
      newErrors["shippingAddress.address"] = "Address is required";
    }
    if (!shippingAddress.city.trim()) {
      newErrors["shippingAddress.city"] = "City is required";
    }
    if (!shippingAddress.state.trim()) {
      newErrors["shippingAddress.state"] = "State/Province is required";
    }
    if (!shippingAddress.zipCode.trim()) {
      newErrors["shippingAddress.zipCode"] = "ZIP code is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      showToast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);
    try {
      const response = await orderService.createOrder(formData);

      if (response.paymentRequired && response.khaltiPayment) {
        // Redirect to Khalti payment
        showToast.success("Order created! Redirecting to payment...");
        window.location.href = response.khaltiPayment.payment_url;
      } else {
        // Cash on delivery - order completed
        showToast.success("Order placed successfully!");
        await clearCart();
        navigate("/orders");
      }
    } catch (error) {
      console.error("Checkout error:", error);
      const errorMessage =
        error.response?.data?.message || "Failed to create order";
      showToast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const orderSummary = {
    subtotal: cart?.totalPrice?.toFixed(2) || "0.00",
    discountTotal: cart?.totalDiscountPrice?.toFixed(2) || "0.00",
    savings: cart
      ? (cart.totalPrice - cart.totalDiscountPrice).toFixed(2)
      : "0.00",
    shippingCost: "100.00",
    total: cart ? (cart.totalDiscountPrice + 100).toFixed(2) : "100.00",
  };

  if (cartLoading) {
    return (
      <div className="bg-[#f9f5ef] min-h-screen">
        <Header />
        <div className="flex justify-center items-center py-24">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-[#c17e30] border-t-transparent"></div>
            <p className="mt-4 text-[#4b3b2b] font-medium">Loading cart...</p>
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
            <Link
              to="/cart"
              className="inline-flex items-center text-[#c17e30] hover:text-[#a66b26] transition-colors mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Cart
            </Link>
            <h1 className="text-3xl md:text-4xl font-bold text-[#4b3b2b] mb-4">
              Checkout
            </h1>
            <p className="text-gray-600">
              Complete your order by providing shipping details and payment
              method
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Checkout Form */}
            <div className="lg:col-span-2">
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Shipping Address */}
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <div className="flex items-center mb-6">
                    <MapPin className="h-6 w-6 text-[#c17e30] mr-3" />
                    <h2 className="text-2xl font-bold text-[#4b3b2b]">
                      Shipping Address
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-[#4b3b2b] mb-2">
                        Full Name *
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                          type="text"
                          name="shippingAddress.fullName"
                          value={formData.shippingAddress.fullName}
                          onChange={handleInputChange}
                          className={`w-full pl-10 pr-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#c17e30] focus:border-[#c17e30] transition-all ${
                            errors["shippingAddress.fullName"]
                              ? "border-red-400"
                              : "border-gray-200"
                          }`}
                          placeholder="Enter your full name"
                        />
                      </div>
                      {errors["shippingAddress.fullName"] && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors["shippingAddress.fullName"]}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-[#4b3b2b] mb-2">
                        Phone Number *
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                          type="tel"
                          name="shippingAddress.phone"
                          value={formData.shippingAddress.phone}
                          onChange={handleInputChange}
                          className={`w-full pl-10 pr-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#c17e30] focus:border-[#c17e30] transition-all ${
                            errors["shippingAddress.phone"]
                              ? "border-red-400"
                              : "border-gray-200"
                          }`}
                          placeholder="98XXXXXXXX"
                        />
                      </div>
                      {errors["shippingAddress.phone"] && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors["shippingAddress.phone"]}
                        </p>
                      )}
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-semibold text-[#4b3b2b] mb-2">
                        Street Address *
                      </label>
                      <input
                        type="text"
                        name="shippingAddress.address"
                        value={formData.shippingAddress.address}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#c17e30] focus:border-[#c17e30] transition-all ${
                          errors["shippingAddress.address"]
                            ? "border-red-400"
                            : "border-gray-200"
                        }`}
                        placeholder="House/Apartment number, Street name"
                      />
                      {errors["shippingAddress.address"] && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors["shippingAddress.address"]}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-[#4b3b2b] mb-2">
                        City *
                      </label>
                      <input
                        type="text"
                        name="shippingAddress.city"
                        value={formData.shippingAddress.city}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#c17e30] focus:border-[#c17e30] transition-all ${
                          errors["shippingAddress.city"]
                            ? "border-red-400"
                            : "border-gray-200"
                        }`}
                        placeholder="e.g., Kathmandu"
                      />
                      {errors["shippingAddress.city"] && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors["shippingAddress.city"]}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-[#4b3b2b] mb-2">
                        State/Province *
                      </label>
                      <select
                        name="shippingAddress.state"
                        value={formData.shippingAddress.state}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#c17e30] focus:border-[#c17e30] transition-all ${
                          errors["shippingAddress.state"]
                            ? "border-red-400"
                            : "border-gray-200"
                        }`}
                      >
                        <option value="">Select State/Province</option>
                        <option value="Bagmati">Bagmati</option>
                        <option value="Gandaki">Gandaki</option>
                        <option value="Lumbini">Lumbini</option>
                        <option value="Karnali">Karnali</option>
                        <option value="Sudurpashchim">Sudurpashchim</option>
                        <option value="Koshi">Koshi</option>
                        <option value="Madhesh">Madhesh</option>
                      </select>
                      {errors["shippingAddress.state"] && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors["shippingAddress.state"]}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-[#4b3b2b] mb-2">
                        ZIP Code *
                      </label>
                      <input
                        type="text"
                        name="shippingAddress.zipCode"
                        value={formData.shippingAddress.zipCode}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#c17e30] focus:border-[#c17e30] transition-all ${
                          errors["shippingAddress.zipCode"]
                            ? "border-red-400"
                            : "border-gray-200"
                        }`}
                        placeholder="e.g., 44600"
                      />
                      {errors["shippingAddress.zipCode"] && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors["shippingAddress.zipCode"]}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-[#4b3b2b] mb-2">
                        Country
                      </label>
                      <input
                        type="text"
                        name="shippingAddress.country"
                        value={formData.shippingAddress.country}
                        readOnly
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-gray-600"
                      />
                    </div>
                  </div>
                </div>

                {/* Order Notes */}
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <h2 className="text-2xl font-bold text-[#4b3b2b] mb-6">
                    Order Notes (Optional)
                  </h2>
                  <textarea
                    name="buyerNotes"
                    value={formData.buyerNotes}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#c17e30] focus:border-[#c17e30] transition-all resize-none"
                    placeholder="Any special instructions for your order..."
                  />
                </div>

                {/* Payment Method */}
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <div className="flex items-center mb-6">
                    <CreditCard className="h-6 w-6 text-[#c17e30] mr-3" />
                    <h2 className="text-2xl font-bold text-[#4b3b2b]">
                      Payment Method
                    </h2>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center">
                      <input
                        type="radio"
                        id="khalti"
                        name="paymentMethod"
                        value="khalti"
                        checked={formData.paymentMethod === "khalti"}
                        onChange={handleInputChange}
                        className="h-4 w-4 text-[#c17e30] focus:ring-[#c17e30]"
                      />
                      <label
                        htmlFor="khalti"
                        className="ml-3 flex items-center"
                      >
                        <div className="bg-purple-100 p-2 rounded-lg mr-3">
                          <CreditCard className="h-5 w-5 text-purple-600" />
                        </div>
                        <div>
                          <div className="font-semibold text-[#4b3b2b]">
                            Khalti Payment
                          </div>
                          <div className="text-sm text-gray-600">
                            Pay securely with Khalti digital wallet
                          </div>
                        </div>
                      </label>
                    </div>

                    <div className="flex items-center">
                      <input
                        type="radio"
                        id="cash_on_delivery"
                        name="paymentMethod"
                        value="cash_on_delivery"
                        checked={formData.paymentMethod === "cash_on_delivery"}
                        onChange={handleInputChange}
                        className="h-4 w-4 text-[#c17e30] focus:ring-[#c17e30]"
                      />
                      <label
                        htmlFor="cash_on_delivery"
                        className="ml-3 flex items-center"
                      >
                        <div className="bg-green-100 p-2 rounded-lg mr-3">
                          <Truck className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                          <div className="font-semibold text-[#4b3b2b]">
                            Cash on Delivery
                          </div>
                          <div className="text-sm text-gray-600">
                            Pay when your order is delivered
                          </div>
                        </div>
                      </label>
                    </div>
                  </div>
                </div>
              </form>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-lg p-8 sticky top-4">
                <h2 className="text-2xl font-bold text-[#4b3b2b] mb-6">
                  Order Summary
                </h2>

                {/* Cart Items */}
                <div className="space-y-4 mb-6 max-h-60 overflow-y-auto">
                  {cart?.items?.map((item) => (
                    <div key={item._id} className="flex items-center space-x-4">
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
                            <span className="text-xs text-gray-400">
                              No Image
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-[#4b3b2b] text-sm line-clamp-2">
                          {item.productId?.title || "Product"}
                        </h3>
                        <p className="text-sm text-gray-600">
                          Qty: {item.quantity}
                        </p>
                        <p className="text-sm font-bold text-[#c17e30]">
                          Rs.
                          {(
                            (item.discountPrice > 0
                              ? item.discountPrice
                              : item.price) * item.quantity
                          ).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Order Totals */}
                <div className="border-t pt-6 space-y-4">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>Rs. {orderSummary.subtotal}</span>
                  </div>

                  {parseFloat(orderSummary.savings) > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Savings</span>
                      <span>-Rs. {orderSummary.savings}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>
                    <span>Rs.{orderSummary.shippingCost}</span>
                  </div>

                  <div className="flex justify-between text-lg font-bold text-[#4b3b2b] border-t pt-4">
                    <span>Total</span>
                    <span className="text-[#c17e30]">
                      Rs.{orderSummary.total}
                    </span>
                  </div>
                </div>

                {/* Place Order Button */}
                <button
                  type="submit"
                  disabled={loading}
                  onClick={handleSubmit}
                  className="w-full mt-6 py-4 bg-[#c17e30] text-white rounded-xl hover:bg-[#a66b26] transition-colors font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <Loader className="animate-spin h-5 w-5 mr-2" />
                      Processing...
                    </div>
                  ) : (
                    `Place Order - Rs.${orderSummary.total}`
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
