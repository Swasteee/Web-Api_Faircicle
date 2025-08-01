import { Eye, Package, ShoppingBag, TrendingUp, Users } from "lucide-react";
import { useEffect, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { useAuth } from "../../contexts/AuthContext";
import { artisanService } from "../../services/api";
import { showToast } from "../../utils/toast";

export default function AdminDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [artisans, setArtisans] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalArtisans: 0,
    pendingArtisans: 0,
    totalProducts: 0,
    totalOrders: 0,
    monthlyRevenue: 0,
  });

  useEffect(() => {
    if (user?.role !== "admin") {
      window.location.href = "/";
      return;
    }
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const artisansData = await artisanService.getAllArtisans();
      setArtisans(artisansData);

      // Calculate stats from real data
      const pendingCount = artisansData.filter((a) => !a.isApproved).length;
      setStats({
        totalUsers: 156, // This would come from a users API
        totalArtisans: artisansData.length,
        pendingArtisans: pendingCount,
        totalProducts: 342, // This would come from a products API
        totalOrders: 89, // This would come from an orders API
        monthlyRevenue: 12450, // This would come from a revenue API
      });
    } catch (error) {
      console.error("Error fetching admin data:", error);
      showToast.error("Failed to fetch dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const handleArtisanAction = async (
    artisanId,
    approved,
    rejectionReason = ""
  ) => {
    try {
      await artisanService.approveArtisan(artisanId, approved, rejectionReason);
      showToast.success(
        approved ? "Artisan approved successfully" : "Artisan rejected"
      );
      fetchData(); // Refresh the list
    } catch (error) {
      console.error("Error updating artisan status:", error);
      showToast.error("Failed to update artisan status");
    }
  };

  if (loading) {
    return (
      <DashboardLayout userRole="admin">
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
    <DashboardLayout userRole="admin">
      <div className="px-4 sm:px-6 lg:px-8">
        {/* Stats Overview */}
        <div className="mb-8">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Platform Overview
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
            <StatCard
              title="Total Users"
              value={stats.totalUsers}
              icon={Users}
              color="blue"
            />
            <StatCard
              title="Total Artisans"
              value={stats.totalArtisans}
              icon={Package}
              color="emerald"
            />
            <StatCard
              title="Pending Approvals"
              value={stats.pendingArtisans}
              icon={Users}
              color="yellow"
            />
            <StatCard
              title="Total Products"
              value={stats.totalProducts}
              icon={Package}
              color="purple"
            />
            <StatCard
              title="Total Orders"
              value={stats.totalOrders}
              icon={ShoppingBag}
              color="orange"
            />
            <StatCard
              title="Monthly Revenue"
              value={`$${stats.monthlyRevenue.toLocaleString()}`}
              icon={TrendingUp}
              color="green"
            />
          </div>
        </div>

        {/* Recent Artisan Applications */}
        <div className="bg-white shadow-sm rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">
                Recent Artisan Applications
              </h3>
              <span className="text-sm text-gray-500">
                {stats.pendingArtisans} pending approval
              </span>
            </div>
          </div>

          <div className="overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Artisan
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Shop Details
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Applied
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {artisans.slice(0, 10).map((artisan) => (
                  <tr key={artisan._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          {artisan.userId?.avatar ? (
                            <img
                              className="h-10 w-10 rounded-full object-cover"
                              src={`http://localhost:3000${artisan.userId.avatar}`}
                              alt={artisan.userId.fullName}
                            />
                          ) : (
                            <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center">
                              <span className="text-sm font-medium text-emerald-600">
                                {artisan.userId?.fullName
                                  ?.charAt(0)
                                  ?.toUpperCase()}
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {artisan.userId?.fullName}
                          </div>
                          <div className="text-sm text-gray-500">
                            {artisan.userId?.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        {artisan.shopName}
                      </div>
                      <div className="text-sm text-gray-500">
                        {artisan.location}
                      </div>
                      <div className="text-sm text-gray-500">
                        {artisan.specialty}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          artisan.isApproved
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {artisan.isApproved ? "Approved" : "Pending"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(artisan.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          className="text-emerald-600 hover:text-emerald-900"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {!artisan.isApproved && (
                          <>
                            <button
                              onClick={() =>
                                handleArtisanAction(artisan._id, true)
                              }
                              className="text-green-600 hover:text-green-900 px-2 py-1 text-xs bg-green-50 rounded"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => {
                                const reason = prompt(
                                  "Rejection reason (optional):"
                                );
                                handleArtisanAction(
                                  artisan._id,
                                  false,
                                  reason || ""
                                );
                              }}
                              className="text-red-600 hover:text-red-900 px-2 py-1 text-xs bg-red-50 rounded"
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {artisans.length === 0 && (
              <div className="text-center py-12">
                <Package className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">
                  No artisan applications
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Artisan applications will appear here for review.
                </p>
              </div>
            )}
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
