import { motion } from "framer-motion";
import { Play, Pause, Radio, Zap, Wifi } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  active: boolean;
  demoMode: boolean;
  connectedMode: boolean;
  connectionStatus: "idle" | "connecting" | "connected" | "offline";
  lastSync: string | null;
  shipmentCount: number;
  onToggleSimulation: () => void;
  onToggleDemo: () => void;
  onToggleConnected: () => void;
}

const SimulationController = ({ active, demoMode, connectedMode, connectionStatus, lastSync, shipmentCount, onToggleSimulation, onToggleDemo, onToggleConnected }: Props) => (
  <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 flex-wrap justify-center">
    <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
      <Button onClick={onToggleSimulation} size="lg" className={`font-bold text-sm px-6 py-3 transition-all duration-300 ${active ? "bg-destructive hover:bg-destructive/90 text-destructive-foreground glow-destructive" : "bg-primary hover:bg-primary/90 text-primary-foreground glow-primary-strong"}`}>
        {active ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
        {active ? "Stop Simulation" : "Start AI Logistics Simulation"}
        {!active && <Zap className="w-3.5 h-3.5 ml-2" />}
      </Button>
    </motion.div>
    <button onClick={onToggleDemo} className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold border ${demoMode ? "bg-primary/15 border-primary/30 text-primary" : "bg-secondary border-border text-muted-foreground hover:text-foreground"}`}>
      <Radio className={`w-3.5 h-3.5 ${demoMode ? "animate-pulse" : ""}`} /> Demo Mode {demoMode ? "ON" : "OFF"}
    </button>
    <button onClick={onToggleConnected} className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold border ${connectedMode ? "bg-success/10 border-success/30 text-success" : "bg-secondary border-border text-muted-foreground hover:text-foreground"}`}>
      <Wifi className="w-3.5 h-3.5" /> {connectedMode ? "Connected Mode ON" : "Connect Backend"}
    </button>
    {connectedMode && <span className={`text-xs font-medium ${connectionStatus === "connected" ? "text-success" : connectionStatus === "offline" ? "text-destructive" : "text-warning"}`}>
      ● {connectionStatus === "connected" ? `API online · ${shipmentCount} device shipment${shipmentCount === 1 ? "" : "s"} · ${lastSync ? new Date(lastSync).toLocaleTimeString() : "syncing"}` : connectionStatus === "offline" ? "Backend unavailable" : "Connecting…"}
    </span>}
    {active && <span className="flex items-center gap-2 text-xs text-success font-medium"><span className="w-2 h-2 rounded-full bg-success animate-pulse" /> Simulation Running</span>}
  </motion.div>
);

export default SimulationController;
