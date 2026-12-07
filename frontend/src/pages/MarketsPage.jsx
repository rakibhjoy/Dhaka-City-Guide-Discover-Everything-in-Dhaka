import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Crosshair, RotateCcw, Search } from "lucide-react";
import ListingCard from "../components/ListingCard";
import { EmptyState, ErrorBanner, LoadingGrid } from "../components/LoadingState";
import { directoryApi } from "../services/api";

export default function MarketsPage() {
  const [searchParams] = useSearchParams();
  const [areas, setAreas] = useState([]);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userCoords, setUserCoords] = useState(null);

  const [filters, setFilters] = useState({
    q: searchParams.get("q") || "",
    area: searchParams.get("area") || "",
    category: searchParams.get("category") || "",
    product: searchParams.get("product") || "",
    trade_type: searchParams.get("trade_type") || "",
    popular: searchParams.get("popular") === "true",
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

  const loadListings = async () => {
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
      if (filters.nearby && userCoords) {
        params.lat = userCoords.lat;
        params.lng = userCoords.lng;
        params.radius_km = 10;
      }
      const data = await directoryApi.getListings(params);
      setListings(data.results || data || []);
    } catch {
      setError("Failed to load markets and businesses.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadListings();
  }, [filters, userCoords]);

  const toggleNearby = () => {
    if (!filters.nearby) {
      if (!navigator.geolocation) {
        alert("Geolocation is not supported by your browser.");
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setFilters((f) => ({ ...f, nearby: true }));
        },
        () => alert("Could not get your location.")
      );
    } else {
      setFilters((f) => ({ ...f, nearby: false }));
    }
  };

  const reset = () =>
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
          Market &amp; Business Directory
        </span>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-navy-900 mt-1">
          Browse Dhaka Markets &amp; Hubs
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Filter instantly by area, category, product, wholesale/retail, or proximity. Add up to 4
          locations to compare side by side.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-card space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filters.q}
              onChange={(e) => setFilters({ ...filters, q: e.target.value })}
              placeholder="Search markets..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <select
            value={filters.area}
            onChange={(e) => setFilters({ ...filters, area: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
          >
            <option value="">All Areas</option>
            {areas.map((a) => (
              <option key={a.id} value={a.slug}>{a.name}</option>
            ))}
          </select>
          <select
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>{c.name}</option>
            ))}
          </select>
          <select
            value={filters.product}
            onChange={(e) => setFilters({ ...filters, product: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
          >
            <option value="">All Products</option>
            {products.map((p) => (
              <option key={p.id} value={p.slug}>{p.name}</option>
            ))}
          </select>
          <select
            value={filters.trade_type}
            onChange={(e) => setFilters({ ...filters, trade_type: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
          >
            <option value="">Wholesale / Retail</option>
            <option value="wholesale">Wholesale</option>
            <option value="retail">Retail</option>
            <option value="both">Both</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFilters({ ...filters, popular: !filters.popular })}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                filters.popular ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"
              }`}
            >
              Popular Markets
            </button>
            <button
              type="button"
              onClick={() => setFilters({ ...filters, open_now: !filters.open_now })}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                filters.open_now ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-700"
              }`}
            >
              Open Now
            </button>
            <button
              type="button"
              onClick={toggleNearby}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold ${
                filters.nearby ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"
              }`}
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span>Nearby</span>
            </button>
          </div>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-navy-900"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadListings} />}
      {loading ? (
        <LoadingGrid count={6} />
      ) : listings.length === 0 ? (
        <EmptyState
          title="No markets match your filters"
          subtitle="Try broadening your area, category, or product selection."
          action={
            <button
              onClick={reset}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold"
            >
              Clear Filters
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
  );
}

