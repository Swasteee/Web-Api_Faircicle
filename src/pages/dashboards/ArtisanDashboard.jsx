import {
  DollarSign,
  Edit,
  Package,
  Plus,
  ShoppingBag,
  Star,
  TrendingUp,
} from "lucide-react";
import { useEffect, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { useAuth } from "../../contexts/AuthContext";
import { artisanService } from "../../services/api";
import { showToast } from "../../utils/toast";

export default function ArtisanDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [artisanProfile, setArtisanProfile] = useState(null);
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    completedOrders: 0,
    averageRating: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [topProducts, setTopProducts] = useState([]);

  useEffect(() => {
    if (user?.role !== "artisan") {
      window.location.href = "/";
      return;
    }
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      // Fetch artisan profile
      const profile = await artisanService.getProfile();
      setArtisanProfile(profile);

      // Mock data for now - these would come from actual API endpoints
      setStats({
        totalProducts: 12,
        totalOrders: 45,
        totalRevenue: 2850,
        pendingOrders: 3,
        completedOrders: 42,
        averageRating: 4.8,
      });

      // Mock recent orders
      setRecentOrders([
        {
          id: "1",
          customer: "Sarah Johnson",
          product: "Handwoven Basket",
          amount: 85,
          status: "pending",
          date: "2024-01-15",
        },
        {
          id: "2",
          customer: "Mike Chen",
          product: "Ceramic Vase",
          amount: 120,
          status: "completed",
          date: "2024-01-14",
        },
        {
          id: "3",
          customer: "Emma Wilson",
          product: "Wooden Bowl Set",
          amount: 65,
          status: "shipped",
          date: "2024-01-13",
        },
      ]);

      // Mock top products
      setTopProducts([
        {
          id: "1",
          name: "Handwoven Basket",
          image: "/api/placeholder/100/100",
          sales: 15,
          revenue: 1275,
          rating: 4.9,
        },
        {
          id: "2",
          name: "Ceramic Vase Collection",
          image: "/api/placeholder/100/100",
          sales: 8,
          revenue: 960,
          rating: 4.7,
        },
        {
          id: "3",
          name: "Wooden Bowl Set",
          image: "/api/placeholder/100/100",
          sales: 12,
          revenue: 780,
          rating: 4.8,
        },
      ]);
    } catch (error) {
      console.error("Error fetching artisan data:", error);
      showToast.error("Failed to fetch dashboard data");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout userRole="artisan">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
            <p className="mt-2 text-gray-600">Loading dashboard...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userRole="artisan">
      <div className="px-4 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">
                  Welcome back, {artisanProfile?.shopName || user?.fullName}!
                </h2>
                <p className="mt-1 text-emerald-100">
                  {artisanProfile?.isApproved
                    ? "Your shop is active and ready for orders"
                    : "Your shop is pending approval"}
                </p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold">${stats.totalRevenue}</div>
                <div className="text-emerald-100">Total Revenue</div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="mb-8">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Shop Overview
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
            <StatCard
              title="Products"
              value={stats.totalProducts}
              icon={Package}
              color="blue"
            />
            <StatCard
              title="Total Orders"
              value={stats.totalOrders}
              icon={ShoppingBag}
              color="emerald"
            />
            <StatCard
              title="Pending Orders"
              value={stats.pendingOrders}
              icon={Package}
              color="yellow"
            />
            <StatCard
              title="Completed Orders"
              value={stats.completedOrders}
              icon={ShoppingBag}
              color="green"
            />
            <StatCard
              title="Total Revenue"
              value={`$${stats.totalRevenue}`}
              icon={DollarSign}
              color="purple"
            />
            <StatCard
              title="Average Rating"
              value={stats.averageRating}
              icon={Star}
              color="orange"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Orders */}
          <div className="bg-white shadow-sm rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">
                  Recent Orders
                </h3>
                <button className="text-emerald-600 hover:text-emerald-700 text-sm font-medium">
                  View all
                </button>
              </div>
            </div>

            <div className="divide-y divide-gray-200">
              {recentOrders.map((order) => (
                <div key={order.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-medium text-gray-900">
                          {order.product}
                        </h4>
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            order.status === "completed"
                              ? "bg-green-100 text-green-800"
                              : order.status === "shipped"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500">{order.customer}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-sm text-gray-500">
                          {new Date(order.date).toLocaleDateString()}
                        </span>
                        <span className="text-sm font-medium text-gray-900">
                          ${order.amount}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {recentOrders.length === 0 && (
              <div className="text-center py-12">
                <ShoppingBag className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">
                  No orders yet
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Orders will appear here when customers purchase your products.
                </p>
              </div>
            )}
          </div>

          {/* Top Products */}
          <div className="bg-white shadow-sm rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">
                  Top Products
                </h3>
                <a
                  href="/dashboard/artisan/products"
                  className="text-amber-600 hover:text-amber-700 text-sm font-medium"
                >
                  Manage products
                </a>
              </div>
            </div>

            <div className="divide-y divide-gray-200">
              {topProducts.map((product) => (
                <div key={product.id} className="px-6 py-4">
                  <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                      <div className="h-16 w-16 bg-gray-200 rounded-lg flex items-center justify-center">
                        <Package className="h-8 w-8 text-gray-400" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-gray-900 truncate">
                        {product.name}
                      </h4>
                      <div className="flex items-center mt-1">
                        <Star className="h-4 w-4 text-yellow-400 fill-current" />
                        <span className="text-sm text-gray-500 ml-1">
                          {product.rating}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-sm text-gray-500">
                          {product.sales} sold
                        </span>
                        <span className="text-sm font-medium text-gray-900">
                          ${product.revenue}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {topProducts.length === 0 && (
              <div className="text-center py-12">
                <Package className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">
                  No products yet
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Add your first product to start selling.
                </p>
                <button className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-emerald-600 hover:bg-emerald-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Product
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <QuickActionCard
              title="Add Product"
              description="List a new product in your shop"
              icon={Plus}
              action={() => console.log("Add product")}
            />
            <QuickActionCard
              title="View Orders"
              description="Manage your pending orders"
              icon={ShoppingBag}
              action={() => console.log("View orders")}
            />
            <QuickActionCard
              title="Update Profile"
              description="Edit your shop information"
              icon={Edit}
              action={() => console.log("Update profile")}
            />
            <QuickActionCard
              title="View Analytics"
              description="Check your sales performance"
              icon={TrendingUp}
              action={() => console.log("View analytics")}
            />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function StatCard({ title, value, icon: Icon, color }) {
  const colorClasses = {
    blue: "bg-blue-500",
    emerald: "bg-emerald-500",
    yellow: "bg-yellow-500",
    purple: "bg-purple-500",
    orange: "bg-orange-500",
    green: "bg-green-500",
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
      <div className="flex items-center">
        <div className={`flex-shrink-0 p-3 rounded-md ${colorClasses[color]}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        <div className="ml-4 flex-1">
          <div className="text-sm font-medium text-gray-500">{title}</div>
          <div className="text-2xl font-semibold text-gray-900">{value}</div>
        </div>
      </div>
    </div>
  );
}

function QuickActionCard({ title, description, icon: Icon, action }) {
  return (
    <button
      onClick={action}
      className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow text-left"
    >
      <div className="flex items-center mb-3">
        <Icon className="h-6 w-6 text-emerald-600" />
        <h4 className="ml-3 text-sm font-medium text-gray-900">{title}</h4>
      </div>
      <p className="text-sm text-gray-500">{description}</p>
    </button>
  );
}
