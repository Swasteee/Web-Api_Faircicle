import { MapPin, Package } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Footer from "../components/layout/Footer";
import Header from "../components/layout/Header";
import { productService } from "../services/api";

export default function ArtisanProfilePage() {
  const { id } = useParams();
  const [artisan, setArtisan] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchArtisanProfile = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch artisan details and products
        const response = await productService.getProductsByArtisan(id);

        // Handle new API response format
        if (response.artisanProfile) {
          setArtisan(response.artisanProfile);
        }

        if (response.products) {
          setProducts(response.products);
        }
      } catch (err) {
        console.error("Error fetching artisan profile:", err);
        setError("Failed to load artisan profile. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchArtisanProfile();
    }
  }, [id]);

  // Helper function to format social media links
  const formatSocialLink = (link) => {
    if (!link) return null;

    if (link.startsWith("http://") || link.startsWith("https://")) {
      return link;
    }

    return `https://${link}`;
  };

  return (
    <div className="bg-[#f9f5ef] min-h-screen">
      <Header />
      <main>
        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-24">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-[#c17e30] border-t-transparent"></div>
              <p className="mt-4 text-[#4b3b2b] font-medium">
                Loading artisan profile...
              </p>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="container mx-auto px-4 py-12">
            <div className="bg-red-50 border-l-4 border-red-400 text-red-700 p-6 rounded-lg">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg
                    className="h-5 w-5 text-red-400"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="font-medium">{error}</p>
                  <Link
                    to="/artisans"
                    className="mt-2 inline-block text-[#c17e30] hover:text-[#a66b26] font-medium"
                  >
                    Return to all artisans →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Artisan Profile */}
        {!loading && !error && artisan && (
          <>
            {/* Cover Image */}
            <div className="w-full h-72 md:h-96 bg-gradient-to-br from-gray-200 to-gray-300 relative overflow-hidden">
              {artisan.coverImage ? (
                <img
                  src={`http://localhost:3000/api/images/${artisan.coverImage}`}
                  alt={`${
                    artisan.shopName ||
                    (artisan.userId && artisan.userId.fullName) ||
                    "Artisan"
                  }'s workshop`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <div className="text-center">
                    <svg
                      className="mx-auto h-16 w-16 mb-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <p className="text-lg">No cover image available</p>
                  </div>
                </div>
              )}

              {/* Overlay gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
            </div>

            <div className="container mx-auto px-4 relative">
              {/* Breadcrumbs */}
              <div className="pt-6 pb-4">
                <nav className="flex text-sm font-medium justify-center md:justify-start">
                  <Link
                    to="/"
                    className="text-gray-600 hover:text-[#c17e30] transition-colors"
                  >
                    Home
                  </Link>
                  <span className="mx-3 text-gray-400">/</span>
                  <Link
                    to="/artisans"
                    className="text-gray-600 hover:text-[#c17e30] transition-colors"
                  >
                    Artisans
                  </Link>
                  <span className="mx-3 text-gray-400">/</span>
                  <span className="text-[#4b3b2b] font-semibold">
                    {artisan.shopName ||
                      (artisan.userId && artisan.userId.fullName) ||
                      "Artisan"}
                  </span>
                </nav>
              </div>

              {/* Profile Image - Centered */}
              {((artisan.userId && artisan.userId.avatar) ||
                artisan.profileImage) && (
                <div className="flex justify-center">
                  <div className="relative -mt-16 md:-mt-20 w-32 h-32 md:w-40 md:h-40 rounded-full border-6 border-white overflow-hidden shadow-2xl bg-white z-10">
                    <img
                      src={`http://localhost:3000/api/images/${
                        artisan.userId && artisan.userId.avatar
                          ? artisan.userId.avatar
                          : artisan.profileImage
                      }`}
                      alt={
                        artisan.shopName ||
                        (artisan.userId && artisan.userId.fullName) ||
                        "Artisan"
                      }
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}

              {/* Artisan Info Section */}
              <div className="pt-8 md:pt-12 pb-8 md:pb-12">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 md:gap-8">
                  {/* Main Info */}
                  <div className="lg:col-span-3 space-y-6 md:space-y-8">
                    <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
                      {/* Title and basic info - centered on mobile */}
                      <div className="text-center lg:text-left mb-6 md:mb-8">
                        <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-[#4b3b2b] mb-4">
                          {artisan.shopName ||
                            (artisan.userId && artisan.userId.fullName) ||
                            "Artisan"}
                        </h1>

                        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 md:gap-4 mb-6">
                          {artisan.location && (
                            <div className="flex items-center text-gray-600 bg-gray-50 px-3 md:px-4 py-2 rounded-full">
                              <MapPin
                                size={16}
                                className="mr-2 text-[#c17e30]"
                              />
                              <span className="font-medium text-sm md:text-base">
                                {artisan.location}
                              </span>
                            </div>
                          )}

                          {artisan.specialty && (
                            <div className="flex flex-wrap justify-center lg:justify-start gap-2">
                              {artisan.specialty
                                .split(",")
                                .map((spec, index) => (
                                  <span
                                    key={index}
                                    className="inline-block px-3 md:px-4 py-2 bg-[#c17e30] bg-opacity-10 text-[#c17e30] font-medium rounded-full text-sm md:text-base"
                                  >
                                    {spec.trim()}
                                  </span>
                                ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Story section */}
                      <div className="prose max-w-none">
                        <h3 className="text-xl md:text-2xl font-bold text-[#4b3b2b] mb-4 text-center lg:text-left">
                          Artisan Story
                        </h3>
                        <div className="text-gray-700 leading-relaxed text-base md:text-lg text-center lg:text-left">
                          {artisan.artisanStory ||
                            artisan.story ||
                            "This talented artisan creates beautiful handcrafted pieces with passion and traditional skills passed down through generations."}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Sidebar */}
                  <div className="lg:col-span-1 order-first lg:order-last">
                    <div className="bg-white rounded-2xl shadow-lg p-4 md:p-6 lg:sticky lg:top-6">
                      <h3 className="text-lg md:text-xl font-bold text-[#4b3b2b] mb-4 md:mb-6 text-center lg:text-left">
                        Connect & Shop
                      </h3>

                      <div className="space-y-4 md:space-y-6">
                        {/* Social Links */}
                        {artisan.socialLinks &&
                        (artisan.socialLinks.facebook ||
                          artisan.socialLinks.instagram ||
                          artisan.socialLinks.website) ? (
                          <div>
                            <h4 className="text-xs md:text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide text-center lg:text-left">
                              Follow Us
                            </h4>
                            <div className="flex flex-wrap justify-center lg:justify-start gap-3">
                              {artisan.socialLinks.facebook && (
                                <a
                                  href={formatSocialLink(
                                    artisan.socialLinks.facebook
                                  )}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-2 md:p-3 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-colors"
                                  aria-label="Facebook"
                                >
                                  <svg
                                    className="w-4 h-4 md:w-5 md:h-5"
                                    fill="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"></path>
                                  </svg>
                                </a>
                              )}

                              {artisan.socialLinks.instagram && (
                                <a
                                  href={formatSocialLink(
                                    artisan.socialLinks.instagram
                                  )}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-2 md:p-3 bg-pink-50 text-pink-600 rounded-xl hover:bg-pink-100 transition-colors"
                                  aria-label="Instagram"
                                >
                                  <svg
                                    className="w-4 h-4 md:w-5 md:h-5"
                                    fill="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path d="M12 2c2.717 0 3.056.01 4.122.06 1.065.05 1.79.217 2.428.465.66.254 1.216.598 1.772 1.153.509.5.902 1.105 1.153 1.772.247.637.415 1.363.465 2.428.047 1.066.06 1.405.06 4.122 0 2.717-.01 3.056-.06 4.122-.05 1.065-.218 1.79-.465 2.428a4.883 4.883 0 01-1.153 1.772c-.5.508-1.105.902-1.772 1.153-.637.247-1.363.415-2.428.465-1.066.047-1.405.06-4.122.06-2.717 0-3.056-.01-4.122-.06-1.065-.05-1.79-.218-2.428-.465a4.89 4.89 0 01-1.772-1.153 4.904 4.904 0 01-1.153-1.772c-.247-.637-.415-1.363-.465-2.428C2.013 15.056 2 14.717 2 12c0-2.717.01-3.056.06-4.122.05-1.066.217-1.79.465-2.428.254-.66.599-1.216 1.153-1.772.5-.508 1.105-.902 1.772-1.153.637-.247 1.363-.415 2.428-.465C8.944 2.013 9.283 2 12 2zm0 1.802c-2.67 0-2.986.01-4.04.058-.976.045-1.505.207-1.858.344-.466.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.048 1.055-.058 1.37-.058 4.041 0 2.67.01 2.986.058 4.04.045.976.207 1.505.344 1.858.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058 2.67 0 2.986-.01 4.04-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041 0-2.67-.01-2.986-.058-4.04-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.055-.048-1.37-.058-4.041-.058zm0 3.063a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 8.468a3.333 3.333 0 100-6.666 3.333 3.333 0 000 6.666zm6.538-8.684a1.2 1.2 0 11-2.4 0 1.2 1.2 0 012.4 0z"></path>
                                  </svg>
                                </a>
                              )}

                              {artisan.socialLinks.website && (
                                <a
                                  href={formatSocialLink(
                                    artisan.socialLinks.website
                                  )}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-2 md:p-3 bg-gray-50 text-gray-600 rounded-xl hover:bg-gray-100 transition-colors"
                                  aria-label="Website"
                                >
                                  <svg
                                    className="w-4 h-4 md:w-5 md:h-5"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth="2"
                                      d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                    ></path>
                                  </svg>
                                </a>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div>
                            <h4 className="text-xs md:text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide text-center lg:text-left">
                              Social Links
                            </h4>
                            <p className="text-sm text-gray-500 text-center lg:text-left">
                              No social links available
                            </p>
                          </div>
                        )}

                        {/* Product Count & Shop Button */}
                        <div className="border-t pt-4 md:pt-6">
                          <div className="flex items-center justify-center lg:justify-start text-[#4b3b2b] mb-3 md:mb-4">
                            <Package
                              size={18}
                              className="mr-2 md:mr-3 text-[#c17e30]"
                            />
                            <span className="font-semibold text-sm md:text-base">
                              {products.length}{" "}
                              {products.length === 1 ? "Product" : "Products"}{" "}
                              Available
                            </span>
                          </div>

                          <Link
                            to={`/shop?artisan=${artisan._id}`}
                            className="w-full block text-center py-2 md:py-3 px-4 md:px-6 bg-[#c17e30] text-white font-semibold rounded-xl hover:bg-[#a66b26] transition-all duration-200 transform hover:scale-105 shadow-lg text-sm md:text-base"
                          >
                            Shop All Products
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Products Section */}
              <div className="pb-8 md:pb-12">
                <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
                  <h2 className="text-2xl md:text-3xl font-bold text-[#4b3b2b] mb-6 md:mb-8 text-center lg:text-left">
                    Products by{" "}
                    {artisan.shopName ||
                      (artisan.userId && artisan.userId.fullName) ||
                      "Artisan"}
                  </h2>

                  {products.length === 0 ? (
                    <div className="text-center py-12 md:py-16">
                      <Package className="mx-auto h-12 w-12 md:h-16 md:w-16 text-gray-300 mb-4" />
                      <h3 className="text-lg md:text-xl font-semibold text-[#4b3b2b] mb-2">
                        No products available yet
                      </h3>
                      <p className="text-gray-600 mb-4 md:mb-6 text-sm md:text-base">
                        This artisan hasn't added any products to their shop
                        yet.
                      </p>
                      <Link
                        to="/artisans"
                        className="inline-block px-4 md:px-6 py-2 md:py-3 bg-[#c17e30] text-white font-medium rounded-xl hover:bg-[#a66b26] transition-colors text-sm md:text-base"
                      >
                        Explore Other Artisans
                      </Link>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6 lg:gap-8">
                      {products.slice(0, 8).map((product) => (
                        <div
                          key={product._id}
                          className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100"
                        >
                          <Link to={`/shop/product/${product._id}`}>
                            <div className="h-48 md:h-56 overflow-hidden relative">
                              {product.images && product.images.length > 0 ? (
                                <img
                                  src={`http://localhost:3000/api/images/${product.images[0]}`}
                                  alt={product.title}
                                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
                                />
                              ) : (
                                <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-gray-400">
                                  <div className="text-center">
                                    <Package className="mx-auto h-8 w-8 md:h-12 md:w-12 mb-2" />
                                    <span className="text-xs md:text-sm">
                                      No image available
                                    </span>
                                  </div>
                                </div>
                              )}

                              {/* Badges */}
                              <div className="absolute top-2 md:top-3 left-2 md:left-3 flex flex-col gap-1 md:gap-2">
                                {product.isFairTrade && (
                                  <span className="px-2 py-1 bg-green-500 text-white text-xs font-medium rounded-full">
                                    Fair Trade
                                  </span>
                                )}
                                {product.isEcoFriendly && (
                                  <span className="px-2 py-1 bg-emerald-500 text-white text-xs font-medium rounded-full">
                                    Eco-Friendly
                                  </span>
                                )}
                              </div>

                              {/* Discount Badge */}
                              {product.discountPrice && (
                                <div className="absolute top-2 md:top-3 right-2 md:right-3 bg-red-500 text-white px-2 md:px-3 py-1 rounded-full text-xs md:text-sm font-bold">
                                  {Math.round(
                                    ((product.price - product.discountPrice) /
                                      product.price) *
                                      100
                                  )}
                                  % OFF
                                </div>
                              )}
                            </div>

                            <div className="p-4 md:p-6">
                              <h3 className="text-base md:text-lg font-bold text-[#4b3b2b] mb-2 hover:text-[#c17e30] transition-colors line-clamp-2">
                                {product.title}
                              </h3>

                              <div className="flex items-center gap-2 mb-3">
                                {product.discountPrice ? (
                                  <>
                                    <span className="text-lg md:text-xl font-bold text-[#c17e30]">
                                      Rs. {product.discountPrice.toFixed(2)}
                                    </span>
                                    <span className="text-xs md:text-sm text-gray-500 line-through">
                                      Rs. {product.price.toFixed(2)}
                                    </span>
                                  </>
                                ) : (
                                  <span className="text-lg md:text-xl font-bold text-[#c17e30]">
                                    Rs. {product.price.toFixed(2)}
                                  </span>
                                )}
                              </div>

                              <p className="text-gray-600 text-xs md:text-sm mb-3 md:mb-4 line-clamp-2 leading-relaxed">
                                {product.description}
                              </p>

                              <div className="flex justify-between items-center">
                                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                                  {product.category}
                                </span>
                                <span className="inline-block px-3 md:px-4 py-1 md:py-2 bg-[#c17e30] text-white text-xs md:text-sm font-medium rounded-lg hover:bg-[#a66b26] transition-all duration-200 transform hover:scale-105">
                                  View Details
                                </span>
                              </div>
                            </div>
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}

                  {products.length > 8 && (
                    <div className="text-center mt-8 md:mt-10">
                      <Link
                        to={`/shop?artisan=${artisan._id}`}
                        className="inline-block px-6 md:px-8 py-3 md:py-4 bg-[#c17e30] text-white font-semibold rounded-xl hover:bg-[#a66b26] transition-all duration-200 transform hover:scale-105 shadow-lg text-sm md:text-base"
                      >
                        View All {products.length} Products
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
