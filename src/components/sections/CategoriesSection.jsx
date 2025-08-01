import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function CategoriesSection() {
  
  const categories = [
    {
      id: 1,
      name: "Natural Pashmina",
      image: null,
      slug: "natural-pashmina",
    },
    {
      id: 2,
      name: "Bags",
      image: null,
      description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
      slug: "bags",
    },
    {
      id: 3,
      name: "Accessories",
      image: null,
      slug: "accessories",
    },
  ];

  return (
    <section className="py-16 bg-[#f5efd6]">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center mb-2">Categories</h2>
        <p className="text-gray-600 text-center mb-10">
          Find what you are looking for
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {categories.map((category) => (
            <div key={category.id} className="flex flex-col">
              <div className="h-64 bg-white rounded-lg mb-4 flex items-center justify-center">
                {/* Placeholder for category image */}
                <div className="text-gray-400">{category.name} Image</div>
              </div>
              <h3 className="font-medium text-lg text-center">
                {category.name}
              </h3>
              {category.description && (
                <p className="text-gray-600 text-center text-sm mt-1">
                  {category.description}
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            to="/shop/categories"
            className="inline-flex items-center bg-white text-sm font-medium px-6 py-3 rounded-sm hover:bg-gray-100 transition-colors"
          >
            Explore <ArrowRight size={16} className="ml-2" />
          </Link>
        </div>
      </div>
    </section>
  );
}
