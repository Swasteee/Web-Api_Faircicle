import { Facebook, Instagram, Twitter } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 pt-12 pb-6">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between gap-8">
          <div className="md:w-1/3">
            <h3 className="text-xl font-bold mb-4">Fair Circle</h3>
            <p className="text-gray-600 mb-6">
              Connecting conscious buyers with Nepali artisans through fair
              trade and sustainable products.
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-gray-600 hover:text-black">
                <Facebook size={20} />
              </a>
              <a href="#" className="text-gray-600 hover:text-black">
                <Instagram size={20} />
              </a>
              <a href="#" className="text-gray-600 hover:text-black">
                <Twitter size={20} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-4">Shop</h4>
            <ul className="space-y-2 text-gray-600">
              <li>
                <Link to="/shop" className="hover:text-black transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  to="/shop/new-arrivals"
                  className="hover:text-black transition-colors"
                >
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link
                  to="/shop/featured"
                  className="hover:text-black transition-colors"
                >
                  Featured
                </Link>
              </li>
              <li>
                <Link
                  to="/shop/categories"
                  className="hover:text-black transition-colors"
                >
                  Categories
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-4">Company</h4>
            <ul className="space-y-2 text-gray-600">
              <li>
                <Link
                  to="/about"
                  className="hover:text-black transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  to="/artisans"
                  className="hover:text-black transition-colors"
                >
                  Artisans
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="hover:text-black transition-colors"
                >
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-black transition-colors">
                  Blog
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-4">Contact</h4>
            <div className="text-gray-600 mb-2">
              <a href="mailto:info@faircircle.com">info@faircircle.com</a>
            </div>
            <div className="text-gray-600">
              <p>Kathmandu, Nepal</p>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-gray-200 text-sm text-gray-600 text-center">
          <p>© {new Date().getFullYear()} Fair Circle. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
