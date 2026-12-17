import { Fragment, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { motion } from "framer-motion";
import { Map } from "lucide-react";

const cityCoords: Record<string, [number, number]> = {
  Mumbai: [19.076, 72.8777], Nashik: [19.9975, 73.7898], Pune: [18.5204, 73.8567],
  Nagpur: [21.1458, 79.0882], Hyderabad: [17.385, 78.4867], Ahmedabad: [23.0225, 72.5714],
  Bangalore: [12.9716, 77.5946], Chennai: [13.0827, 80.2707], Kolkata: [22.5726, 88.3639],
  Delhi: [28.7041, 77.1025], Jaipur: [26.9124, 75.7873], Indore: [22.7196, 75.8577],
  Vizag: [17.6868, 83.2185], Surat: [21.1702, 72.8311], Lucknow: [26.8467, 80.9462],
  Bhopal: [23.2599, 77.4126],
};

interface Shipment {
  id: string; from: string; to: string; temp: number; eta: string;
  risk: number; progress: number; product: string;
}
interface InteractiveMapProps {
  depot: string; cities: string[]; optimized: boolean; simulationActive: boolean;
  shipments: Shipment[]; product: string; targetTemp: number; priority: string;
}

const colorForTemp = (temp: number) => temp <= 5 ? "#22c55e" : temp <= 8 ? "#eab308" : "#ef4444";

const pointIcon = (color: string, depot = false) => {
  const size = depot ? 32 : 22;
  return L.divIcon({
    className: "",
    html: `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${color};border:2px solid white;box-shadow:0 0 12px ${color};"></div>`,
    iconSize: [size, size], iconAnchor: [size / 2, size / 2],
  });
};

const truckIcon = (color: string) => L.divIcon({
  className: "",
  html: `<div style="width:30px;height:30px;border-radius:50%;background:${color};border:2px solid white;display:flex;align-items:center;justify-content:center;box-shadow:0 0 12px ${color};color:white;font-size:16px;">🚚</div>`,
  iconSize: [30, 30], iconAnchor: [15, 15],
});
