import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, MapPin, Package } from "lucide-react";
import DhakaMap from "../components/DhakaMap";
import ListingCard from "../components/ListingCard";
import { EmptyState, ErrorBanner, LoadingGrid } from "../components/LoadingState";
import { directoryApi } from "../services/api";
import { getCategoryIcon } from "../utils/icons";

export default function CategoryDetailPage() {
  const { slug } = useParams();
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadCategory = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await directoryApi.getCategory(slug);
      setCategory(data);
    } catch {
      setError("Category not found or could not be loaded.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategory();
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <LoadingGrid count={3} />
      </div>
    );
  }

  if (error || !category) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <ErrorBanner message={error || "Category not found."} onRetry={loadCategory} />
      </div>
    );
  }

  const IconComp = getCategoryIcon(category.icon);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div>
        <Link
          to="/categories"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-600 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All 20 Categories</span>
        </Link>

        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-card flex flex-col sm:flex-row sm:items-center gap-6">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-md"
            style={{ backgroundColor: category.color || "#2563EB" }}
          >
            <IconComp className="w-8 h-8" />
          </div>
          <div>
            <h1 className="font-display font-extrabold text-3xl text-navy-900">
              {category.name}
            </h1>
            {category.bangla_name && (
              <p className="text-sm text-blue-600 font-medium mt-0.5">{category.bangla_name}</p>
            )}
            <p className="text-sm text-slate-600 mt-2 max-w-3xl leading-relaxed">
              {category.description}
            </p>
          </div>
        </div>
      </div>

      {/* Product Availability */}
      {category.products?.length > 0 && (
        <section>
          <h2 className="font-display font-bold text-lg text-navy-900 flex items-center gap-2 mb-3">
            <Package className="w-5 h-5 text-blue-600" />
            Available Products &amp; Specialties
          </h2>
          <div className="flex flex-wrap gap-2">
            {category.products.map((p) => (
              <Link
                key={p.id}
                to={`/search?q=${encodeURIComponent(p.name)}`}
                className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-blue-300 hover:text-blue-600 text-sm font-medium text-navy-900 transition-colors"
              >
                {p.name} {p.bangla_name ? `(${p.bangla_name})` : ""}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Relevant Dhaka Areas */}
      {category.relevant_areas?.length > 0 && (
        <section>
          <h2 className="font-display font-bold text-xl text-navy-900 mb-4">
            Best Dhaka Areas for {category.name}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {category.relevant_areas.map((area) => (
              <Link
                key={area.id}
                to={`/areas/${area.slug}`}
                className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-blue-300 hover:shadow-card-hover transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-display font-bold text-base text-navy-900">
                    <MapPin className="w-4 h-4 text-blue-600" />
                    {area.name}
                  </span>
                  <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                    {area.listing_count} hubs
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1.5 line-clamp-2">{area.overview}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Map */}
      {category.listings?.length > 0 && (
        <section>
          <h2 className="font-display font-bold text-xl text-navy-900 mb-4">
            {category.name} Locations on Map
          </h2>
          <DhakaMap listings={category.listings} height="400px" />
        </section>
      )}

      {/* Listings */}
      <section>
        <h2 className="font-display font-bold text-xl text-navy-900 mb-4">
          Famous Markets &amp; Businesses ({category.listings?.length || 0})
        </h2>
        {category.listings?.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {category.listings.map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </div>
        ) : (
          <EmptyState
            title={`No listings under ${category.name} yet`}
            subtitle="Be the first to submit a verified Dhaka market or business for this category."
          />
        )}
      </section>
    </div>
  );
}

