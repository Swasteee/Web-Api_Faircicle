import { Clock, CreditCard, Heart, MapPin, Package, ShoppingBag, Star, TrendingUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import { showToast } from '../../utils/toast';

export default function BuyerDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    totalSpent: 0,
    wishlistItems: 0,
    favoriteArtisans: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [recommendedProducts, setRecommendedProducts] = useState([]);

  useEffect(() => {
    if (user?.role !== 'buyer') {
      window.location.href = '/';
      return;
    }
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      // Mock data for now - these would come from actual API endpoints
      setStats({
        totalOrders: 23,
        pendingOrders: 2,
        completedOrders: 21,
        totalSpent: 1850,
        wishlistItems: 8,
        favoriteArtisans: 5
      });

      // Mock recent orders
      setRecentOrders([
        {
          id: '1',
          artisan: 'Sarah\'s Crafts',
          product: 'Handwoven Basket',
          amount: 85,
          status: 'shipped',
          date: '2024-01-15',
          tracking: 'TRK123456',
          image: '/api/placeholder/60/60'
        },
        {
          id: '2',
          artisan: 'Mike\'s Pottery',
          product: 'Ceramic Vase Set',
          amount: 120,
          status: 'delivered',
          date: '2024-01-12',
          image: '/api/placeholder/60/60'
        },
        {
          id: '3',
          artisan: 'Emma\'s Woodwork',
          product: 'Wooden Bowl Collection',
          amount: 65,
          status: 'processing',
          date: '2024-01-14',
          image: '/api/placeholder/60/60'
        }
      ]);

      // Mock wishlist
      setWishlistItems([
        {
          id: '1',
          name: 'Hand-painted Tiles',
          artisan: 'Maria\'s Art',
          price: 45,
          rating: 4.8,
          image: '/api/placeholder/80/80'
        },
        {
          id: '2',
          name: 'Leather Wallet',
          artisan: 'John\'s Leather',
          price: 35,
          rating: 4.9,
          image: '/api/placeholder/80/80'
        },
        {
          id: '3',
          name: 'Silver Jewelry Set',
          artisan: 'Ana\'s Jewelry',
          price: 95,
          rating: 4.7,
          image: '/api/placeholder/80/80'
        }
      ]);

      // Mock recommendations
      setRecommendedProducts([
        {
          id: '1',
          name: 'Handmade Scarf',
          artisan: 'Lisa\'s Textiles',
          price: 28,
          rating: 4.6,
          image: '/api/placeholder/80/80'
        },
        {
          id: '2',
          name: 'Ceramic Mug Set',
          artisan: 'David\'s Pottery',
          price: 42,
          rating: 4.8,
          image: '/api/placeholder/80/80'
        },
        {
          id: '3',
          name: 'Wooden Cutting Board',
          artisan: 'Tom\'s Woodwork',
          price: 55,
          rating: 4.9,
          image: '/api/placeholder/80/80'
        }
      ]);

    } catch (error) {
      console.error('Error fetching buyer data:', error);
      showToast.error('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout userRole="buyer">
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
    <DashboardLayout userRole="buyer">
      <div className="px-4 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Welcome back, {user?.fullName}!</h2>
                <p className="mt-1 text-blue-100">
                  Discover unique handcrafted products from talented artisans
                </p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold">${stats.totalSpent}</div>
                <div className="text-blue-100">Total Spent</div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="mb-8">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Shopping Overview</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
            <StatCard
              title="Total Orders"
              value={stats.totalOrders}
              icon={ShoppingBag}
              color="blue"
            />
            <StatCard
              title="Pending Orders"
              value={stats.pendingOrders}
              icon={Clock}
              color="yellow"
            />
            <StatCard
              title="Completed Orders"
              value={stats.completedOrders}
              icon={Package}
              color="green"
            />
            <StatCard
              title="Total Spent"
              value={`$${stats.totalSpent}`}
              icon={CreditCard}
              color="purple"
            />
            <StatCard
              title="Wishlist Items"
              value={stats.wishlistItems}
              icon={Heart}
              color="red"
            />
            <StatCard
              title="Favorite Artisans"
              value={stats.favoriteArtisans}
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
                <h3 className="text-lg font-medium text-gray-900">Recent Orders</h3>
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  View all orders
                </button>
              </div>
            </div>
            
            <div className="divide-y divide-gray-200">
              {recentOrders.map((order) => (
                <div key={order.id} className="px-6 py-4">
                  <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                      <div className="h-16 w-16 bg-gray-200 rounded-lg flex items-center justify-center">
                        <Package className="h-8 w-8 text-gray-400" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-medium text-gray-900 truncate">{order.product}</h4>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                          order.status === 'shipped' ? 'bg-blue-100 text-blue-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500">{order.artisan}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-sm text-gray-500">{new Date(order.date).toLocaleDateString()}</span>
                        <span className="text-sm font-medium text-gray-900">${order.amount}</span>
                      </div>
                      {order.tracking && (
                        <p className="text-xs text-blue-600 mt-1">Tracking: {order.tracking}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {recentOrders.length === 0 && (
              <div className="text-center py-12">
                <ShoppingBag className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No orders yet</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Start shopping to see your orders here.
                </p>
              </div>
            )}
          </div>

          {/* Wishlist */}
          <div className="bg-white shadow-sm rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Your Wishlist</h3>
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  View all
                </button>
              </div>
            </div>
            
            <div className="divide-y divide-gray-200">
              {wishlistItems.map((item) => (
                <div key={item.id} className="px-6 py-4">
                  <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                      <div className="h-16 w-16 bg-gray-200 rounded-lg flex items-center justify-center">
                        <Heart className="h-8 w-8 text-gray-400" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-gray-900 truncate">{item.name}</h4>
                      <p className="text-sm text-gray-500">{item.artisan}</p>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center">
                          <Star className="h-4 w-4 text-yellow-400 fill-current" />
                          <span className="text-sm text-gray-500 ml-1">{item.rating}</span>
                        </div>
                        <span className="text-sm font-medium text-gray-900">${item.price}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {wishlistItems.length === 0 && (
              <div className="text-center py-12">
                <Heart className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No wishlist items</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Save products you love to see them here.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Recommended Products */}
        <div className="mt-8">
          <div className="bg-white shadow-sm rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Recommended for You</h3>
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  View all products
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {recommendedProducts.map((product) => (
                  <div key={product.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="h-32 w-full bg-gray-200 rounded-lg mb-3 flex items-center justify-center">
                      <Package className="h-12 w-12 text-gray-400" />
                    </div>
                    <h4 className="text-sm font-medium text-gray-900 mb-1">{product.name}</h4>
                    <p className="text-sm text-gray-500 mb-2">{product.artisan}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <Star className="h-4 w-4 text-yellow-400 fill-current" />
                        <span className="text-sm text-gray-500 ml-1">{product.rating}</span>
                      </div>
                      <span className="text-sm font-medium text-gray-900">${product.price}</span>
                    </div>
                    <button className="w-full mt-3 bg-blue-600 text-white text-sm py-2 px-4 rounded-md hover:bg-blue-700 transition-colors">
                      Add to Cart
                    </button>
                  </div>
                ))}
              </div>
              
              {recommendedProducts.length === 0 && (
                <div className="text-center py-12">
                  <TrendingUp className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No recommendations yet</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Shop more to get personalized recommendations.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <QuickActionCard
              title="Browse Shop"
              description="Discover new artisan products"
              icon={ShoppingBag}
              action={() => console.log('Browse shop')}
            />
            <QuickActionCard
              title="Track Orders"
              description="Check your order status"
              icon={Package}
              action={() => console.log('Track orders')}
            />
            <QuickActionCard
              title="Update Profile"
              description="Edit your account information"
              icon={MapPin}
              action={() => console.log('Update profile')}
            />
            <QuickActionCard
              title="Contact Support"
              description="Get help with your orders"
              icon={Heart}
              action={() => console.log('Contact support')}
            />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function StatCard({ title, value, icon: Icon, color }) {
  const colorClasses = {
    blue: 'bg-blue-500',
    yellow: 'bg-yellow-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    red: 'bg-red-500',
    orange: 'bg-orange-500',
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
        <Icon className="h-6 w-6 text-blue-600" />
        <h4 className="ml-3 text-sm font-medium text-gray-900">{title}</h4>
      </div>
      <p className="text-sm text-gray-500">{description}</p>
    </button>
  );
}
