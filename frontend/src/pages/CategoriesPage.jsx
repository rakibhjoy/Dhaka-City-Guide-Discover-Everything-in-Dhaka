import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { ErrorBanner, LoadingGrid } from "../components/LoadingState";
import { directoryApi } from "../services/api";
import { getCategoryIcon } from "../utils/icons";

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadCategories = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await directoryApi.getCategories();
      setCategories(data);
    } catch {
      setError("Failed to load categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
          Product &amp; Service Directory
        </span>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-navy-900 mt-1">
          All 20 Categories in Dhaka
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Find which Dhaka areas and markets specialize in every product and service category.
        </p>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadCategories} />}
      {loading ? (
        <LoadingGrid count={8} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((cat) => {
            const IconComp = getCategoryIcon(cat.icon);
            return (
              <Link
                key={cat.id}
                to={`/categories/${cat.slug}`}
                className="group bg-white rounded-2xl border border-slate-200/80 p-5 shadow-card hover:shadow-card-hover hover:border-blue-300 transition-all flex flex-col"
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-sm"
                    style={{ backgroundColor: cat.color || "#2563EB" }}
                  >
                    <IconComp className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                    {cat.listing_count} hubs
                  </span>
                </div>

                <h2 className="font-display font-bold text-base text-navy-900 group-hover:text-blue-600 transition-colors mt-4">
                  {cat.name}
                </h2>
                {cat.bangla_name && (
                  <p className="text-xs text-slate-400 mt-0.5">{cat.bangla_name}</p>
                )}
                <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                  {cat.description}
                </p>

                <div className="mt-auto pt-4 flex items-center justify-between text-xs font-semibold text-blue-600">
                  <span>Explore Areas &amp; Markets</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

