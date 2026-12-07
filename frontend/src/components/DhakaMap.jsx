import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import L from "leaflet";
import {
  Crosshair,
  ExternalLink,
  MapPin,
  Navigation,
  Route,
  X,
} from "lucide-react";
import { getGoogleDirectionsUrl, haversineKm } from "../utils/icons";

const DHAKA_CENTER = { lat: 23.777176, lng: 90.399452 };
const GOOGLE_MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";

let googleScriptPromise = null;
function loadGoogleMapsScript(apiKey) {
  if (window.google?.maps) return Promise.resolve(window.google.maps);
  if (googleScriptPromise) return googleScriptPromise;
  googleScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      apiKey
    )}&libraries=places,geometry`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(window.google.maps);
    script.onerror = () => reject(new Error("Failed to load Google Maps JS API"));
    document.head.appendChild(script);
  });
  return googleScriptPromise;
}

export default function DhakaMap({
  listings = [],
  center = DHAKA_CENTER,
  zoom = 12,
  height = "460px",
  selectedListing: controlledSelected = null,
  onSelectListing = null,
  showDirectionsControl = true,
  userLocation: externalUserLocation = null,
}) {
  const mapContainerRef = useRef(null);
  const leafletMapRef = useRef(null);
  const leafletLayerRef = useRef(null);
  const googleMapRef = useRef(null);
  const googleMarkersRef = useRef([]);
  const directionsRendererRef = useRef(null);

  const [useGoogle, setUseGoogle] = useState(Boolean(GOOGLE_MAPS_KEY));
  const [activeListing, setActiveListing] = useState(controlledSelected);
  const [userCoords, setUserCoords] = useState(externalUserLocation);
  const [locating, setLocating] = useState(false);
  const [routeInfo, setRouteInfo] = useState(null);

  useEffect(() => {
    if (controlledSelected) setActiveListing(controlledSelected);
  }, [controlledSelected]);

  useEffect(() => {
    if (externalUserLocation) setUserCoords(externalUserLocation);
  }, [externalUserLocation]);

  const handleSelect = (item) => {
    setActiveListing(item);
    setRouteInfo(null);
    if (onSelectListing) onSelectListing(item);
  };

  const locateUser = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserCoords(coords);
        setLocating(false);
        if (googleMapRef.current) {
          googleMapRef.current.panTo(coords);
        } else if (leafletMapRef.current) {
          leafletMapRef.current.setView([coords.lat, coords.lng], 13);
        }
      },
      () => {
        setLocating(false);
        alert("Unable to retrieve your location. Please allow location permissions.");
      }
    );
  };

  const requestRoute = (target) => {
    if (!target) return;
    if (!userCoords) {
      locateUser();
      return;
    }

    if (useGoogle && window.google?.maps && googleMapRef.current) {
      const directionsService = new window.google.maps.DirectionsService();
      if (!directionsRendererRef.current) {
        directionsRendererRef.current = new window.google.maps.DirectionsRenderer({
          map: googleMapRef.current,
          suppressMarkers: false,
        });
      }
      directionsService.route(
        {
          origin: userCoords,
          destination: { lat: target.latitude, lng: target.longitude },
          travelMode: window.google.maps.TravelMode.DRIVING,
        },
        (result, status) => {
          if (status === "OK" && result?.routes?.[0]?.legs?.[0]) {
            directionsRendererRef.current.setDirections(result);
            const leg = result.routes[0].legs[0];
            setRouteInfo({
              distance: leg.distance?.text,
              duration: leg.duration?.text,
              engine: "Google Directions API",
            });
          } else {
            const km = haversineKm(
              userCoords.lat,
              userCoords.lng,
              target.latitude,
              target.longitude
            ).toFixed(1);
            setRouteInfo({ distance: `${km} km (straight-line)`, duration: null, engine: "Estimate" });
          }
        }
      );
    } else {
      const km = haversineKm(
        userCoords.lat,
        userCoords.lng,
        target.latitude,
        target.longitude
      ).toFixed(1);
      setRouteInfo({
        distance: `${km} km`,
        duration: null,
        engine: "Direct distance (open Google Maps for live turn-by-turn)",
      });
    }
  };

  // Initialize Google Maps when API key is available
  useEffect(() => {
    if (!useGoogle || !mapContainerRef.current) return;
    let cancelled = false;

    loadGoogleMapsScript(GOOGLE_MAPS_KEY)
      .then((gmaps) => {
        if (cancelled || !mapContainerRef.current) return;
        if (!googleMapRef.current) {
          googleMapRef.current = new gmaps.Map(mapContainerRef.current, {
            center,
            zoom,
            mapTypeControl: false,
            streetViewControl: false,
            fullscreenControl: true,
          });
        } else {
          googleMapRef.current.setCenter(center);
          googleMapRef.current.setZoom(zoom);
        }

        // Clear previous markers
        googleMarkersRef.current.forEach((m) => m.setMap(null));
        googleMarkersRef.current = [];

        listings.forEach((item) => {
          const marker = new gmaps.Marker({
            position: { lat: item.latitude, lng: item.longitude },
            map: googleMapRef.current,
            title: item.name,
            icon: {
              path: gmaps.SymbolPath.CIRCLE,
              scale: 9,
              fillColor: item.category_color || "#FF5A5F",
              fillOpacity: 0.95,
              strokeColor: "#ffffff",
              strokeWeight: 2.5,
            },
          });
          marker.addListener("click", () => handleSelect(item));
          googleMarkersRef.current.push(marker);
        });
      })
      .catch(() => {
        if (!cancelled) setUseGoogle(false);
      });

    return () => {
      cancelled = true;
    };
  }, [useGoogle, listings, center.lat, center.lng, zoom]);

  // Initialize Leaflet interactive fallback when no Google Maps key is set
  useEffect(() => {
    if (useGoogle || !mapContainerRef.current) return;

    if (!leafletMapRef.current) {
      leafletMapRef.current = L.map(mapContainerRef.current, {
        center: [center.lat, center.lng],
        zoom,
        scrollWheelZoom: false,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(leafletMapRef.current);

      leafletLayerRef.current = L.layerGroup().addTo(leafletMapRef.current);
    } else {
      leafletMapRef.current.setView([center.lat, center.lng], zoom);
    }

    const layer = leafletLayerRef.current;
    layer.clearLayers();

    if (userCoords) {
      L.circleMarker([userCoords.lat, userCoords.lng], {
        radius: 8,
        color: "#ffffff",
        weight: 3,
        fillColor: "#16A34A",
        fillOpacity: 1,
      })
        .bindTooltip("Your Location")
        .addTo(layer);
    }

    listings.forEach((item) => {
      const color = item.category_color || "#FF5A5F";
      const isSelected = activeListing?.id === item.id;
      const marker = L.circleMarker([item.latitude, item.longitude], {
        radius: isSelected ? 11 : 8,
        color: "#ffffff",
        weight: isSelected ? 3.5 : 2.5,
        fillColor: color,
        fillOpacity: 0.95,
      });
      marker.bindTooltip(`${item.name} · ${item.area_name}`, { direction: "top" });
      marker.on("click", () => handleSelect(item));
      marker.addTo(layer);
    });
  }, [useGoogle, listings, center.lat, center.lng, zoom, activeListing?.id, userCoords]);

  useEffect(() => {
    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, []);

  return (
    <div className="relative rounded-xl overflow-hidden border border-slate-200/90 bg-slate-100 shadow-card">
      {/* Top Overlay Controls */}
      <div className="absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center gap-2 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-md shadow-sm border border-slate-200/80 text-xs font-medium text-navy-900">
          <MapPin className="w-3.5 h-3.5 text-[#FF5A5F]" />
          <span>{listings.length} locations on map</span>
          <span className="text-slate-300">|</span>
          <span className="text-slate-500">
            {useGoogle ? "Google Maps Platform" : "Interactive Dhaka Map"}
          </span>
        </div>

        <button
          type="button"
          onClick={locateUser}
          disabled={locating}
          className="pointer-events-auto inline-flex items-center gap-1.5 bg-white/95 hover:bg-coral-50 text-navy-900 hover:text-[#FF5A5F] px-3.5 py-1.5 rounded-md shadow-sm border border-slate-200/80 text-xs font-semibold transition-colors"
        >
          <Crosshair className="w-3.5 h-3.5 text-[#FF5A5F]" />
          <span>{locating ? "Locating..." : userCoords ? "Location Active" : "My Location"}</span>
        </button>
      </div>

      {/* Map Canvas */}
      <div ref={mapContainerRef} style={{ height }} className="w-full" />

      {/* Selected Location Floating Card */}
      {activeListing && (
        <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:w-96 z-20 bg-white rounded-2xl shadow-xl border border-slate-200 p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span
                className="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold text-white mb-1.5"
                style={{ backgroundColor: activeListing.category_color || "#2563EB" }}
              >
                {activeListing.category_name}
              </span>
              <h4 className="font-display font-bold text-sm text-navy-900 leading-snug">
                {activeListing.name}
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                {activeListing.area_name} · {activeListing.address}
              </p>
            </div>
            <button
              onClick={() => {
                setActiveListing(null);
                setRouteInfo(null);
              }}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {routeInfo && (
            <div className="mt-2.5 px-3 py-2 rounded-xl bg-blue-50 text-blue-800 text-xs flex items-center justify-between">
              <span className="font-semibold">
                {routeInfo.distance}
                {routeInfo.duration ? ` · ${routeInfo.duration}` : ""}
              </span>
              <span className="text-[11px] text-blue-600">{routeInfo.engine}</span>
            </div>
          )}

          <div className="mt-3 flex items-center gap-2">
            <Link
              to={`/markets/${activeListing.slug}`}
              className="flex-1 text-center px-3 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition-colors"
            >
              View Details
            </Link>
            {showDirectionsControl && (
              <button
                type="button"
                onClick={() => requestRoute(activeListing)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition-colors"
              >
                <Route className="w-3.5 h-3.5" />
                <span>Distance</span>
              </button>
            )}
            <a
              href={getGoogleDirectionsUrl(
                activeListing.latitude,
                activeListing.longitude,
                userCoords
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
            >
              <Navigation className="w-3.5 h-3.5" />
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

