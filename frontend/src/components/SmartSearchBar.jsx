import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown, Search } from "lucide-react";

const DEFAULT_SUGGESTIONS = [
  "Where can I buy furniture in Dhaka?",
  "Best area for wholesale clothes",
  "Where can I find computer accessories?",
  "Furniture shops near Mirpur",
  "Where can I buy tiles and sanitary products?",
  "পাইকারি কাপড়ের বাজার",
];

export default function SmartSearchBar({
  initialQuery = "",
  areas = [],
  onSearch,
  suggestions = DEFAULT_SUGGESTIONS,
  showSuggestions = true,
}) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedArea, setSelectedArea] = useState("");
  const navigate = useNavigate();

  const submitQuery = (q, areaName = selectedArea) => {
    const trimmed = q.trim();
    if (!trimmed && areaName) {
      const matched = areas.find((a) => a.name === areaName);
      if (matched) {
        navigate(`/areas/${matched.slug}`);
        return;
      }
    }
    const combined =
      trimmed && areaName && !trimmed.toLowerCase().includes(areaName.toLowerCase())
        ? `${trimmed} in ${areaName}`
        : trimmed || areaName;
    if (!combined) return;
    if (onSearch) {
      onSearch(combined);
    } else {
      navigate(`/search?q=${encodeURIComponent(combined)}`);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitQuery(query, selectedArea);
  };

  return (
    <div className="w-full">
      {/* Reference-style Dual-Field What / Where + Coral Search Button */}
      <form
        onSubmit={handleSubmit}
        className="flex flex-col sm:flex-row items-stretch gap-2.5 sm:gap-0 bg-white rounded-md border border-slate-200/90 shadow-hero overflow-hidden"
      >
        {/* WHAT field */}
        <div className="flex-1 px-5 py-3.5 sm:border-r border-slate-200/80 text-left">
          <label className="block text-[11px] font-bold text-navy-900 tracking-wide mb-0.5">
            What
          </label>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ex: furniture, wholesale clothes, computer, টাইলস"
            className="w-full bg-transparent border-0 outline-none text-sm text-slate-700 placeholder:text-slate-400"
          />
        </div>

        {/* WHERE field */}
        <div className="sm:w-64 px-5 py-3.5 relative text-left border-t sm:border-t-0 border-slate-100">
          <label className="block text-[11px] font-bold text-navy-900 tracking-wide mb-0.5">
            Where
          </label>
          <div className="relative flex items-center">
            <select
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
              className="w-full appearance-none bg-transparent border-0 outline-none text-sm text-slate-700 pr-6 cursor-pointer"
            >
              <option value="">All Dhaka Areas</option>
              {areas.map((a) => (
                <option key={a.id} value={a.name}>
                  {a.name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-0" />
          </div>
        </div>

        {/* Coral SEARCH button */}
        <button
          type="submit"
          className="sm:m-2 inline-flex items-center justify-center gap-2 px-7 py-3.5 sm:py-0 rounded-md bg-[#FF5A5F] hover:bg-[#E8484D] text-white font-semibold text-sm transition-colors shrink-0 shadow-sm"
        >
          <Search className="w-4 h-4" />
          <span>Search</span>
        </button>
      </form>

      {showSuggestions && suggestions?.length > 0 && (
        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 font-medium mr-0.5">Popular:</span>
          {suggestions.slice(0, 5).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setQuery(item);
                submitQuery(item, "");
              }}
              className="text-xs px-3 py-1 rounded-full bg-white/90 border border-slate-200/90 text-slate-600 hover:border-[#FF5A5F] hover:text-[#FF5A5F] transition-colors"
            >
              {item}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
