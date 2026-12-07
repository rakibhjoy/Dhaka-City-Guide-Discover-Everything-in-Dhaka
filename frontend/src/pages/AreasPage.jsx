import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MapPin, Search } from "lucide-react";
import { ErrorBanner, LoadingGrid } from "../components/LoadingState";
import { directoryApi } from "../services/api";

export default function AreasPage() {
  const [areas, setAreas] = useState([]);
  const [filterText, setFilterText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadAreas = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await directoryApi.getAreas();
      setAreas(data);
    } catch {
      setError("Failed to load Dhaka areas.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAreas();
  }, []);

  const filtered = areas.filter((a) => {
    const q = filterText.trim().toLowerCase();
    if (!q) return true;
    return (
      a.name.toLowerCase().includes(q) ||
      (a.bangla_name || "").includes(q) ||
      (a.aliases || []).some((al) => al.toLowerCase().includes(q)) ||
      (a.famous_products || []).some((fp) => fp.toLowerCase().includes(q))
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
            Area-Based Discovery
          </span>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-navy-900 mt-1">
            Explore Every Area of Dhaka
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Discover what each neighborhood is famous for — markets, landmarks, and local hubs.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter areas or famous products..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadAreas} />}
      {loading ? (
        <LoadingGrid count={8} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((area) => (
            <Link
              key={area.id}
              to={`/areas/${area.slug}`}
              className="group bg-white rounded-2xl border border-slate-200/80 shadow-card hover:shadow-card-hover hover:border-blue-300 overflow-hidden transition-all flex flex-col"
            >
              <div className="relative h-44 bg-slate-100 overflow-hidden">
                <img
                  src={area.cover_image_url}
                  alt={area.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-900/75 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-white">
                  <div>
                    <h2 className="font-display font-bold text-xl">{area.name}</h2>
                    {area.bangla_name && (
                      <p className="text-xs text-blue-200">{area.bangla_name}</p>
                    )}
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-sm text-xs font-semibold">
                    {area.listing_count} places
                  </span>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col">
                <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                  {area.overview}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(area.famous_products || []).slice(0, 3).map((prod) => (
                    <span
                      key={prod}
                      className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700"
                    >
                      {prod}
                    </span>
                  ))}
                </div>
                <div className="mt-auto pt-4 flex items-center justify-between text-xs font-semibold text-blue-600">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> View Area Guide
                  </span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

