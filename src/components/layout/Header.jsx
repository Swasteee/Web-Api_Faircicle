import { LogOut, Menu, ShoppingCart, User, X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useCart } from "../../contexts/CartContext";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const { user, logout, isAuthenticated } = useAuth();
  const { cartCount } = useCart();

  
  console.log("Header cartCount:", cartCount);

  const handleLogout = () => {
    logout();
    setIsUserMenuOpen(false);
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="container mx-auto px-10 py-6 flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold">
          <img
            src="src/assets/logo.png" 
            alt="Fair Circle Logo"
            className="h-14 w-auto"
          />
        </Link>
        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8 text-xl">
          <Link
            to="/"
            className="font-medium hover:text-gray-600 hover:underline transition-colors"
          >
            Home
          </Link>
          <Link
            to="/products"
            className="font-medium hover:text-gray-600 hover:underline transition-colors"
          >
            Products
          </Link>
          <Link
            to="/artisans"
            className="font-medium hover:text-gray-600 hover:underline transition-colors"
          >
            Artisans
          </Link>
          <Link
            to="/contacts"
            className="font-medium hover:text-gray-600 hover:underline transition-colors"
          >
            Contacts
          </Link>
        </nav>

        <div className="hidden md:flex items-center gap-6">
          <Link to="/cart" className="p-1 relative">
            <ShoppingCart className="h-8 w-8" />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-[#c17e30] text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="relative">
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center gap-2 p-1"
              >
                {user?.avatar ? (
                  <img
                    src={`http://localhost:3000/api/images/${user.avatar}`}
                    alt={user.fullName}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                ) : (
                  <User className="h-5 w-5" />
                )}
                <span className="text-sm font-medium">{user?.fullName}</span>
              </button>

              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 border">
                  {user?.role === "buyer" && (
                    <Link
                      to="/orders"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      My Orders
                    </Link>
                  )}

                  {user?.role === "artisan" && (
                    <Link
                      to="/dashboard/artisan"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      Artisan Dashboard
                    </Link>
                  )}
                  {user?.role === "admin" && (
                    <Link
                      to="/dashboard/admin"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      Admin Dashboard
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link
                to="/login"
                className="text-sm font-medium text-gray-700 hover:text-gray-900"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 bg-yellow-800 text-white text-sm font-medium rounded-md hover:bg-yellow-700 transition-colors"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          className="md:hidden"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </button>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="md:hidden px-4 py-3 shadow-lg bg-white">
          <nav className="flex flex-col gap-3">
            <Link
              to="/"
              className="py-2 font-medium hover:text-gray-600 transition-colors"
              onClick={() => setIsMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              to="/products"
              className="py-2 font-medium hover:text-gray-600 transition-colors"
              onClick={() => setIsMenuOpen(false)}
            >
              Products
            </Link>
            <Link
              to="/artisans"
              className="py-2 font-medium hover:text-gray-600 transition-colors"
              onClick={() => setIsMenuOpen(false)}
            >
              Artisans
            </Link>
            <Link
              to="/contacts"
              className="py-2 font-medium hover:text-gray-600 transition-colors"
              onClick={() => setIsMenuOpen(false)}
            >
              Contacts
            </Link>
            <Link
              to="/cart"
              className="py-2 font-medium hover:text-gray-600 transition-colors flex items-center"
              onClick={() => setIsMenuOpen(false)}
            >
              Cart
              {cartCount > 0 && (
                <span className="ml-2 bg-[#c17e30] text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  className="py-2 font-medium hover:text-gray-600 transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Profile
                </Link>
                {user?.role === "buyer" && (
                  <Link
                    to="/dashboard/buyer"
                    className="py-2 font-medium hover:text-gray-600 transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    My Dashboard
                  </Link>
                )}
                {user?.role === "artisan" && (
                  <Link
                    to="/dashboard/artisan"
                    className="py-2 font-medium hover:text-gray-600 transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Artisan Dashboard
                  </Link>
                )}
                {user?.role === "admin" && (
                  <Link
                    to="/dashboard/admin"
                    className="py-2 font-medium hover:text-gray-600 transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Admin Dashboard
                  </Link>
                )}
                <button
                  onClick={() => {
                    handleLogout();
                    setIsMenuOpen(false);
                  }}
                  className="py-2 font-medium hover:text-gray-600 transition-colors text-left"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="py-2 font-medium hover:text-gray-600 transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="py-2 font-medium hover:text-gray-600 transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Sign Up
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
