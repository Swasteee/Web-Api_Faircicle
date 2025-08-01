import { Link } from "react-router-dom";

export default function CtaSection() {
  return (
    <section className="py-16 bg-emerald-700 text-white">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-3xl font-bold mb-4">
          Join the Fair Circle Community
        </h2>
        <p className="text-xl text-emerald-100 mb-8 max-w-2xl mx-auto">
          Sign up today to discover unique handcrafted products and connect with
          talented artisans from Nepal.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            to="/shop"
            className="px-6 py-3 bg-white text-emerald-700 font-medium rounded-md hover:bg-emerald-50 transition-colors"
          >
            Shop Now
          </Link>
          <Link
            to="/register/artisan"
            className="px-6 py-3 border border-white text-white font-medium rounded-md hover:bg-emerald-600 transition-colors"
          >
            Become an Artisan
          </Link>
        </div>
      </div>
    </section>
  );
}
