import {
  Heart,
  Home,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  User,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export default function DashboardLayout({ children, userRole }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const adminNavigation = [
    { name: "Overview", href: "/dashboard/admin", icon: Home },
    { name: "Users", href: "/dashboard/admin/users", icon: Users },
    { name: "Artisans", href: "/dashboard/admin/artisans", icon: Package },
    { name: "Products", href: "/dashboard/admin/products", icon: ShoppingBag },
  ];

  const artisanNavigation = [
    { name: "Overview", href: "/dashboard/artisan", icon: Home },
    { name: "Products", href: "/dashboard/artisan/products", icon: Package },
    { name: "Orders", href: "/dashboard/artisan/orders", icon: ShoppingBag },
    { name: "Profile", href: "/dashboard/artisan/profile", icon: User },
  ];

  const buyerNavigation = [
    { name: "Overview", href: "/dashboard/buyer", icon: Home },
    { name: "Orders", href: "/dashboard/buyer/orders", icon: ShoppingBag },
    { name: "Wishlist", href: "/dashboard/buyer/wishlist", icon: Heart },
    { name: "Addresses", href: "/dashboard/buyer/addresses", icon: Settings },
    { name: "Profile", href: "/dashboard/buyer/profile", icon: User },
  ];

  const getNavigation = () => {
    switch (userRole) {
      case "admin":
        return adminNavigation;
      case "artisan":
        return artisanNavigation;
      case "buyer":
        return buyerNavigation;
      default:
        return [];
    }
  };

  const navigation = getNavigation();

  const getRoleTitle = () => {
    switch (userRole) {
      case "admin":
        return "Admin Dashboard";
      case "artisan":
        return "Artisan Dashboard";
      case "buyer":
        return "My Account";
      default:
        return "Dashboard";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75" />
        </div>
      )}

      {/* Mobile sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:hidden ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200">
          <Link to="/" className="flex items-center">
            <span className="text-xl font-bold text-gray-900">Fair Circle</span>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <SidebarContent navigation={navigation} userRole={userRole} />
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0">
        <div className="flex flex-col flex-grow pt-5 bg-white border-r border-gray-200 shadow-sm">
          <div className="flex items-center flex-shrink-0 px-4">
            <Link to="/" className="flex items-center">
              <img
                src="/src/assets/logo.png"
                alt="Fair Circle"
                className="h-12 w-12"
              />
            </Link>
          </div>
          <div className="mt-8 flex-grow flex flex-col">
            <SidebarContent navigation={navigation} userRole={userRole} />
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        {/* Top navigation */}
        <div className="sticky top-0 z-10 flex-shrink-0 flex h-16 bg-white shadow-sm border-b border-gray-200">
          <button
            onClick={() => setSidebarOpen(true)}
            className="px-4 border-r border-gray-200 text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-emerald-500 lg:hidden"
          >
            <Menu className="h-6 w-6" />
          </button>
          <div className="flex-1 px-4 flex justify-between items-center">
            <div className="flex-1">
              <h1 className="text-2xl font-semibold text-gray-900">
                {getRoleTitle()}
              </h1>
            </div>
            <div className="ml-4 flex items-center md:ml-6 space-x-4">
              {/* Profile dropdown */}
              <div className="ml-3 relative">
                <div className="flex items-center space-x-3">
                  {user?.avatar ? (
                    <img
                      className="h-8 w-8 rounded-full object-cover"
                      src={`http://localhost:3000${user.avatar}`}
                      alt={user.fullName}
                    />
                  ) : (
                    <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center">
                      <User className="h-4 w-4 text-emerald-600" />
                    </div>
                  )}
                  <div className="hidden md:block">
                    <div className="text-sm font-medium text-gray-700">
                      {user?.fullName}
                    </div>
                    <div className="text-xs text-gray-500 capitalize">
                      {user?.role}
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-1 rounded-full text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
                    title="Logout"
                  >
                    <LogOut className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="py-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

function SidebarContent({ navigation, userRole }) {
  const location = useLocation();

  return (
    <nav className="mt-5 flex-1 px-2 space-y-1">
      {navigation.map((item) => {
        const isActive = location.pathname === item.href;
        return (
          <Link
            key={item.name}
            to={item.href}
            className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors ${
              isActive
                ? "bg-emerald-100 text-emerald-900 border-r-2 border-emerald-500"
                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
            }`}
          >
            <item.icon
              className={`mr-3 flex-shrink-0 h-5 w-5 ${
                isActive
                  ? "text-emerald-500"
                  : "text-gray-400 group-hover:text-gray-500"
              }`}
            />
            {item.name}
          </Link>
        );
      })}
    </nav>
  );
}
