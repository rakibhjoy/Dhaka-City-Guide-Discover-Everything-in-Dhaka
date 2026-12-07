from django.contrib.auth.models import User
from django.db.models import Avg, Count, Q
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from .models import (
    Area,
    Category,
    City,
    Favorite,
    Listing,
    ListingCorrection,
    Product,
    Review,
)
from .permissions import IsAdminOrReadOnly, IsStaffUser
from .search_engine import haversine_km, run_smart_search
from .serializers import (
    AreaCompactSerializer,
    AreaWriteSerializer,
    CategorySerializer,
    CitySerializer,
    FavoriteSerializer,
    ListingCorrectionSerializer,
    ListingSerializer,
    ListingSubmissionSerializer,
    ProductSerializer,
    RegisterSerializer,
    ReviewSerializer,
    UserSerializer,
    compute_is_open_now,
)


def _get_fav_ids(request):
    if request and request.user.is_authenticated:
        return set(Favorite.objects.filter(user=request.user).values_list("listing_id", flat=True))
    return set()


def _annotate_listings(qs):
    return qs.select_related("area", "category").prefetch_related(
        "products", "secondary_categories"
    ).annotate(
        avg_rating=Avg("reviews__rating", filter=Q(reviews__is_approved=True)),
        review_count=Count("reviews", filter=Q(reviews__is_approved=True)),
    )


# ─── Auth Views ─────────────────────────────────────────────────────────────

@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def register_view(request):
    serializer = RegisterSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()
    refresh = RefreshToken.for_user(user)
    return Response(
        {
            "user": UserSerializer(user).data,
            "access": str(refresh.access_token),
            "refresh": str(refresh),
        },
        status=status.HTTP_201_CREATED,
    )


@api_view(["GET", "PATCH"])
@permission_classes([permissions.IsAuthenticated])
def me_view(request):
    if request.method == "PATCH":
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
    return Response(UserSerializer(request.user).data)


# ─── Homepage Aggregation ───────────────────────────────────────────────────

@api_view(["GET"])
@permission_classes([permissions.AllowAny])
def homepage_view(request):
    fav_ids = _get_fav_ids(request)
    ctx = {"request": request, "favorite_listing_ids": fav_ids}

    popular_areas = Area.objects.annotate(
        approved_listing_count=Count("listings", filter=Q(listings__status="approved"))
    ).filter(is_popular=True)[:12]

    categories = Category.objects.annotate(
        approved_listing_count=Count("listings", filter=Q(listings__status="approved"))
    ).prefetch_related("products").all()

    base_listings = _annotate_listings(Listing.objects.filter(status="approved"))
    famous_markets = base_listings.filter(is_popular=True)[:8]
    trending_locations = base_listings.filter(is_trending=True)[:6]
    recently_added = base_listings.order_by("-created_at")[:6]
    map_preview = base_listings[:40]

    popular_searches = [
        "Where can I buy furniture in Dhaka?",
        "Best area for wholesale clothes",
        "Where can I find computer accessories?",
        "Furniture shops near Mirpur",
        "Where can I buy tiles and sanitary products?",
        "Famous electronics markets in Dhaka",
        "পাইকারি কাপড়ের বাজার",
        "Hospitals in Dhanmondi",
    ]

    return Response(
        {
            "stats": {
                "total_areas": Area.objects.count(),
                "total_categories": Category.objects.count(),
                "total_listings": Listing.objects.filter(status="approved").count(),
                "total_products": Product.objects.count(),
            },
            "popular_areas": AreaCompactSerializer(popular_areas, many=True).data,
            "categories": CategorySerializer(categories, many=True).data,
            "famous_markets": ListingSerializer(famous_markets, many=True, context=ctx).data,
            "trending_locations": ListingSerializer(trending_locations, many=True, context=ctx).data,
            "recently_added": ListingSerializer(recently_added, many=True, context=ctx).data,
            "map_preview": ListingSerializer(map_preview, many=True, context=ctx).data,
            "popular_searches": popular_searches,
        }
    )


# ─── Smart Natural Language & Bilingual Search ──────────────────────────────

