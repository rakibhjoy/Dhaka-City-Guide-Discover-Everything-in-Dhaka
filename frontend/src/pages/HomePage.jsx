import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  ChevronRight,
  MapPin,
} from "lucide-react";
import DhakaMap from "../components/DhakaMap";
import ListingCard from "../components/ListingCard";
import { ErrorBanner, LoadingGrid } from "../components/LoadingState";
import SmartSearchBar from "../components/SmartSearchBar";
import { directoryApi } from "../services/api";
import { getCategoryIcon } from "../utils/icons";

const HIGHLIGHT_SLUGS = [
  "restaurants-food",
  "furniture-interior",
  "wholesale-markets",
  "medical-healthcare",
  "computers-it-products",
  "clothing-fashion",
  "automobile-spare-parts",
];

const SHORT_LABELS = {
  "restaurants-food": "Food",
  "furniture-interior": "Furniture",
  "wholesale-markets": "Wholesale",
  "medical-healthcare": "Medical",
  "computers-it-products": "IT & Tech",
  "clothing-fashion": "Shopping",
  "automobile-spare-parts": "Automotive",
};

export default function HomePage() {
  const [data, setData] = useState(null);
  const [allAreas, setAllAreas] = useState([]);
  const [activeHighlight, setActiveHighlight] = useState("furniture-interior");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchHome = async () => {
    setLoading(true);
    setError(null);
    try {
      const [homeRes, areasRes] = await Promise.all([
        directoryApi.getHomepage(),
        directoryApi.getAreas(),
      ]);
      setData(homeRes);
      setAllAreas(areasRes || []);
    } catch (err) {
      setError(err.response?.data?.detail || "Could not connect to the Dhaka City Guide API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHome();
  }, []);

  const highlightCategories = HIGHLIGHT_SLUGS.map((slug) =>
    (data?.categories || []).find((c) => c.slug === slug)
  ).filter(Boolean);

  return (
    <div className="bg-white">
      {/* ─── Reference-Style Skyline Hero ─────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#F4F7FA] via-[#F7F9FC] to-white pb-28 sm:pb-32">
        {/* Cityscape Silhouette / Skyline Backdrop along the lower half */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-72 sm:h-80 bg-cover bg-bottom opacity-30"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1800&q=80')",
            maskImage: "linear-gradient(to top, rgba(0,0,0,0.95) 35%, rgba(0,0,0,0) 100%)",
            WebkitMaskImage: "linear-gradient(to top, rgba(0,0,0,0.95) 35%, rgba(0,0,0,0) 100%)",
          }}
        />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-20">
          {/* Editorial Bold + Ultra-Light Headline */}
          <div className="max-w-2xl">
            <h1 className="font-display tracking-tight leading-[1.08]">
              <span className="block font-extrabold text-4xl sm:text-6xl text-navy-900">
                Discover
              </span>
              <span className="block font-light text-4xl sm:text-6xl text-slate-800 mt-1">
                Everything in Dhaka.
              </span>
            </h1>
            <p className="mt-4 text-sm sm:text-base text-slate-500 font-normal max-w-xl leading-relaxed">
              Find what you need, explore every area, and discover the best markets in Dhaka.
            </p>
          </div>

          {/* Dual-Field What / Where + Coral Search Button */}
          <div className="mt-9 max-w-4xl">
            <SmartSearchBar
              areas={allAreas}
              suggestions={data?.popular_searches}
              showSuggestions={true}
            />
          </div>

          {/* "Or browse the Highlights" 7-Tile Category Bar */}
          {highlightCategories.length > 0 && (
            <div className="mt-10 max-w-4xl">
              <p className="text-xs font-medium text-slate-500 mb-3">
                Or browse the Highlights
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-7 gap-2.5">
                {highlightCategories.map((cat) => {
                  const IconComp = getCategoryIcon(cat.icon);
                  const isActive = activeHighlight === cat.slug;
                  return (
                    <Link
                      key={cat.id}
                      to={`/categories/${cat.slug}`}
                      onMouseEnter={() => setActiveHighlight(cat.slug)}
                      className={`group flex flex-col items-center justify-center py-5 px-2 rounded-md border transition-all duration-200 ${
                        isActive
                          ? "bg-[#FF5A5F] border-[#FF5A5F] text-white shadow-lg shadow-[#FF5A5F]/25 -translate-y-0.5"
                          : "bg-white/95 border-slate-200/90 text-navy-900 hover:bg-[#FF5A5F] hover:border-[#FF5A5F] hover:text-white shadow-sm"
                      }`}
                    >
                      <IconComp
                        className={`w-6 h-6 stroke-[1.6] mb-2.5 transition-colors ${
                          isActive ? "text-white" : "text-slate-700 group-hover:text-white"
                        }`}
                      />
                      <span className="text-xs font-semibold tracking-tight text-center">
                        {SHORT_LABELS[cat.slug] || cat.name.split(" ")[0]}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ─── Overlapping Floating "See How It Works" Card ─────────────────── */}
      <div className="relative z-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16">
        <div className="bg-white rounded-lg border border-slate-100 shadow-hero px-6 sm:px-10 py-10">
          <h2 className="font-display text-2xl sm:text-3xl text-navy-900 mb-8">
            <span className="font-bold">See</span>{" "}
            <span className="font-light text-slate-600">How It Works</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                num: "1",
                title: "Choose What You Need",
                desc: "Search in English or বাংলা for furniture, wholesale clothes, electronics, tiles, hospitals, or any local service.",
              },
              {
                num: "2",
                title: "Discover Best Dhaka Areas",
                desc: "Instantly see which Dhaka neighborhoods and verified markets specialize in what you are looking for.",
              },
              {
                num: "3",
                title: "Explore & Get Directions",
                desc: "Inspect locations on the interactive Dhaka map, compare markets side by side, and navigate straight there.",
              },
            ].map((step) => (
              <div key={step.num} className="flex items-start gap-4">
                <div className="flex flex-col items-center shrink-0">
                  <div className="w-10 h-10 rounded-full border-2 border-[#8CC63F] text-[#8CC63F] flex items-center justify-center">
                    <Check className="w-5 h-5 stroke-[2.5]" />
                  </div>
                  <span className="font-display font-light text-2xl text-slate-200 mt-1 select-none">
                    {step.num}
                  </span>
                </div>
                <div>
                  <h3 className="font-display font-bold text-sm text-navy-900 mb-1.5">
                    {step.title}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── Main Discovery Content ───────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20 py-16">
        {error && <ErrorBanner message={error} onRetry={fetchHome} />}

        {/* Featured Destinations (Popular Areas) */}
        <section>
          <div className="flex items-end justify-between gap-4 mb-7">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl text-navy-900">
                <span className="font-bold">Featured</span>{" "}
                <span className="font-light text-slate-600">Destinations</span>
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Explore Dhaka&apos;s most iconic commercial, wholesale, and lifestyle districts
              </p>
            </div>
            <Link
              to="/areas"
              className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#FF5A5F] hover:text-[#E8484D]"
            >
              <span>All 20 Areas</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <LoadingGrid count={4} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {(data?.popular_areas || []).slice(0, 8).map((area) => (
                <Link
                  key={area.id}
                  to={`/areas/${area.slug}`}
                  className="group relative rounded-lg overflow-hidden bg-slate-900 h-56 shadow-card hover:shadow-card-hover transition-all"
                >
                  <img
                    src={area.cover_image_url}
                    alt={area.name}
                    loading="lazy"
                    className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                  <div className="absolute inset-x-4 bottom-4 text-white">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display font-bold text-lg">{area.name}</h3>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#FF5A5F] text-white">
                        {area.listing_count} places
                      </span>
                    </div>
                    {area.bangla_name && (
                      <p className="text-xs text-white/75">{area.bangla_name}</p>
                    )}
                    <p className="text-[11px] text-white/80 mt-1.5 line-clamp-1">
                      {(area.famous_products || []).slice(0, 3).join(" · ")}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Interactive Dhaka Map Preview */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl text-navy-900">
                <span className="font-bold">Interactive</span>{" "}
                <span className="font-light text-slate-600">Dhaka Map</span>
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Click any marker to inspect markets, distances, and Google Maps directions
              </p>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#FF5A5F] hover:text-[#E8484D]"
            >
              <span>Full Map &amp; Filters</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <DhakaMap listings={data?.map_preview || []} height="430px" />
        </section>

        {/* Explore All 20 Categories */}
        <section>
          <div className="flex items-end justify-between gap-4 mb-7">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl text-navy-900">
                <span className="font-bold">Browse</span>{" "}
                <span className="font-light text-slate-600">All 20 Categories</span>
              </h2>
            </div>
            <Link
              to="/categories"
              className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#FF5A5F] hover:text-[#E8484D]"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {(data?.categories || []).map((cat) => {
              const IconComp = getCategoryIcon(cat.icon);
              return (
                <Link
                  key={cat.id}
                  to={`/categories/${cat.slug}`}
                  className="group bg-white rounded-lg border border-slate-200/80 p-4 hover:border-[#FF5A5F] hover:shadow-card-hover transition-all flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-lg bg-slate-50 group-hover:bg-[#FF5A5F] text-slate-700 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                    <IconComp className="w-5 h-5 stroke-[1.7]" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-xs text-navy-900 group-hover:text-[#FF5A5F] transition-colors truncate">
                      {cat.name}
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {cat.listing_count} hubs
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Famous Markets */}
        <section>
          <div className="flex items-end justify-between gap-4 mb-7">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl text-navy-900">
                <span className="font-bold">Famous</span>{" "}
                <span className="font-light text-slate-600">Markets in Dhaka</span>
              </h2>
            </div>
            <Link
              to="/markets?popular=true"
              className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#FF5A5F] hover:text-[#E8484D]"
            >
              <span>Explore Directory</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <LoadingGrid count={4} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {(data?.famous_markets || []).map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          )}
        </section>

        {/* Trending Locations */}
        {data?.trending_locations?.length > 0 && (
          <section>
            <div className="flex items-end justify-between gap-4 mb-7">
              <h2 className="font-display text-2xl sm:text-3xl text-navy-900">
                <span className="font-bold">Trending</span>{" "}
                <span className="font-light text-slate-600">Locations</span>
              </h2>
              <Link
                to="/markets"
                className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#FF5A5F]"
              >
                <span>See All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.trending_locations.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          </section>
        )}

        {/* Recently Added Places */}
        {data?.recently_added?.length > 0 && (
          <section>
            <h2 className="font-display text-2xl sm:text-3xl text-navy-900 mb-7">
              <span className="font-bold">Recently</span>{" "}
              <span className="font-light text-slate-600">Added Places</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.recently_added.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          </section>
        )}

        {/* Clean Airy Community Contribution Banner */}
        <section className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl text-navy-900">
              <span className="font-bold">Know a great place</span>{" "}
              <span className="font-light text-slate-600">in Dhaka?</span>
            </h2>
            <p className="text-sm text-slate-500 mt-2.5 leading-relaxed">
              Submit local markets, wholesale hubs, or shops so everyone in Dhaka can discover
              them. All submissions are verified by our admins.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/submit"
              className="inline-flex items-center gap-1.5 px-6 py-3 rounded-md bg-[#FF5A5F] hover:bg-[#E8484D] text-white text-xs font-bold uppercase tracking-wider transition-colors shadow-sm"
            >
              <span>Add Listing</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 px-6 py-3 rounded-md bg-white border border-slate-200 hover:border-[#FF5A5F] text-navy-900 hover:text-[#FF5A5F] text-xs font-bold uppercase tracking-wider transition-colors"
            >
              <MapPin className="w-4 h-4" />
              <span>Explore Map</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
