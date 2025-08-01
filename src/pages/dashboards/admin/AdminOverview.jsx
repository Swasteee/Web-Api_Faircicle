import { useEffect, useState } from "react";
import {
  AdminOrdersStatusPie,
  AdminTopArtisansBar,
  AdminTopProductsBar,
} from "../../../components/dashboards/admin/AdminCharts";
import { artisanService } from "../../../services/api";

export default function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStats();
    // eslint-disable-next-line
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await artisanService.getAdminAnalytics();
      setStats(res);
    } catch (err) {
      setError("Failed to load analytics");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow p-8">
      <h2 className="text-2xl font-bold text-[#4b3b2b] mb-4">Admin Overview</h2>
      <p className="text-gray-600 mb-6">
        Welcome to the Admin Dashboard. Here you can manage users, artisans,
        products, orders, analytics, and platform settings.
      </p>

      {loading ? (
        <div className="text-gray-500">Loading analytics...</div>
      ) : error ? (
        <div className="text-red-500">{error}</div>
      ) : stats ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <div className="text-lg font-semibold text-gray-700">
                Total Sales
              </div>
              <div className="text-2xl font-bold text-[#4b3b2b]">
                {stats.totalSales ?? 0}
              </div>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <div className="text-lg font-semibold text-gray-700">
                Total Orders
              </div>
              <div className="text-2xl font-bold text-[#8d5524]">
                {stats.totalOrders ?? 0}
              </div>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <div className="text-lg font-semibold text-gray-700">
                Total Buyers
              </div>
              <div className="text-2xl font-bold text-[#388e3c]">
                {stats.totalBuyers ?? 0}
              </div>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <div className="text-lg font-semibold text-gray-700">
                Total Artisans
              </div>
              <div className="text-2xl font-bold text-[#1976d2]">
                {stats.totalArtisans ?? 0}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-gray-50 rounded-xl p-6 shadow">
              <h3 className="font-semibold text-lg mb-4 text-[#4b3b2b]">
                Orders by Status
              </h3>
              <AdminOrdersStatusPie statusCounts={stats.statusCounts || []} />
            </div>
            <div className="bg-gray-50 rounded-xl p-6 shadow">
              <h3 className="font-semibold text-lg mb-4 text-[#4b3b2b]">
                Top Artisans (by Sales)
              </h3>
              <AdminTopArtisansBar topArtisans={stats.topArtisans || []} />
            </div>
            <div className="bg-gray-50 rounded-xl p-6 shadow md:col-span-2">
              <h3 className="font-semibold text-lg mb-4 text-[#4b3b2b]">
                Top Products (by Sales)
              </h3>
              <AdminTopProductsBar topProducts={stats.topProducts || []} />
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