@api_view(["GET"])
@permission_classes([permissions.AllowAny])
def smart_search_view(request):
    query = request.query_params.get("q", "").strip()
    lat = request.query_params.get("lat")
    lng = request.query_params.get("lng")
    user_lat = float(lat) if lat else None
    user_lng = float(lng) if lng else None

    result = run_smart_search(query, user_lat=user_lat, user_lng=user_lng)
    fav_ids = _get_fav_ids(request)
    ctx = {"request": request, "favorite_listing_ids": fav_ids}

    serialized_areas = []
    for item in result["recommended_areas"]:
        data = AreaCompactSerializer(item["area"]).data
        data["match_score"] = item["score"]
        data["match_reasons"] = item["reasons"]
        serialized_areas.append(data)

    serialized_listings = []
    for item in result["listings"]:
        listing = item["listing"]
        if item["distance_km"] is not None:
            listing._distance_km = item["distance_km"]
        data = ListingSerializer(listing, context=ctx).data
        data["match_score"] = item["score"]
        data["match_reasons"] = item["match_reasons"]
        serialized_listings.append(data)

    return Response(
        {
            "query": result["query"],
            "intent": result["intent"],
            "recommended_areas": serialized_areas,
            "categories": CategorySerializer(result["categories"], many=True).data,
            "listings": serialized_listings,
        }
    )


# ─── Cities ─────────────────────────────────────────────────────────────────

class CityViewSet(viewsets.ModelViewSet):
    queryset = City.objects.all()
    serializer_class = CitySerializer
    permission_classes = [IsAdminOrReadOnly]
    lookup_field = "slug"


# ─── Areas ──────────────────────────────────────────────────────────────────

class AreaViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminOrReadOnly]
    lookup_field = "slug"
    pagination_class = None

    def get_queryset(self):
        return Area.objects.select_related("city").annotate(
            approved_listing_count=Count("listings", filter=Q(listings__status="approved"))
        )

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return AreaWriteSerializer
        return AreaCompactSerializer

    def retrieve(self, request, *args, **kwargs):
        area = self.get_object()
        fav_ids = _get_fav_ids(request)
        ctx = {"request": request, "favorite_listing_ids": fav_ids}

        area_listings = _annotate_listings(
            Listing.objects.filter(area=area, status="approved")
        )
        cat_ids = set(area_listings.values_list("category_id", flat=True))
        available_categories = Category.objects.filter(id__in=cat_ids)
        nearby = area.nearby_areas.annotate(
            approved_listing_count=Count("listings", filter=Q(listings__status="approved"))
        )

        data = AreaCompactSerializer(area).data
        data["city_name"] = area.city.name
        data["available_categories"] = CategorySerializer(available_categories, many=True).data
        data["listings"] = ListingSerializer(area_listings, many=True, context=ctx).data
        data["nearby_areas"] = AreaCompactSerializer(nearby, many=True).data
        return Response(data)


# ─── Categories ─────────────────────────────────────────────────────────────

class CategoryViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminOrReadOnly]
    lookup_field = "slug"
    pagination_class = None

    def get_queryset(self):
        return Category.objects.annotate(
            approved_listing_count=Count("listings", filter=Q(listings__status="approved"))
        ).prefetch_related("products")

    serializer_class = CategorySerializer

    def retrieve(self, request, *args, **kwargs):
        category = self.get_object()
        fav_ids = _get_fav_ids(request)
        ctx = {"request": request, "favorite_listing_ids": fav_ids}

        cat_listings = _annotate_listings(
            Listing.objects.filter(
                Q(category=category) | Q(secondary_categories=category),
                status="approved",
            ).distinct()
        )
        area_ids = set(cat_listings.values_list("area_id", flat=True))
        relevant_areas = Area.objects.filter(id__in=area_ids).annotate(
            approved_listing_count=Count(
                "listings",
                filter=Q(listings__status="approved")
                & (Q(listings__category=category) | Q(listings__secondary_categories=category)),
            )
        )

        data = CategorySerializer(category).data
        data["relevant_areas"] = AreaCompactSerializer(relevant_areas, many=True).data
        data["listings"] = ListingSerializer(cat_listings, many=True, context=ctx).data
        return Response(data)


# ─── Products ───────────────────────────────────────────────────────────────

class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.select_related("category").all()
    serializer_class = ProductSerializer
    permission_classes = [IsAdminOrReadOnly]
    pagination_class = None

    def get_queryset(self):
        qs = super().get_queryset()
        cat = self.request.query_params.get("category")
        if cat:
            qs = qs.filter(Q(category__slug=cat) | Q(category_id=cat) if cat.isdigit() else Q(category__slug=cat))
        return qs


# ─── Listings (Markets & Businesses) ────────────────────────────────────────

class ListingViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminOrReadOnly]
    lookup_field = "slug"

    def get_queryset(self):
        qs = _annotate_listings(Listing.objects.all())
        include_all = (
            self.request.user.is_authenticated
            and self.request.user.is_staff
            and self.request.query_params.get("include_all") == "true"
        )
        if not include_all and self.action in ("list", "retrieve"):
            qs = qs.filter(status="approved")

        params = self.request.query_params
        area = params.get("area")
        category = params.get("category")
        product = params.get("product")
        trade_type = params.get("trade_type")
        listing_type = params.get("listing_type")
        popular = params.get("popular")
        featured = params.get("featured")
        trending = params.get("trending")
        q = params.get("q")
        status_filter = params.get("status")

        if status_filter and include_all:
            qs = qs.filter(status=status_filter)
        if area:
            if area.isdigit():
                qs = qs.filter(area_id=int(area))
            else:
                qs = qs.filter(area__slug=area)
        if category:
            if category.isdigit():
                qs = qs.filter(Q(category_id=int(category)) | Q(secondary_categories__id=int(category))).distinct()
            else:
                qs = qs.filter(Q(category__slug=category) | Q(secondary_categories__slug=category)).distinct()
        if product:
            if product.isdigit():
                qs = qs.filter(products__id=int(product)).distinct()
            else:
                qs = qs.filter(
                    Q(products__slug=product)
                    | Q(products__name__icontains=product)
                    | Q(tags__icontains=product)
                ).distinct()
        if trade_type in ("wholesale", "retail", "both"):
            if trade_type == "both":
                qs = qs.filter(trade_type="both")
            else:
                qs = qs.filter(trade_type__in=[trade_type, "both"])
        if listing_type:
            qs = qs.filter(listing_type=listing_type)
        if popular == "true":
            qs = qs.filter(is_popular=True)
        if featured == "true":
            qs = qs.filter(is_featured=True)
        if trending == "true":
            qs = qs.filter(is_trending=True)
        if q:
            qs = qs.filter(
                Q(name__icontains=q)
                | Q(bangla_name__icontains=q)
                | Q(description__icontains=q)
                | Q(address__icontains=q)
                | Q(area__name__icontains=q)
                | Q(category__name__icontains=q)
            ).distinct()

        return qs

    def get_serializer_class(self):
        return ListingSerializer

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        ctx["favorite_listing_ids"] = _get_fav_ids(self.request)
        return ctx

    def list(self, request, *args, **kwargs):
        qs = list(self.get_queryset())
        params = request.query_params
        open_now = params.get("open_now") == "true"
        lat = params.get("lat")
        lng = params.get("lng")
        radius_km = params.get("radius_km")

        if open_now:
            qs = [item for item in qs if compute_is_open_now(item.opening_hours, item.weekly_off) is True]

        if lat and lng:
            try:
                ulat, ulng = float(lat), float(lng)
                max_r = float(radius_km) if radius_km else None
                filtered = []
                for item in qs:
                    dist = round(haversine_km(ulat, ulng, item.latitude, item.longitude), 2)
                    item._distance_km = dist
                    if max_r is None or dist <= max_r:
                        filtered.append(item)
                filtered.sort(key=lambda x: x._distance_km)
                qs = filtered
            except ValueError:
                pass

        # Allow unpaginated fetch for map markers when page_size=all
        if params.get("all") == "true":
            serializer = self.get_serializer(qs, many=True)
            return Response({"count": len(qs), "results": serializer.data})

        page = self.paginate_queryset(qs)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = self.get_serializer(qs, many=True)
        return Response(serializer.data)

    def retrieve(self, request, *args, **kwargs):
        listing = self.get_object()
        ctx = self.get_serializer_context()
        data = ListingSerializer(listing, context=ctx).data

        related = _annotate_listings(
            Listing.objects.filter(status="approved")
            .filter(Q(area=listing.area) | Q(category=listing.category))
            .exclude(pk=listing.pk)
        )[:6]
        reviews = listing.reviews.filter(is_approved=True).select_related("user")

        data["related_listings"] = ListingSerializer(related, many=True, context=ctx).data
        data["reviews"] = ReviewSerializer(reviews, many=True).data
        return Response(data)

    @action(detail=False, methods=["post"], permission_classes=[permissions.IsAuthenticated])
    def submit(self, request):
        serializer = ListingSubmissionSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        listing = serializer.save()
        return Response(
            {
                "message": "Listing submitted successfully and is pending admin review."
                if listing.status == "pending"
                else "Listing published successfully.",
                "listing": ListingSerializer(listing, context={"request": request}).data,
            },
            status=status.HTTP_201_CREATED,
        )

    @action(detail=True, methods=["get", "post"], permission_classes=[permissions.AllowAny])
    def reviews(self, request, slug=None):
        listing = self.get_object()
        if request.method == "GET":
            qs = listing.reviews.filter(is_approved=True).select_related("user")
            return Response(ReviewSerializer(qs, many=True).data)

        if not request.user.is_authenticated:
            return Response({"detail": "Authentication required to post a review."}, status=status.HTTP_401_UNAUTHORIZED)

        existing = Review.objects.filter(user=request.user, listing=listing).first()
        if existing:
            serializer = ReviewSerializer(existing, data=request.data, partial=True)
            serializer.is_valid(raise_exception=True)
            serializer.save()
            return Response(serializer.data)

        serializer = ReviewSerializer(data={**request.data, "listing": listing.id})
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user, listing=listing)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["post"], permission_classes=[permissions.AllowAny])
    def corrections(self, request, slug=None):
        listing = self.get_object()
        data = {**request.data, "listing": listing.id}
        serializer = ListingCorrectionSerializer(data=data)
        serializer.is_valid(raise_exception=True)
        user = request.user if request.user.is_authenticated else None
        serializer.save(user=user, listing=listing)
        return Response(
            {"message": "Thank you! Your report/suggestion has been submitted for admin review.", "data": serializer.data},
            status=status.HTTP_201_CREATED,
        )


