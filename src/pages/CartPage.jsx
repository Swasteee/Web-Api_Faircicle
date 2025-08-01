import {
  AlertCircle,
  ArrowLeft,
  Loader,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Footer from "../components/layout/Footer";
import Header from "../components/layout/Header";
import { useCart } from "../contexts/CartContext";

export default function CartPage() {
  const {
    cart,
    loading,
    error,
    loadCart,
    updateCartItem,
    removeCartItem,
    clearCart,
    validateCart,
  } = useCart();

  const [processingItems, setProcessingItems] = useState(new Set());
  const [validationResult, setValidationResult] = useState(null);

  // Load cart and validate on mount
  useEffect(() => {
    loadCart();
  }, []);

  // Validate cart when cart changes
  useEffect(() => {
    if (cart && cart.items?.length > 0) {
      handleValidateCart();
    }
  }, [cart]);

  const handleValidateCart = async () => {
    const result = await validateCart();
    if (result.success) {
      setValidationResult(result.data);
    }
  };

  const handleUpdateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) {
      await handleRemoveItem(itemId);
      return;
    }

    setProcessingItems((prev) => new Set(prev.add(itemId)));
    await updateCartItem(itemId, newQuantity);
    setProcessingItems((prev) => {
      const newSet = new Set(prev);
      newSet.delete(itemId);
      return newSet;
    });
  };

  const handleRemoveItem = async (itemId) => {
    setProcessingItems((prev) => new Set(prev.add(itemId)));
    await removeCartItem(itemId);
    setProcessingItems((prev) => {
      const newSet = new Set(prev);
      newSet.delete(itemId);
      return newSet;
    });
  };

  const handleClearCart = async () => {
    if (window.confirm("Are you sure you want to clear your entire cart?")) {
      await clearCart();
    }
  };

  // Calculate totals
  const totals = {
    subtotal: cart?.totalPrice?.toFixed(2) || "0.00",
    discountTotal: cart?.totalDiscountPrice?.toFixed(2) || "0.00",
    savings: cart
      ? (cart.totalPrice - cart.totalDiscountPrice).toFixed(2)
      : "0.00",
    total: cart?.totalDiscountPrice?.toFixed(2) || "0.00",
  };

  // Check if item has issues
  const getItemIssues = (itemId) => {
    return (
      validationResult?.issues?.filter((issue) => issue.itemId === itemId) || []
    );
  };

  return (
    <div className="bg-[#f9f5ef] min-h-screen">
      <Header />
      <main className="py-12">
        <div className="container mx-auto px-4">
          {/* Page Header */}
          <div className="mb-8">
            <h1
              className="text-3xl md:text-4xl font-bold text-[#4b3b2b] mb-4"
              data-testid="cart-heading"
            >
              Shopping Cart
            </h1>
            <p className="text-gray-600">
              {cart?.totalItems > 0
                ? `You have ${cart.totalItems} item${
                    cart.totalItems > 1 ? "s" : ""
                  } in your cart`
                : "Your cart is empty"}
            </p>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex justify-center items-center py-24">
              <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-[#c17e30] border-t-transparent"></div>
                <p className="mt-4 text-[#4b3b2b] font-medium">
                  Loading your cart...
                </p>
              </div>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="bg-red-50 border-l-4 border-red-400 text-red-700 p-6 rounded-lg mb-8">
              <div className="flex items-center">
                <AlertCircle className="h-5 w-5 text-red-400 mr-3" />
                <p className="font-medium">{error}</p>
              </div>
            </div>
          )}

          {/* Validation Issues */}
          {validationResult && !validationResult.isValid && (
            <div className="bg-yellow-50 border-l-4 border-yellow-400 text-yellow-700 p-6 rounded-lg mb-8">
              <div className="flex items-start">
                <AlertCircle className="h-5 w-5 text-yellow-400 mr-3 mt-0.5" />
                <div>
                  <h3 className="font-medium mb-2">Cart Issues Detected</h3>
                  <ul className="text-sm space-y-1">
                    {validationResult.issues.map((issue, index) => (
                      <li key={index}>
                        • {issue.productTitle}: {issue.issue}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-col lg:flex-row gap-8">
            {/* Cart Items */}
            <div className="lg:w-2/3">
              {!loading && (!cart?.items || cart.items.length === 0) && (
                <div
                  className="text-center py-16 bg-white rounded-2xl shadow-lg"
                  data-testid="cart-empty"
                >
                  <div className="max-w-md mx-auto">
                    <ShoppingCart className="mx-auto h-24 w-24 text-gray-300 mb-6" />
                    <h3
                      className="text-2xl font-bold text-[#4b3b2b] mb-4"
                      data-testid="cart-empty-title"
                    >
                      Your cart is empty
                    </h3>
                    <p className="text-gray-600 mb-8">
                      Looks like you haven't added any items to your cart yet.
                    </p>
                    <Link
                      to="/shop"
                      className="inline-flex items-center px-6 py-3 bg-[#c17e30] text-white rounded-xl hover:bg-[#a66b26] transition-colors font-medium"
                      data-testid="cart-empty-shop-btn"
                    >
                      <ShoppingCart className="mr-2 h-4 w-4" />
                      Start Shopping
                    </Link>
                  </div>
                </div>
              )}

              {!loading && cart?.items && cart.items.length > 0 && (
                <div
                  className="bg-white rounded-2xl shadow-lg overflow-hidden"
                  data-testid="cart-items-section"
                >
                  <div className="p-6 border-b">
                    <div className="flex justify-between items-center">
                      <h2
                        className="text-xl font-bold text-[#4b3b2b]"
                        data-testid="cart-items-title"
                      >
                        Cart Items
                      </h2>
                      <button
                        onClick={handleClearCart}
                        className="text-red-600 hover:text-red-700 font-medium text-sm"
                        data-testid="cart-clear-btn"
                      >
                        Clear Cart
                      </button>
                    </div>
                  </div>

                  <div className="divide-y divide-gray-200">
                    {cart.items.map((item) => {
                      const product = item.productId;
                      const isProcessing = processingItems.has(item._id);
                      const itemIssues = getItemIssues(item._id);
                      const hasIssues = itemIssues.length > 0;

                      return (
                        <div
                          key={item._id}
                          className={`p-6 ${hasIssues ? "bg-red-50" : ""}`}
                          data-testid="cart-item"
                        >
                          {/* Item Issues */}
                          {hasIssues && (
                            <div className="mb-4 p-3 bg-red-100 rounded-lg">
                              <div className="flex items-start">
                                <AlertCircle className="h-4 w-4 text-red-500 mr-2 mt-0.5" />
                                <div className="text-sm text-red-700">
                                  {itemIssues.map((issue, index) => (
                                    <div key={index}>{issue.issue}</div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}

                          <div className="flex flex-col md:flex-row gap-4">
                            {/* Product Image */}
                            <div className="w-full md:w-24 h-48 md:h-24 rounded-lg overflow-hidden flex-shrink-0">
                              {product?.images && product.images.length > 0 ? (
                                <img
                                  src={`http://localhost:3000/api/images/${product.images[0]}`}
                                  alt={product.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                                  <ShoppingCart className="h-8 w-8 text-gray-400" />
                                </div>
                              )}
                            </div>

                            {/* Product Details */}
                            <div className="flex-1">
                              <div className="flex flex-col md:flex-row md:justify-between">
                                <div className="mb-4 md:mb-0">
                                  <h3 className="font-bold text-[#4b3b2b] text-lg mb-1">
                                    {product?.title || "Product Not Found"}
                                  </h3>
                                  {product?.artisanId && (
                                    <p className="text-gray-600 text-sm mb-2">
                                      by {product.artisanId.fullName}
                                    </p>
                                  )}
                                  <div className="flex items-center gap-2">
                                    {item.discountPrice > 0 &&
                                    item.discountPrice < item.price ? (
                                      <>
                                        <span className="text-lg font-bold text-[#c17e30]">
                                          Rs. {item.discountPrice.toFixed(2)}
                                        </span>
                                        <span className="text-sm text-gray-500 line-through">
                                          Rs. {item.price.toFixed(2)}
                                        </span>
                                      </>
                                    ) : (
                                      <span className="text-lg font-bold text-[#4b3b2b]">
                                        Rs. {item.price.toFixed(2)}
                                      </span>
                                    )}
                                  </div>
                                </div>

                                {/* Quantity and Actions */}
                                <div className="flex items-center gap-4">
                                  {/* Quantity Controls */}
                                  <div className="flex items-center border border-gray-300 rounded-lg">
                                    <button
                                      onClick={() =>
                                        handleUpdateQuantity(
                                          item._id,
                                          item.quantity - 1
                                        )
                                      }
                                      disabled={isProcessing}
                                      className="p-2 hover:bg-gray-100 disabled:opacity-50"
                                    >
                                      <Minus className="h-4 w-4" />
                                    </button>
                                    <span className="px-4 py-2 border-x border-gray-300 min-w-[3rem] text-center">
                                      {isProcessing ? (
                                        <Loader className="h-4 w-4 animate-spin mx-auto" />
                                      ) : (
                                        item.quantity
                                      )}
                                    </span>
                                    <button
                                      onClick={() =>
                                        handleUpdateQuantity(
                                          item._id,
                                          item.quantity + 1
                                        )
                                      }
                                      disabled={
                                        isProcessing ||
                                        (product &&
                                          item.quantity >= product.stock)
                                      }
                                      className="p-2 hover:bg-gray-100 disabled:opacity-50"
                                    >
                                      <Plus className="h-4 w-4" />
                                    </button>
                                  </div>

                                  {/* Subtotal */}
                                  <div className="text-right min-w-[4rem]">
                                    <div className="font-bold text-[#4b3b2b]">
                                      Rs.{" "}
                                      {(
                                        (item.discountPrice > 0
                                          ? item.discountPrice
                                          : item.price) * item.quantity
                                      ).toFixed(2)}
                                    </div>
                                  </div>

                                  {/* Remove Button */}
                                  <button
                                    onClick={() => handleRemoveItem(item._id)}
                                    disabled={isProcessing}
                                    className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg disabled:opacity-50"
                                  >
                                    <Trash2 className="h-5 w-5" />
                                  </button>
                                </div>
                              </div>

                              {/* Stock Info */}
                              {product && (
                                <div className="mt-2 text-sm text-gray-600">
                                  {product.stock <= 5 ? (
                                    <span className="text-orange-600 font-medium">
                                      Only {product.stock} left in stock
                                    </span>
                                  ) : (
                                    <span>
                                      In stock ({product.stock} available)
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Order Summary */}
            {!loading && cart?.items && cart.items.length > 0 && (
              <div className="lg:w-1/3">
                <div
                  className="bg-white rounded-2xl shadow-lg p-6 sticky top-4"
                  data-testid="cart-summary-section"
                >
                  <h2
                    className="text-xl font-bold text-[#4b3b2b] mb-6"
                    data-testid="cart-summary-title"
                  >
                    Order Summary
                  </h2>

                  <div className="space-y-4 mb-6">
                    <div className="flex justify-between">
                      <span className="text-gray-600">
                        Subtotal ({cart.totalItems} items)
                      </span>
                      <span className="font-medium">Rs. {totals.subtotal}</span>
                    </div>

                    {parseFloat(totals.savings) > 0 && (
                      <div className="flex justify-between text-green-600">
                        <span>Total Savings</span>
                        <span>-Rs. {totals.savings}</span>
                      </div>
                    )}

                    <div className="border-t pt-4 flex justify-between text-lg font-bold">
                      <span className="text-[#4b3b2b]">Total</span>
                      <span className="text-[#c17e30]">Rs. {totals.total}</span>
                    </div>
                  </div>

                  <Link
                    to="/checkout"
                    className="w-full py-3 bg-[#c17e30] text-white rounded-xl hover:bg-[#a66b26] transition-colors font-medium mb-4 text-center block"
                    data-testid="cart-checkout-btn"
                  >
                    Proceed to Checkout
                  </Link>

                  <Link
                    to="/shop"
                    className="w-full flex items-center justify-center py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 transition-colors text-[#4b3b2b] font-medium"
                  >
                    <ArrowLeft className="h-4 w-4 mr-2" /> Continue Shopping
                  </Link>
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
