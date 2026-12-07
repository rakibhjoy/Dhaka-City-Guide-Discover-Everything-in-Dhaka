import React, { useEffect, useState } from "react";
import { Crosshair, Filter, RotateCcw, Search } from "lucide-react";
import DhakaMap from "../components/DhakaMap";
import ListingCard from "../components/ListingCard";
import { EmptyState, ErrorBanner, LoadingGrid } from "../components/LoadingState";
import { directoryApi } from "../services/api";

export default function ExploreMapPage() {
  const [areas, setAreas] = useState([]);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [listings, setListings] = useState([]);
  const [selectedListing, setSelectedListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userLocation, setUserLocation] = useState(null);

  const [filters, setFilters] = useState({
    q: "",
    area: "",
    category: "",
    product: "",
    trade_type: "",
    popular: false,
    open_now: false,
    nearby: false,
  });

  useEffect(() => {
    Promise.all([
      directoryApi.getAreas(),
      directoryApi.getCategories(),
      directoryApi.getProducts(),
    ])
      .then(([a, c, p]) => {
        setAreas(a);
        setCategories(c);
        setProducts(p);
      })
      .catch(() => {});
  }, []);

  const fetchListings = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { all: "true" };
      if (filters.q.trim()) params.q = filters.q.trim();
      if (filters.area) params.area = filters.area;
      if (filters.category) params.category = filters.category;
      if (filters.product) params.product = filters.product;
      if (filters.trade_type) params.trade_type = filters.trade_type;
      if (filters.popular) params.popular = "true";
      if (filters.open_now) params.open_now = "true";
      if (filters.nearby && userLocation) {
        params.lat = userLocation.lat;
        params.lng = userLocation.lng;
        params.radius_km = 8;
      }
      const res = await directoryApi.getListings(params);
      setListings(res.results || res || []);
    } catch {
      setError("Failed to load filtered locations.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [filters, userLocation]);

  const toggleNearby = () => {
    if (!filters.nearby) {
      if (!navigator.geolocation) {
        alert("Geolocation is not supported in your browser.");
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setFilters((f) => ({ ...f, nearby: true }));
        },
        () => alert("Could not get your location. Please enable location permissions.")
      );
    } else {
      setFilters((f) => ({ ...f, nearby: false }));
    }
  };

  const resetFilters = () => {
    setFilters({
      q: "",
      area: "",
      category: "",
      product: "",
      trade_type: "",
      popular: false,
      open_now: false,
      nearby: false,
    });
    setSelectedListing(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="font-display font-extrabold text-3xl text-navy-900">
          Interactive Dhaka Map Explorer
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Filter markets, shopping centers, hospitals, and businesses dynamically without reloading.
        </p>
      </div>

      {/* Dynamic Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-card space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filters.q}
              onChange={(e) => setFilters({ ...filters, q: e.target.value })}
              placeholder="Search name or keyword..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <select
            value={filters.area}
            onChange={(e) => setFilters({ ...filters, area: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:border-blue-500 focus:outline-none"
          >
            <option value="">All Dhaka Areas</option>
            {areas.map((a) => (
              <option key={a.id} value={a.slug}>
                {a.name}
              </option>
            ))}
          </select>

          <select
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:border-blue-500 focus:outline-none"
          >
            <option value="">All 20 Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={filters.product}
            onChange={(e) => setFilters({ ...filters, product: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:border-blue-500 focus:outline-none"
          >
            <option value="">All Products</option>
            {products.map((p) => (
              <option key={p.id} value={p.slug}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            value={filters.trade_type}
            onChange={(e) => setFilters({ ...filters, trade_type: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:border-blue-500 focus:outline-none"
          >
            <option value="">Wholesale &amp; Retail</option>
            <option value="wholesale">Wholesale Only</option>
            <option value="retail">Retail Only</option>
            <option value="both">Both Wholesale &amp; Retail</option>
          </select>
        </div>

        {/* Toggle Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 mr-1">
              <Filter className="w-3.5 h-3.5" /> Quick Filters:
            </span>
            <button
              type="button"
              onClick={() => setFilters({ ...filters, popular: !filters.popular })}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                filters.popular
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              Popular Markets
            </button>
            <button
              type="button"
              onClick={() => setFilters({ ...filters, open_now: !filters.open_now })}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                filters.open_now
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              Open Now (Verified Hours)
            </button>
            <button
              type="button"
              onClick={toggleNearby}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                filters.nearby
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span>Nearby Locations (8 km)</span>
            </button>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-navy-900"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>
      </div>

      {/* Live Map */}
      <DhakaMap
        listings={listings}
        height="500px"
        selectedListing={selectedListing}
        onSelectListing={setSelectedListing}
        userLocation={userLocation}
      />

      {/* Matching Cards */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-xl text-navy-900">
            Matching Locations ({listings.length})
          </h2>
        </div>

        {error && <ErrorBanner message={error} onRetry={fetchListings} />}
        {loading ? (
          <LoadingGrid count={6} />
        ) : listings.length === 0 ? (
          <EmptyState
            title="No locations match your current filters"
            subtitle="Try clearing one of the filters or switching off 'Open Now' to see all curated Dhaka hubs."
            action={
              <button
                onClick={resetFilters}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold"
              >
                Reset All Filters
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

