import { ArrowRight, CheckCircle, Circle } from "lucide-react";
import { Link } from "react-router-dom";

export default function ArtisanOnboardingGuide({
  currentStep = 1,
  artisanProfile,
}) {
  const steps = [
    {
      id: 1,
      title: "Complete Your Profile",
      description:
        "Add your basic information, shop details, and specializations",
      completed: !!artisanProfile,
      link: artisanProfile ? "/artisan/profile/edit" : "/artisan/profile/setup",
    },
    {
      id: 2,
      title: "Wait for Approval",
      description: "Admin will review and approve your artisan profile",
      completed:
        artisanProfile?.approved === true ||
        artisanProfile?.isApproved === true,
      disabled: !artisanProfile,
    },
    {
      id: 3,
      title: "Add Your First Product",
      description: "Upload photos and details of your handmade products",
      completed: false, 
      disabled:
        artisanProfile?.approved !== true &&
        artisanProfile?.isApproved !== true,
      link: "/artisan/products/add",
    },
    {
      id: 4,
      title: "Start Selling",
      description: "Your products will be visible to customers",
      completed: false,
      disabled:
        artisanProfile?.approved !== true &&
        artisanProfile?.isApproved !== true,
    },
  ];

  return (
    <div className="bg-gradient-to-r from-emerald-50 to-blue-50 rounded-lg p-6 mb-8">
      <h2 className="text-xl font-semibold mb-2">
        Getting Started as an Artisan
      </h2>
      <p className="text-gray-600 mb-6">
        Follow these steps to set up your shop and start selling
      </p>

      <div className="space-y-4">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center gap-4">
            <div className="flex-shrink-0">
              {step.completed ? (
                <CheckCircle className="h-6 w-6 text-green-500" />
              ) : step.disabled ? (
                <Circle className="h-6 w-6 text-gray-300" />
              ) : (
                <Circle className="h-6 w-6 text-emerald-500" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div
                className={`font-medium ${
                  step.disabled
                    ? "text-gray-400"
                    : step.completed
                    ? "text-green-700"
                    : "text-gray-900"
                }`}
              >
                {step.title}
              </div>
              <div
                className={`text-sm ${
                  step.disabled ? "text-gray-400" : "text-gray-600"
                }`}
              >
                {step.description}
              </div>
            </div>

            {step.link && !step.completed && !step.disabled && (
              <Link
                to={step.link}
                className="flex items-center gap-1 px-4 py-2 bg-emerald-600 text-white text-sm rounded-md hover:bg-emerald-700 transition-colors"
              >
                {step.id === 1 ? "Start" : "Continue"}
                <ArrowRight className="h-3 w-3" />
              </Link>
            )}

            {step.completed && (
              <span className="text-sm text-green-600 font-medium">
                Completed
              </span>
            )}

            {step.disabled && (
              <span className="text-sm text-gray-400">Pending</span>
            )}
          </div>
        ))}
      </div>

      {(artisanProfile?.approved === false ||
        artisanProfile?.isApproved === false) && (
        <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
          <div className="text-sm text-yellow-800">
            <strong>Profile Under Review:</strong> Your profile is being
            reviewed by our admin team. This typically takes 1-2 business days.
            You'll receive an email notification once approved.
          </div>
        </div>
      )}

      {artisanProfile?.rejectionReason && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
          <div className="text-sm text-red-800">
            <strong>Profile Rejected:</strong> {artisanProfile.rejectionReason}
            <div className="mt-2">
              <Link
                to="/artisan/profile/edit"
                className="text-red-600 hover:text-red-700 underline"
              >
                Edit your profile to address these issues
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
