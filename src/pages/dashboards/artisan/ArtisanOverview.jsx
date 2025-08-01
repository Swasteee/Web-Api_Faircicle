import { DollarSign, ListChecks, Package, ShoppingCart } from "lucide-react";
import { useEffect, useState } from "react";
import {
  OrdersStatusPie,
  TopProductsBar,
} from "../../../components/dashboards/artisan/ArtisanCharts";
import ArtisanStatsCard from "../../../components/dashboards/artisan/ArtisanStatsCard";
import { orderService } from "../../../services/api";

export default function ArtisanOverview() {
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
      const res = await orderService.getArtisanAnalytics();
      setStats(res);
    } catch (err) {
      setError("Failed to load analytics");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow p-8">
      <h2 className="text-2xl font-bold text-[#4b3b2b] mb-4">
        Artisan Overview
      </h2>
      <p className="text-gray-600 mb-6">
        Welcome to your Artisan Dashboard. Manage your products, orders,
        analytics, and profile here.
      </p>

      {loading ? (
        <div className="text-gray-500">Loading analytics...</div>
      ) : error ? (
        <div className="text-red-500">{error}</div>
      ) : stats ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-8">
            <ArtisanStatsCard
              title="Total Sales"
              value={stats.totalSales ?? 0}
              icon={ShoppingCart}
              color="#4b3b2b"
            />
            <ArtisanStatsCard
              title="Total Orders"
              value={stats.totalOrders ?? 0}
              icon={ListChecks}
              color="#8d5524"
            />
            <ArtisanStatsCard
              title="Total Products"
              value={stats.totalProducts ?? 0}
              icon={Package}
              color="#b08d57"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-gray-50 rounded-xl p-6 shadow">
              <h3 className="font-semibold text-lg mb-4 text-[#4b3b2b]">
                Orders by Status
              </h3>
              <OrdersStatusPie statusCounts={stats.statusCounts || []} />
            </div>
            <div className="bg-gray-50 rounded-xl p-6 shadow">
              <h3 className="font-semibold text-lg mb-4 text-[#4b3b2b]">
                Top Products (by Sales)
              </h3>
              <TopProductsBar topProducts={stats.topProducts || []} />
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
