import { Briefcase, Filter, MapPin, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Footer from "../components/layout/Footer";
import Header from "../components/layout/Header";
import { artisanService } from "../services/api";

export default function ArtisansPage() {
  const [artisans, setArtisans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedSpecialty, setSelectedSpecialty] = useState("All Specialties");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const specialties = [
    "All Specialties",
    "Textiles",
    "Pottery & Ceramics",
    "Jewelry",
    "Wood Crafts",
    "Metal Works",
    "Traditional Painting",
    "Weaving",
    "Leatherwork",
    "Glass Art",
    "Embroidery",
    "Other",
  ];

  useEffect(() => {
    const fetchArtisans = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await artisanService.getPublicArtisans();

        // Handle new API response format which returns {artisans: [], pagination: {}}
        if (response && response.artisans) {
          setArtisans(response.artisans);

          // Use pagination data from API if available
          if (response.pagination) {
            setTotalPages(response.pagination.totalPages || 1);
          } else {
            setTotalPages(Math.ceil((response.artisans.length || 0) / 12));
          }
        } else {
          // Fallback for backward compatibility
          setArtisans(Array.isArray(response) ? response : []);
          setTotalPages(
            Math.ceil((Array.isArray(response) ? response.length : 0) / 12)
          );
        }
      } catch (err) {
        console.error("Error fetching artisans:", err);
        setError("Failed to load artisans. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchArtisans();
  }, []);

  const filteredArtisans = Array.isArray(artisans)
    ? artisans.filter((artisan) => {
        // Get shop name or fullName from nested userId object
        const artisanName =
          artisan.shopName || (artisan.userId && artisan.userId.fullName) || "";

        const matchesSearch =
          search === "" ||
          artisanName.toLowerCase().includes(search.toLowerCase()) ||
          (artisan.specialty &&
            artisan.specialty.toLowerCase().includes(search.toLowerCase()));

        const matchesSpecialty =
          selectedSpecialty === "All Specialties" ||
          (artisan.specialty && artisan.specialty.includes(selectedSpecialty));

        return matchesSearch && matchesSpecialty;
      })
    : [];

  // Pagination logic
  const itemsPerPage = 12;
  const paginatedArtisans = filteredArtisans.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const clearFilters = () => {
    setSearch("");
    setSelectedSpecialty("All Specialties");
    setCurrentPage(1);
  };

  return (
    <div className="bg-[#f9f5ef] min-h-screen">
      <Header />
      <main className="py-12">
        <div className="container mx-auto px-4">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-[#4b3b2b] mb-4">
              Meet Our Artisans
            </h1>
            <p className="text-gray-700 max-w-3xl mx-auto text-lg leading-relaxed">
              Discover the talented artisans behind our unique handcrafted
              products. Each artisan brings traditional skills, creativity, and
              passion to create authentic pieces that tell a story.
            </p>
          </div>

          {/* Search and Filter Bar */}
          <div className="mb-10">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder="Search artisans by name or specialty..."
                    className="w-full p-4 pl-12 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#c17e30] focus:border-[#c17e30] transition-all duration-200 text-[#4b3b2b]"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <Search
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
                    size={20}
                  />
                  {search && (
                    <button
                      onClick={() => setSearch("")}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-[#c17e30] transition-colors"
                    >
                      <X size={20} />
                    </button>
                  )}
                </div>

                <div className="flex gap-4">
                  {/* Specialty Filter Dropdown */}
                  <div className="relative">
                    <select
                      className="appearance-none w-full md:w-52 p-4 pl-12 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#c17e30] focus:border-[#c17e30] bg-white text-[#4b3b2b] transition-all duration-200"
                      value={selectedSpecialty}
                      onChange={(e) => setSelectedSpecialty(e.target.value)}
                    >
                      {specialties.map((specialty) => (
                        <option key={specialty} value={specialty}>
                          {specialty}
                        </option>
                      ))}
                    </select>
                    <Briefcase
                      className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
                      size={20}
                    />
                  </div>

                  {/* Clear Filters Button - only show if filters are applied */}
                  {(search || selectedSpecialty !== "All Specialties") && (
                    <button
                      onClick={clearFilters}
                      className="flex items-center gap-2 px-6 py-4 border-2 border-[#c17e30] text-[#c17e30] rounded-xl hover:bg-[#c17e30] hover:text-white transition-all duration-200"
                    >
                      <Filter size={18} />
                      <span className="font-medium">Clear</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex justify-center items-center py-24">
              <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-[#c17e30] border-t-transparent"></div>
                <p className="mt-4 text-[#4b3b2b] font-medium">
                  Loading artisans...
                </p>
              </div>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="bg-red-50 border-l-4 border-red-400 text-red-700 p-6 rounded-lg mb-8">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <X className="h-5 w-5 text-red-400" />
                </div>
                <div className="ml-3">
                  <p className="font-medium">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* No Results */}
          {!loading && !error && filteredArtisans.length === 0 && (
            <div className="text-center py-16 bg-white rounded-2xl shadow-lg">
              <div className="max-w-md mx-auto">
                <Search className="mx-auto h-16 w-16 text-gray-300 mb-4" />
                <h3 className="text-2xl font-bold text-[#4b3b2b] mb-2">
                  No artisans found
                </h3>
                <p className="text-gray-600 mb-6">
                  We couldn't find any artisans matching your search criteria.
                </p>
                <button
                  onClick={clearFilters}
                  className="px-6 py-3 bg-[#c17e30] text-white rounded-xl hover:bg-[#a66b26] transition-colors font-medium"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          )}

          {/* Artisans Grid */}
          {!loading && !error && filteredArtisans.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {paginatedArtisans.map((artisan) => (
                <div
                  key={artisan._id}
                  className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2"
                >
                  <Link to={`/artisans/${artisan._id}`}>
                    <div className="h-56 overflow-hidden relative rounded-t-2xl">
                      {artisan.coverImage ? (
                        <img
                          src={`http://localhost:3000/api/images/${artisan.coverImage}`}
                          alt={
                            artisan.shopName ||
                            (artisan.userId && artisan.userId.fullName) ||
                            "Artisan"
                          }
                          className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-gray-400">
                          <div className="text-center">
                            <Briefcase className="mx-auto h-12 w-12 mb-2" />
                            <span className="text-sm">No image available</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </Link>

                  {/* Avatar positioned outside the image container to avoid clipping */}
                  <div className="relative">
                    <div className="absolute -top-10 left-6 w-20 h-20 rounded-full border-4 border-white overflow-hidden shadow-lg z-20 bg-[#c17e30]">
                      {artisan.userId &&
                      artisan.userId.avatar &&
                      artisan.userId.avatar.trim() !== "" ? (
                        <img
                          src={`http://localhost:3000/api/images/${artisan.userId.avatar}`}
                          alt={artisan.userId.fullName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-[#c17e30] flex items-center justify-center text-white font-bold text-lg">
                          {(() => {
                            const name =
                              artisan.shopName ||
                              (artisan.userId && artisan.userId.fullName) ||
                              "Artisan";
                            return name
                              .split(" ")
                              .map((word) => word.charAt(0))
                              .join("")
                              .substring(0, 2)
                              .toUpperCase();
                          })()}
                        </div>
                      )}
                    </div>

                    <div className="p-6 pt-14">
                      <Link to={`/artisans/${artisan._id}`} className="block">
                        <h3 className="text-xl font-bold text-[#4b3b2b] mb-2 hover:text-[#c17e30] transition-colors line-clamp-1">
                          {artisan.shopName ||
                            (artisan.userId && artisan.userId.fullName) ||
                            "Unnamed Artisan"}
                        </h3>
                      </Link>

                      {artisan.location && (
                        <div className="flex items-center text-gray-600 mb-3">
                          <MapPin size={16} className="mr-2 text-[#c17e30]" />
                          <span className="text-sm font-medium">
                            {artisan.location}
                          </span>
                        </div>
                      )}

                      {artisan.specialty && (
                        <div className="mb-4">
                          <span className="inline-block px-3 py-1 bg-[#c17e30] bg-opacity-10 text-[#c17e30] text-sm font-medium rounded-full">
                            {artisan.specialty.split(",")[0].trim()}
                          </span>
                        </div>
                      )}

                      <p className="text-gray-600 text-sm mb-6 line-clamp-2 leading-relaxed">
                        {artisan.artisanStory ||
                          "Talented artisan creating beautiful handcrafted pieces at FairCircle marketplace."}
                      </p>

                      <div className="flex justify-between items-center">
                        <Link
                          to={`/artisans/${artisan._id}`}
                          className="text-[#c17e30] font-semibold text-sm hover:text-[#a66b26] transition-colors"
                        >
                          View Profile
                        </Link>
                        <Link
                          to={`/shop?artisan=${artisan._id}`}
                          className="px-4 py-2 bg-[#c17e30] text-white text-sm font-medium rounded-lg hover:bg-[#a66b26] transition-all duration-200 transform hover:scale-105"
                        >
                          Shop Now
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {!loading && !error && totalPages > 1 && (
            <div className="flex justify-center mt-12">
              <div className="bg-white rounded-2xl shadow-lg p-4">
                <div className="flex space-x-2">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="px-4 py-2 border-2 border-gray-200 text-[#4b3b2b] rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:border-[#c17e30] hover:text-[#c17e30] transition-all duration-200 font-medium"
                  >
                    Previous
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                          currentPage === page
                            ? "bg-[#c17e30] text-white shadow-md"
                            : "border-2 border-gray-200 text-[#4b3b2b] hover:border-[#c17e30] hover:text-[#c17e30]"
                        }`}
                      >
                        {page}
                      </button>
                    )
                  )}
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 border-2 border-gray-200 text-[#4b3b2b] rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:border-[#c17e30] hover:text-[#c17e30] transition-all duration-200 font-medium"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
