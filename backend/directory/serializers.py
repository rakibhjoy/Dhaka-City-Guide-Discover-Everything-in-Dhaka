from datetime import datetime
from zoneinfo import ZoneInfo
from django.contrib.auth.models import User
from django.db.models import Avg, Count, Q
from rest_framework import serializers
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

DHAKA_TZ = ZoneInfo("Asia/Dhaka")
DAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]
DAY_NAMES = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]


def compute_is_open_now(opening_hours, weekly_off=None):
    """Returns True/False if verified opening_hours exist, otherwise None."""
    if not opening_hours or not isinstance(opening_hours, dict):
        return None
    now = datetime.now(DHAKA_TZ)
    day_idx = now.weekday()
    day_key = DAY_KEYS[day_idx]
    day_name = DAY_NAMES[day_idx]

    if weekly_off and day_name in weekly_off.lower():
        return False

    schedule = opening_hours.get(day_key) or opening_hours.get(day_name)
    if not schedule or str(schedule).lower() in ("closed", "off"):
        return False
    if "24" in str(schedule):
        return True

    try:
        start_str, end_str = [s.strip() for s in str(schedule).split("-")]
        start_h, start_m = [int(x) for x in start_str.split(":")]
        end_h, end_m = [int(x) for x in end_str.split(":")]
        now_mins = now.hour * 60 + now.minute
        start_mins = start_h * 60 + start_m
        end_mins = end_h * 60 + end_m
        if end_mins < start_mins:
            return now_mins >= start_mins or now_mins <= end_mins
        return start_mins <= now_mins <= end_mins
    except Exception:
        return None


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name", "is_staff", "date_joined"]
        read_only_fields = ["id", "is_staff", "date_joined"]


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    email = serializers.EmailField(required=True)

    class Meta:
        model = User
        fields = ["username", "email", "password", "first_name", "last_name"]

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value

    def create(self, validated_data):
        return User.objects.create_user(
            username=validated_data["username"],
            email=validated_data["email"],
            password=validated_data["password"],
            first_name=validated_data.get("first_name", ""),
            last_name=validated_data.get("last_name", ""),
        )


class CitySerializer(serializers.ModelSerializer):
    class Meta:
        model = City
        fields = ["id", "name", "slug", "bangla_name", "country", "latitude", "longitude", "is_active"]


class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    category_slug = serializers.CharField(source="category.slug", read_only=True)

    class Meta:
        model = Product
        fields = ["id", "name", "slug", "bangla_name", "category", "category_name", "category_slug", "keywords"]


class CategorySerializer(serializers.ModelSerializer):
    listing_count = serializers.SerializerMethodField()
    products = ProductSerializer(many=True, read_only=True)

    class Meta:
        model = Category
        fields = [
            "id",
            "name",
            "slug",
            "bangla_name",
            "icon",
            "color",
            "description",
            "keywords",
            "display_order",
            "listing_count",
            "products",
        ]

    def get_listing_count(self, obj):
        if hasattr(obj, "approved_listing_count"):
            return obj.approved_listing_count
        return obj.listings.filter(status="approved").count()


class AreaCompactSerializer(serializers.ModelSerializer):
    listing_count = serializers.SerializerMethodField()

    class Meta:
        model = Area
        fields = [
            "id",
            "name",
            "slug",
            "bangla_name",
            "aliases",
            "overview",
            "famous_products",
            "landmarks",
            "latitude",
            "longitude",
            "cover_image_url",
            "is_popular",
            "listing_count",
        ]

    def get_listing_count(self, obj):
        if hasattr(obj, "approved_listing_count"):
            return obj.approved_listing_count
        return obj.listings.filter(status="approved").count()


class AreaWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Area
        fields = [
            "id",
            "city",
            "name",
            "slug",
            "bangla_name",
            "aliases",
            "overview",
            "famous_products",
            "landmarks",
            "latitude",
            "longitude",
            "cover_image_url",
            "is_popular",
            "nearby_areas",
        ]


class ReviewSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)
    user_full_name = serializers.SerializerMethodField()
    listing_name = serializers.CharField(source="listing.name", read_only=True)
    listing_slug = serializers.CharField(source="listing.slug", read_only=True)

    class Meta:
        model = Review
        fields = [
            "id",
            "listing",
            "listing_name",
            "listing_slug",
            "user",
            "username",
            "user_full_name",
            "rating",
            "title",
            "comment",
            "is_approved",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["user", "is_approved", "created_at", "updated_at"]

    def get_user_full_name(self, obj):
        full = f"{obj.user.first_name} {obj.user.last_name}".strip()
        return full or obj.user.username


class ListingSerializer(serializers.ModelSerializer):
    area_name = serializers.CharField(source="area.name", read_only=True)
    area_slug = serializers.CharField(source="area.slug", read_only=True)
    category_name = serializers.CharField(source="category.name", read_only=True)
    category_slug = serializers.CharField(source="category.slug", read_only=True)
    category_color = serializers.CharField(source="category.color", read_only=True)
    category_icon = serializers.CharField(source="category.icon", read_only=True)
    products_detail = ProductSerializer(source="products", many=True, read_only=True)
    avg_rating = serializers.SerializerMethodField()
    review_count = serializers.SerializerMethodField()
    is_open_now = serializers.SerializerMethodField()
    is_favorited = serializers.SerializerMethodField()
    distance_km = serializers.SerializerMethodField()

    class Meta:
        model = Listing
        fields = [
            "id",
            "name",
            "slug",
            "bangla_name",
            "listing_type",
            "trade_type",
            "area",
            "area_name",
            "area_slug",
            "category",
            "category_name",
            "category_slug",
            "category_color",
            "category_icon",
            "secondary_categories",
            "products",
            "products_detail",
            "description",
            "address",
            "latitude",
            "longitude",
            "google_place_id",
            "phone",
            "website",
            "opening_hours",
            "weekly_off",
            "photos",
            "tags",
            "is_featured",
            "is_popular",
            "is_trending",
            "is_verified",
            "status",
            "avg_rating",
            "review_count",
            "is_open_now",
            "is_favorited",
            "distance_km",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["created_at", "updated_at"]

    def get_avg_rating(self, obj):
        if hasattr(obj, "avg_rating") and obj.avg_rating is not None:
            return round(float(obj.avg_rating), 1)
        agg = obj.reviews.filter(is_approved=True).aggregate(avg=Avg("rating"))
        return round(float(agg["avg"]), 1) if agg["avg"] is not None else None

    def get_review_count(self, obj):
        if hasattr(obj, "review_count") and obj.review_count is not None:
            return obj.review_count
        return obj.reviews.filter(is_approved=True).count()

    def get_is_open_now(self, obj):
        return compute_is_open_now(obj.opening_hours, obj.weekly_off)

    def get_is_favorited(self, obj):
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return False
        fav_ids = self.context.get("favorite_listing_ids")
        if fav_ids is not None:
            return obj.id in fav_ids
        return Favorite.objects.filter(user=request.user, listing=obj).exists()

    def get_distance_km(self, obj):
        return getattr(obj, "_distance_km", None)


class ListingSubmissionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Listing
        fields = [
            "name",
            "bangla_name",
            "listing_type",
            "trade_type",
            "area",
            "category",
            "products",
            "description",
            "address",
            "latitude",
            "longitude",
            "phone",
            "website",
            "opening_hours",
            "weekly_off",
            "photos",
            "tags",
        ]

    def create(self, validated_data):
        products = validated_data.pop("products", [])
        request = self.context.get("request")
        user = request.user if request and request.user.is_authenticated else None
        is_staff = bool(user and user.is_staff)
        listing = Listing.objects.create(
            **validated_data,
            submitted_by=user,
            status="approved" if is_staff else "pending",
            is_verified=is_staff,
        )
        if products:
            listing.products.set(products)
        return listing


class FavoriteSerializer(serializers.ModelSerializer):
    listing_detail = ListingSerializer(source="listing", read_only=True)

    class Meta:
        model = Favorite
        fields = ["id", "listing", "listing_detail", "created_at"]
        read_only_fields = ["created_at"]


class ListingCorrectionSerializer(serializers.ModelSerializer):
    listing_name = serializers.CharField(source="listing.name", read_only=True)
    listing_slug = serializers.CharField(source="listing.slug", read_only=True)
    username = serializers.SerializerMethodField()

    class Meta:
        model = ListingCorrection
        fields = [
            "id",
            "listing",
            "listing_name",
            "listing_slug",
            "user",
            "username",
            "suggestion_type",
            "field_name",
            "proposed_value",
            "message",
            "status",
            "admin_notes",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["user", "created_at", "updated_at"]

    def get_username(self, obj):
        return obj.user.username if obj.user else "Anonymous"

