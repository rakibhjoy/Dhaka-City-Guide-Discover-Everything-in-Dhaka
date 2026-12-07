from django.contrib.auth.models import User
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils.text import slugify


class City(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=120, unique=True, blank=True)
    bangla_name = models.CharField(max_length=120, blank=True, default="")
    country = models.CharField(max_length=100, default="Bangladesh")
    latitude = models.FloatField(default=23.8103)
    longitude = models.FloatField(default=90.4125)
    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name_plural = "Cities"
        ordering = ["name"]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Area(models.Model):
    city = models.ForeignKey(City, on_delete=models.CASCADE, related_name="areas")
    name = models.CharField(max_length=120)
    slug = models.SlugField(max_length=140, unique=True, blank=True)
    bangla_name = models.CharField(max_length=140, blank=True, default="")
    aliases = models.JSONField(default=list, blank=True)
    overview = models.TextField()
    famous_products = models.JSONField(default=list, blank=True)
    landmarks = models.JSONField(default=list, blank=True)
    latitude = models.FloatField()
    longitude = models.FloatField()
    cover_image_url = models.URLField(max_length=500, blank=True, default="")
    is_popular = models.BooleanField(default=False)
    nearby_areas = models.ManyToManyField("self", blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-is_popular", "name"]
        unique_together = ("city", "name")

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.name}, {self.city.name}"


class Category(models.Model):
    name = models.CharField(max_length=120, unique=True)
    slug = models.SlugField(max_length=140, unique=True, blank=True)
    bangla_name = models.CharField(max_length=140, blank=True, default="")
    icon = models.CharField(max_length=60, default="Store")
    color = models.CharField(max_length=20, default="#2563EB")
    description = models.TextField(blank=True, default="")
    keywords = models.JSONField(default=list, blank=True)
    display_order = models.PositiveIntegerField(default=0)

    class Meta:
        verbose_name_plural = "Categories"
        ordering = ["display_order", "name"]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Product(models.Model):
    name = models.CharField(max_length=120, unique=True)
    slug = models.SlugField(max_length=140, unique=True, blank=True)
    bangla_name = models.CharField(max_length=140, blank=True, default="")
    category = models.ForeignKey(
        Category, on_delete=models.CASCADE, related_name="products"
    )
    keywords = models.JSONField(default=list, blank=True)

    class Meta:
        ordering = ["name"]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Listing(models.Model):
    LISTING_TYPES = [
        ("market", "Market"),
        ("shopping_center", "Shopping Center"),
        ("business", "Business / Shop"),
        ("hospital", "Hospital / Healthcare"),
        ("restaurant", "Restaurant / Food Hub"),
        ("landmark", "Important Landmark"),
    ]

    TRADE_TYPES = [
        ("retail", "Retail"),
        ("wholesale", "Wholesale"),
        ("both", "Wholesale & Retail"),
    ]

    STATUS_CHOICES = [
        ("approved", "Approved"),
        ("pending", "Pending Review"),
        ("rejected", "Rejected"),
    ]

    name = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    bangla_name = models.CharField(max_length=200, blank=True, default="")
    listing_type = models.CharField(
        max_length=30, choices=LISTING_TYPES, default="market"
    )
    trade_type = models.CharField(
        max_length=20, choices=TRADE_TYPES, default="retail"
    )
    area = models.ForeignKey(Area, on_delete=models.CASCADE, related_name="listings")
    category = models.ForeignKey(
        Category, on_delete=models.CASCADE, related_name="listings"
    )
    secondary_categories = models.ManyToManyField(
        Category, blank=True, related_name="secondary_listings"
    )
    products = models.ManyToManyField(Product, blank=True, related_name="listings")

    description = models.TextField()
    address = models.CharField(max_length=350)
    latitude = models.FloatField()
    longitude = models.FloatField()
    google_place_id = models.CharField(max_length=200, blank=True, default="")

    # Verified contact & hours only — never invent unverified data
    phone = models.CharField(max_length=40, blank=True, null=True)
    website = models.URLField(max_length=300, blank=True, null=True)
    opening_hours = models.JSONField(blank=True, null=True)
    weekly_off = models.CharField(max_length=40, blank=True, null=True)

    photos = models.JSONField(default=list, blank=True)
    tags = models.JSONField(default=list, blank=True)

    is_featured = models.BooleanField(default=False)
    is_popular = models.BooleanField(default=False)
    is_trending = models.BooleanField(default=False)
    is_verified = models.BooleanField(default=False)

    status = models.CharField(
        max_length=20, choices=STATUS_CHOICES, default="approved"
    )
    submitted_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="submitted_listings",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-is_featured", "-is_popular", "-created_at"]

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(self.name)
            slug = base_slug
            counter = 1
            while Listing.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                slug = f"{base_slug}-{counter}"
                counter += 1
            self.slug = slug
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.name} ({self.area.name})"


class Favorite(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="favorites")
    listing = models.ForeignKey(
        Listing, on_delete=models.CASCADE, related_name="favorited_by"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "listing")
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.user.username} -> {self.listing.name}"


class Review(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="reviews")
    listing = models.ForeignKey(
        Listing, on_delete=models.CASCADE, related_name="reviews"
    )
    rating = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    title = models.CharField(max_length=150, blank=True, default="")
    comment = models.TextField()
    is_approved = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ("user", "listing")
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.listing.name} ({self.rating}/5) by {self.user.username}"


class ListingCorrection(models.Model):
    SUGGESTION_TYPES = [
        ("correction", "Suggest Correction"),
        ("report", "Report Incorrect Information"),
    ]
    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("resolved", "Resolved"),
        ("dismissed", "Dismissed"),
    ]

    listing = models.ForeignKey(
        Listing, on_delete=models.CASCADE, related_name="corrections"
    )
    user = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="corrections",
    )
    suggestion_type = models.CharField(
        max_length=20, choices=SUGGESTION_TYPES, default="correction"
    )
    field_name = models.CharField(max_length=80, blank=True, default="")
    proposed_value = models.TextField(blank=True, default="")
    message = models.TextField()
    status = models.CharField(
        max_length=20, choices=STATUS_CHOICES, default="pending"
    )
    admin_notes = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"[{self.suggestion_type}] {self.listing.name} ({self.status})"

