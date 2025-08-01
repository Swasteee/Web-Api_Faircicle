import { AnimatePresence, motion } from "framer-motion";
import { Eye, Filter, Loader, MapPin, Search, Tag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Footer from "../components/layout/Footer";
import Header from "../components/layout/Header";
import { productService } from "../services/api";

export default function ShopPage() {
  const { category } = useParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(
    category || "All Categories"
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const categories = [
    "All Categories",
    "Textiles",
    "Pottery",
    "Jewelry",
    "Wood Crafts",
    "Metal Works",
    "Paintings",
    "Sculptures",
    "Home Decor",
    "Bags & Accessories",
    "Traditional Wear",
    "Other",
  ];

  useEffect(() => {
    if (category) {
      setSelectedCategory(category);
    }
  }, [category]);

  useEffect(() => {
    fetchProducts();
  }, [currentPage, selectedCategory]);

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        page: currentPage,
        limit: 12,
        search: search || undefined,
        category:
          selectedCategory === "All Categories" ? undefined : selectedCategory,
        status: "active",
      };

      const data = await productService.getAllProducts(params);
      setProducts(data.products || []);

      if (data.pagination) {
        setTotalPages(data.pagination.totalPages);
      }
    } catch (err) {
      console.error("Error fetching products:", err);
      setError("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1); // Reset page
    fetchProducts();
  };

  const calculateDiscount = (original, discounted) => {
    return Math.round(((original - discounted) / original) * 100);
  };

  // Animation variants
  const filtersVariants = {
    hidden: { height: 0, opacity: 0, overflow: "hidden" },
    visible: { height: "auto", opacity: 1 },
  };

  const productVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", stiffness: 120, damping: 20 },
    },
    hover: {
      y: -8,
      boxShadow:
        "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
      transition: { type: "spring", stiffness: 300, damping: 25 },
    },
  };

  return (
    <div
      className="flex flex-col min-h-screen"
      style={{ backgroundColor: "#f9f5ef" }}
    >
      <Header />
      <main className="flex-grow py-12">
        <div className="container mx-auto px-4 md:px-8 max-w-7xl">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h1
              className="text-4xl md:text-5xl font-bold mb-4"
              style={{ color: "#4b3b2b" }}
            >
               FairCircle Shop
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Discover unique handcrafted treasures from talented artisans
              around Nepal!
            </p>
          </div>

          {/* Top bar with results count and filters toggle */}
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">
                {products.length} product{products.length !== 1 ? "s" : ""}{" "}
                found
              </span>
              {selectedCategory !== "All Categories" && (
                <span
                  className="px-3 py-1 text-sm rounded-full text-white font-medium"
                  style={{ backgroundColor: "#c17e30" }}
                >
                  {selectedCategory}
                </span>
              )}
            </div>
            <button
              className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-gray-700 hover:bg-white focus:outline-none focus:ring-2 focus:ring-offset-1 transition shadow-sm"
              style={{ borderColor: "#c17e30", "--tw-ring-color": "#c17e30" }}
              onClick={() => setShowFilters((show) => !show)}
              aria-expanded={showFilters}
              aria-controls="filters-panel"
            >
              <Filter className="h-4 w-4" />
              Filters
            </button>
          </div>

          {/* Filters and Search Panel */}
          <AnimatePresence initial={false}>
            {(showFilters || window.innerWidth >= 768) && (
              <motion.div
                id="filters-panel"
                initial="hidden"
                animate="visible"
                exit="hidden"
                variants={filtersVariants}
                className="bg-white rounded-xl shadow-sm p-6 mb-10 border"
                style={{ borderColor: "#c17e30" }}
                transition={{ duration: 0.3 }}
              >
                <form onSubmit={handleSearch} className="mb-8">
                  <label htmlFor="search" className="sr-only">
                    Search products
                  </label>
                  <div className="flex max-w-2xl mx-auto">
                    <div className="relative flex-grow">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        id="search"
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search for handcrafted treasures..."
                        className="block w-full rounded-l-lg border border-gray-200 pl-12 pr-4 py-3 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:border-transparent transition"
                        style={{ "--tw-ring-color": "#c17e30" }}
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-6 py-3 text-white rounded-r-lg font-medium hover:opacity-90 focus:ring-2 focus:ring-offset-2 transition"
                      style={{
                        backgroundColor: "#c17e30",
                        "--tw-ring-color": "#c17e30",
                      }}
                    >
                      Search
                    </button>
                  </div>
                </form>

                {/* Categories */}
                <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition ${
                        selectedCategory === cat
                          ? "text-white shadow-lg"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                      style={
                        selectedCategory === cat
                          ? { backgroundColor: "#c17e30" }
                          : {}
                      }
                      onClick={() => {
                        setSelectedCategory(cat);
                        setCurrentPage(1);
                      }}
                      aria-pressed={selectedCategory === cat}
                    >
                      {cat}
                      {selectedCategory === cat && cat !== "All Categories" && (
                        <X
                          className="h-4 w-4"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedCategory("All Categories");
                            setCurrentPage(1);
                          }}
                          aria-label="Clear category filter"
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setSelectedCategory("All Categories");
                              setCurrentPage(1);
                            }
                          }}
                        />
                      )}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Products Grid */}
          {loading ? (
            <div className="flex justify-center items-center py-32">
              <Loader
                className="animate-spin h-12 w-12"
                style={{ color: "#c17e30" }}
              />
            </div>
          ) : error ? (
            <div className="text-center py-32 text-red-600 font-semibold text-lg">
              {error}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-32 text-gray-500 font-medium text-lg">
              No products found matching your criteria
            </div>
          ) : (
            <motion.div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
              initial="hidden"
              animate="visible"
              variants={{
                visible: {
                  transition: {
                    staggerChildren: 0.1,
                  },
                },
              }}
            >
              {products.map((product) => (
                <motion.div
                  key={product._id}
                  variants={productVariants}
                  whileHover="hover"
                  className="bg-white rounded-xl overflow-hidden shadow-sm cursor-pointer border border-gray-100 group focus-within:ring-2 focus-within:ring-offset-2 transition-all duration-300"
                  style={{ "--tw-ring-color": "#c17e30" }}
                  tabIndex={0}
                  role="link"
                  aria-label={`View details for ${product.title}`}
                >
                  <Link to={`/shop/product/${product._id}`} className="block">
                    {/* Product Image */}
                    <div className="relative h-64 overflow-hidden bg-gray-50">
                      {product.images && product.images.length > 0 ? (
                        <img
                          src={`http://localhost:3000/api/images/${product.images[0]}`}
                          alt={product.title}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                          No Image Available
                        </div>
                      )}

                      {/* Badges */}
                      <div className="absolute top-3 left-3 flex flex-col gap-2">
                        {product.discountPrice &&
                          product.discountPrice < product.price && (
                            <span
                              className="px-2 py-1 text-xs font-bold text-white rounded-full"
                              style={{ backgroundColor: "#c17e30" }}
                            >
                              -
                              {calculateDiscount(
                                product.price,
                                product.discountPrice
                              )}
                              %
                            </span>
                          )}
                        {product.isFairTrade && (
                          <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                            Fair Trade
                          </span>
                        )}
                        {product.isEcoFriendly && (
                          <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                            Eco-Friendly
                          </span>
                        )}
                      </div>

                      {/* Stock indicator */}
                      {product.stock <= 5 && product.stock > 0 && (
                        <div className="absolute top-3 right-3">
                          <span className="px-2 py-1 text-xs font-bold bg-amber-100 text-amber-800 rounded-full">
                            Only {product.stock} left
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Product Info */}
                    <div className="p-5">
                      {/* Category & Views */}
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium px-2 py-1 rounded-full bg-gray-100 text-gray-600">
                          {product.category}
                        </span>
                        {product.views !== undefined && (
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <Eye className="h-3 w-3" />
                            {product.views}
                          </div>
                        )}
                      </div>

                      {/* Title */}
                      <h3
                        className="font-bold text-lg mb-2 line-clamp-2 group-hover:text-opacity-80 transition-colors"
                        style={{ color: "#4b3b2b" }}
                      >
                        {product.title}
                      </h3>

                      {/* Artisan Info */}
                      {product.artisanId && (
                        <div className="mb-3">
                          <p className="text-sm font-medium text-gray-700 mb-1">
                            by {product.artisanId.fullName}
                          </p>
                          {product.artisanProfile?.location && (
                            <div className="flex items-center gap-1 text-xs text-gray-500">
                              <MapPin className="h-3 w-3" />
                              {product.artisanProfile.location}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Tags */}
                      {product.tags && product.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-3">
                          {product.tags.slice(0, 2).map((tag, index) => (
                            <span
                              key={index}
                              className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-gray-50 text-gray-600 rounded-full"
                            >
                              <Tag className="h-2 w-2" />
                              {tag}
                            </span>
                          ))}
                          {product.tags.length > 2 && (
                            <span className="text-xs text-gray-500">
                              +{product.tags.length - 2} more
                            </span>
                          )}
                        </div>
                      )}

                      {/* Price */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {product.discountPrice &&
                          product.discountPrice < product.price ? (
                            <>
                              <span
                                className="text-xl font-bold"
                                style={{ color: "#c17e30" }}
                              >
                                Rs. {parseFloat(product.discountPrice).toFixed(2)}
                              </span>
                              <span className="text-sm text-gray-500 line-through">
                                Rs. {parseFloat(product.price).toFixed(2)}
                              </span>
                            </>
                          ) : (
                            <span
                              className="text-xl font-bold"
                              style={{ color: "#c17e30" }}
                            >
                              Rs. {parseFloat(product.price).toFixed(2)}
                            </span>
                          )}
                        </div>

                        {/* Stock warning */}
                        {product.inventory <= 5 && product.inventory > 0 && (
                          <span className="text-xs text-amber-600 font-semibold">
                            Only {product.inventory} left
                          </span>
                        )}
                      </div>

                      {/* Materials */}
                      {product.materials && product.materials.length > 0 && (
                        <div className="mt-2 text-xs text-gray-500">
                          Materials: {product.materials.slice(0, 2).join(", ")}
                          {product.materials.length > 2 && "..."}
                        </div>
                      )}
                    </div>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          )}

          {/* Pagination */}
          {!loading && products.length > 0 && totalPages > 1 && (
            <div className="mt-16 flex justify-center">
              <nav
                className="inline-flex rounded-lg shadow-sm border border-gray-200 bg-white overflow-hidden"
                role="navigation"
                aria-label="Pagination Navigation"
              >
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className={`px-6 py-3 text-sm font-medium transition ${
                    currentPage === 1
                      ? "bg-gray-50 text-gray-400 cursor-not-allowed"
                      : "bg-white text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2"
                  }`}
                  style={{ "--tw-ring-color": "#c17e30" }}
                >
                  Previous
                </button>
                <div className="px-6 py-3 bg-gray-50 text-gray-700 text-sm font-medium border-x border-gray-200">
                  Page {currentPage} of {totalPages}
                </div>
                <button
                  onClick={() =>
                    setCurrentPage(Math.min(totalPages, currentPage + 1))
                  }
                  disabled={currentPage === totalPages}
                  className={`px-6 py-3 text-sm font-medium transition ${
                    currentPage === totalPages
                      ? "bg-gray-50 text-gray-400 cursor-not-allowed"
                      : "bg-white text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2"
                  }`}
                  style={{ "--tw-ring-color": "#c17e30" }}
                >
                  Next
                </button>
              </nav>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
