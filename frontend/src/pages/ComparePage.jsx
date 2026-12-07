import React from "react";
import { Link } from "react-router-dom";
import { GitCompare, Navigation, Trash2, X } from "lucide-react";
import { EmptyState } from "../components/LoadingState";
import { useCompare } from "../context/CompareContext";
import { formatTradeType, getGoogleDirectionsUrl } from "../utils/icons";

export default function ComparePage() {
  const { items, removeCompare, clearCompare } = useCompare();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600">
            <GitCompare className="w-3.5 h-3.5" /> Side-by-Side Comparison
          </span>
          <h1 className="font-display font-extrabold text-3xl text-navy-900 mt-1">
            Compare Dhaka Markets &amp; Hubs
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Compare up to 4 locations across area, category, trade type, weekly off, and reviews.
          </p>
        </div>

        {items.length > 0 && (
          <button
            onClick={clearCompare}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold w-fit"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All</span>
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="No markets selected for comparison"
          subtitle="Click the Compare icon on any market or business card to add up to 4 locations here."
          action={
            <Link
              to="/markets"
              className="inline-block px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold"
            >
              Browse Markets
            </Link>
          }
        />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-card overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="p-4 font-semibold text-slate-500 w-44">Attribute</th>
                {items.map((item) => (
                  <th key={item.id} className="p-4 min-w-[220px] align-top">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/markets/${item.slug}`}
                        className="font-display font-bold text-base text-navy-900 hover:text-blue-600"
                      >
                        {item.name}
                      </Link>
                      <button
                        onClick={() => removeCompare(item.id)}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="p-4 font-semibold text-slate-500">Area</td>
                {items.map((i) => (
                  <td key={i.id} className="p-4 font-medium text-navy-900">
                    <Link to={`/areas/${i.area_slug}`} className="text-blue-600 hover:underline">
                      {i.area_name}
                    </Link>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-slate-500">Category</td>
                {items.map((i) => (
                  <td key={i.id} className="p-4">{i.category_name}</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-slate-500">Trade Type</td>
                {items.map((i) => (
                  <td key={i.id} className="p-4">{formatTradeType(i.trade_type)}</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-slate-500">Weekly Off</td>
                {items.map((i) => (
                  <td key={i.id} className="p-4">{i.weekly_off || "Not specified"}</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-slate-500">Rating</td>
                {items.map((i) => (
                  <td key={i.id} className="p-4">
                    {i.avg_rating ? `${i.avg_rating} / 5 (${i.review_count} reviews)` : "No reviews yet"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-slate-500">Address</td>
                {items.map((i) => (
                  <td key={i.id} className="p-4 text-slate-600">{i.address}</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-slate-500">Directions</td>
                {items.map((i) => (
                  <td key={i.id} className="p-4">
                    <a
                      href={getGoogleDirectionsUrl(i.latitude, i.longitude)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Google Maps</span>
                    </a>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

