import { Loader, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { useCart } from "../../contexts/CartContext";

export default function AddToCartButton({
  productId,
  quantity = 1,
  disabled = false,
  size = "md",
  variant = "primary",
  fullWidth = false,
  showIcon = true,
  children,
  className = "",
  onSuccess,
  onError,
}) {
  const { addToCart } = useCart();
  const [loading, setLoading] = useState(false);

  const handleAddToCart = async () => {
    if (disabled || loading) return;

    setLoading(true);
    try {
      const result = await addToCart(productId, quantity);

      if (result.success) {
        onSuccess?.(result.data);
      } else {
        onError?.(result.error);
      }
    } catch (error) {
      onError?.(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Size classes
  const sizeClasses = {
    sm: "px-3 py-2 text-sm",
    md: "px-4 py-2 text-base",
    lg: "px-6 py-3 text-lg",
    xl: "px-8 py-4 text-xl",
  };

  // Variant classes
  const variantClasses = {
    primary: "bg-[#c17e30] text-white hover:bg-[#a66b26] border-[#c17e30]",
    secondary:
      "bg-white text-[#c17e30] border-[#c17e30] hover:bg-[#c17e30] hover:text-white",
    outline:
      "bg-transparent text-[#c17e30] border-[#c17e30] hover:bg-[#c17e30] hover:text-white",
  };

  const baseClasses =
    "inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 border-2 disabled:opacity-50 disabled:cursor-not-allowed";
  const widthClass = fullWidth ? "w-full" : "";

  const buttonClasses = `
    ${baseClasses}
    ${sizeClasses[size]}
    ${variantClasses[variant]}
    ${widthClass}
    ${className}
  `.trim();

  return (
    <button
      onClick={handleAddToCart}
      disabled={disabled || loading}
      className={buttonClasses}
    >
      {loading ? (
        <Loader className="h-4 w-4 animate-spin mr-2" />
      ) : (
        showIcon && <ShoppingCart className="h-4 w-4 mr-2" />
      )}
      {loading ? "Adding..." : children || "Add to Cart"}
    </button>
  );
}
