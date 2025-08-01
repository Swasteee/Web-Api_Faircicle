import { createContext, useContext, useEffect, useReducer } from "react";
import { cartService } from "../services/api";
import { showToast } from "../utils/toast";

const CartContext = createContext();

// Cart action types
const CART_ACTIONS = {
  SET_LOADING: "SET_LOADING",
  SET_CART: "SET_CART",
  SET_ERROR: "SET_ERROR",
  UPDATE_CART_COUNT: "UPDATE_CART_COUNT",
  CLEAR_CART_STATE: "CLEAR_CART_STATE",
};

// Initial cart state
const initialState = {
  cart: null,
  cartCount: 0,
  loading: false,
  error: null,
};

// Cart reducer
function cartReducer(state, action) {
  switch (action.type) {
    case CART_ACTIONS.SET_LOADING:
      return { ...state, loading: action.payload };

    case CART_ACTIONS.SET_CART:
      return {
        ...state,
        cart: action.payload,
        cartCount: action.payload?.totalItems || 0,
        loading: false,
        error: null,
      };

    case CART_ACTIONS.SET_ERROR:
      return { ...state, error: action.payload, loading: false };

    case CART_ACTIONS.UPDATE_CART_COUNT:
      return { ...state, cartCount: action.payload };

    case CART_ACTIONS.CLEAR_CART_STATE:
      return initialState;

    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  // Load cart on mount and when authentication changes
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      loadCart();
      loadCartCount();
    } else {
      dispatch({ type: CART_ACTIONS.CLEAR_CART_STATE });
    }

    // Listen for authentication changes
    const handleStorageChange = (e) => {
      if (e.key === "token") {
        if (e.newValue) {
          // User logged in
          loadCart();
          loadCartCount();
        } else {
          // User logged out
          dispatch({ type: CART_ACTIONS.CLEAR_CART_STATE });
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  // Load cart data
  const loadCart = async () => {
    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
      const response = await cartService.getCart();
      dispatch({ type: CART_ACTIONS.SET_CART, payload: response.cart });
    } catch (error) {
      console.error("Failed to load cart:", error);
      dispatch({
        type: CART_ACTIONS.SET_ERROR,
        payload: error.response?.data?.message || "Failed to load cart",
      });
    }
  };

  // Load cart count only
  const loadCartCount = async () => {
    try {
      const response = await cartService.getCartCount();
      console.log("Cart count response:", response); // Debug log
      dispatch({
        type: CART_ACTIONS.UPDATE_CART_COUNT,
        payload: response.totalItems,
      });
    } catch (error) {
      console.error("Failed to load cart count:", error);
    }
  };

  // Add item to cart
  const addToCart = async (productId, quantity = 1) => {
    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
      const response = await cartService.addToCart(productId, quantity);
      dispatch({ type: CART_ACTIONS.SET_CART, payload: response.cart });
      showToast.success(response.message || "Item added to cart");
      return { success: true, data: response };
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Failed to add item to cart";
      dispatch({ type: CART_ACTIONS.SET_ERROR, payload: errorMessage });
      showToast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // Update cart item quantity
  const updateCartItem = async (itemId, quantity) => {
    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
      const response = await cartService.updateCartItem(itemId, quantity);
      dispatch({ type: CART_ACTIONS.SET_CART, payload: response.cart });
      showToast.success(response.message || "Cart updated");
      return { success: true, data: response };
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Failed to update cart item";
      dispatch({ type: CART_ACTIONS.SET_ERROR, payload: errorMessage });
      showToast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // Remove item from cart
  const removeCartItem = async (itemId) => {
    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
      const response = await cartService.removeCartItem(itemId);
      dispatch({ type: CART_ACTIONS.SET_CART, payload: response.cart });
      showToast.success(response.message || "Item removed from cart");
      return { success: true, data: response };
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Failed to remove item from cart";
      dispatch({ type: CART_ACTIONS.SET_ERROR, payload: errorMessage });
      showToast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // Clear entire cart
  const clearCart = async () => {
    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
      const response = await cartService.clearCart();
      dispatch({ type: CART_ACTIONS.SET_CART, payload: response.cart });
      showToast.success(response.message || "Cart cleared");
      return { success: true, data: response };
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Failed to clear cart";
      dispatch({ type: CART_ACTIONS.SET_ERROR, payload: errorMessage });
      showToast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // Validate cart
  const validateCart = async () => {
    try {
      const response = await cartService.validateCart();
      if (!response.isValid && response.issues?.length > 0) {
        showToast.warning(
          `Cart has ${response.totalIssues} issue(s) that need attention`
        );
      }
      return { success: true, data: response };
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Failed to validate cart";
      showToast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // Clear cart state (for logout)
  const clearCartState = () => {
    dispatch({ type: CART_ACTIONS.CLEAR_CART_STATE });
  };

  const value = {
    // State
    cart: state.cart,
    cartCount: state.cartCount,
    loading: state.loading,
    error: state.error,

    // Actions
    loadCart,
    loadCartCount,
    addToCart,
    updateCartItem,
    removeCartItem,
    clearCart,
    validateCart,
    clearCartState,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}

export default CartContext;