# ─── Favorites ──────────────────────────────────────────────────────────────

@api_view(["GET", "POST"])
@permission_classes([permissions.IsAuthenticated])
def favorites_view(request):
    if request.method == "GET":
        favs = Favorite.objects.filter(user=request.user).select_related("listing__area", "listing__category")
        return Response(FavoriteSerializer(favs, many=True, context={"request": request}).data)

    listing_id = request.data.get("listing")
    listing = get_object_or_404(Listing, pk=listing_id, status="approved")
    fav, created = Favorite.objects.get_or_create(user=request.user, listing=listing)
    if not created:
        fav.delete()
        return Response({"favorited": False, "listing": listing.id})
    return Response({"favorited": True, "listing": listing.id}, status=status.HTTP_201_CREATED)


# ─── User Activity (My Submissions & Reviews) ───────────────────────────────

@api_view(["GET"])
@permission_classes([permissions.IsAuthenticated])
def my_activity_view(request):
    submissions = Listing.objects.filter(submitted_by=request.user).select_related("area", "category")
    reviews = Review.objects.filter(user=request.user).select_related("listing")
    corrections = ListingCorrection.objects.filter(user=request.user).select_related("listing")
    return Response(
        {
            "submissions": ListingSerializer(submissions, many=True, context={"request": request}).data,
            "reviews": ReviewSerializer(reviews, many=True).data,
            "corrections": ListingCorrectionSerializer(corrections, many=True).data,
        }
    )


# ─── Staff Admin Dashboard Endpoints ────────────────────────────────────────

@api_view(["GET"])
@permission_classes([IsStaffUser])
def admin_overview_view(request):
    return Response(
        {
            "counts": {
                "areas": Area.objects.count(),
                "categories": Category.objects.count(),
                "products": Product.objects.count(),
                "listings_total": Listing.objects.count(),
                "listings_approved": Listing.objects.filter(status="approved").count(),
                "listings_pending": Listing.objects.filter(status="pending").count(),
                "corrections_pending": ListingCorrection.objects.filter(status="pending").count(),
                "reviews_total": Review.objects.count(),
                "users_total": User.objects.count(),
            },
            "pending_listings": ListingSerializer(
                _annotate_listings(Listing.objects.filter(status="pending")),
                many=True,
                context={"request": request},
            ).data,
            "pending_corrections": ListingCorrectionSerializer(
                ListingCorrection.objects.filter(status="pending").select_related("listing", "user"),
                many=True,
            ).data,
            "recent_reviews": ReviewSerializer(
                Review.objects.select_related("listing", "user")[:15],
                many=True,
            ).data,
        }
    )


@api_view(["PATCH", "DELETE"])
@permission_classes([IsStaffUser])
def admin_listing_moderate_view(request, pk):
    listing = get_object_or_404(Listing, pk=pk)
    if request.method == "DELETE":
        listing.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    serializer = ListingSerializer(listing, data=request.data, partial=True, context={"request": request})
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)


@api_view(["GET", "PATCH", "DELETE"])
@permission_classes([IsStaffUser])
def admin_corrections_view(request, pk=None):
    if pk is None:
        qs = ListingCorrection.objects.select_related("listing", "user").all()
        return Response(ListingCorrectionSerializer(qs, many=True).data)
    obj = get_object_or_404(ListingCorrection, pk=pk)
    if request.method == "DELETE":
        obj.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    serializer = ListingCorrectionSerializer(obj, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)


@api_view(["GET", "PATCH", "DELETE"])
@permission_classes([IsStaffUser])
def admin_reviews_view(request, pk=None):
    if pk is None:
        qs = Review.objects.select_related("listing", "user").all()
        return Response(ReviewSerializer(qs, many=True).data)
    obj = get_object_or_404(Review, pk=pk)
    if request.method == "DELETE":
        obj.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    if "is_approved" in request.data:
        obj.is_approved = bool(request.data["is_approved"])
        obj.save(update_fields=["is_approved"])
    return Response(ReviewSerializer(obj).data)

