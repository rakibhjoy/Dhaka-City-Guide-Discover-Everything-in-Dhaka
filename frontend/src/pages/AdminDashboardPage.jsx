import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Check,
  Flag,
  LayoutDashboard,
  MapPin,
  Plus,
  ShieldCheck,
  Star,
  Store,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { ErrorBanner, LoadingGrid } from "../components/LoadingState";
import { useAuth } from "../context/AuthContext";
import { directoryApi } from "../services/api";

export default function AdminDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState("overview");
  const [overview, setOverview] = useState(null);
  const [listings, setListings] = useState([]);
  const [areas, setAreas] = useState([]);
  const [categories, setCategories] = useState([]);
  const [corrections, setCorrections] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  // Quick Add Area form
  const [newArea, setNewArea] = useState({
    name: "",
    bangla_name: "",
    overview: "",
    latitude: "23.7772",
    longitude: "90.3995",
    is_popular: false,
  });

  // Quick Add Category form
  const [newCategory, setNewCategory] = useState({
    name: "",
    bangla_name: "",
    color: "#2563EB",
    description: "",
  });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const loadAll = async () => {
    setLoading(true);
    setError("");
    try {
      const [ov, allListings, allAreas, allCats, allCorr, allRev] = await Promise.all([
        directoryApi.getAdminOverview(),
        directoryApi.getListings({ include_all: "true", all: "true" }),
        directoryApi.getAreas(),
        directoryApi.getCategories(),
        directoryApi.getAdminCorrections(),
        directoryApi.getAdminReviews(),
      ]);
      setOverview(ov);
      setListings(allListings.results || allListings || []);
      setAreas(allAreas);
      setCategories(allCats);
      setCorrections(allCorr);
      setReviews(allRev);
    } catch {
      setError("Could not load admin dashboard. Ensure you are signed in as an admin.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      if (!user || !user.is_staff) {
        navigate("/auth");
        return;
      }
      loadAll();
    }
  }, [user, authLoading]);

  const handleModerateListing = async (id, patch, msg) => {
    await directoryApi.moderateListing(id, patch);
    notify(msg);
    loadAll();
  };

  const handleDeleteListing = async (id) => {
    if (!window.confirm("Delete this listing permanently?")) return;
    await directoryApi.deleteListing(id);
    notify("Listing deleted.");
    loadAll();
  };

  const handleCreateArea = async (e) => {
    e.preventDefault();
    await directoryApi.createArea({
      city: 1,
      name: newArea.name,
      bangla_name: newArea.bangla_name,
      overview: newArea.overview,
      latitude: parseFloat(newArea.latitude),
      longitude: parseFloat(newArea.longitude),
      is_popular: newArea.is_popular,
    });
    setNewArea({ name: "", bangla_name: "", overview: "", latitude: "23.7772", longitude: "90.3995", is_popular: false });
    notify("New area added!");
    loadAll();
  };

  const handleDeleteArea = async (slug) => {
    if (!window.confirm("Delete this area and its listings?")) return;
    await directoryApi.deleteArea(slug);
    notify("Area deleted.");
    loadAll();
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    await directoryApi.createCategory(newCategory);
    setNewCategory({ name: "", bangla_name: "", color: "#2563EB", description: "" });
    notify("Category created!");
    loadAll();
  };

  const handleDeleteCategory = async (slug) => {
    if (!window.confirm("Delete this category?")) return;
    await directoryApi.deleteCategory(slug);
    notify("Category deleted.");
    loadAll();
  };

  const handleUpdateCorrection = async (id, status) => {
    await directoryApi.updateCorrection(id, { status });
    notify(`Report marked as ${status}.`);
    loadAll();
  };

  const handleReviewAction = async (id, action) => {
    if (action === "delete") {
      await directoryApi.deleteReview(id);
      notify("Review deleted.");
    } else {
      await directoryApi.updateReview(id, { is_approved: action });
      notify("Review status updated.");
    }
    loadAll();
  };

  if (authLoading || loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <LoadingGrid count={3} />
      </div>
    );
  }

  const tabs = [
    { id: "overview", label: "Overview & Queue", icon: LayoutDashboard },
    { id: "listings", label: `Listings (${listings.length})`, icon: Store },
    { id: "areas", label: `Areas (${areas.length})`, icon: MapPin },
    { id: "categories", label: `Categories (${categories.length})`, icon: Tag },
    { id: "corrections", label: `Reports (${corrections.length})`, icon: Flag },
    { id: "reviews", label: `Reviews (${reviews.length})`, icon: Star },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-600">
            <ShieldCheck className="w-4 h-4" /> Staff Admin Panel
          </span>
          <h1 className="font-display font-extrabold text-3xl text-navy-900 mt-1">
            Dhaka City Guide Admin Dashboard
          </h1>
        </div>
        <Link
          to="/submit"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Listing</span>
        </Link>
      </div>

      {toast && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
          {toast}
        </div>
      )}
      {error && <ErrorBanner message={error} onRetry={loadAll} />}

      {/* Tab Bar */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                tab === t.id
                  ? "bg-navy-900 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Overview Tab */}
      {tab === "overview" && overview && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: "Approved Listings", val: overview.counts.listings_approved },
              { label: "Pending Submissions", val: overview.counts.listings_pending },
              { label: "Pending Reports", val: overview.counts.corrections_pending },
              { label: "Total Areas / Cats", val: `${overview.counts.areas} / ${overview.counts.categories}` },
            ].map((card) => (
              <div key={card.label} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card">
                <div className="text-xs font-semibold text-slate-500">{card.label}</div>
                <div className="font-display font-extrabold text-3xl text-navy-900 mt-1">
                  {card.val}
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card">
            <h2 className="font-display font-bold text-lg text-navy-900 mb-4">
              Pending User Submissions ({overview.pending_listings.length})
            </h2>
            {overview.pending_listings.length === 0 ? (
              <p className="text-sm text-slate-500">All user submissions have been reviewed.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {overview.pending_listings.map((item) => (
                  <div key={item.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold text-navy-900">{item.name}</div>
                      <div className="text-xs text-slate-500">
                        {item.area_name} · {item.category_name} · {item.address}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          handleModerateListing(item.id, { status: "approved", is_verified: true }, "Listing approved!")
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                      >
                        <Check className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button
                        onClick={() =>
                          handleModerateListing(item.id, { status: "rejected" }, "Listing rejected.")
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-semibold"
                      >
                        <X className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Listings Tab */}
      {tab === "listings" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Area</th>
                <th className="p-4">Category</th>
                <th className="p-4">Status</th>
                <th className="p-4">Featured</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {listings.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="p-4 font-semibold text-navy-900">
                    <Link to={`/markets/${item.slug}`} className="hover:text-blue-600">
                      {item.name}
                    </Link>
                  </td>
                  <td className="p-4 text-slate-600">{item.area_name}</td>
                  <td className="p-4 text-slate-600">{item.category_name}</td>
                  <td className="p-4">
                    <select
                      value={item.status}
                      onChange={(e) =>
                        handleModerateListing(item.id, { status: e.target.value }, "Status updated.")
                      }
                      className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold bg-white"
                    >
                      <option value="approved">Approved</option>
                      <option value="pending">Pending</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </td>
                  <td className="p-4">
                    <button
                      onClick={() =>
                        handleModerateListing(
                          item.id,
                          { is_featured: !item.is_featured },
                          "Featured flag updated."
                        )
                      }
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        item.is_featured
                          ? "bg-amber-100 text-amber-800"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {item.is_featured ? "Featured" : "Standard"}
                    </button>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => handleDeleteListing(item.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      title="Delete Listing"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Areas Tab */}
      {tab === "areas" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleCreateArea} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card space-y-3 h-fit">
            <h3 className="font-display font-bold text-base text-navy-900">Add New Area</h3>
            <input
              type="text"
              required
              placeholder="Area Name"
              value={newArea.name}
              onChange={(e) => setNewArea({ ...newArea, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              placeholder="Bangla Name"
              value={newArea.bangla_name}
              onChange={(e) => setNewArea({ ...newArea, bangla_name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <textarea
              rows={3}
              required
              placeholder="Area overview..."
              value={newArea.overview}
              onChange={(e) => setNewArea({ ...newArea, overview: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="any"
                required
                value={newArea.latitude}
                onChange={(e) => setNewArea({ ...newArea, latitude: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="number"
                step="any"
                required
                value={newArea.longitude}
                onChange={(e) => setNewArea({ ...newArea, longitude: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <input
                type="checkbox"
                checked={newArea.is_popular}
                onChange={(e) => setNewArea({ ...newArea, is_popular: e.target.checked })}
              />
              Feature in Popular Areas
            </label>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold">
              Add Area
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 shadow-card">
            {areas.map((a) => (
              <div key={a.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <div className="font-semibold text-navy-900">
                    {a.name} {a.bangla_name ? `(${a.bangla_name})` : ""}
                  </div>
                  <div className="text-xs text-slate-500">
                    {a.listing_count} listings · {a.latitude}, {a.longitude}
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteArea(a.slug)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Categories Tab */}
      {tab === "categories" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleCreateCategory} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card space-y-3 h-fit">
            <h3 className="font-display font-bold text-base text-navy-900">Add Category</h3>
            <input
              type="text"
              required
              placeholder="Category Name"
              value={newCategory.name}
              onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              placeholder="Bangla Name"
              value={newCategory.bangla_name}
              onChange={(e) => setNewCategory({ ...newCategory, bangla_name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="color"
              value={newCategory.color}
              onChange={(e) => setNewCategory({ ...newCategory, color: e.target.value })}
              className="w-full h-10 rounded-xl border border-slate-200 p-1"
            />
            <textarea
              rows={2}
              placeholder="Description"
              value={newCategory.description}
              onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold">
              Add Category
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 shadow-card">
            {categories.map((c) => (
              <div key={c.id} className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="w-4 h-4 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                  <div>
                    <div className="font-semibold text-navy-900">{c.name}</div>
                    <div className="text-xs text-slate-500">{c.listing_count} hubs</div>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteCategory(c.slug)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Corrections / Reports Tab */}
      {tab === "corrections" && (
        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 shadow-card">
          {corrections.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">No correction suggestions or issue reports yet.</p>
          ) : (
            corrections.map((c) => (
              <div key={c.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-navy-900">{c.listing_name}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 capitalize">
                      {c.suggestion_type}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 capitalize">
                      {c.status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 mt-1">{c.message}</p>
                  {c.proposed_value && (
                    <p className="text-xs text-emerald-700 mt-0.5">
                      Proposed ({c.field_name}): {c.proposed_value}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleUpdateCorrection(c.id, "resolved")}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                  >
                    Resolve
                  </button>
                  <button
                    onClick={() => handleUpdateCorrection(c.id, "dismissed")}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Reviews Tab */}
      {tab === "reviews" && (
        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 shadow-card">
          {reviews.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">No user reviews submitted yet.</p>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="font-semibold text-navy-900">
                    {r.listing_name} · <span className="text-amber-600">{r.rating}/5 ★</span>
                  </div>
                  <div className="text-xs text-slate-500">By {r.username}</div>
                  <p className="text-sm text-slate-600 mt-1">{r.comment}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleReviewAction(r.id, !r.is_approved)}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold"
                  >
                    {r.is_approved ? "Hide" : "Approve"}
                  </button>
                  <button
                    onClick={() => handleReviewAction(r.id, "delete")}
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
