import { motion } from "framer-motion";
import { ArrowRight, Loader } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { productService } from "../../services/api";

export default function FeaturedProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        setLoading(true);
        const data = await productService.getFeaturedProducts(6); 
        setProducts(data.products || []);
      } catch (err) {
        console.error("Error fetching featured products:", err);
        setError("Failed to load featured products");
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedProducts();
  }, []);

  // Motion Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.2,
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", stiffness: 100, damping: 20 },
    },
    hover: { scale: 1.05, boxShadow: "0 10px 15px rgba(194, 126, 48, 0.4)" },
  };

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex flex-col md:flex-row gap-10">
          {/* Left: Title and CTA */}
          <div className="md:w-1/4 flex flex-col justify-center">
            <h2 className="text-4xl font-bold mb-4 leading-snug">
              Best Selling <br /> Products
            </h2>
            <p className="text-gray-700 mb-8 max-w-sm">
              Easiest way to a healthy life by buying your favorite products
              directly from artisans.
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center text-sm font-semibold border border-black px-5 py-3 rounded-md hover:bg-black hover:text-white transition-colors duration-300"
            >
              See more <ArrowRight size={16} className="ml-2" />
            </Link>
          </div>

          {/* Right: Products Grid */}
          <motion.div
            className="md:w-3/4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6"
            variants={containerVariants}
            initial="hidden"
            animate={!loading && !error ? "visible" : "hidden"}
          >
            {loading ? (
              <div className="col-span-3 flex justify-center items-center py-20">
                <Loader className="animate-spin h-10 w-10 text-[#c17e30]" />
              </div>
            ) : error ? (
              <div className="col-span-3 text-center py-20 text-red-500">
                {error}
              </div>
            ) : products.length === 0 ? (
              <div className="col-span-3 text-center py-20 text-gray-500">
                No featured products found
              </div>
            ) : (
              products.map((product) => (
                <motion.div
                  key={product._id}
                  className="bg-gray-50 rounded-lg p-5 cursor-pointer"
                  variants={cardVariants}
                  whileHover="hover"
                  tabIndex={0}
                  role="link"
                  aria-label={`View details for ${product.title}`}
                >
                  <Link to={`/shop/product/${product._id}`} className="block">
                    <div className="h-52 bg-white rounded-lg mb-4 flex items-center justify-center overflow-hidden shadow-sm">
                      {product.images && product.images.length > 0 ? (
                        <img
                          src={`http://localhost:3000/api/images/${product.images[0]}`}
                          alt={product.title}
                          className="h-full w-full object-cover rounded-lg"
                          loading="lazy"
                        />
                      ) : (
                        <div className="text-gray-400">No Image</div>
                      )}
                    </div>

                    <h3 className="font-semibold text-lg text-[#4b3b2b] mb-1">
                      {product.title}
                    </h3>
                    <p className="font-bold text-[#c17e30] text-xl mb-1">
                      Rs. {parseFloat(product.price).toFixed(2)}
                    </p>
                    <p className="text-sm text-gray-500 uppercase tracking-wide">
                      {product.category}
                    </p>
                  </Link>
                </motion.div>
              ))
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
