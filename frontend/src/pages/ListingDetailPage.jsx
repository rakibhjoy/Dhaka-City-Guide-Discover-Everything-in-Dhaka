import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarOff,
  CheckCircle2,
  Clock,
  Flag,
  GitCompare,
  Globe,
  Heart,
  MapPin,
  Navigation,
  Phone,
  Share2,
  Star,
} from "lucide-react";
import DhakaMap from "../components/DhakaMap";
import ListingCard from "../components/ListingCard";
import { ErrorBanner, LoadingGrid } from "../components/LoadingState";
import { useAuth } from "../context/AuthContext";
import { useCompare } from "../context/CompareContext";
import { directoryApi } from "../services/api";
import { formatTradeType, getGoogleDirectionsUrl } from "../utils/icons";

export default function ListingDetailPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const { toggleCompare, isCompared } = useCompare();
  const navigate = useNavigate();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [favorited, setFavorited] = useState(false);
  const [shareToast, setShareToast] = useState("");

  // Review state
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewMsg, setReviewMsg] = useState("");

  // Correction/Report modal state
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportType, setReportType] = useState("correction");
  const [reportField, setReportField] = useState("opening_hours");
  const [reportProposed, setReportProposed] = useState("");
  const [reportMessage, setReportMessage] = useState("");
  const [reportStatus, setReportStatus] = useState("");

  const loadListing = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await directoryApi.getListing(slug);
      setListing(data);
      setFavorited(Boolean(data.is_favorited));
    } catch {
      setError("Listing not found or could not be loaded.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadListing();
  }, [slug]);

  const handleFavorite = async () => {
    if (!user) {
      navigate("/auth");
      return;
    }
    const res = await directoryApi.toggleFavorite(listing.id);
    setFavorited(res.favorited);
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: listing.name, text: listing.description, url });
        return;
      } catch {}
    }
    await navigator.clipboard.writeText(url);
    setShareToast("Link copied!");
    setTimeout(() => setShareToast(""), 2500);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate("/auth");
      return;
    }
    setSubmittingReview(true);
    setReviewMsg("");
    try {
      await directoryApi.postReview(slug, {
        rating,
        title: reviewTitle,
        comment: reviewComment,
      });
      setReviewTitle("");
      setReviewComment("");
      setReviewMsg("Your review has been saved!");
      await loadListing();
    } catch {
      setReviewMsg("Failed to post review. Please check your input.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    setReportStatus("");
    try {
      await directoryApi.submitCorrection(slug, {
        suggestion_type: reportType,
        field_name: reportField,
        proposed_value: reportProposed,
        message: reportMessage,
      });
      setReportStatus("Submitted! Our admins will review and verify your update.");
      setReportProposed("");
      setReportMessage("");
    } catch {
      setReportStatus("Failed to submit report.");
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <LoadingGrid count={3} />
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <ErrorBanner message={error || "Not found"} onRetry={loadListing} />
      </div>
    );
  }

  const cover =
    listing.photos?.[0] ||
    "https://images.unsplash.com/photo-1589307357838-9ce2259ac411?auto=format&fit=crop&w=1200&q=80";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/markets"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-600"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Directory</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleFavorite}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
              favorited
                ? "bg-rose-50 border-rose-200 text-rose-600"
                : "bg-white border-slate-200 text-slate-700 hover:border-rose-300"
            }`}
          >
            <Heart className={`w-4 h-4 ${favorited ? "fill-current" : ""}`} />
            <span>{favorited ? "Saved" : "Save"}</span>
          </button>

          <button
            onClick={() => toggleCompare(listing)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
              isCompared(listing.id)
                ? "bg-blue-600 border-blue-600 text-white"
                : "bg-white border-slate-200 text-slate-700 hover:border-blue-300"
            }`}
          >
            <GitCompare className="w-4 h-4" />
            <span>{isCompared(listing.id) ? "In Compare" : "Compare"}</span>
          </button>

          <button
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:border-blue-300"
          >
            <Share2 className="w-4 h-4" />
            <span>{shareToast || "Share"}</span>
          </button>

          <button
            onClick={() => {
              setReportStatus("");
              setShowReportModal(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:border-amber-300 hover:text-amber-700"
          >
            <Flag className="w-4 h-4" />
            <span>Suggest Edit / Report</span>
          </button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Content */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-card">
            <div className="relative h-64 sm:h-80 bg-slate-100">
              <img src={cover} alt={listing.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-900/75 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-6 right-6 text-white">
                <div className="flex flex-wrap gap-2 mb-2">
                  <Link
                    to={`/categories/${listing.category_slug}`}
                    className="px-3 py-1 rounded-full text-xs font-semibold text-white"
                    style={{ backgroundColor: listing.category_color || "#2563EB" }}
                  >
                    {listing.category_name}
                  </Link>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/95 text-navy-900">
                    {formatTradeType(listing.trade_type)}
                  </span>
                </div>
                <h1 className="font-display font-extrabold text-2xl sm:text-4xl flex items-center gap-2">
                  <span>{listing.name}</span>
                  {listing.is_verified && <CheckCircle2 className="w-6 h-6 text-blue-400 shrink-0" />}
                </h1>
                {listing.bangla_name && (
                  <p className="text-sm text-blue-200 mt-0.5">{listing.bangla_name}</p>
                )}
              </div>
            </div>

            <div className="p-6 space-y-5">
              <p className="text-slate-700 leading-relaxed">{listing.description}</p>

              {listing.products_detail?.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Products &amp; Specialties
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {listing.products_detail.map((p) => (
                      <Link
                        key={p.id}
                        to={`/search?q=${encodeURIComponent(p.name)}`}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-xs font-semibold text-slate-700 transition-colors"
                      >
                        {p.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Interactive Map */}
          <div className="space-y-3">
            <h2 className="font-display font-bold text-xl text-navy-900">Location &amp; Directions</h2>
            <DhakaMap
              listings={[listing]}
              center={{ lat: listing.latitude, lng: listing.longitude }}
              zoom={15}
              height="340px"
              selectedListing={listing}
            />
          </div>

          {/* Reviews Section */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-card space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-xl text-navy-900">
                User Reviews ({listing.review_count || 0})
              </h2>
              {listing.avg_rating ? (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-sm font-bold">
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                  <span>{listing.avg_rating} / 5</span>
                </div>
              ) : (
                <span className="text-xs text-slate-400">No ratings yet</span>
              )}
            </div>

            {/* Write a Review */}
            <form onSubmit={handleReviewSubmit} className="bg-slate-50 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-navy-900">Write a Review</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-0.5"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= rating ? "text-amber-500 fill-amber-500" : "text-slate-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <input
                type="text"
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="Short headline (optional)"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
              <textarea
                rows={3}
                required
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share your experience, tips on parking, bargaining, or best shops..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
              <div className="flex items-center justify-between">
                {reviewMsg ? (
                  <span className="text-xs font-medium text-emerald-600">{reviewMsg}</span>
                ) : (
                  <span className="text-xs text-slate-400">
                    {user ? `Posting as ${user.username}` : "Sign in to post a review"}
                  </span>
                )}
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                >
                  {submittingReview ? "Saving..." : user ? "Submit Review" : "Sign In to Review"}
                </button>
              </div>
            </form>

            {/* Review List */}
            {listing.reviews?.length > 0 ? (
              <div className="space-y-4">
                {listing.reviews.map((rev) => (
                  <div key={rev.id} className="border-t border-slate-100 pt-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-semibold text-sm text-navy-900">
                          {rev.user_full_name}
                        </span>
                        <span className="text-xs text-slate-400 ml-2">
                          {new Date(rev.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star key={idx} className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        ))}
                      </div>
                    </div>
                    {rev.title && (
                      <h4 className="font-semibold text-sm text-navy-900 mt-1">{rev.title}</h4>
                    )}
                    <p className="text-sm text-slate-600 mt-1">{rev.comment}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500 text-center py-4">
                No reviews yet. Be the first to share verified local tips!
              </p>
            )}
          </div>
        </div>

        {/* Right Info Sidebar */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-card space-y-4">
            <h2 className="font-display font-bold text-lg text-navy-900">Location Details</h2>

            <div className="space-y-3.5 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-blue-600 mt-1 shrink-0" />
                <div>
                  <div className="font-semibold text-navy-900">{listing.address}</div>
                  <Link
                    to={`/areas/${listing.area_slug}`}
                    className="text-xs font-semibold text-blue-600 hover:underline"
                  >
                    Explore {listing.area_name} Area Guide →
                  </Link>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs text-slate-400">Verified Phone</div>
                  {listing.phone ? (
                    <a href={`tel:${listing.phone}`} className="font-semibold text-navy-900">
                      {listing.phone}
                    </a>
                  ) : (
                    <span className="text-xs text-slate-500 italic">
                      Not verified yet — suggest an update
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Globe className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs text-slate-400">Website</div>
                  {listing.website ? (
                    <a
                      href={listing.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-blue-600 hover:underline break-all"
                    >
                      {listing.website}
                    </a>
                  ) : (
                    <span className="text-xs text-slate-500 italic">Not listed</span>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs text-slate-400">Opening Hours</div>
                  {listing.opening_hours ? (
                    <div className="text-xs text-slate-700 space-y-0.5 mt-1">
                      {Object.entries(listing.opening_hours).map(([day, hrs]) => (
                        <div key={day} className="flex justify-between gap-4">
                          <span className="uppercase font-semibold">{day}</span>
                          <span>{hrs}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs text-slate-500 italic">
                      Hours not verified yet
                    </span>
                  )}
                </div>
              </div>

              {listing.weekly_off && (
                <div className="flex items-start gap-3">
                  <CalendarOff className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-400">Weekly Off Day</div>
                    <div className="font-semibold text-navy-900">{listing.weekly_off}</div>
                  </div>
                </div>
              )}
            </div>

            <a
              href={getGoogleDirectionsUrl(listing.latitude, listing.longitude)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-colors shadow-sm"
            >
              <Navigation className="w-4 h-4" />
              <span>Get Google Maps Directions</span>
            </a>
          </div>
        </div>
      </div>

      {/* Related Markets */}
      {listing.related_listings?.length > 0 && (
        <section>
          <h2 className="font-display font-bold text-2xl text-navy-900 mb-5">
            Related Markets &amp; Businesses
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {listing.related_listings.map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </div>
        </section>
      )}

      {/* Suggest Correction / Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-navy-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-navy-900">
                Suggest Correction or Report Issue
              </h3>
              <button
                onClick={() => setShowReportModal(false)}
                className="text-sm text-slate-400 hover:text-slate-700"
              >
                Close
              </button>
            </div>
            <form onSubmit={handleReportSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
                >
                  <option value="correction">Suggest Correction</option>
                  <option value="report">Report Incorrect Info</option>
                </select>
                <select
                  value={reportField}
                  onChange={(e) => setReportField(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
                >
                  <option value="opening_hours">Opening Hours</option>
                  <option value="phone">Phone Number</option>
                  <option value="address">Address / Coordinates</option>
                  <option value="website">Website</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <input
                type="text"
                value={reportProposed}
                onChange={(e) => setReportProposed(e.target.value)}
                placeholder="Proposed correct value (optional)"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <textarea
                rows={3}
                required
                value={reportMessage}
                onChange={(e) => setReportMessage(e.target.value)}
                placeholder="Describe the update or issue..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
              {reportStatus && (
                <p className="text-xs font-semibold text-emerald-600">{reportStatus}</p>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
                >
                  Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

