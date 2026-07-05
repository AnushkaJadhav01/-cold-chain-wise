import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Lock,
  Mail,
  Thermometer,
  CheckCircle2,
  Eye,
  EyeOff,
  User,
} from "lucide-react";

const Signup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      sessionStorage.setItem("demo_mode", "true");
      toast.success("Account created successfully!");
      navigate("/dashboard");
    } catch (error: any) {
      toast.error(error.message || "Unable to create an account right now.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex"
      style={{
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        background: "#08111F",
      }}
    >
      {/* Left — Hero image panel */}
      <div className="hidden lg:flex lg:w-[55%] relative overflow-hidden">
        <img
          src={`${import.meta.env.BASE_URL}hero_truck.png`}
          alt="Cold chain logistics"
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* Overlays */}
        <div className="absolute inset-0 bg-[#08111F]/55" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#08111F]/80 via-transparent to-[#08111F]/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08111F]/90 via-transparent to-transparent" />

        {/* Content on image */}
        <div className="relative z-10 flex flex-col justify-center gap-10 p-12 w-full">
          {/* Top — logo */}
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2.5 group w-fit"
          >
            <div className="w-8 h-8 rounded-lg bg-[#2D7EF7] flex items-center justify-center">
              <Thermometer size={16} className="text-white" />
            </div>
            <span className="text-white font-bold text-[16px] tracking-tight group-hover:text-[#4FA3FF] transition-colors">
              Cold Chain Wise
            </span>
          </button>

          {/* Bottom — brand copy */}
          <div>
            <h2 className="text-[32px] font-extrabold text-white leading-tight tracking-tight max-w-[400px]">
              Start managing your cold chain in minutes.
            </h2>
            <p className="mt-4 text-[15px] text-white/60 leading-relaxed max-w-[380px]">
              Create an account and connect your fleet sensors to get instant visibility into temperature, compliance, and delivery performance.
            </p>

            {/* Feature list */}
            <div className="mt-8 flex flex-col gap-3">
              {[
                "Free 14-day trial with full access",
                "No credit card required to start",
                "Connect unlimited IoT sensors",
                "Auto-generated HACCP compliance reports",
              ].map((item) => (
                <span
                  key={item}
                  className="flex items-center gap-2.5 text-[13px] text-white/55 font-medium"
                >
                  <CheckCircle2 size={14} className="text-emerald-400/70 flex-shrink-0" />
                  {item}
                </span>
              ))}
            </div>

            {/* Trust */}
            <div className="mt-8 flex flex-wrap gap-3">
              {["SOC 2 Compliant", "HACCP Ready", "256-bit Encryption"].map((t) => (
                <span
                  key={t}
                  className="text-[11px] text-white/30 font-medium px-2.5 py-1 rounded-full border border-white/[0.06]"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right — Form panel */}
      <div className="w-full lg:w-[45%] flex flex-col min-h-screen">
        {/* Top bar with back button */}
        <div className="flex items-center justify-between px-8 pt-8">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-[13px] font-medium text-[#A6B0C3] hover:text-white transition-colors"
          >
            <ArrowLeft size={16} />
            Back to home
          </button>

          {/* Mobile logo */}
          <div className="flex items-center gap-2 lg:hidden">
            <div className="w-7 h-7 rounded-lg bg-[#2D7EF7] flex items-center justify-center">
              <Thermometer size={14} className="text-white" />
            </div>
            <span className="text-white font-bold text-[14px] tracking-tight">
              Cold Chain Wise
            </span>
          </div>
        </div>

        {/* Form */}
        <div className="flex-1 flex items-start justify-center px-8 pt-16 pb-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="w-full max-w-[380px]"
          >
            <div className="mb-8">
              <h1 className="text-[28px] font-extrabold text-white tracking-tight">
                Create your account
              </h1>
              <p className="mt-2 text-[14px] text-[#A6B0C3]">
                Get started with Cold Chain Wise in under 2 minutes.
              </p>
            </div>

            <form onSubmit={handleSignup} className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-[12px] font-semibold text-[#A6B0C3] uppercase tracking-wide mb-2">
                  Full name
                </label>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A6B0C3]/60" />
                  <input
                    type="text"
                    placeholder="Jane Smith"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-11 pl-10 pr-4 rounded-lg border border-white/[0.1] bg-white/[0.04] text-white text-[14px] placeholder:text-[#A6B0C3]/40 outline-none focus:border-[#2D7EF7]/60 focus:ring-1 focus:ring-[#2D7EF7]/30 transition-all"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-[12px] font-semibold text-[#A6B0C3] uppercase tracking-wide mb-2">
                  Work email
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A6B0C3]/60" />
                  <input
                    type="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full h-11 pl-10 pr-4 rounded-lg border border-white/[0.1] bg-white/[0.04] text-white text-[14px] placeholder:text-[#A6B0C3]/40 outline-none focus:border-[#2D7EF7]/60 focus:ring-1 focus:ring-[#2D7EF7]/30 transition-all"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-[12px] font-semibold text-[#A6B0C3] uppercase tracking-wide mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A6B0C3]/60" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Min. 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    className="w-full h-11 pl-10 pr-11 rounded-lg border border-white/[0.1] bg-white/[0.04] text-white text-[14px] placeholder:text-[#A6B0C3]/40 outline-none focus:border-[#2D7EF7]/60 focus:ring-1 focus:ring-[#2D7EF7]/30 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#A6B0C3] hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-[12px] font-semibold text-[#A6B0C3] uppercase tracking-wide mb-2">
                  Confirm password
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A6B0C3]/60" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
                    className="w-full h-11 pl-10 pr-4 rounded-lg border border-white/[0.1] bg-white/[0.04] text-white text-[14px] placeholder:text-[#A6B0C3]/40 outline-none focus:border-[#2D7EF7]/60 focus:ring-1 focus:ring-[#2D7EF7]/30 transition-all"
                  />
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-lg bg-[#2D7EF7] hover:bg-[#2470E0] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-[14px] transition-colors mt-2"
              >
                {loading ? "Creating account..." : "Create Account"}
              </button>
            </form>

            {/* Terms */}
            <p className="mt-4 text-[11px] text-[#A6B0C3]/40 leading-relaxed text-center">
              By creating an account you agree to our{" "}
              <a href="#" className="text-[#A6B0C3]/60 hover:text-white underline transition-colors">
                Terms of Service
              </a>{" "}
              and{" "}
              <a href="#" className="text-[#A6B0C3]/60 hover:text-white underline transition-colors">
                Privacy Policy
              </a>.
            </p>

            {/* Login link */}
            <p className="mt-6 text-center text-[13px] text-[#A6B0C3]">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-[#2D7EF7] hover:text-[#4FA3FF] font-medium transition-colors"
              >
                Sign in
              </Link>
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Signup;