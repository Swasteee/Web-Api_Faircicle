import { motion } from "framer-motion";
import { Search } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="bg-[#f9f5ef] text-[#4b3b2b] p-10 py-16 md:py-20">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          {/* Text Content */}
          <div className="relative max-w-xl">
            <motion.h1
              initial={{ opacity: 0, y: -50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1 }}
              className="text-4xl md:text-7xl font-bold mb-4 leading-tight tracking-tight font-serif drop-shadow-sm"
            >
              Connecting Enthusiasts <br />
              with <br />
              <span className="text-[#c17e30]">Artisans</span>
            </motion.h1>
            <p className="text-lg md:text-xl max-w-md mb-8 text-[#6b5841] font-medium">
              Discover unique, homemade goods directly from skilled artisans
              near you.
            </p>

            {/* Search bar and CTA */}

            <div className="flex items-center max-w-md gap-4">
              <div className="relative flex-grow">
                <input
                  type="text"
                  aria-label="Search for homemade goods"
                  placeholder="What homemade goods are you looking for?"
                  className="w-full py-3 px-5 pr-12 rounded-full border border-[#cdbb91] shadow-md focus:border-[#c17e30] focus:ring-2 focus:ring-[#c17e30] transition outline-none bg-white text-[#4b3b2b]"
                />
                <button
                  aria-label="Search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-[#c17e30] hover:bg-[#a66320] rounded-full p-2 shadow-lg transition"
                >
                  <Search className="h-5 w-5 text-white" />
                </button>
              </div>

              <button className="bg-[#c17e30] hover:bg-[#a66320] text-white font-medium py-3 px-6 rounded-full shadow-md transition">
                Browse All
              </button>
            </div>
          </div>

          {/* Image */}
          <div className="hidden md:flex justify-center relative">
            <motion.div
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 300 }}
              className="bg-[#c17e30] rounded-full p-6 shadow-xl w-96 aspect-square flex items-center justify-center"
            >
              <div className="w-5/6 h-5/6 bg-white rounded-lg overflow-hidden shadow-lg">
                <img
                  src="src/assets/hero.png"
                  alt="Homemade artisan goods"
                  className="w-full h-full object-cover"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
