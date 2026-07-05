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
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { setDemoMode } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (!email.trim() || !password.trim()) {
        toast.error("Please enter your email and password.");
        return;
      }

      setDemoMode();
      toast.success("Welcome back!");
      navigate("/dashboard");
    } catch (error: any) {
      toast.error(error.message || "Unable to sign in right now.");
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
              Monitor your entire cold chain from one dashboard.
            </h2>
            <p className="mt-4 text-[15px] text-white/60 leading-relaxed max-w-[380px]">
              Real-time temperature tracking, AI route optimization, and automated compliance — built for enterprise logistics.
            </p>

            {/* Stats row */}
            <div className="mt-8 flex gap-8">
              {[
                { value: "99.8%", label: "Accuracy" },
                { value: "500+", label: "Fleets" },
                { value: "24/7", label: "Monitoring" },
              ].map((s) => (
                <div key={s.label}>
                  <p className="text-[24px] font-extrabold text-white">{s.value}</p>
                  <p className="text-[12px] text-white/40 font-medium mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Trust indicators */}
            <div className="mt-8 flex flex-wrap gap-3">
              {["SOC 2 Compliant", "HACCP Ready", "256-bit Encryption"].map((t) => (
                <span
                  key={t}
                  className="flex items-center gap-1.5 text-[12px] text-white/50 font-medium"
                >
                  <CheckCircle2 size={12} className="text-emerald-400/70" />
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
                Welcome back
              </h1>
              <p className="mt-2 text-[14px] text-[#A6B0C3]">
                Sign in to access your cold chain dashboard.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              {/* Email */}
              <div>
                <label className="block text-[12px] font-semibold text-[#A6B0C3] uppercase tracking-wide mb-2">
                  Email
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
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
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

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-lg bg-[#2D7EF7] hover:bg-[#2470E0] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-[14px] transition-colors mt-2"
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            {/* Demo bypass */}
            <div className="mt-6 pt-5 border-t border-white/[0.06]">
              <p className="text-[11px] text-[#A6B0C3]/50 uppercase tracking-wide font-medium mb-2.5 text-center">
                Development only
              </p>
              <button
                onClick={() => {
                  setDemoMode();
                  toast.success("Demo mode activated!");
                  navigate("/dashboard");
                }}
                className="w-full h-10 rounded-lg border border-dashed border-white/[0.12] bg-transparent hover:bg-white/[0.04] text-[#A6B0C3]/70 hover:text-white text-[13px] font-medium transition-all"
              >
                ⚡ Bypass Login (Dev Mode)
              </button>
            </div>

            {/* Sign up link */}
            <p className="mt-6 text-center text-[13px] text-[#A6B0C3]">
              Don't have an account?{" "}
              <Link
                to="/signup"
                className="text-[#2D7EF7] hover:text-[#4FA3FF] font-medium transition-colors"
              >
                Create one
              </Link>
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Login;