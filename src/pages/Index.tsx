import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Header from "@/components/Header";
import DeliveryPlanner from "@/components/DeliveryPlanner";
import MetricsDashboard from "@/components/MetricsDashboard";
import InteractiveMap from "@/components/InteractiveMap";
import ComparisonPanel from "@/components/ComparisonPanel";
import RiskAnalysis from "@/components/RiskAnalysis";
import TechnologyPanel from "@/components/TechnologyPanel";
import AWSArchitecture from "@/components/AWSArchitecture";
import OptimizedRoute from "@/components/OptimizedRoute";
import BeforeAfterComparison from "@/components/BeforeAfterComparison";
import AIInsightsPanel from "@/components/AIInsightsPanel";
import ColdChainMonitoring from "@/components/ColdChainMonitoring";
import SavedDeliveryPlans from "@/components/SavedDeliveryPlans";
import AISpoilagePrediction from "@/components/AISpoilagePrediction";
import RealTimeAlertFeed from "@/components/RealTimeAlertFeed";
import SimulationController from "@/components/SimulationController";
import AIDecisionEngine from "@/components/AIDecisionEngine";
import PerformanceAnalytics from "@/components/PerformanceAnalytics";
import { useSimulation } from "@/hooks/useSimulation";
import { useAuth } from "@/contexts/AuthContext";
import {
  Brain,
  LayoutDashboard,
  Route,
  BarChart3,
  Shield,
  Cpu,
  Boxes,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Zap,
  Clock,
  Snowflake,
  Activity,
} from "lucide-react";
import AIAgent from "@/components/AIAgent";

/* ─── animation variants ─── */
const stagger = {
  visible: { transition: { staggerChildren: 0.08 } },
};

const fadeSlideUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.23, 1, 0.32, 1] as const } },
};

const sectionVariants = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0 },
};

/* ─── sidebar nav items ─── */
const navItems = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "routing", label: "Routing", icon: Route },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "monitoring", label: "Monitoring", icon: Shield },
  { id: "infrastructure", label: "Infrastructure", icon: Cpu },
];

/* ─── greeting helper ─── */
const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good Morning";
  if (h < 17) return "Good Afternoon";
  return "Good Evening";
};

