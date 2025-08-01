import { Award, ChevronRight, Globe, Heart, Users } from "lucide-react";
import { Link } from "react-router-dom";

export default function MissionSection() {
  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold mb-4">Our Mission</h2>
          <p className="text-lg text-gray-600 mb-6">
            Fair Circle connects conscious global buyers with talented Nepali
            artisans, creating sustainable livelihoods while preserving
            traditional craftsmanship.
          </p>
          <Link
            to="/about"
            className="inline-flex items-center text-emerald-600 font-medium hover:underline"
          >
            Learn more about our impact{" "}
            <ChevronRight size={16} className="ml-1" />
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-emerald-100 mb-4">
              <Users className="text-emerald-600" size={24} />
            </div>
            <h3 className="font-semibold text-lg mb-2">
              Empowering Communities
            </h3>
            <p className="text-gray-600">
              Supporting marginalized artisans, especially women, to gain
              financial independence.
            </p>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-emerald-100 mb-4">
              <Globe className="text-emerald-600" size={24} />
            </div>
            <h3 className="font-semibold text-lg mb-2">
              Environmental Sustainability
            </h3>
            <p className="text-gray-600">
              Promoting eco-friendly practices and sustainable materials in all
              our products.
            </p>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-emerald-100 mb-4">
              <Heart className="text-emerald-600" size={24} />
            </div>
            <h3 className="font-semibold text-lg mb-2">
              Preserving Traditions
            </h3>
            <p className="text-gray-600">
              Celebrating and sustaining Nepal's rich cultural heritage and
              craftsmanship.
            </p>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-emerald-100 mb-4">
              <Award className="text-emerald-600" size={24} />
            </div>
            <h3 className="font-semibold text-lg mb-2">Fair Trade Certified</h3>
            <p className="text-gray-600">
              Ensuring artisans receive fair compensation for their skill and
              labor.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
