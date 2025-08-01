import { Link } from "react-router-dom";

export default function ArtisanStories() {
  const artisans = [
    {
      id: 1,
      name: "Sunita Tamang",
      location: "Bhaktapur",
      craft: "Textile Weaving",
      story:
        "Sunita learned traditional weaving techniques from her grandmother and has been creating textiles for over 15 years. Through Fair Circle, she's been able to expand her business and send her children to school.",
      image: null,
    },
    {
      id: 2,
      name: "Krishna Shrestha",
      location: "Lalitpur",
      craft: "Metal Crafting",
      story:
        "Krishna comes from a long line of Newari metalworkers. His intricate copper and brass work preserves ancient techniques while creating sustainable income for his community.",
      image: null,
    },
    {
      id: 3,
      name: "Parvati Gurung",
      location: "Pokhara",
      craft: "Natural Fiber Products",
      story:
        "After facing hardship as a single mother, Parvati joined a women's cooperative where she learned to create beautiful baskets and home goods from local natural materials.",
      image: null,
    },
  ];

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center mb-2">
          Meet Our Artisans
        </h2>
        <p className="text-gray-600 text-center mb-10 max-w-2xl mx-auto">
          Behind every product is a skilled artisan with a unique story and
          traditional craft passed down through generations.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {artisans.map((artisan) => (
            <div
              key={artisan.id}
              className="bg-gray-50 rounded-lg overflow-hidden shadow"
            >
              <div className="h-64 bg-emerald-100 relative overflow-hidden">
                {/* Placeholder for artisan image */}
                <div className="absolute inset-0 flex items-center justify-center text-emerald-700 text-opacity-70">
                  {artisan.name} - {artisan.craft}
                </div>
              </div>
              <div className="p-6">
                <h3 className="font-semibold text-xl mb-1">{artisan.name}</h3>
                <div className="text-emerald-600 mb-3">
                  {artisan.craft} • {artisan.location}
                </div>
                <p className="text-gray-600">{artisan.story}</p>
                <Link
                  to={`/artisans/${artisan.id}`}
                  className="mt-4 inline-block px-4 py-2 text-emerald-600 font-medium hover:underline transition-colors"
                >
                  Read full story →
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            to="/artisans"
            className="inline-block px-6 py-3 bg-emerald-600 text-white font-medium rounded hover:bg-emerald-700 transition-colors"
          >
            Meet All Artisans
          </Link>
        </div>
      </div>
    </section>
  );
}
