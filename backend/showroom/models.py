import uuid

from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import RegexValidator
from django.db import models


class Vehicle(models.Model):
    FUEL_CHOICES = [
        ("Petrol", "Petrol"),
        ("Diesel", "Diesel"),
        ("Electric", "Electric"),
        ("Hybrid", "Hybrid"),
    ]
    TRANSMISSION_CHOICES = [
        ("Automatic", "Automatic"),
        ("Manual", "Manual"),
        ("Dual-Clutch", "Dual-Clutch"),
        ("Single-Speed EV", "Single-Speed EV"),
    ]
    STOCK_CHOICES = [
        ("Available", "Available"),
        ("Limited", "Limited"),
        ("Reserved", "Reserved"),
        ("On Order", "On Order"),
    ]

    id = models.CharField(max_length=100, primary_key=True)
    slug = models.SlugField(max_length=140, unique=True)
    brand = models.CharField(max_length=80, db_index=True)
    model = models.CharField(max_length=120)
    variant = models.CharField(max_length=150, blank=True, default="")
    year = models.PositiveIntegerField(db_index=True)
    price_inr = models.DecimalField(max_digits=14, decimal_places=2, db_index=True)
    body_type = models.CharField(max_length=60)
    fuel_type = models.CharField(max_length=20, choices=FUEL_CHOICES, db_index=True)
    transmission = models.CharField(max_length=30, choices=TRANSMISSION_CHOICES)
    mileage = models.CharField(max_length=60)
    engine = models.CharField(max_length=120)
    power = models.CharField(max_length=60)
    torque = models.CharField(max_length=60)
    acceleration = models.CharField(max_length=60)
    top_speed = models.CharField(max_length=60)
    drivetrain = models.CharField(max_length=60)
    seating = models.PositiveIntegerField(default=5)
    ground_clearance = models.CharField(max_length=40, blank=True, default="")
    boot_space = models.CharField(max_length=60, blank=True, default="")
    safety_rating = models.CharField(max_length=40, blank=True, default="5 Star")
    hero_image = models.CharField(max_length=255)
    gallery = models.JSONField(default=list, blank=True)
    colors = models.JSONField(default=list, blank=True)
    features = models.JSONField(default=list, blank=True)
    highlights = models.JSONField(default=list, blank=True)
    description = models.TextField()
    badge = models.CharField(max_length=60, null=True, blank=True)
    is_featured = models.BooleanField(default=False)
    is_new_arrival = models.BooleanField(default=False)
    is_best_seller = models.BooleanField(default=False)
    is_demo = models.BooleanField(default=True)
    stock_status = models.CharField(max_length=20, choices=STOCK_CHOICES, default="Available")
    location = models.CharField(max_length=100, default="Mumbai Flagship")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-is_featured", "-year", "brand", "model"]

    def __str__(self) -> str:
        return f"{self.year} {self.brand} {self.model}"


class Offer(models.Model):
    id = models.CharField(max_length=100, primary_key=True)
    title = models.CharField(max_length=160)
    subtitle = models.CharField(max_length=220)
    description = models.TextField()
    code = models.CharField(max_length=40, unique=True)
    discount_label = models.CharField(max_length=80)
    valid_until = models.DateField()
    applicable_brands = models.JSONField(default=list, blank=True)
    image = models.CharField(max_length=255)
    terms = models.TextField(blank=True, default="")
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["valid_until"]

    def __str__(self) -> str:
        return f"{self.title} ({self.code})"


class Favorite(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="favorites",
    )
    vehicle = models.ForeignKey(
        Vehicle,
        on_delete=models.CASCADE,
        related_name="favorited_by",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["user", "vehicle"], name="uniq_user_vehicle_favorite")
        ]
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.user.email} -> {self.vehicle_id}"


class TestDriveBooking(models.Model):
    STATUS_CHOICES = [
        ("Pending", "Pending"),
        ("Confirmed", "Confirmed"),
        ("Completed", "Completed"),
        ("Cancelled", "Cancelled"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="test_drive_bookings",
    )
    vehicle = models.ForeignKey(
        Vehicle,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="test_drive_bookings",
    )
    vehicle_name = models.CharField(max_length=200)
    full_name = models.CharField(max_length=150)
    email = models.EmailField()
    phone = models.CharField(max_length=32)
    showroom_location = models.CharField(max_length=160)
    preferred_date = models.DateField()
    preferred_time = models.CharField(max_length=40)
    selected_color = models.CharField(max_length=80, blank=True, default="")
    notes = models.TextField(blank=True, default="")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="Pending")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.vehicle_name} — {self.full_name} ({self.preferred_date})"


class Enquiry(models.Model):
    TYPE_CHOICES = [
        ("Vehicle", "Vehicle"),
        ("Offer", "Offer"),
        ("Finance", "Finance"),
        ("Service", "Service"),
        ("General", "General"),
    ]
    STATUS_CHOICES = [
        ("Received", "Received"),
        ("In Review", "In Review"),
        ("Responded", "Responded"),
        ("Closed", "Closed"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="enquiries",
    )
    vehicle = models.ForeignKey(
        Vehicle,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="enquiries",
    )
    vehicle_name = models.CharField(max_length=200, blank=True, default="")
    enquiry_type = models.CharField(max_length=20, choices=TYPE_CHOICES, default="Vehicle")
    full_name = models.CharField(max_length=150)
    email = models.EmailField()
    phone = models.CharField(max_length=32)
    city = models.CharField(max_length=100, blank=True, default="")
    message = models.TextField()
    offer_code = models.CharField(max_length=60, blank=True, default="")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="Received")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name_plural = "Enquiries"

    def __str__(self) -> str:
        return f"[{self.enquiry_type}] {self.full_name}"


class NewsletterSubscriber(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return self.email


class SiteSettings(models.Model):
    """Singleton storefront settings controlled from Django admin."""

    cinematic_enabled = models.BooleanField(default=True)
    cinematic_default = models.BooleanField(default=False)
    hero_headline = models.CharField(max_length=120, default="Drive the Future.")
    accent_color = models.CharField(
        max_length=7,
        default="#dc2626",
        validators=[
            RegexValidator(
                regex=r"^#[0-9a-fA-F]{6}$",
                message="Enter a valid 6-digit hex color (e.g. #dc2626).",
            )
        ],
    )
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Site Settings"
        verbose_name_plural = "Site Settings"

    def clean(self) -> None:
        if self.pk != 1 and SiteSettings.objects.exclude(pk=self.pk).exists():
            raise ValidationError("Only one SiteSettings record is allowed.")

    def save(self, *args, **kwargs) -> None:
        if self._state.adding and SiteSettings.objects.exists():
            raise ValidationError("Only one SiteSettings record is allowed.")
        self.pk = 1
        self.full_clean()
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        raise ValidationError("SiteSettings cannot be deleted.")

    @classmethod
    def get_solo(cls) -> "SiteSettings":
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj

    def __str__(self) -> str:
        return "AutoVogue Site Settings"
