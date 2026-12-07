import {
  BookOpen,
  Briefcase,
  Car,
  Dumbbell,
  Factory,
  Footprints,
  Gem,
  GraduationCap,
  HardHat,
  HeartPulse,
  Laptop,
  Package,
  Shirt,
  ShoppingCart,
  Smartphone,
  Sofa,
  Sparkles,
  Store,
  Utensils,
  Wrench,
  Zap,
} from "lucide-react";

const ICON_MAP = {
  Sofa,
  Zap,
  Smartphone,
  Laptop,
  Shirt,
  Footprints,
  Package,
  ShoppingCart,
  Utensils,
  HardHat,
  Wrench,
  Car,
  HeartPulse,
  GraduationCap,
  Sparkles,
  Gem,
  BookOpen,
  Dumbbell,
  Factory,
  Briefcase,
  Store,
};

export function getCategoryIcon(iconName) {
  return ICON_MAP[iconName] || Store;
}

export function getGoogleDirectionsUrl(lat, lng, origin = null) {
  const base = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  if (origin?.lat && origin?.lng) {
    return `${base}&origin=${origin.lat},${origin.lng}`;
  }
  return base;
}

export function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function formatTradeType(tradeType) {
  if (tradeType === "wholesale") return "Wholesale";
  if (tradeType === "both") return "Wholesale & Retail";
  return "Retail";
}

