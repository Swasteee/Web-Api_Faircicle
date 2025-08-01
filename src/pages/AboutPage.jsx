import Footer from "../components/layout/Footer";
import Header from "../components/layout/Header";

export default function AboutPage() {
  return (
    <div>
      <Header />
      <main className="min-h-screen py-10">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold mb-6">About Fair Circle</h1>
          <p className="text-gray-600">
            This is a placeholder for the About page. Information about Fair
            Circle's mission and story will be displayed here.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
