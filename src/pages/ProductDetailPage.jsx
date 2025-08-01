import { Heart, Minus, Package, Plus, Share } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Footer from "../components/layout/Footer";
import Header from "../components/layout/Header";
import AddToCartButton from "../components/ui/AddToCartButton";
import { useCart } from "../contexts/CartContext";
import { productService } from "../services/api";
import { showToast } from "../utils/toast";

export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [mainImage, setMainImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        setLoading(true);
        const data = await productService.getProduct(id);

        // The API returns the product directly, not nested in a 'product' property
        console.log("Product data:", data); // For debugging
        setProduct(data);

        // Fetch related products by category
        if (data && data.category) {
          const relatedData = await productService.getProductsByCategory(
            data.category,
            { limit: 4, excludeId: id }
          );
          setRelatedProducts(relatedData.products || []);
        }
      } catch (err) {
        console.error("Error fetching product details:", err);
        setError("Failed to load product details");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProductDetails();
    }
  }, [id]);

  const incrementQuantity = () => {
    if (product && quantity < product.stock) {
      setQuantity(quantity + 1);
    } else {
      showToast.error("Cannot exceed available inventory");
    }
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  // Social sharing function
  const handleShareProduct = () => {
    if (!product) return;

    const url = window.location.href;
    const title = `Check out ${product.name} on FairCircle`;
    const text = `I found this amazing ${product.name} on FairCircle marketplace. Take a look!`;

    // Use Web Share API if available
    if (navigator.share) {
      navigator
        .share({
          title: title,
          text: text,
          url: url,
        })
        .catch((error) => {
          console.error("Error sharing:", error);
          // Fallback to copy link
          copyToClipboard(url);
        });
    } else {
      // Fallback to copy link for browsers that don't support Web Share API
      copyToClipboard(url);
    }
  };

  // Helper function to copy link to clipboard
  const copyToClipboard = (text) => {
    // Create temporary input
    const input = document.createElement("input");
    input.style.position = "fixed";
    input.style.opacity = 0;
    input.value = text;
    document.body.appendChild(input);
    input.select();
    document.execCommand("copy");
    document.body.removeChild(input);

    // Show toast notification
    showToast.success("Product link copied to clipboard!");
  };

  if (loading) {
    return (
      <div className="bg-[#f9f5ef] min-h-screen">
        <Header />
        <div className="min-h-screen flex justify-center items-center">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-[#c17e30] border-t-transparent"></div>
            <p className="mt-4 text-[#4b3b2b] font-medium">
              Loading product details...
            </p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="bg-[#f9f5ef] min-h-screen">
        <Header />
        <div className="min-h-screen container mx-auto px-4 py-16">
          <div className="text-center bg-white rounded-2xl shadow-lg p-12 max-w-md mx-auto">
            <Package className="h-16 w-16 text-gray-400 mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-[#4b3b2b] mb-4">
              {error || "Product not found"}
            </h2>
            <p className="text-gray-600 mb-8">
              Sorry, we couldn't find the product you're looking for.
            </p>
            <Link
              to="/shop"
              className="inline-block px-8 py-3 bg-[#c17e30] text-white rounded-xl hover:bg-[#a66b26] transition-colors font-medium"
            >
              Back to Shop
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-[#f9f5ef] min-h-screen">
      <Header />
      <main className="py-12">
        <div className="container mx-auto px-4">
          {/* Breadcrumb */}
          <nav className="mb-8">
            <ol className="flex text-sm text-gray-600">
              <li className="hover:text-[#c17e30] transition-colors">
                <Link to="/">Home</Link>
              </li>
              <li className="mx-2">/</li>
              <li className="hover:text-[#c17e30] transition-colors">
                <Link to="/shop">Shop</Link>
              </li>
              <li className="mx-2">/</li>
              <li className="hover:text-[#c17e30] transition-colors">
                <Link to={`/shop/category/${product.category}`}>
                  {product.category}
                </Link>
              </li>
              <li className="mx-2">/</li>
              <li className="text-[#4b3b2b] font-medium truncate max-w-xs">
                {product.title}
              </li>
            </ol>
          </nav>

          {/* Product Details */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-16">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
              {/* Product Images */}
              <div className="p-8">
                <div className="bg-gray-50 rounded-xl overflow-hidden h-96 mb-6 group relative">
                  {product.images && product.images.length > 0 ? (
                    <img
                      src={`http://localhost:3000/api/images/${product.images[mainImage]}`}
                      alt={product.title}
                      className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center">
                      <Package className="h-16 w-16 text-gray-400" />
                    </div>
                  )}
                </div>

                {/* Image Thumbnails */}
                {product.images && product.images.length > 1 && (
                  <div className="grid grid-cols-4 gap-3">
                    {product.images.map((image, index) => (
                      <div
                        key={index}
                        onClick={() => setMainImage(index)}
                        className={`h-20 bg-gray-50 rounded-lg overflow-hidden cursor-pointer transition-all duration-200 ${
                          mainImage === index
                            ? "ring-2 ring-[#c17e30] shadow-lg"
                            : "hover:opacity-80 hover:shadow-md"
                        }`}
                      >
                        <img
                          src={`http://localhost:3000/api/images/${image}`}
                          alt={`${product.title} - Image ${index + 1}`}
                          className="h-full w-full object-cover transition-transform duration-200 hover:scale-105"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Product Info */}
              <div className="p-8 lg:p-12">
                <h1 className="text-4xl font-bold text-[#4b3b2b] mb-4">
                  {product.title}
                </h1>
                <p className="text-3xl font-bold text-[#c17e30] mb-6">
                  Rs. {parseFloat(product.price).toFixed(2)}
                </p>

                {/* Product Meta Info */}
                <div className="space-y-3 mb-8">
                  <div className="flex items-center text-gray-700">
                    <span className="font-semibold w-24">Category:</span>
                    <span className="bg-[#c17e30] bg-opacity-10 text-[#c17e30] px-3 py-1 rounded-full text-sm font-medium">
                      {product.category}
                    </span>
                  </div>
                  <div className="flex items-center text-gray-700">
                    <span className="font-semibold w-24">Artisan:</span>
                    {product.artisanId ? (
                      <Link
                        to={`/artisans/${product.artisanId._id}`}
                        className="text-[#c17e30] hover:text-[#a66b26] font-medium transition-colors"
                      >
                        {product.artisanId.fullName}
                      </Link>
                    ) : (
                      <span>Unknown Artisan</span>
                    )}
                  </div>
                  <div className="flex items-center text-gray-700">
                    <span className="font-semibold w-24">Stock:</span>
                    {product.stock > 0 ? (
                      product.stock > 10 ? (
                        <span className="text-green-600 font-medium flex items-center">
                          <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                          In Stock
                        </span>
                      ) : (
                        <span className="text-amber-600 font-medium flex items-center">
                          <div className="w-2 h-2 bg-amber-500 rounded-full mr-2"></div>
                          Only {product.stock} left
                        </span>
                      )
                    ) : (
                      <span className="text-red-600 font-medium flex items-center">
                        <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                        Out of Stock
                      </span>
                    )}
                  </div>
                </div>

                {/* Product Badges */}
                {(product.fairTrade || product.ecoFriendly) && (
                  <div className="mb-8 flex flex-wrap gap-3">
                    {product.fairTrade && (
                      <div className="px-4 py-2 bg-green-50 text-green-700 rounded-xl text-sm flex items-center border border-green-200">
                        <svg
                          className="w-4 h-4 mr-2"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                          ></path>
                        </svg>
                        Fair Trade Certified
                      </div>
                    )}
                    {product.ecoFriendly && (
                      <div className="px-4 py-2 bg-blue-50 text-blue-700 rounded-xl text-sm flex items-center border border-blue-200">
                        <svg
                          className="w-4 h-4 mr-2"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
                          ></path>
                        </svg>
                        Eco-Friendly
                      </div>
                    )}
                  </div>
                )}

                {/* Description */}
                <div className="mb-8">
                  <h3 className="text-xl font-bold text-[#4b3b2b] mb-4">
                    Description
                  </h3>
                  <div className="bg-gray-50 rounded-xl p-6">
                    <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                      {product.description}
                    </p>
                  </div>
                </div>

                {/* Materials */}
                {product.materials && product.materials.length > 0 && (
                  <div className="mb-8">
                    <h3 className="text-xl font-bold text-[#4b3b2b] mb-4">
                      Materials
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {product.materials.map((material, index) => (
                        <span
                          key={index}
                          className="inline-block px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg font-medium"
                        >
                          {material}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Dimensions */}
                {product.dimensions && (
                  <div className="mb-8">
                    <h3 className="text-xl font-bold text-[#4b3b2b] mb-4">
                      Dimensions
                    </h3>
                    <div className="bg-gray-50 rounded-xl p-6">
                      <p className="text-gray-700 font-medium">
                        {product.dimensions.length &&
                          `Length: ${product.dimensions.length}${product.dimensions.unit}`}
                        {product.dimensions.width &&
                          `, Width: ${product.dimensions.width}${product.dimensions.unit}`}
                        {product.dimensions.height &&
                          `, Height: ${product.dimensions.height}${product.dimensions.unit}`}
                      </p>
                    </div>
                  </div>
                )}

                {/* Additional Specifications */}
                {product.specifications && (
                  <div className="mb-8">
                    <h3 className="text-xl font-bold text-[#4b3b2b] mb-4">
                      Specifications
                    </h3>
                    <div className="bg-gray-50 rounded-xl p-6 space-y-3">
                      {Object.entries(product.specifications).map(
                        ([key, value]) => (
                          <div key={key} className="flex">
                            <span className="w-1/3 font-semibold text-gray-700">
                              {key}:
                            </span>
                            <span className="w-2/3 text-gray-600">{value}</span>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}

                {/* Quantity and Add to Cart */}
                {product.stock > 0 && (
                  <div className="mt-8">
                    <div className="flex items-center mb-6">
                      <span className="mr-6 font-semibold text-[#4b3b2b] text-lg">
                        Quantity:
                      </span>
                      <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden">
                        <button
                          onClick={decrementQuantity}
                          className="px-4 py-3 hover:bg-gray-100 transition-colors"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <input
                          type="number"
                          value={quantity}
                          onChange={(e) => {
                            const val = parseInt(e.target.value);
                            if (val > 0 && val <= product.stock) {
                              setQuantity(val);
                            }
                          }}
                          className="w-16 text-center border-0 focus:ring-0 py-3 font-medium"
                        />
                        <button
                          onClick={incrementQuantity}
                          className="px-4 py-3 hover:bg-gray-100 transition-colors"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <AddToCartButton
                        productId={product._id}
                        quantity={quantity}
                        disabled={product.stock === 0}
                        fullWidth={true}
                        size="lg"
                        className="flex-1"
                        onSuccess={() =>
                          showToast.success(`${product.title} added to cart!`)
                        }
                      />
                      <button className="p-4 border-2 border-gray-300 rounded-xl hover:bg-gray-100 hover:border-[#c17e30] transition-all duration-200">
                        <Heart className="h-5 w-5 text-gray-700" />
                      </button>
                      <button
                        className="p-4 border-2 border-gray-300 rounded-xl hover:bg-gray-100 hover:border-[#c17e30] transition-all duration-200"
                        onClick={handleShareProduct}
                      >
                        <Share className="h-5 w-5 text-gray-700" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <div className="mb-16">
              <h2 className="text-3xl font-bold text-[#4b3b2b] mb-8 text-center">
                You Might Also Like
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {relatedProducts.map((relatedProduct) => (
                  <Link
                    key={relatedProduct._id}
                    to={`/shop/product/${relatedProduct._id}`}
                    className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2"
                  >
                    <div className="h-56 overflow-hidden relative group">
                      {relatedProduct.images &&
                      relatedProduct.images.length > 0 ? (
                        <img
                          src={`http://localhost:3000/api/images/${relatedProduct.images[0]}`}
                          alt={relatedProduct.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      ) : (
                        <div className="h-full w-full bg-gray-100 flex items-center justify-center">
                          <Package className="h-12 w-12 text-gray-400" />
                        </div>
                      )}
                    </div>
                    <div className="p-6">
                      <h3 className="font-bold text-lg text-[#4b3b2b] mb-2 line-clamp-2 hover:text-[#c17e30] transition-colors">
                        {relatedProduct.title}
                      </h3>
                      <p className="font-bold text-xl text-[#c17e30] mb-3">
                        Rs. {parseFloat(relatedProduct.price).toFixed(2)}
                      </p>
                      {relatedProduct.artisanId && (
                        <p className="text-gray-600 text-sm">
                          by{" "}
                          <span className="font-medium hover:text-[#c17e30] transition-colors">
                            {relatedProduct.artisanId.fullName}
                          </span>
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
