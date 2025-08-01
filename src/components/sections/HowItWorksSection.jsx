export default function HowItWorksSection() {
  return (
    <section className="py-16 bg-emerald-50">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center mb-10">
          How Fair Circle Works
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-600 text-white font-bold text-xl mb-4">
              1
            </div>
            <h3 className="font-semibold text-xl mb-2">Artisans Create</h3>
            <p className="text-gray-600">
              Skilled artisans craft unique products using traditional
              techniques and sustainable materials.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-600 text-white font-bold text-xl mb-4">
              2
            </div>
            <h3 className="font-semibold text-xl mb-2">Fair Circle Connects</h3>
            <p className="text-gray-600">
              We provide a platform that connects artisans directly to global
              buyers, eliminating unnecessary middlemen.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-600 text-white font-bold text-xl mb-4">
              3
            </div>
            <h3 className="font-semibold text-xl mb-2">You Support</h3>
            <p className="text-gray-600">
              Your purchase supports artisans' livelihoods, preserves cultural
              heritage, and promotes sustainable practices.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
