from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from . import views

router = DefaultRouter()
router.register(r"cities", views.CityViewSet, basename="city")
router.register(r"areas", views.AreaViewSet, basename="area")
router.register(r"categories", views.CategoryViewSet, basename="category")
router.register(r"products", views.ProductViewSet, basename="product")
router.register(r"listings", views.ListingViewSet, basename="listing")

urlpatterns = [
    path("", include(router.urls)),
    path("homepage/", views.homepage_view, name="homepage"),
    path("search/", views.smart_search_view, name="smart-search"),
    # Auth
    path("auth/register/", views.register_view, name="auth-register"),
    path("auth/login/", TokenObtainPairView.as_view(), name="auth-login"),
    path("auth/refresh/", TokenRefreshView.as_view(), name="auth-refresh"),
    path("auth/me/", views.me_view, name="auth-me"),
    # User features
    path("favorites/", views.favorites_view, name="favorites"),
    path("my-activity/", views.my_activity_view, name="my-activity"),
    # Admin dashboard endpoints
    path("admin/overview/", views.admin_overview_view, name="admin-overview"),
    path("admin/listings/<int:pk>/", views.admin_listing_moderate_view, name="admin-listing-moderate"),
    path("admin/corrections/", views.admin_corrections_view, name="admin-corrections"),
    path("admin/corrections/<int:pk>/", views.admin_corrections_view, name="admin-correction-detail"),
    path("admin/reviews/", views.admin_reviews_view, name="admin-reviews"),
    path("admin/reviews/<int:pk>/", views.admin_reviews_view, name="admin-review-detail"),
]

