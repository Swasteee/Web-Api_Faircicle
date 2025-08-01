import { Heart, Loader, Minus, Package, Plus, Share } from "lucide-react";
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
      <div>
        <Header />
        <div className="min-h-screen flex justify-center items-center">
          <Loader className="animate-spin h-8 w-8 text-primary" />
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div>
        <Header />
        <div className="min-h-screen container mx-auto px-4 py-16">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900">
              {error || "Product not found"}
            </h2>
            <p className="mt-2 text-gray-600">
              Sorry, we couldn't find the product you're looking for.
            </p>
            <Link
              to="/shop"
              className="mt-6 inline-block px-6 py-3 bg-primary text-white rounded-md hover:bg-primary-dark"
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
    <div>
      <Header />
      <main className="min-h-screen py-10">
        <div className="container mx-auto px-4">
          {/* Breadcrumb */}
          <nav className="mb-6">
            <ol className="flex text-sm">
              <li className="hover:underline">
                <Link to="/">Home</Link>
              </li>
              <li className="mx-2">/</li>
              <li className="hover:underline">
                <Link to="/shop">Shop</Link>
              </li>
              <li className="mx-2">/</li>
              <li className="hover:underline">
                <Link to={`/shop/category/${product.category}`}>
                  {product.category}
                </Link>
              </li>
              <li className="mx-2">/</li>
              <li className="text-gray-500 truncate max-w-xs">
                {product.title}
              </li>
            </ol>
          </nav>

          {/* Product Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-16">
            {/* Product Images */}
            <div>
              <div className="bg-gray-100 rounded-lg overflow-hidden h-96 mb-4">
                {product.images && product.images.length > 0 ? (
                  <img
                    src={`http://localhost:3000/api/images/${product.images[mainImage]}`}
                    alt={product.title}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center">
                    <Package className="h-16 w-16 text-gray-400" />
                  </div>
                )}
              </div>

              {/* Image Thumbnails */}
              {product.images && product.images.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {product.images.map((image, index) => (
                    <div
                      key={index}
                      onClick={() => setMainImage(index)}
                      className={`h-24 bg-gray-100 rounded-md overflow-hidden cursor-pointer ${
                        mainImage === index
                          ? "ring-2 ring-primary"
                          : "hover:opacity-80"
                      }`}
                    >
                      <img
                        src={`http://localhost:3000/api/images/${image}`}
                        alt={`${product.title} - Image ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div>
              <h1 className="text-3xl font-bold mb-2">{product.title}</h1>
              <p className="text-2xl font-bold text-primary mb-4">
                ${parseFloat(product.price).toFixed(2)}
              </p>

              {/* Product Meta Info */}
              <div className="space-y-2 mb-6">
                <p className="text-sm">
                  <span className="font-medium">Category:</span>{" "}
                  {product.category}
                </p>
                <p className="text-sm">
                  <span className="font-medium">Artisan:</span>{" "}
                  {product.artisanId ? (
                    <Link
                      to={`/artisans/${product.artisanId._id}`}
                      className="text-primary hover:underline"
                    >
                      {product.artisanId.fullName}
                    </Link>
                  ) : (
                    "Unknown Artisan"
                  )}
                </p>
                <p className="text-sm">
                  <span className="font-medium">Availability:</span>{" "}
                  {product.stock > 0 ? (
                    product.stock > 10 ? (
                      <span className="text-green-600">In Stock</span>
                    ) : (
                      <span className="text-amber-600">
                        Only {product.stock} left
                      </span>
                    )
                  ) : (
                    <span className="text-red-600">Out of Stock</span>
                  )}
                </p>
              </div>

              {/* Product Badges */}
              <div className="mb-6 flex flex-wrap gap-3">
                {product.fairTrade && (
                  <div className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm flex items-center">
                    <svg
                      className="w-4 h-4 mr-1"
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
                  <div className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm flex items-center">
                    <svg
                      className="w-4 h-4 mr-1"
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

              {/* Description */}
              <div className="mb-6">
                <h3 className="text-lg font-medium mb-2">Description</h3>
                <p className="text-gray-700 whitespace-pre-line">
                  {product.description}
                </p>
              </div>

              {/* Materials */}
              {product.materials && product.materials.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-medium mb-2">Materials</h3>
                  <div className="flex flex-wrap gap-2">
                    {product.materials.map((material, index) => (
                      <span
                        key={index}
                        className="inline-block px-3 py-1 text-sm bg-gray-100 rounded-full"
                      >
                        {material}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Dimensions */}
              {product.dimensions && (
                <div className="mb-6">
                  <h3 className="text-lg font-medium mb-2">Dimensions</h3>
                  <p className="text-gray-700">
                    {product.dimensions.length &&
                      `Length: ${product.dimensions.length}${product.dimensions.unit}`}
                    {product.dimensions.width &&
                      `, Width: ${product.dimensions.width}${product.dimensions.unit}`}
                    {product.dimensions.height &&
                      `, Height: ${product.dimensions.height}${product.dimensions.unit}`}
                  </p>
                </div>
              )}

              {/* Additional Specifications */}
              {product.specifications && (
                <div className="mb-6">
                  <h3 className="text-lg font-medium mb-2">Specifications</h3>
                  <div className="space-y-2">
                    {Object.entries(product.specifications).map(
                      ([key, value]) => (
                        <div key={key} className="flex">
                          <span className="w-1/3 font-medium text-gray-700">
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
                    <span className="mr-4 font-medium">Quantity:</span>
                    <div className="flex items-center border rounded-md">
                      <button
                        onClick={decrementQuantity}
                        className="px-3 py-2 hover:bg-gray-100"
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
                        className="w-12 text-center border-0 focus:ring-0"
                      />
                      <button
                        onClick={incrementQuantity}
                        className="px-3 py-2 hover:bg-gray-100"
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
                    <button className="p-3 border border-gray-300 rounded-md hover:bg-gray-100">
                      <Heart className="h-5 w-5 text-gray-700" />
                    </button>
                    <button
                      className="p-3 border border-gray-300 rounded-md hover:bg-gray-100"
                      onClick={handleShareProduct}
                    >
                      <Share className="h-5 w-5 text-gray-700" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <div className="mb-16">
              <h2 className="text-2xl font-bold mb-6">You Might Also Like</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {relatedProducts.map((relatedProduct) => (
                  <Link
                    key={relatedProduct._id}
                    to={`/shop/product/${relatedProduct._id}`}
                    className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="h-48 overflow-hidden">
                      {relatedProduct.images &&
                      relatedProduct.images.length > 0 ? (
                        <img
                          src={`http://localhost:3000/api/images/${relatedProduct.images[0]}`}
                          alt={relatedProduct.title}
                          className="h-full w-full object-cover hover:scale-105 transition-transform"
                        />
                      ) : (
                        <div className="h-full w-full bg-gray-100 flex items-center justify-center">
                          <span className="text-gray-400">No Image</span>
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-medium text-lg truncate hover:text-primary">
                        {relatedProduct.title}
                      </h3>
                      <p className="font-bold mt-1 text-primary">
                        ${parseFloat(relatedProduct.price).toFixed(2)}
                      </p>
                      {relatedProduct.artisanId && (
                        <p className="text-gray-500 text-sm mt-1">
                          By{" "}
                          <Link
                            to={`/artisans/${relatedProduct.artisanId._id}`}
                            className="hover:text-primary"
                          >
                            {relatedProduct.artisanId.fullName}
                          </Link>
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
