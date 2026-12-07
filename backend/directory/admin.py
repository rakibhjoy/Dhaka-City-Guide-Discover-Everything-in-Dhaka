from django.contrib import admin
from .models import Area, Category, City, Favorite, Listing, ListingCorrection, Product, Review


@admin.register(City)
class CityAdmin(admin.ModelAdmin):
    list_display = ("name", "country", "is_active")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Area)
class AreaAdmin(admin.ModelAdmin):
    list_display = ("name", "city", "bangla_name", "is_popular", "latitude", "longitude")
    list_filter = ("city", "is_popular")
    search_fields = ("name", "bangla_name", "overview")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("display_order", "name", "bangla_name", "icon", "color")
    ordering = ("display_order", "name")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("name", "bangla_name", "category")
    list_filter = ("category",)
    search_fields = ("name", "bangla_name")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Listing)
class ListingAdmin(admin.ModelAdmin):
    list_display = ("name", "area", "category", "listing_type", "trade_type", "status", "is_featured", "is_popular")
    list_filter = ("status", "listing_type", "trade_type", "area", "category", "is_featured", "is_popular", "is_verified")
    search_fields = ("name", "bangla_name", "address", "description")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ("listing", "user", "rating", "is_approved", "created_at")
    list_filter = ("is_approved", "rating")


@admin.register(ListingCorrection)
class ListingCorrectionAdmin(admin.ModelAdmin):
    list_display = ("listing", "suggestion_type", "status", "created_at")
    list_filter = ("suggestion_type", "status")


@admin.register(Favorite)
class FavoriteAdmin(admin.ModelAdmin):
    list_display = ("user", "listing", "created_at")

