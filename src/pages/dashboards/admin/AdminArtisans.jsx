import { useEffect, useState } from "react";
import { artisanService } from "../../../services/api";
import { showToast } from "../../../utils/toast";

export default function AdminArtisans() {
  const [artisans, setArtisans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    fetchArtisans();
    // eslint-disable-next-line
  }, []);

  const fetchArtisans = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await artisanService.getAllArtisans();
      setArtisans(res.artisans || res || []);
    } catch (err) {
      setError("Failed to fetch artisans");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id, approve) => {
    setActionLoading(id + approve);
    try {
      await artisanService.approveArtisan(
        id,
        approve,
        approve ? "" : "Rejected by admin"
      );
      showToast.success(approve ? "Artisan approved" : "Artisan rejected");
      fetchArtisans();
    } catch (err) {
      showToast.error("Failed to update artisan status");
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (artisan) => {
    if (artisan.isApproved) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
          Approved
        </span>
      );
    } else if (artisan.rejectionReason) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
          Rejected
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
          Pending
        </span>
      );
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900">
          Artisans Management
        </h2>
        <p className="text-sm text-gray-600 mt-1">
          View and manage all registered artisans
        </p>
      </div>

      {/* Content */}
      <div className="p-6">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="flex items-center space-x-2 text-gray-500">
              <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
              <span>Loading artisans...</span>
            </div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="text-red-500 text-sm font-medium mb-2">Error</div>
              <div className="text-gray-600 text-sm">{error}</div>
              <button
                onClick={fetchArtisans}
                className="mt-3 px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-hidden">
            {artisans.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-400 text-sm">No artisans found</div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Shop
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Location
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {artisans.map((a) => (
                      <tr key={a._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-4 text-sm font-medium text-gray-900">
                          {a.fullName || a.shopName || "—"}
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600">
                          {a.shopName || "—"}
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600">
                          {a.location || "—"}
                        </td>
                        <td className="px-4 py-4 text-sm">
                          {getStatusBadge(a)}
                        </td>
                        <td className="px-4 py-4 text-sm">
                          {a.isApproved ? (
                            <span className="text-gray-400 text-xs">No actions needed</span>
                          ) : (
                            <div className="flex space-x-2">
                              <button
                                className="px-3 py-1.5 bg-green-600 text-white text-xs font-medium rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                disabled={actionLoading === a._id + true}
                                onClick={() => handleApprove(a._id, true)}
                              >
                                {actionLoading === a._id + true
                                  ? "Approving..."
                                  : "Approve"}
                              </button>
                              <button
                                className="px-3 py-1.5 bg-red-600 text-white text-xs font-medium rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                disabled={actionLoading === a._id + false}
                                onClick={() => handleApprove(a._id, false)}
                              >
                                {actionLoading === a._id + false
                                  ? "Rejecting..."
                                  : "Reject"}
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}