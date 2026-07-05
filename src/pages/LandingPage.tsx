import { useNavigate } from "react-router-dom";
import { motion, useInView, type Variants } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import {
  Thermometer,
  MapPin,
  ShieldCheck,
  TrendingUp,
  BarChart3,
  ArrowRight,
  Play,
  CheckCircle2,
  Twitter,
  Linkedin,
  Github,
  Menu,
  X,
  ChevronRight,
  AlertTriangle,
  Navigation,
  FileText,
  Activity,
} from "lucide-react";


const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: "easeOut" } },
};

const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.6, ease: "easeOut" } },
};

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

function AnimatedSection({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div
      ref={ref}
      variants={stagger}
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (el) {
    const offset = 68; // header height
    const top = el.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: "smooth" });
  }
}

function Header() {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");

  const navLinks: { label: string; id: string }[] = [
    { label: "Features", id: "features" },
    { label: "Demo", id: "dashboard" },
    { label: "How It Works", id: "how-it-works" },
    { label: "Contact", id: "contact" },
  ];

  useEffect(() => {
    const sectionIds = navLinks.map((l) => l.id);
    const observers: IntersectionObserver[] = [];

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) setActiveSection(id); },
        { rootMargin: "-60px 0px -55% 0px", threshold: 0 }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/[0.06] backdrop-blur-xl"
      style={{ background: "rgba(8,17,31,0.82)" }}>
      <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between">
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="flex items-center gap-2.5 group"
        >
          <div className="w-7 h-7 rounded-lg bg-[#2D7EF7] flex items-center justify-center flex-shrink-0">
            <Thermometer size={14} className="text-white" />
          </div>
          <span className="text-white font-bold text-[15px] tracking-tight group-hover:text-[#4FA3FF] transition-colors">
            Cold Chain Wise
          </span>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map(({ label, id }) => {
            const isActive = activeSection === id;
            return (
              <button
                key={id}
                onClick={() => scrollToSection(id)}
                className={`px-4 py-2 text-[13.5px] font-medium rounded-md transition-colors duration-150 ${
                  isActive
                    ? "text-white bg-white/[0.06]"
                    : "text-[#A6B0C3] hover:text-white"
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={() => navigate("/login")}
            className="px-4 py-2 text-[13.5px] font-medium text-[#A6B0C3] hover:text-white transition-colors"
          >
            Login
          </button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/login")}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2D7EF7] hover:bg-[#2470E0] text-white text-[13.5px] font-semibold transition-colors"
          >
            Launch Dashboard
            <ChevronRight size={14} />
          </motion.button>
        </div>

        {/* Mobile menu toggle */}
        <button
          className="md:hidden text-[#A6B0C3] hover:text-white"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile nav */}
      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden border-t border-white/[0.06] px-6 py-4 flex flex-col gap-2"
          style={{ background: "rgba(8,17,31,0.96)" }}
        >
          {navLinks.map(({ label, id }) => (
            <button
              key={id}
              onClick={() => { scrollToSection(id); setMobileOpen(false); }}
              className="text-[14px] text-[#A6B0C3] hover:text-white py-2 font-medium transition-colors text-left"
            >
              {label}
            </button>
          ))}
          <div className="pt-3 flex flex-col gap-2 border-t border-white/[0.06]">
            <button onClick={() => navigate("/login")} className="text-[14px] text-[#A6B0C3] text-left py-2">Login</button>
            <button
              onClick={() => navigate("/login")}
              className="px-4 py-2.5 rounded-lg bg-[#2D7EF7] text-white text-[14px] font-semibold text-left"
            >
              Launch Dashboard
            </button>
          </div>
        </motion.div>
      )}
    </header>
  );
}

function Hero() {
  const navigate = useNavigate();

  const chips = [
    { icon: <Thermometer size={14} />, label: "Live Temperature" },
    { icon: <MapPin size={14} />, label: "GPS Tracking" },
    { icon: <ShieldCheck size={14} />, label: "Compliance Reports" },
    { icon: <AlertTriangle size={14} />, label: "Predictive Alerts" },
  ];

  return (
    <section className="relative min-h-[92vh] flex items-center overflow-hidden" id="hero">
      {/* Background image */}
      <motion.div
        initial={{ opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
        className="absolute inset-0"
      >
        <img
          src={`${import.meta.env.BASE_URL}hero_truck.png`}
          alt="Refrigerated fleet truck on highway"
          className="w-full h-full object-cover object-center"
        />
        {/* Lighter overlays — let the image show through more */}
        <div className="absolute inset-0 bg-[#08111F]/35" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#08111F]/70 via-[#08111F]/35 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08111F]/90 via-transparent to-[#08111F]/20" />
      </motion.div>

      {/* Radial glow accent behind content */}
      <div
        className="absolute left-0 top-1/2 -translate-y-1/2 w-[700px] h-[600px] pointer-events-none z-[1]"
        style={{
          background: "radial-gradient(ellipse at 30% 50%, rgba(45,126,247,0.12) 0%, rgba(45,126,247,0.04) 40%, transparent 70%)",
        }}
      />

      {/* Content */}
      <div className="relative z-10 w-full pt-32 pb-28">
        <div className="max-w-[1280px] mx-auto px-6">
          <AnimatedSection>
            {/* Badge */}
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 mb-6">
              <span className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#6BB8FF] border border-[#2D7EF7]/50 bg-[#2D7EF7]/15 backdrop-blur-md rounded-full px-3.5 py-1.5 shadow-sm shadow-[#2D7EF7]/10">
                <span className="w-1.5 h-1.5 rounded-full bg-[#6BB8FF] animate-pulse" />
                AI Powered Cold Chain Intelligence
              </span>
            </motion.div>

            {/* Heading */}
            <motion.h1 variants={fadeUp} className="text-[56px] md:text-[72px] lg:text-[88px] font-extrabold text-white leading-[1.0] tracking-tight max-w-[700px]" style={{ textShadow: "0 2px 30px rgba(0,0,0,0.4)" }}>
              Cold Chain<br />
              <span className="text-[#4FA3FF]" style={{ textShadow: "0 0 40px rgba(45,126,247,0.35)" }}>Wise</span>
            </motion.h1>

            {/* Description */}
            <motion.p variants={fadeUp} className="mt-6 text-[17px] leading-[1.75] text-white/90 max-w-[480px]" style={{ textShadow: "0 1px 12px rgba(0,0,0,0.3)" }}>
              Monitor refrigerated fleets, optimize routes, maintain compliance, and reduce spoilage through AI-powered logistics intelligence.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div variants={fadeUp} className="mt-8 flex flex-wrap items-center gap-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate("/login")}
                className="flex items-center gap-2 px-6 py-3 rounded-lg bg-[#2D7EF7] hover:bg-[#2470E0] text-white font-semibold text-[15px] transition-colors shadow-lg shadow-[#2D7EF7]/40"
              >
                Launch Dashboard
                <ArrowRight size={16} />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center gap-2 px-6 py-3 rounded-lg border border-white/25 bg-white/[0.12] hover:bg-white/[0.18] backdrop-blur-md text-white font-semibold text-[15px] transition-all"
              >
                <Play size={14} className="text-[#6BB8FF]" />
                Watch Demo
              </motion.button>
            </motion.div>

            {/* Feature Chips */}
            <motion.div variants={fadeUp} className="mt-8 flex flex-wrap gap-2">
              {chips.map((chip) => (
                <div
                  key={chip.label}
                  className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/[0.20] bg-white/[0.08] backdrop-blur-md text-[13px] text-white/85"
                >
                  <span className="text-[#6BB8FF]">{chip.icon}</span>
                  {chip.label}
                </div>
              ))}
            </motion.div>

            {/* Status pills at bottom */}
            <motion.div variants={fadeUp} className="mt-14 flex flex-wrap gap-3">
              <div className="flex items-center gap-2 bg-white/[0.08] backdrop-blur-md border border-white/[0.15] rounded-lg px-4 py-2.5 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[13px] font-medium text-white">12 vehicles live</span>
              </div>
              <div className="flex items-center gap-2 bg-white/[0.08] backdrop-blur-md border border-white/[0.15] rounded-lg px-4 py-2.5 shadow-sm">
                <Thermometer size={14} className="text-[#6BB8FF]" />
                <span className="text-[13px] font-medium text-white">-18°C · Compliant</span>
              </div>
            </motion.div>
          </AnimatedSection>
        </div>
      </div>
    </section>
  );
}
const features = [
  {
    icon: <Thermometer size={18} />,
    title: "Real-Time Temperature Monitoring",
    desc: "Track temperature across every vehicle and container with millisecond precision. Instant alerts when thresholds are breached.",
  },
  {
    icon: <MapPin size={18} />,
    title: "Fleet Tracking",
    desc: "GPS-enabled live fleet visibility. Know where every vehicle is at any moment — from depot to final delivery.",
  },
  {
    icon: <Navigation size={18} />,
    title: "AI Route Optimization",
    desc: "Machine learning algorithms calculate the most efficient cold-safe routes, reducing fuel consumption and transit time.",
  },
  {
    icon: <AlertTriangle size={18} />,
    title: "Risk Prediction",
    desc: "Predictive models identify spoilage and breakdown risks 2-4 hours in advance, giving your team time to act.",
  },
  {
    icon: <FileText size={18} />,
    title: "Compliance Reports",
    desc: "Auto-generated HACCP-ready compliance documents. One-click export for audits, certifications, and regulatory filings.",
  },
  {
    icon: <BarChart3 size={18} />,
    title: "Analytics Dashboard",
    desc: "Operational intelligence across your entire cold chain — fleet performance, savings, incidents, and KPIs in one view.",
  },
];

function Features() {
  return (
    <section className="py-24" id="features">
      <div className="max-w-[1280px] mx-auto px-6">
        <AnimatedSection>
          <motion.div variants={fadeUp} className="mb-12">
            <p className="text-[13px] font-semibold uppercase tracking-[0.15em] text-[#2D7EF7] mb-3">Platform Features</p>
            <h2 className="text-[36px] md:text-[44px] font-extrabold text-white tracking-tight leading-tight">
              Everything your cold chain needs
            </h2>
            <p className="mt-3 text-[16px] text-[#A6B0C3] max-w-[480px]">
              A unified operations platform built for modern refrigerated logistics.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((f) => (
              <motion.div
                key={f.title}
                variants={fadeUp}
                whileHover={{ y: -3, boxShadow: "0 12px 32px rgba(0,0,0,0.3)" }}
                className="group p-6 rounded-xl border border-white/[0.07] bg-white/[0.025] transition-all duration-200 cursor-default"
              >
                <div className="w-9 h-9 rounded-lg bg-[#2D7EF7]/10 border border-[#2D7EF7]/20 flex items-center justify-center text-[#4FA3FF] mb-4">
                  {f.icon}
                </div>
                <h3 className="text-[15px] font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-[13.5px] text-[#A6B0C3] leading-[1.65]">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
}

function DashboardPreview() {
  const shipments = [
    { id: "SHP-8821", route: "Mumbai to Delhi", temp: "-18 C", status: "On Route", statusColor: "text-emerald-400" },
    { id: "SHP-8822", route: "Chennai to Bangalore", temp: "-12 C", status: "Alert", statusColor: "text-amber-400" },
    { id: "SHP-8823", route: "Kolkata to Hyderabad", temp: "-20 C", status: "On Route", statusColor: "text-emerald-400" },
    { id: "SHP-8824", route: "Pune to Ahmedabad", temp: "-15 C", status: "Delivered", statusColor: "text-[#4FA3FF]" },
  ];

  const tempData = [62, 71, 68, 75, 72, 80, 76, 78, 82, 79, 85, 88];
  const maxVal = Math.max(...tempData);
  const points = tempData.map((v, i) => `${(i / (tempData.length - 1)) * 100},${100 - (v / maxVal) * 80}`).join(" ");

  return (
    <section className="py-24 border-y border-white/[0.05]" id="dashboard">
      <div className="max-w-[1280px] mx-auto px-6">
        <AnimatedSection>
          <motion.div variants={fadeUp} className="mb-10">
            <p className="text-[13px] font-semibold uppercase tracking-[0.15em] text-[#2D7EF7] mb-3">Live Operations</p>
            <h2 className="text-[36px] md:text-[44px] font-extrabold text-white tracking-tight">
              Real software. Real data.
            </h2>
            <p className="mt-3 text-[16px] text-[#A6B0C3] max-w-[480px]">
              A single pane of glass for your entire cold chain operation.
            </p>
          </motion.div>

          <motion.div
            variants={fadeIn}
            className="rounded-2xl border border-white/[0.08] overflow-hidden shadow-2xl"
            style={{ background: "rgba(255,255,255,0.02)" }}
          >
            {/* Browser chrome */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/[0.06]"
              style={{ background: "rgba(255,255,255,0.03)" }}>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500/60" />
                <div className="w-3 h-3 rounded-full bg-amber-500/60" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/60" />
              </div>
              <div className="flex items-center gap-2 bg-white/[0.04] rounded-md px-3 py-1.5 text-[12px] text-[#A6B0C3] border border-white/[0.06]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                app.coldchainwise.io/dashboard
              </div>
              <div className="w-16" />
            </div>

            <div className="p-5">
              {/* Stat cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
                {[
                  { label: "Active Fleets", value: "142", sub: "+3 today", icon: <Activity size={14} />, color: "text-emerald-400" },
                  { label: "Avg Temperature", value: "-17.4 C", sub: "Within range", icon: <Thermometer size={14} />, color: "text-[#4FA3FF]" },
                  { label: "Alerts Today", value: "2", sub: "1 resolved", icon: <AlertTriangle size={14} />, color: "text-amber-400" },
                  { label: "Fuel Saved", value: "18%", sub: "vs last month", icon: <TrendingUp size={14} />, color: "text-[#2D7EF7]" },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-lg p-4 border border-white/[0.07]" style={{ background: "rgba(255,255,255,0.025)" }}>
                    <div className={`flex items-center gap-1.5 mb-2.5 ${stat.color}`}>
                      {stat.icon}
                      <span className="text-[11px] font-medium text-[#A6B0C3]">{stat.label}</span>
                    </div>
                    <p className="text-[22px] font-bold text-white">{stat.value}</p>
                    <p className="text-[11px] text-[#A6B0C3] mt-0.5">{stat.sub}</p>
                  </div>
                ))}
              </div>

              {/* Map + chart */}
              <div className="grid lg:grid-cols-3 gap-3">
                <div className="lg:col-span-2 rounded-lg border border-white/[0.07] overflow-hidden" style={{ background: "rgba(255,255,255,0.02)" }}>
                  <div className="px-4 py-3 border-b border-white/[0.06] flex items-center justify-between">
                    <span className="text-[13px] font-semibold text-white">Live Fleet Map</span>
                    <span className="text-[11px] text-[#A6B0C3] flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Live
                    </span>
                  </div>
                  <div className="relative h-[180px] p-2">
                    <svg viewBox="0 0 400 180" className="w-full h-full opacity-40">
                      {[0, 1, 2, 3, 4, 5].map(i => (
                        <line key={`h${i}`} x1="0" y1={i * 36} x2="400" y2={i * 36} stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                      ))}
                      {[0, 1, 2, 3, 4, 5, 6, 7].map(i => (
                        <line key={`v${i}`} x1={i * 57} y1="0" x2={i * 57} y2="180" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                      ))}
                      <polyline points="60,40 120,80 200,60 280,100 340,80" fill="none" stroke="#2D7EF7" strokeWidth="1.5" strokeDasharray="5,3" opacity="0.7" />
                      <polyline points="80,130 150,110 220,140 310,120" fill="none" stroke="#4FA3FF" strokeWidth="1.5" strokeDasharray="5,3" opacity="0.5" />
                      {([[120, 80], [200, 60], [220, 140], [310, 120]] as [number, number][]).map(([x, y], i) => (
                        <g key={i}>
                          <circle cx={x} cy={y} r="6" fill="#2D7EF7" opacity="0.3" />
                          <circle cx={x} cy={y} r="3.5" fill="#4FA3FF" />
                        </g>
                      ))}
                    </svg>
                  </div>
                </div>

                <div className="rounded-lg border border-white/[0.07]" style={{ background: "rgba(255,255,255,0.02)" }}>
                  <div className="px-4 py-3 border-b border-white/[0.06]">
                    <span className="text-[13px] font-semibold text-white">Temperature (24h)</span>
                  </div>
                  <div className="p-3">
                    <svg viewBox="0 0 100 110" className="w-full h-[140px]">
                      <defs>
                        <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#2D7EF7" stopOpacity="0.3" />
                          <stop offset="100%" stopColor="#2D7EF7" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      {[20, 40, 60, 80, 100].map(y => (
                        <line key={y} x1="0" y1={y} x2="100" y2={y} stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" />
                      ))}
                      <polygon points={`0,100 ${points} 100,100`} fill="url(#tempGrad)" />
                      <polyline points={points} fill="none" stroke="#4FA3FF" strokeWidth="1.5" strokeLinejoin="round" />
                    </svg>
                    <div className="mt-2 flex justify-between text-[10px] text-[#A6B0C3]">
                      <span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Shipments table */}
              <div className="mt-3 rounded-lg border border-white/[0.07] overflow-hidden" style={{ background: "rgba(255,255,255,0.02)" }}>
                <div className="px-4 py-3 border-b border-white/[0.06]">
                  <span className="text-[13px] font-semibold text-white">Active Shipments</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-white/[0.04]">
                        {["Shipment ID", "Route", "Temperature", "Status"].map(h => (
                          <th key={h} className="px-4 py-2.5 text-left text-[11px] font-medium text-[#A6B0C3] uppercase tracking-wide">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {shipments.map((s, i) => (
                        <tr key={s.id} className={i < shipments.length - 1 ? "border-b border-white/[0.04]" : ""}>
                          <td className="px-4 py-3 text-[13px] font-mono text-[#4FA3FF]">{s.id}</td>
                          <td className="px-4 py-3 text-[13px] text-white">{s.route}</td>
                          <td className="px-4 py-3 text-[13px] font-medium text-white">{s.temp}</td>
                          <td className="px-4 py-3">
                            <span className={`text-[12px] font-semibold ${s.statusColor}`}>{s.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatedSection>
      </div>
    </section>
  );
}

const steps = [
  { num: "01", title: "Plan Routes", desc: "AI analyzes weather, traffic, and cargo requirements to build optimal cold-safe delivery routes." },
  { num: "02", title: "Monitor Fleet", desc: "Real-time GPS and IoT sensors stream temperature, humidity, and vehicle telemetry to your dashboard." },
  { num: "03", title: "Predict Risks", desc: "ML models flag spoilage risk and mechanical issues hours before they become costly problems." },
  { num: "04", title: "Deliver Safely", desc: "Compliance logs auto-generated at delivery. Full chain-of-custody documented and audit-ready." },
];

function HowItWorks() {
  return (
    <section
      className="py-24 relative overflow-hidden"
      id="how-it-works"
      style={{
        background: "linear-gradient(180deg, rgba(255,255,255,0.03) 0%, rgba(45,126,247,0.04) 50%, rgba(255,255,255,0.02) 100%)",
      }}
    >
      {/* Subtle radial glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] pointer-events-none"
        style={{ background: "radial-gradient(ellipse, rgba(45,126,247,0.06) 0%, transparent 70%)" }}
      />

      <div className="max-w-[1280px] mx-auto px-6 relative z-10">
        <AnimatedSection>
          <motion.div variants={fadeUp} className="mb-12">
            <p className="text-[13px] font-semibold uppercase tracking-[0.15em] text-[#4FA3FF] mb-3">How It Works</p>
            <h2 className="text-[36px] md:text-[44px] font-extrabold text-white tracking-tight">
              Four steps to full visibility
            </h2>
            <p className="mt-3 text-[15px] text-[#C2CAD8] max-w-[480px]">
              From route planning to final delivery — complete cold chain control in four simple steps.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-4 gap-6 relative">
            <div className="hidden md:block absolute top-6 left-[12.5%] right-[12.5%] h-px bg-white/[0.12] z-0" />
            {steps.map((step) => (
              <motion.div key={step.num} variants={fadeUp} className="relative z-10">
                <div className="w-12 h-12 rounded-xl border border-[#2D7EF7]/30 bg-[#2D7EF7]/10 flex items-center justify-center mb-5 shadow-sm shadow-[#2D7EF7]/10">
                  <span className="text-[13px] font-bold text-[#4FA3FF]">{step.num}</span>
                </div>
                <h3 className="text-[16px] font-bold text-white mb-2">{step.title}</h3>
                <p className="text-[13.5px] text-[#C2CAD8] leading-[1.65]">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
}

const stats = [
  { value: "99.8%", label: "Temperature Accuracy" },
  { value: "24/7", label: "Monitoring" },
  { value: "18%", label: "Fuel Savings" },
  { value: "500+", label: "Active Fleets" },
];

function Statistics() {
  return (
    <section className="py-14 border-y border-white/[0.05]" id="stats">
      <div className="max-w-[1280px] mx-auto px-6">
        <AnimatedSection>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
            {stats.map((s) => (
              <motion.div key={s.label} variants={fadeUp}>
                <p className="text-[40px] md:text-[48px] font-extrabold text-white tracking-tight">{s.value}</p>
                <p className="mt-1 text-[14px] text-[#A6B0C3] font-medium">{s.label}</p>
              </motion.div>
            ))}
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
}

function CTA() {
  const navigate = useNavigate();

  return (
    <section className="py-24" id="contact">
      <div className="max-w-[1280px] mx-auto px-6">
        <AnimatedSection>
          <motion.div
            variants={fadeUp}
            className="rounded-2xl border border-white/[0.08] p-12 md:p-16"
            style={{ background: "rgba(255,255,255,0.025)" }}
          >
            <div className="max-w-[560px]">
              <p className="text-[13px] font-semibold uppercase tracking-[0.15em] text-[#2D7EF7] mb-4">Get Started</p>
              <h2 className="text-[32px] md:text-[40px] font-extrabold text-white tracking-tight leading-tight">
                Ready to modernize your cold chain operations?
              </h2>
              <p className="mt-4 text-[16px] text-[#A6B0C3] leading-relaxed">
                Join 500+ logistics operators using Cold Chain Wise to reduce spoilage, improve compliance, and cut costs.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate("/login")}
                  className="flex items-center gap-2 px-6 py-3 rounded-lg bg-[#2D7EF7] hover:bg-[#2470E0] text-white font-semibold text-[15px] transition-colors"
                >
                  Launch Dashboard
                  <ArrowRight size={16} />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-6 py-3 rounded-lg border border-white/[0.1] bg-transparent hover:bg-white/[0.05] text-white font-semibold text-[15px] transition-all"
                >
                  Contact Sales
                </motion.button>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-5">
                {["No credit card required", "14-day free trial", "Cancel anytime"].map((t) => (
                  <span key={t} className="flex items-center gap-1.5 text-[13px] text-[#A6B0C3]">
                    <CheckCircle2 size={13} className="text-emerald-400" />
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatedSection>
      </div>
    </section>
  );
}
const footerColumns = [
  {
    heading: "Product",
    links: ["Features", "Integrations", "Changelog", "Roadmap", "Status"],
  },
  {
    heading: "Company",
    links: ["About", "Blog", "Careers", "Press", "Partners"],
  },
  {
    heading: "Resources",
    links: ["Documentation", "API Reference", "Help Center", "Webinars", "Case Studies"],
  },
  {
    heading: "Legal",
    links: ["Privacy Policy", "Terms of Service", "Cookie Policy", "GDPR", "Security"],
  },
];

function Footer() {
  return (
    <footer className="border-t border-white/[0.06] pt-16 pb-10">
      <div className="max-w-[1280px] mx-auto px-6">
        <div className="grid md:grid-cols-5 gap-10 mb-14">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-7 h-7 rounded-lg bg-[#2D7EF7] flex items-center justify-center">
                <Thermometer size={14} className="text-white" />
              </div>
              <span className="text-white font-bold text-[15px] tracking-tight">Cold Chain Wise</span>
            </div>
            <p className="text-[13px] text-[#A6B0C3] leading-relaxed max-w-[200px]">
              AI-powered cold chain logistics intelligence for the modern enterprise.
            </p>
          </div>

          {footerColumns.map((col) => (
            <div key={col.heading}>
              <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#A6B0C3] mb-4">{col.heading}</p>
              <ul className="flex flex-col gap-2.5">
                {col.links.map((link) => (
                  <li key={link}>
                    <a href="#" className="text-[13.5px] text-[#A6B0C3]/70 hover:text-white transition-colors">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pt-6 border-t border-white/[0.06]">
          <p className="text-[13px] text-[#A6B0C3]/60">
            &copy; 2026 Cold Chain Wise. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            {[
              { icon: <Twitter size={15} />, label: "Twitter" },
              { icon: <Linkedin size={15} />, label: "LinkedIn" },
              { icon: <Github size={15} />, label: "GitHub" },
            ].map((s) => (
              <a
                key={s.label}
                href="#"
                aria-label={s.label}
                className="text-[#A6B0C3]/50 hover:text-white transition-colors"
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
export default function LandingPage() {
  return (
    <div
      style={{
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        background: "#08111F",
        color: "#FFFFFF",
        minHeight: "100vh",
      }}
    >
      <Header />
      <main>
        <Hero />
        <Features />
        <DashboardPreview />
        <HowItWorks />
        <Statistics />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}