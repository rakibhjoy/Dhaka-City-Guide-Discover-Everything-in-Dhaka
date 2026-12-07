import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, MapPin, Sparkles, Tag } from "lucide-react";
import DhakaMap from "../components/DhakaMap";
import ListingCard from "../components/ListingCard";
import { EmptyState, ErrorBanner, LoadingGrid } from "../components/LoadingState";
import SmartSearchBar from "../components/SmartSearchBar";
import { directoryApi } from "../services/api";

export default function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const [result, setResult] = useState(null);
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    directoryApi.getAreas().then(setAreas).catch(() => {});
  }, []);

  const runSearch = async (q) => {
    if (!q.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await directoryApi.smartSearch(q);
      setResult(data);
    } catch {
      setError("Search request failed. Make sure the Django API server is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (query) runSearch(query);
  }, [query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="max-w-3xl">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600 mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          Smart Natural-Language &amp; Bilingual Search
        </div>
        <h1 className="font-display font-extrabold text-3xl text-navy-900 mb-4">
          {query ? `Results for "${query}"` : "Search Dhaka City Guide"}
        </h1>
        <SmartSearchBar
          initialQuery={query}
          areas={areas}
          showSuggestions={!query}
          onSearch={(nextQ) => setSearchParams({ q: nextQ })}
        />
      </div>

      {error && <ErrorBanner message={error} onRetry={() => runSearch(query)} />}
      {loading && <LoadingGrid count={6} />}

      {!loading && result && (
        <>
          {/* Recommended Areas Banner */}
          {result.recommended_areas?.length > 0 && (
            <section>
              <h2 className="font-display font-bold text-xl text-navy-900 mb-4">
                Best Dhaka Areas for Your Search
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {result.recommended_areas.slice(0, 4).map((area) => (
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
                      <ArrowRight className="w-4 h-4 text-slate-400" />
                    </div>
                    {area.bangla_name && (
                      <p className="text-xs text-slate-500 mt-0.5">{area.bangla_name}</p>
                    )}
                    <div className="mt-2.5 flex flex-wrap gap-1">
                      {(area.match_reasons || []).map((r) => (
                        <span
                          key={r}
                          className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-blue-50 text-blue-700"
                        >
                          {r}
                        </span>
                      ))}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Related Categories */}
          {result.categories?.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                <Tag className="w-3.5 h-3.5" /> Matching Categories:
              </span>
              {result.categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/categories/${cat.slug}`}
                  className="px-3 py-1 rounded-full text-xs font-semibold text-white hover:opacity-90 transition-opacity"
                  style={{ backgroundColor: cat.color || "#2563EB" }}
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          )}

          {/* Map of Results */}
          {result.listings?.length > 0 && (
            <DhakaMap listings={result.listings} height="380px" />
          )}

          {/* Ranked Markets & Businesses */}
          <section>
            <h2 className="font-display font-bold text-xl text-navy-900 mb-4">
              Markets &amp; Places ({result.listings?.length || 0})
            </h2>
            {result.listings?.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {result.listings.map((item) => (
                  <ListingCard key={item.id} listing={item} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="No exact matches found"
                subtitle='Try searching for a product, area, or category like "furniture in Mirpur", "wholesale clothes", "Multiplan", or "টাইলস".'
                action={
                  <Link
                    to="/explore"
                    className="inline-block px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold"
                  >
                    Browse Interactive Map
                  </Link>
                }
              />
            )}
          </section>
        </>
      )}
    </div>
  );
}

