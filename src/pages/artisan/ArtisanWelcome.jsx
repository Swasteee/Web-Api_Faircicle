import {
  ArrowRight,
  CheckCircle,
  Clock,
  FileText,
  ShoppingBag,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Footer from "../../components/layout/Footer";
import Header from "../../components/layout/Header";
import { useAuth } from "../../contexts/AuthContext";

export default function ArtisanWelcome() {
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);

  const benefits = [
    {
      icon: Users,
      title: "Reach Global Customers",
      description:
        "Connect with customers worldwide who appreciate authentic handmade crafts",
    },
    {
      icon: ShoppingBag,
      title: "Easy Selling Tools",
      description:
        "Simple tools to upload products, manage orders, and track your earnings",
    },
    {
      icon: FileText,
      title: "Fair Commission",
      description:
        "Competitive commission rates with transparent pricing and fast payments",
    },
    {
      icon: Clock,
      title: "Flexible Schedule",
      description:
        "Work at your own pace and manage your shop on your own terms",
    },
  ];

  const nextSteps = [
    {
      title: "Complete Your Profile",
      description: "Tell us about your craft, experience, and specializations",
    },
    {
      title: "Wait for Approval",
      description:
        "Our team will review your profile (usually within 24-48 hours)",
    },
    {
      title: "Add Your Products",
      description: "Upload photos and descriptions of your handmade items",
    },
    {
      title: "Start Selling",
      description:
        "Your products will be visible to customers and you can start earning",
    },
  ];

  useEffect(() => {
    if (user?.role !== "artisan") {
      window.location.href = "/";
      return;
    }
  }, [user]);

  return (
    <div>
      <Header />
      <main className="min-h-screen py-10 bg-gradient-to-br from-emerald-50 to-blue-50">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Welcome Header */}
          <div className="text-center mb-12">
            <div className="mb-6">
              <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Welcome to Fair Circle, {user?.fullName?.split(" ")[0]}! 🎉
            </h1>
            <p className="text-xl text-gray-600 mb-6">
              You're now part of a community that celebrates authentic Nepali
              craftsmanship
            </p>
            <div className="max-w-2xl mx-auto">
              <p className="text-gray-600 leading-relaxed">
                We're excited to help you share your beautiful handmade
                creations with the world. Fair Circle connects skilled artisans
                like you with customers who value quality, authenticity, and the
                stories behind each piece.
              </p>
            </div>
          </div>

          {/* Benefits Section */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-center mb-8">
              Benefits for Artisans
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {benefits.map((benefit, index) => (
                <div key={index} className="bg-white rounded-lg p-6 shadow-sm">
                  <benefit.icon className="h-8 w-8 text-emerald-600 mb-3" />
                  <h3 className="font-semibold text-gray-900 mb-2">
                    {benefit.title}
                  </h3>
                  <p className="text-gray-600 text-sm">{benefit.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Next Steps */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-center mb-8">
              Your Journey to Success
            </h2>
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="space-y-6">
                {nextSteps.map((step, index) => (
                  <div key={index} className="flex items-start gap-4">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        index === 0
                          ? "bg-emerald-600 text-white"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">
                        {step.title}
                      </h3>
                      <p className="text-gray-600 text-sm mt-1">
                        {step.description}
                      </p>
                      <span className="text-xs text-emerald-600 font-medium">
                        {step.time}
                      </span>
                    </div>
                    {index < nextSteps.length - 1 && (
                      <div className="w-px h-8 bg-gray-200 ml-4 mt-8" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>



          {/* Call to Action */}
          <div className="text-center">
            <div className="bg-white rounded-lg shadow-sm p-8">
              <h3 className="text-xl font-semibold mb-4">
                Ready to Get Started?
              </h3>
           
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  to="/artisan/profile/setup"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
                >
                  Complete Your Profile
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

        
        </div>
      </main>
      <Footer />
    </div>
  );
}
