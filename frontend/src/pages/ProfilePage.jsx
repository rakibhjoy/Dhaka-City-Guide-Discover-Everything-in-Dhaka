import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, PlusCircle, Star, Store } from "lucide-react";
import ListingCard from "../components/ListingCard";
import { EmptyState, LoadingGrid } from "../components/LoadingState";
import { useAuth } from "../context/AuthContext";
import { directoryApi } from "../services/api";

export default function ProfilePage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [activity, setActivity] = useState({ submissions: [], reviews: [], corrections: [] });
  const [loading, setLoading] = useState(true);

  const loadProfileData = async () => {
    setLoading(true);
    try {
      const [favs, act] = await Promise.all([
        directoryApi.getFavorites(),
        directoryApi.getMyActivity(),
      ]);
      setFavorites(favs);
      setActivity(act);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
      return;
    }
    if (user) loadProfileData();
  }, [user, authLoading]);

  if (authLoading || loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <LoadingGrid count={3} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
            Member Profile
          </span>
          <h1 className="font-display font-extrabold text-3xl text-navy-900 mt-1">
            {user?.first_name || user?.username}
          </h1>
          <p className="text-sm text-slate-500">{user?.email}</p>
        </div>
        <Link
          to="/submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold w-fit"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Submit New Market</span>
        </Link>
      </div>

      {/* Saved Favorites */}
      <section>
        <h2 className="font-display font-bold text-2xl text-navy-900 flex items-center gap-2 mb-5">
          <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
          Saved Locations ({favorites.length})
        </h2>
        {favorites.length === 0 ? (
          <EmptyState
            title="No saved locations yet"
            subtitle="Tap the heart icon on any market or business to bookmark it here."
            action={
              <Link
                to="/markets"
                className="inline-block px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold"
              >
                Explore Markets
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {favorites.map((fav) => (
              <ListingCard
                key={fav.id}
                listing={{ ...fav.listing_detail, is_favorited: true }}
                onFavoriteChange={loadProfileData}
              />
            ))}
          </div>
        )}
      </section>

      {/* My Submissions */}
      <section>
        <h2 className="font-display font-bold text-2xl text-navy-900 flex items-center gap-2 mb-4">
          <Store className="w-5 h-5 text-blue-600" />
          My Submitted Places ({activity.submissions?.length || 0})
        </h2>
        {activity.submissions?.length > 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
            {activity.submissions.map((sub) => (
              <div key={sub.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <div className="font-semibold text-navy-900">{sub.name}</div>
                  <div className="text-xs text-slate-500">
                    {sub.area_name} · {sub.category_name}
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                    sub.status === "approved"
                      ? "bg-emerald-50 text-emerald-700"
                      : sub.status === "rejected"
                      ? "bg-rose-50 text-rose-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {sub.status}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">You have not submitted any new places yet.</p>
        )}
      </section>

      {/* My Reviews */}
      <section>
        <h2 className="font-display font-bold text-2xl text-navy-900 flex items-center gap-2 mb-4">
          <Star className="w-5 h-5 text-amber-500" />
          My Reviews ({activity.reviews?.length || 0})
        </h2>
        {activity.reviews?.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activity.reviews.map((rev) => (
              <div key={rev.id} className="bg-white rounded-2xl border border-slate-200 p-4">
                <div className="flex items-center justify-between">
                  <Link
                    to={`/markets/${rev.listing_slug}`}
                    className="font-semibold text-navy-900 hover:text-blue-600"
                  >
                    {rev.listing_name}
                  </Link>
                  <span className="text-xs font-bold text-amber-600">{rev.rating} / 5 ★</span>
                </div>
                <p className="text-sm text-slate-600 mt-2">{rev.comment}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">You have not written any reviews yet.</p>
        )}
      </section>
    </div>
  );
}
