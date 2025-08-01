import { ArrowLeft, Eye, EyeOff, Key, Lock, Mail } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import Footer from "../components/layout/Footer";
import Header from "../components/layout/Header";
import { authService } from "../services/api";
import { showToast } from "../utils/toast";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState("email"); // 'email' or 'reset'
  const [email, setEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    otp: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await authService.forgotPassword(email);
      showToast.success(result.message);
      setStep("reset");
    } catch (error) {
      console.error("Forgot password error:", error);
      const errorMessage =
        error.response?.data?.message ||
        "Failed to send reset email. Please try again.";
      showToast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();

    if (formData.newPassword !== formData.confirmPassword) {
      showToast.error("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const result = await authService.resetPassword(
        email,
        formData.otp,
        formData.newPassword
      );
      showToast.success(result.message);
      // Redirect to login after successful reset
      window.location.href = "/login";
    } catch (error) {
      console.error("Reset password error:", error);
      const errorMessage =
        error.response?.data?.message ||
        "Failed to reset password. Please try again.";
      showToast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <div className="bg-[#f9f5ef] min-h-screen">
      <Header />
      <main className="py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-md mx-auto">
            {/* Back to Login Link */}
            <Link
              to="/login"
              className="inline-flex items-center text-[#c17e30] hover:text-[#a66b26] transition-colors mb-6 font-medium"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Login
            </Link>

            {/* Artsy Header */}
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-gradient-to-br from-[#c17e30] to-[#a66b26] rounded-full mx-auto mb-4 flex items-center justify-center shadow-lg">
                {step === "email" ? (
                  <Key className="h-10 w-10 text-white" />
                ) : (
                  <Lock className="h-10 w-10 text-white" />
                )}
              </div>
              <h1 className="text-4xl font-bold text-[#4b3b2b] mb-2">
                {step === "email" ? "Forgot Password?" : "Reset Password"}
              </h1>
              <p className="text-gray-600">
                {step === "email"
                  ? "No worries, we'll help you get back in"
                  : "Enter your new password to complete the reset"}
              </p>
            </div>

            {/* Form Card */}
            <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
              {step === "email" ? (
                <form onSubmit={handleEmailSubmit} className="space-y-6">
                  <div className="text-center mb-6">
                    <p className="text-gray-600">
                      Enter your email address and we'll send you a verification
                      code to reset your password.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-semibold text-[#4b3b2b] mb-2"
                    >
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        id="email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#c17e30] focus:border-[#c17e30] transition-all placeholder-gray-400"
                        placeholder="Enter your email address"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-[#c17e30] to-[#a66b26] text-white py-3 px-4 rounded-xl hover:from-[#a66b26] hover:to-[#8b5a20] transition-all duration-300 font-semibold text-lg shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02]"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2"></div>
                        Sending Code...
                      </div>
                    ) : (
                      "Send Reset Code"
                    )}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleResetSubmit} className="space-y-6">
                  <div className="text-center mb-6">
                    <p className="text-gray-600">
                      Enter the verification code sent to{" "}
                      <span className="font-semibold text-[#c17e30]">
                        {email}
                      </span>{" "}
                      and create your new password.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="otp"
                      className="block text-sm font-semibold text-[#4b3b2b] mb-2"
                    >
                      Verification Code
                    </label>
                    <div className="relative">
                      <Key className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        id="otp"
                        name="otp"
                        type="text"
                        required
                        value={formData.otp}
                        onChange={handleChange}
                        className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#c17e30] focus:border-[#c17e30] transition-all text-center tracking-[0.3em] font-bold"
                        placeholder="••••"
                        maxLength="4"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="newPassword"
                      className="block text-sm font-semibold text-[#4b3b2b] mb-2"
                    >
                      New Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        id="newPassword"
                        name="newPassword"
                        type={showPassword ? "text" : "password"}
                        required
                        value={formData.newPassword}
                        onChange={handleChange}
                        className="w-full pl-12 pr-12 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#c17e30] focus:border-[#c17e30] transition-all placeholder-gray-400"
                        placeholder="Enter new password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 hover:text-[#c17e30] transition-colors"
                      >
                        {showPassword ? <EyeOff /> : <Eye />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="confirmPassword"
                      className="block text-sm font-semibold text-[#4b3b2b] mb-2"
                    >
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        id="confirmPassword"
                        name="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        required
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        className="w-full pl-12 pr-12 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#c17e30] focus:border-[#c17e30] transition-all placeholder-gray-400"
                        placeholder="Confirm new password"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 hover:text-[#c17e30] transition-colors"
                      >
                        {showConfirmPassword ? <EyeOff /> : <Eye />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-[#c17e30] to-[#a66b26] text-white py-3 px-4 rounded-xl hover:from-[#a66b26] hover:to-[#8b5a20] transition-all duration-300 font-semibold text-lg shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02]"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2"></div>
                        Resetting Password...
                      </div>
                    ) : (
                      "Reset Password"
                    )}
                  </button>
                </form>
              )}

              {/* Additional Options */}
              <div className="mt-6 text-center">
                {step === "reset" && (
                  <button
                    onClick={() => setStep("email")}
                    className="text-sm text-[#c17e30] hover:text-[#a66b26] transition-colors font-medium"
                  >
                    Didn't receive the code? Send again
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