const Index = () => {
  const [config, setConfig] = useState({
    depot: "Nashik",
    deliveries: ["Mumbai", "Bangalore"],
    product: "Fruits",
    temp: 4,
    priority: "Standard",
  });
  const [optimized, setOptimized] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const { simulationActive, demoMode, connectedMode, connectionStatus, lastSync, shipments, toggleSimulation, toggleDemo, toggleConnectedMode } = useSimulation();
  const { user } = useAuth();

  const [activeSection, setActiveSection] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setCurrentTime(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  const handleOptimize = (newConfig: typeof config) => {
    setConfig(newConfig);
    setOptimized(false);
    setOptimizing(true);
    setTimeout(() => {
      setOptimizing(false);
      setOptimized(true);
    }, 2200);
  };

  const displayName = user?.displayName || user?.email?.split("@")[0] || "Operator";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <div className="flex flex-1 overflow-hidden">
        {/* ─── Sidebar ─── */}
        <motion.aside
          initial={false}
          animate={{ width: sidebarOpen ? 240 : 64 }}
          transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
          className="hidden lg:flex flex-col border-r border-border/50 bg-card/60 backdrop-blur-xl relative z-30 shrink-0"
        >
          {/* sidebar header */}
          <div className="p-4 border-b border-border/40">
            <AnimatePresence mode="wait">
              {sidebarOpen ? (
                <motion.div
                  key="open"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-3"
                >
                  <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center glow-primary">
                    <Snowflake className="w-4.5 h-4.5 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-foreground truncate">Control Center</p>
                    <p className="text-[10px] text-muted-foreground truncate">
                      {currentTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="closed"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex justify-center"
                >
                  <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center glow-primary">
                    <Snowflake className="w-4.5 h-4.5 text-primary" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* nav links */}
          <nav className="flex-1 py-3 px-2 space-y-1">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <motion.button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.97 }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all duration-200 group relative overflow-hidden ${
                    isActive
                      ? "bg-primary/10 text-primary border border-primary/20 glow-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="sidebar-active"
                      className="absolute left-0 top-0 bottom-0 w-[3px] bg-primary rounded-r-full"
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                  )}
                  <item.icon className={`w-4 h-4 shrink-0 ${isActive ? "text-primary" : "group-hover:text-foreground"}`} />
                  <AnimatePresence>
                    {sidebarOpen && (
                      <motion.span
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: "auto" }}
                        exit={{ opacity: 0, width: 0 }}
                        className="truncate"
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              );
            })}
          </nav>

          {/* sidebar toggle */}
          <div className="p-3 border-t border-border/40">
            <button
              onClick={() => setSidebarOpen((p) => !p)}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors"
            >
              {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              {sidebarOpen && <span>Collapse</span>}
            </button>
          </div>
        </motion.aside>

        {/* ─── Main Content ─── */}
        <main className="flex-1 overflow-y-auto">
          <div className="container py-6 space-y-6 max-w-[1400px]">
            {/* ─── Welcome Banner ─── */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.23, 1, 0.32, 1] }}
              className="relative rounded-2xl border border-border/60 overflow-hidden"
              style={{
                background:
                  "linear-gradient(135deg, hsl(222 47% 8%) 0%, hsl(222 47% 11%) 40%, hsl(187 85% 53% / 0.06) 100%)",
              }}
            >
              {/* animated background orbs */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <motion.div
                  animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
                  transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute -top-24 -right-24 w-72 h-72 rounded-full"
                  style={{ background: "radial-gradient(circle, hsl(187 85% 53% / 0.08) 0%, transparent 70%)" }}
                />
                <motion.div
                  animate={{ x: [0, -20, 0], y: [0, 15, 0] }}
                  transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute -bottom-16 -left-16 w-56 h-56 rounded-full"
                  style={{ background: "radial-gradient(circle, hsl(152 69% 45% / 0.06) 0%, transparent 70%)" }}
                />
                {/* grid pattern overlay */}
                <div
                  className="absolute inset-0 opacity-[0.03]"
                  style={{
                    backgroundImage:
                      "linear-gradient(hsl(187 85% 53%) 1px, transparent 1px), linear-gradient(90deg, hsl(187 85% 53%) 1px, transparent 1px)",
                    backgroundSize: "40px 40px",
                  }}
                />
              </div>

              <div className="relative z-10 px-8 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="space-y-3">
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 }}
                    className="flex items-center gap-2"
                  >
                    <span className="text-xs font-medium text-muted-foreground">{getGreeting()},</span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary bg-primary/10 border border-primary/20 rounded-full px-3 py-0.5">
                      <Sparkles className="w-3 h-3" />
                      {displayName}
                    </span>
                  </motion.div>

                  <motion.h1
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25, duration: 0.5 }}
                    className="text-3xl md:text-4xl font-extrabold text-foreground tracking-tight"
                  >
                    <span className="text-gradient-primary">GAT-RL</span> Cold Chain Intelligence
                  </motion.h1>

                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="text-sm text-muted-foreground max-w-xl leading-relaxed"
                  >
                    AI-driven multi-depot cold chain routing optimization using Graph Attention Networks and Reinforcement
                    Learning to reduce spoilage, delays, and energy consumption.
                  </motion.p>

                  {/* live status badges */}
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="flex flex-wrap items-center gap-2 pt-1"
                  >
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-success bg-success/10 border border-success/20 rounded-full px-3 py-1">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success/60" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
                      </span>
                      System Online
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-muted-foreground bg-secondary/60 border border-border/50 rounded-full px-3 py-1">
                      <Cpu className="w-3 h-3 text-primary animate-pulse-slow" />
                      GAT-RL v2.4
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-muted-foreground bg-secondary/60 border border-border/50 rounded-full px-3 py-1">
                      <Clock className="w-3 h-3" />
                      {currentTime.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}
                    </span>
                  </motion.div>
                </div>

                {/* simulation controls */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.55, duration: 0.4 }}
                >
                  <SimulationController
                    active={simulationActive}
                    demoMode={demoMode}
                    connectedMode={connectedMode}
                    connectionStatus={connectionStatus}
                    lastSync={lastSync}
                    shipmentCount={shipments.length}
                    onToggleSimulation={toggleSimulation}
                    onToggleDemo={toggleDemo}
                    onToggleConnected={toggleConnectedMode}
                  />
                </motion.div>
              </div>
            </motion.div>

            {/* ─── Mobile Section Tabs ─── */}
            <div className="flex lg:hidden overflow-x-auto gap-2 pb-1 -mx-2 px-2 scrollbar-hide">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-all border ${
                    activeSection === item.id
                      ? "bg-primary/10 text-primary border-primary/20 glow-primary"
                      : "bg-secondary/40 text-muted-foreground border-border/40 hover:text-foreground"
                  }`}
                >
                  <item.icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              ))}
            </div>

            {/* ─── SECTION: Overview ─── */}
            <AnimatePresence mode="wait">
              {activeSection === "overview" && (
                <motion.div
                  key="overview"
                  variants={stagger}
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  {/* Metrics */}
                  <motion.div variants={fadeSlideUp}>
                    <MetricsDashboard simulationActive={simulationActive} />
                  </motion.div>

                  {/* Planner + Map */}
                  <motion.div variants={fadeSlideUp} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-4">
                      <DeliveryPlanner onOptimize={handleOptimize} />
                    </div>
                    <div className="lg:col-span-8 relative">
                      <InteractiveMap
                        depot={config.depot}
                        cities={config.deliveries}
                        optimized={optimized}
                        simulationActive={simulationActive}
                        connectedMode={connectedMode}
                        shipments={shipments}
                        product={config.product}
                        targetTemp={config.temp}
                        priority={config.priority}
                      />

                      {/* Loading Overlay */}
                      <AnimatePresence>
                        {optimizing && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="absolute inset-0 flex flex-col items-center justify-center bg-background/85 backdrop-blur-md rounded-xl z-10"
                          >
                            <motion.div
                              animate={{ rotate: 360 }}
                              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                              className="w-14 h-14 rounded-full border-2 border-primary/20 border-t-primary mb-5"
                            />
                            <motion.div
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.2 }}
                              className="flex items-center gap-2"
                            >
                              <Brain className="w-5 h-5 text-primary" />
                              <span className="text-sm font-bold text-foreground">AI Optimizing Route...</span>
                            </motion.div>
                            <motion.p
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ delay: 0.6 }}
                              className="text-xs text-muted-foreground mt-2"
                            >
                              Analyzing graph attention weights & reward signals
                            </motion.p>
                            <motion.div
                              className="mt-4 w-48 h-1 rounded-full bg-secondary overflow-hidden"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ delay: 0.4 }}
                            >
                              <motion.div
                                className="h-full bg-primary rounded-full"
                                initial={{ width: "0%" }}
                                animate={{ width: "100%" }}
                                transition={{ duration: 2, ease: "easeInOut" }}
                              />
                            </motion.div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>

                  {/* Optimized Route */}
                  <AnimatePresence>
                    {optimized && (
                      <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
                      >
                        <OptimizedRoute depot={config.depot} cities={config.deliveries} />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* AI Decision Engine */}
                  <motion.div variants={fadeSlideUp}>
                    <AIDecisionEngine simulationActive={simulationActive} />
                  </motion.div>
                </motion.div>
              )}

              {/* ─── SECTION: Routing ─── */}
              {activeSection === "routing" && (
                <motion.div
                  key="routing"
                  variants={stagger}
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <motion.div variants={fadeSlideUp}>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                        <Route className="w-4 h-4 text-primary" />
                      </div>
                      <h2 className="text-lg font-bold text-foreground">Route Intelligence</h2>
                    </div>
                  </motion.div>

                  <motion.div variants={fadeSlideUp}>
                    <BeforeAfterComparison />
                  </motion.div>

                  <motion.div variants={fadeSlideUp}>
                    <SavedDeliveryPlans currentConfig={config} optimized={optimized} />
                  </motion.div>
                </motion.div>
              )}

              {/* ─── SECTION: Analytics ─── */}
              {activeSection === "analytics" && (
                <motion.div
                  key="analytics"
                  variants={stagger}
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <motion.div variants={fadeSlideUp}>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-info/10 border border-info/20 flex items-center justify-center">
                        <BarChart3 className="w-4 h-4 text-info" />
                      </div>
                      <h2 className="text-lg font-bold text-foreground">Performance Analytics</h2>
                    </div>
                  </motion.div>

                  <motion.div variants={fadeSlideUp}>
                    <PerformanceAnalytics simulationActive={simulationActive} />
                  </motion.div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <motion.div variants={fadeSlideUp}>
                      <AISpoilagePrediction simulationActive={simulationActive} />
                    </motion.div>
                    <motion.div variants={fadeSlideUp}>
                      <ComparisonPanel />
                    </motion.div>
                  </div>
                </motion.div>
              )}

              {/* ─── SECTION: Monitoring ─── */}
              {activeSection === "monitoring" && (
                <motion.div
                  key="monitoring"
                  variants={stagger}
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <motion.div variants={fadeSlideUp}>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-success/10 border border-success/20 flex items-center justify-center">
                        <Shield className="w-4 h-4 text-success" />
                      </div>
                      <h2 className="text-lg font-bold text-foreground">Monitoring & Alerts</h2>
                    </div>
                  </motion.div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <motion.div variants={fadeSlideUp}>
                      <AIInsightsPanel />
                    </motion.div>
                    <motion.div variants={fadeSlideUp}>
                      <ColdChainMonitoring />
                    </motion.div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <motion.div variants={fadeSlideUp}>
                      <RealTimeAlertFeed simulationActive={simulationActive} />
                    </motion.div>
                    <motion.div variants={fadeSlideUp}>
                      <RiskAnalysis />
                    </motion.div>
                  </div>
                </motion.div>
              )}

              {/* ─── SECTION: Infrastructure ─── */}
              {activeSection === "infrastructure" && (
                <motion.div
                  key="infrastructure"
                  variants={stagger}
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <motion.div variants={fadeSlideUp}>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-warning/10 border border-warning/20 flex items-center justify-center">
                        <Cpu className="w-4 h-4 text-warning" />
                      </div>
                      <h2 className="text-lg font-bold text-foreground">Infrastructure & Technology</h2>
                    </div>
                  </motion.div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <motion.div variants={fadeSlideUp}>
                      <TechnologyPanel />
                    </motion.div>
                    <motion.div variants={fadeSlideUp}>
                      <AWSArchitecture />
                    </motion.div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ─── Footer ─── */}
            <footer className="text-center py-8 border-t border-border/30">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Snowflake className="w-3.5 h-3.5 text-primary/50" />
                <span className="text-xs font-semibold text-muted-foreground/80">GAT-RL Cold Chain Intelligence</span>
                <Snowflake className="w-3.5 h-3.5 text-primary/50" />
              </div>
              <p className="text-[10px] text-muted-foreground/50">
                AI-Powered Logistics Optimization • Built for Enterprise Scale
              </p>
            </footer>
          </div>
        </main>
      </div>

      <AIAgent />
    </div>
  );
};

export default Index;
