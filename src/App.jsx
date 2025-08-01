import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Toaster } from "sonner";
import "./App.css";
import { AuthProvider } from "./contexts/AuthContext";
import { CartProvider } from "./contexts/CartContext";

// Import pages
import AboutPage from "./pages/AboutPage";
import ArtisanProfilePage from "./pages/ArtisanProfilePage";
import ArtisansPage from "./pages/ArtisansPage";
import CartPage from "./pages/CartPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import NotFoundPage from "./pages/NotFoundPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import ProfilePage from "./pages/ProfilePage";
import RegisterPage from "./pages/RegisterPage";
import ShopPage from "./pages/ShopPage";

// Import dashboards
import DashboardLayout from "./components/layout/DashboardLayout";
import BuyerDashboard from "./pages/dashboards/BuyerDashboard";

// Admin dashboard pages
import AdminArtisans from "./pages/dashboards/admin/AdminArtisans";
import AdminOrders from "./pages/dashboards/admin/AdminOrders";
import AdminOverview from "./pages/dashboards/admin/AdminOverview";
import AdminProductDetail from "./pages/dashboards/admin/AdminProductDetail";
import AdminProducts from "./pages/dashboards/admin/AdminProducts";
import AdminUsers from "./pages/dashboards/admin/AdminUsers";

// Artisan dashboard pages
import ArtisanOrders from "./pages/dashboards/artisan/ArtisanOrders";
import ArtisanOverview from "./pages/dashboards/artisan/ArtisanOverview";
import ArtisanProductForm from "./pages/dashboards/artisan/ArtisanProductForm";
import ArtisanProducts from "./pages/dashboards/artisan/ArtisanProducts";
import ArtisanProfile from "./pages/dashboards/artisan/ArtisanProfile";

// Import admin pages
// ...existing code...

// Import artisan pages
import ArtisanProfileEdit from "./pages/artisan/ArtisanProfileEdit";
import ArtisanProfileSetup from "./pages/artisan/ArtisanProfileSetup";
import ArtisanWelcome from "./pages/artisan/ArtisanWelcome";
// ...existing code...

// Import order and payment pages
import CheckoutPage from "./pages/CheckoutPage";
import OrdersPage from "./pages/OrdersPage";
import PaymentSuccessPage from "./pages/PaymentSuccessPage";

// Create router with nested dashboard routes
const router = createBrowserRouter([
  { path: "/", element: <LandingPage /> },
  { path: "/products", element: <ShopPage /> },
  { path: "/shop", element: <ShopPage /> },
  { path: "/shop/product/:id", element: <ProductDetailPage /> },
  { path: "/shop/category/:category", element: <ShopPage /> },
  { path: "/artisans", element: <ArtisansPage /> },
  { path: "/artisans/:id", element: <ArtisanProfilePage /> },
  { path: "/cart", element: <CartPage /> },
  { path: "/checkout", element: <CheckoutPage /> },
  { path: "/orders", element: <OrdersPage /> },
  { path: "/payment/success", element: <PaymentSuccessPage /> },
  { path: "/contacts", element: <AboutPage /> },
  { path: "/about", element: <AboutPage /> },
  { path: "/login", element: <LoginPage /> },
  { path: "/register", element: <RegisterPage /> },
  { path: "/forgot-password", element: <ForgotPasswordPage /> },
  { path: "/profile", element: <ProfilePage /> },

  // Admin dashboard nested routes
  {
    path: "/dashboard/admin",
    element: <DashboardLayout userRole="admin" />, // Sidebar + header
    children: [
      { index: true, element: <AdminOverview /> },
      { path: "users", element: <AdminUsers /> },
      { path: "artisans", element: <AdminArtisans /> },
      { path: "products", element: <AdminProducts /> },
      { path: "products/:productId", element: <AdminProductDetail /> },
      { path: "orders", element: <AdminOrders /> },
    ],
  },

  // Artisan dashboard nested routes
  {
    path: "/dashboard/artisan",
    element: <DashboardLayout userRole="artisan" />, // Sidebar + header
    children: [
      { index: true, element: <ArtisanOverview /> },
      { path: "products", element: <ArtisanProducts /> },
      { path: "products/new", element: <ArtisanProductForm /> },
      { path: "products/:productId/edit", element: <ArtisanProductForm /> },
      { path: "orders", element: <ArtisanOrders /> },
      { path: "profile", element: <ArtisanProfile /> },
    ],
  },

  // Buyer dashboard (not nested here, but can be refactored similarly)
  { path: "/dashboard/buyer", element: <BuyerDashboard /> },

  // Artisan onboarding routes
  { path: "/artisan/welcome", element: <ArtisanWelcome /> },
  { path: "/artisan/profile/setup", element: <ArtisanProfileSetup /> },
  { path: "/artisan/profile/edit", element: <ArtisanProfileEdit /> },

  // 404
  { path: "*", element: <NotFoundPage /> },
]);

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <RouterProvider router={router} />
        <Toaster position="top-center" richColors />
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
