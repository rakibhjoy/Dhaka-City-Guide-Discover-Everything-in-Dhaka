import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, MapPin, PlusCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { directoryApi } from "../services/api";

export default function SubmitListingPage() {
  const { user } = useAuth();
  const [areas, setAreas] = useState([]);
  const [categories, setCategories] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [form, setForm] = useState({
    name: "",
    bangla_name: "",
    listing_type: "market",
    trade_type: "retail",
    area: "",
    category: "",
    description: "",
    address: "",
    latitude: "23.7772",
    longitude: "90.3995",
    phone: "",
    website: "",
    weekly_off: "",
    photo_url: "",
    tags_text: "",
  });

  useEffect(() => {
    Promise.all([directoryApi.getAreas(), directoryApi.getCategories()]).then(([a, c]) => {
      setAreas(a);
      setCategories(c);
      if (a[0]) setForm((f) => ({ ...f, area: String(a[0].id) }));
      if (c[0]) setForm((f) => ({ ...f, category: String(c[0].id) }));
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMsg("");
    setErrorMsg("");
    try {
      const payload = {
        name: form.name,
        bangla_name: form.bangla_name,
        listing_type: form.listing_type,
        trade_type: form.trade_type,
        area: Number(form.area),
        category: Number(form.category),
        description: form.description,
        address: form.address,
        latitude: parseFloat(form.latitude),
        longitude: parseFloat(form.longitude),
        phone: form.phone.trim() || null,
        website: form.website.trim() || null,
        weekly_off: form.weekly_off.trim() || null,
        photos: form.photo_url.trim() ? [form.photo_url.trim()] : [],
        tags: form.tags_text
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      };
      const res = await directoryApi.submitListing(payload);
      setSuccessMsg(res.message);
      setForm((f) => ({
        ...f,
        name: "",
        bangla_name: "",
        description: "",
        address: "",
        phone: "",
        website: "",
        weekly_off: "",
        photo_url: "",
        tags_text: "",
      }));
    } catch (err) {
      setErrorMsg(
        err.response?.data?.detail || "Please check all required fields and coordinates."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-3xl border border-slate-200 p-10 shadow-card space-y-4">
          <MapPin className="w-10 h-10 text-blue-600 mx-auto" />
          <h1 className="font-display font-bold text-2xl text-navy-900">
            Sign in to Submit a Location
          </h1>
          <p className="text-sm text-slate-500">
            Community submissions are reviewed by our admin team to keep Dhaka City Guide accurate
            and trustworthy.
          </p>
          <Link
            to="/auth"
            className="inline-block px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
          >
            Sign In or Register
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-card space-y-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600">
            <PlusCircle className="w-3.5 h-3.5" /> Contribute to Dhaka City Guide
          </span>
          <h1 className="font-display font-extrabold text-3xl text-navy-900 mt-1">
            Submit a Market or Business
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Only include verified addresses, phone numbers, and websites. Leave optional fields
            blank if unsure.
          </p>
        </div>

        {successMsg && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}
        {errorMsg && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Market / Business Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                placeholder="e.g. Mirpur 11 Hardware Market"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Bangla Name (Optional)
              </label>
              <input
                type="text"
                value={form.bangla_name}
                onChange={(e) => setForm({ ...form, bangla_name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                placeholder="বাংলা নাম"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Dhaka Area *</label>
              <select
                required
                value={form.area}
                onChange={(e) => setForm({ ...form, area: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {areas.map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Category *</label>
              <select
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Place Type</label>
              <select
                value={form.listing_type}
                onChange={(e) => setForm({ ...form, listing_type: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="market">Market</option>
                <option value="shopping_center">Shopping Center</option>
                <option value="business">Business / Shop</option>
                <option value="hospital">Hospital / Healthcare</option>
                <option value="restaurant">Restaurant / Food Hub</option>
                <option value="landmark">Landmark</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Trade Type</label>
              <select
                value={form.trade_type}
                onChange={(e) => setForm({ ...form, trade_type: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="retail">Retail</option>
                <option value="wholesale">Wholesale</option>
                <option value="both">Wholesale &amp; Retail</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Weekly Off</label>
              <input
                type="text"
                value={form.weekly_off}
                onChange={(e) => setForm({ ...form, weekly_off: e.target.value })}
                placeholder="e.g. Tuesday"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Full Address *</label>
            <input
              type="text"
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              placeholder="Road, Block/Sector, Area, Dhaka"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Latitude *</label>
              <input
                type="number"
                step="any"
                required
                value={form.latitude}
                onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Longitude *</label>
              <input
                type="number"
                step="any"
                required
                value={form.longitude}
                onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Description *</label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              placeholder="What products, services, or specialties is this place known for?"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Verified Phone (Optional)
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                placeholder="Only if officially verified"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Website (Optional)
              </label>
              <input
                type="url"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                placeholder="https://..."
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Photo URL (Optional)
              </label>
              <input
                type="url"
                value={form.photo_url}
                onChange={(e) => setForm({ ...form, photo_url: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                placeholder="https://..."
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Search Tags (comma-separated)
              </label>
              <input
                type="text"
                value={form.tags_text}
                onChange={(e) => setForm({ ...form, tags_text: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                placeholder="furniture, sofa, wholesale, ফার্নিচার"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-colors shadow-sm"
          >
            {submitting ? "Submitting..." : "Submit Location for Review"}
          </button>
        </form>
      </div>
    </div>
  );
}
