import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  GitCompare,
  Heart,
  MapPin,
  Navigation,
  Star,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCompare } from "../context/CompareContext";
import { directoryApi } from "../services/api";
import { formatTradeType, getGoogleDirectionsUrl } from "../utils/icons";

export default function ListingCard({ listing, onFavoriteChange }) {
  const { user } = useAuth();
  const { toggleCompare, isCompared } = useCompare();
  const navigate = useNavigate();
  const [favorited, setFavorited] = useState(Boolean(listing.is_favorited));
  const [savingFav, setSavingFav] = useState(false);

  const compared = isCompared(listing.id);
  const coverPhoto =
    listing.photos?.[0] ||
    "https://images.unsplash.com/photo-1589307357838-9ce2259ac411?auto=format&fit=crop&w=800&q=80";

  const handleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate("/auth");
      return;
    }
    setSavingFav(true);
    try {
      const res = await directoryApi.toggleFavorite(listing.id);
      setFavorited(res.favorited);
      if (onFavoriteChange) onFavoriteChange(listing.id, res.favorited);
    } finally {
      setSavingFav(false);
    }
  };

  const handleCompare = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const result = toggleCompare(listing);
    if (result === "limit") {
      alert("You can compare up to 4 locations at once. Remove one from Compare to add another.");
    }
  };

  return (
    <div className="group bg-white rounded-xl border border-slate-200/80 shadow-card hover:shadow-card-hover hover:border-[#FF5A5F]/40 transition-all overflow-hidden flex flex-col">
      {/* Photo */}
      <Link to={`/markets/${listing.slug}`} className="relative h-44 overflow-hidden bg-slate-100 block">
        <img
          src={coverPhoto}
          alt={listing.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

        {/* Category & Trade Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider bg-[#FF5A5F] text-white shadow-sm">
            {listing.category_name}
          </span>
          <span className="px-2.5 py-1 rounded text-[10px] font-semibold bg-white/95 text-navy-900 shadow-sm">
            {formatTradeType(listing.trade_type)}
          </span>
        </div>

        {/* Save & Compare */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <button
            onClick={handleCompare}
            title={compared ? "Remove from Compare" : "Add to Compare"}
            className={`p-1.5 rounded-full backdrop-blur-md transition-colors ${
              compared
                ? "bg-[#FF5A5F] text-white"
                : "bg-white/90 text-slate-700 hover:bg-white hover:text-[#FF5A5F]"
            }`}
          >
            <GitCompare className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleFavorite}
            disabled={savingFav}
            title={favorited ? "Saved" : "Save to Favorites"}
            className={`p-1.5 rounded-full backdrop-blur-md transition-colors ${
              favorited
                ? "bg-[#FF5A5F] text-white"
                : "bg-white/90 text-slate-700 hover:bg-white hover:text-[#FF5A5F]"
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${favorited ? "fill-current" : ""}`} />
          </button>
        </div>

        {/* Area */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs font-medium">
          <span className="inline-flex items-center gap-1 bg-black/50 backdrop-blur-sm px-2.5 py-1 rounded">
            <MapPin className="w-3 h-3 text-[#FF5A5F]" />
            {listing.area_name}
          </span>
          {listing.distance_km != null && (
            <span className="bg-[#FF5A5F] px-2 py-0.5 rounded font-semibold text-[11px]">
              {listing.distance_km} km
            </span>
          )}
        </div>
      </Link>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={`/markets/${listing.slug}`}
            className="font-display font-bold text-base text-navy-900 group-hover:text-[#FF5A5F] transition-colors line-clamp-1"
          >
            {listing.name}
          </Link>
          {listing.is_verified && (
            <CheckCircle2
              className="w-4 h-4 text-[#8CC63F] shrink-0 mt-0.5"
              title="Admin Verified Location"
            />
          )}
        </div>

        {listing.bangla_name && (
          <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{listing.bangla_name}</p>
        )}

        <p className="text-sm text-slate-500 mt-2 line-clamp-2 leading-relaxed font-normal">
          {listing.description}
        </p>

        {listing.match_reasons?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2.5">
            {listing.match_reasons.map((reason) => (
              <span
                key={reason}
                className="text-[11px] font-medium px-2 py-0.5 rounded bg-coral-50 text-[#FF5A5F]"
              >
                {reason}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto pt-4 flex items-center justify-between border-t border-slate-100 text-xs">
          <div className="flex items-center gap-1.5 text-slate-500">
            {listing.avg_rating ? (
              <>
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span className="font-semibold text-navy-900">{listing.avg_rating}</span>
                <span className="text-slate-400">({listing.review_count})</span>
              </>
            ) : (
              <span className="text-slate-400">No reviews yet</span>
            )}
            {listing.weekly_off && (
              <span className="text-slate-400">· Off: {listing.weekly_off}</span>
            )}
          </div>

          <a
            href={getGoogleDirectionsUrl(listing.latitude, listing.longitude)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-[#FF5A5F] hover:text-[#E8484D]"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Directions</span>
          </a>
        </div>
      </div>
    </div>
  );
}
