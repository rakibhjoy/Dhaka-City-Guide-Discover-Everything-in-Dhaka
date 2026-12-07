import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("dcg_access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      const refresh = localStorage.getItem("dcg_refresh_token");
      if (refresh) {
        original._retry = true;
        try {
          const { data } = await axios.post(`${API_BASE_URL}/auth/refresh/`, { refresh });
          localStorage.setItem("dcg_access_token", data.access);
          original.headers.Authorization = `Bearer ${data.access}`;
          return api(original);
        } catch {
          localStorage.removeItem("dcg_access_token");
          localStorage.removeItem("dcg_refresh_token");
        }
      }
    }
    return Promise.reject(error);
  }
);

export const directoryApi = {
  getHomepage: () => api.get("/homepage/").then((r) => r.data),
  smartSearch: (q, coords = {}) =>
    api
      .get("/search/", {
        params: {
          q,
          ...(coords.lat && coords.lng ? { lat: coords.lat, lng: coords.lng } : {}),
        },
      })
      .then((r) => r.data),

  getAreas: () => api.get("/areas/").then((r) => r.data),
  getArea: (slug) => api.get(`/areas/${slug}/`).then((r) => r.data),
  createArea: (payload) => api.post("/areas/", payload).then((r) => r.data),
  updateArea: (slug, payload) => api.patch(`/areas/${slug}/`, payload).then((r) => r.data),
  deleteArea: (slug) => api.delete(`/areas/${slug}/`),

  getCategories: () => api.get("/categories/").then((r) => r.data),
  getCategory: (slug) => api.get(`/categories/${slug}/`).then((r) => r.data),
  createCategory: (payload) => api.post("/categories/", payload).then((r) => r.data),
  updateCategory: (slug, payload) => api.patch(`/categories/${slug}/`, payload).then((r) => r.data),
  deleteCategory: (slug) => api.delete(`/categories/${slug}/`),

  getProducts: (category) =>
    api.get("/products/", { params: category ? { category } : {} }).then((r) => r.data),
  createProduct: (payload) => api.post("/products/", payload).then((r) => r.data),
  deleteProduct: (id) => api.delete(`/products/${id}/`),

  getListings: (params = {}) => api.get("/listings/", { params }).then((r) => r.data),
  getListing: (slug) => api.get(`/listings/${slug}/`).then((r) => r.data),
  submitListing: (payload) => api.post("/listings/submit/", payload).then((r) => r.data),
  createListing: (payload) => api.post("/listings/", payload).then((r) => r.data),

  postReview: (slug, payload) => api.post(`/listings/${slug}/reviews/`, payload).then((r) => r.data),
  submitCorrection: (slug, payload) =>
    api.post(`/listings/${slug}/corrections/`, payload).then((r) => r.data),

  getFavorites: () => api.get("/favorites/").then((r) => r.data),
  toggleFavorite: (listingId) => api.post("/favorites/", { listing: listingId }).then((r) => r.data),
  getMyActivity: () => api.get("/my-activity/").then((r) => r.data),

  // Auth
  login: (username, password) =>
    api.post("/auth/login/", { username, password }).then((r) => r.data),
  register: (payload) => api.post("/auth/register/", payload).then((r) => r.data),
  getMe: () => api.get("/auth/me/").then((r) => r.data),

  // Admin
  getAdminOverview: () => api.get("/admin/overview/").then((r) => r.data),
  moderateListing: (id, payload) => api.patch(`/admin/listings/${id}/`, payload).then((r) => r.data),
  deleteListing: (id) => api.delete(`/admin/listings/${id}/`),
  getAdminCorrections: () => api.get("/admin/corrections/").then((r) => r.data),
  updateCorrection: (id, payload) =>
    api.patch(`/admin/corrections/${id}/`, payload).then((r) => r.data),
  deleteCorrection: (id) => api.delete(`/admin/corrections/${id}/`),
  getAdminReviews: () => api.get("/admin/reviews/").then((r) => r.data),
  updateReview: (id, payload) => api.patch(`/admin/reviews/${id}/`, payload).then((r) => r.data),
  deleteReview: (id) => api.delete(`/admin/reviews/${id}/`),
};

export default api;

