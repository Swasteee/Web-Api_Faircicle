import Footer from "../components/layout/Footer";
import Header from "../components/layout/Header";
import CategoriesSection from "../components/sections/CategoriesSection";
import FeaturedProducts from "../components/sections/FeaturedProducts";
import HeroSection from "../components/sections/HeroSection";
import ServicesSection from "../components/sections/ServicesSection";


export default function LandingPage() {
  return (
    <div>
      <Header />

      <main>
        <HeroSection />
        <FeaturedProducts />
        <CategoriesSection />
        <ServicesSection />
      </main>

      <Footer />
    </div>
  );
}
