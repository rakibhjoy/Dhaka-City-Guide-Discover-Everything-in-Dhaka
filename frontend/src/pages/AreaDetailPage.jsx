import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Landmark, MapPin, Navigation, Sparkles } from "lucide-react";
import DhakaMap from "../components/DhakaMap";
import ListingCard from "../components/ListingCard";
import { EmptyState, ErrorBanner, LoadingGrid } from "../components/LoadingState";
import { directoryApi } from "../services/api";
import { getGoogleDirectionsUrl } from "../utils/icons";

export default function AreaDetailPage() {
  const { slug } = useParams();
  const [area, setArea] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadArea = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await directoryApi.getArea(slug);
      setArea(data);
    } catch {
      setError("Area not found or could not be loaded.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadArea();
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <LoadingGrid count={3} />
      </div>
    );
  }

  if (error || !area) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <ErrorBanner message={error || "Area not found."} onRetry={loadArea} />
      </div>
    );
  }

  return (
    <div>
      {/* Area Hero Banner */}
      <div className="relative h-72 sm:h-80 bg-navy-900 overflow-hidden">
        <img
          src={area.cover_image_url}
          alt={area.name}
          className="w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/50 to-transparent" />
        <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-between py-6">
          <Link
            to="/areas"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-white/90 hover:text-white w-fit bg-white/10 backdrop-blur-sm px-3.5 py-1.5 rounded-xl"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Dhaka Areas</span>
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-300 mb-1">
                <MapPin className="w-3.5 h-3.5" />
                <span>{area.city_name || "Dhaka"}, Bangladesh</span>
              </div>
              <h1 className="font-display font-extrabold text-3xl sm:text-5xl">
                {area.name}{" "}
                {area.bangla_name && (
                  <span className="text-xl sm:text-2xl font-normal text-blue-200 ml-2">
                    ({area.bangla_name})
                  </span>
                )}
              </h1>
              {area.aliases?.length > 0 && (
                <p className="text-xs text-slate-300 mt-1.5">
                  Also known for / includes: {area.aliases.join(", ")}
                </p>
              )}
            </div>
            <a
              href={getGoogleDirectionsUrl(area.latitude, area.longitude)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold w-fit shadow-lg"
            >
              <Navigation className="w-4 h-4" />
              <span>Directions to {area.name}</span>
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        {/* Overview & Highlights */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card">
              <h2 className="font-display font-bold text-xl text-navy-900 mb-2">
                Area Overview
              </h2>
              <p className="text-slate-600 leading-relaxed">{area.overview}</p>
            </div>

            {/* Famous Products & Services */}
            {area.famous_products?.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card">
                <h2 className="font-display font-bold text-lg text-navy-900 flex items-center gap-2 mb-4">
                  <Sparkles className="w-5 h-5 text-blue-600" />
                  Famous Products &amp; Services in {area.name}
                </h2>
                <div className="flex flex-wrap gap-2">
                  {area.famous_products.map((prod) => (
                    <Link
                      key={prod}
                      to={`/search?q=${encodeURIComponent(`${prod} in ${area.name}`)}`}
                      className="px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-sm font-medium transition-colors"
                    >
                      {prod}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Available Categories */}
            {area.available_categories?.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card">
                <h2 className="font-display font-bold text-lg text-navy-900 mb-4">
                  Available Business Categories
                </h2>
                <div className="flex flex-wrap gap-2">
                  {area.available_categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/categories/${cat.slug}`}
                      className="px-3 py-1.5 rounded-full text-xs font-semibold text-white hover:opacity-90"
                      style={{ backgroundColor: cat.color || "#2563EB" }}
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar: Landmarks & Nearby Areas */}
          <div className="space-y-6">
            {area.landmarks?.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card">
                <h3 className="font-display font-bold text-lg text-navy-900 flex items-center gap-2 mb-3">
                  <Landmark className="w-5 h-5 text-blue-600" />
                  Important Landmarks
                </h3>
                <ul className="space-y-2.5 text-sm text-slate-600">
                  {area.landmarks.map((lm) => (
                    <li key={lm} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                      <span>{lm}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {area.nearby_areas?.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card">
                <h3 className="font-display font-bold text-lg text-navy-900 mb-3">
                  Nearby Dhaka Areas
                </h3>
                <div className="space-y-2">
                  {area.nearby_areas.map((nb) => (
                    <Link
                      key={nb.id}
                      to={`/areas/${nb.slug}`}
                      className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 border border-slate-100 transition-colors"
                    >
                      <span className="font-semibold text-sm text-navy-900">{nb.name}</span>
                      <span className="text-xs text-slate-500">{nb.listing_count} places</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Map of Area */}
        <section>
          <h2 className="font-display font-bold text-2xl text-navy-900 mb-4">
            {area.name} on the Map
          </h2>
          <DhakaMap
            listings={area.listings || []}
            center={{ lat: area.latitude, lng: area.longitude }}
            zoom={14}
            height="400px"
          />
        </section>

        {/* Popular Markets & Businesses in Area */}
        <section>
          <h2 className="font-display font-bold text-2xl text-navy-900 mb-4">
            Markets, Shopping Centers &amp; Services in {area.name} ({area.listings?.length || 0})
          </h2>
          {area.listings?.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {area.listings.map((item) => (
                <ListingCard key={item.id} listing={item} />
              ))}
            </div>
          ) : (
            <EmptyState
              title={`No verified listings in ${area.name} yet`}
              subtitle="Know a market or shop here? Contribute to Dhaka City Guide!"
              action={
                <Link
                  to="/submit"
                  className="inline-block px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold"
                >
                  Submit a Place in {area.name}
                </Link>
              }
            />
          )}
        </section>
      </div>
    </div>
  );
}

