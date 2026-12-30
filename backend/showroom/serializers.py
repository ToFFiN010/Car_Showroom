from rest_framework import serializers

from .models import (
    Enquiry,
    Favorite,
    NewsletterSubscriber,
    Offer,
    SiteSettings,
    TestDriveBooking,
    Vehicle,
)


class VehicleSerializer(serializers.ModelSerializer):
    priceInr = serializers.FloatField(source="price_inr")
    bodyType = serializers.CharField(source="body_type")
    fuelType = serializers.CharField(source="fuel_type")
    topSpeed = serializers.CharField(source="top_speed")
    groundClearance = serializers.CharField(source="ground_clearance")
    bootSpace = serializers.CharField(source="boot_space")
    safetyRating = serializers.CharField(source="safety_rating")
    heroImage = serializers.CharField(source="hero_image")
    isFeatured = serializers.BooleanField(source="is_featured")
    isNewArrival = serializers.BooleanField(source="is_new_arrival")
    isBestSeller = serializers.BooleanField(source="is_best_seller")
    isDemo = serializers.BooleanField(source="is_demo")
    stockStatus = serializers.CharField(source="stock_status")

    class Meta:
        model = Vehicle
        fields = [
            "id",
            "slug",
            "brand",
            "model",
            "variant",
            "year",
            "priceInr",
            "bodyType",
            "fuelType",
            "transmission",
            "mileage",
            "engine",
            "power",
            "torque",
            "acceleration",
            "topSpeed",
            "drivetrain",
            "seating",
            "groundClearance",
            "bootSpace",
            "safetyRating",
            "heroImage",
            "gallery",
            "colors",
            "features",
            "highlights",
            "description",
            "badge",
            "isFeatured",
            "isNewArrival",
            "isBestSeller",
            "isDemo",
            "stockStatus",
            "location",
        ]


class OfferSerializer(serializers.ModelSerializer):
    discountLabel = serializers.CharField(source="discount_label")
    validUntil = serializers.DateField(source="valid_until")
    applicableBrands = serializers.JSONField(source="applicable_brands")
    isActive = serializers.BooleanField(source="is_active")

    class Meta:
        model = Offer
        fields = [
            "id",
            "title",
            "subtitle",
            "description",
            "code",
            "discountLabel",
            "validUntil",
            "applicableBrands",
            "image",
            "terms",
            "isActive",
        ]


class FavoriteSerializer(serializers.ModelSerializer):
    vehicleId = serializers.CharField(source="vehicle_id")
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)

    class Meta:
        model = Favorite
        fields = ["id", "vehicleId", "createdAt"]
        read_only_fields = ["id", "createdAt"]


class TestDriveBookingSerializer(serializers.ModelSerializer):
    userId = serializers.CharField(source="user_id", read_only=True)
    vehicleId = serializers.CharField(source="vehicle_id", required=False, allow_blank=True, allow_null=True)
    vehicleName = serializers.CharField(source="vehicle_name")
    fullName = serializers.CharField(source="full_name")
    showroomLocation = serializers.CharField(source="showroom_location")
    preferredDate = serializers.DateField(source="preferred_date")
    preferredTime = serializers.CharField(source="preferred_time")
    selectedColor = serializers.CharField(source="selected_color", required=False, allow_blank=True, default="")
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)

    class Meta:
        model = TestDriveBooking
        fields = [
            "id",
            "userId",
            "vehicleId",
            "vehicleName",
            "fullName",
            "email",
            "phone",
            "showroomLocation",
            "preferredDate",
            "preferredTime",
            "selectedColor",
            "notes",
            "status",
            "createdAt",
        ]
        read_only_fields = ["id", "userId", "status", "createdAt"]

    def create(self, validated_data: dict):
        vehicle_id = validated_data.pop("vehicle_id", None)
        vehicle = Vehicle.objects.filter(pk=vehicle_id).first() if vehicle_id else None
        return TestDriveBooking.objects.create(vehicle=vehicle, **validated_data)


class EnquirySerializer(serializers.ModelSerializer):
    userId = serializers.CharField(source="user_id", read_only=True)
    vehicleId = serializers.CharField(source="vehicle_id", required=False, allow_blank=True, allow_null=True)
    vehicleName = serializers.CharField(source="vehicle_name", required=False, allow_blank=True, default="")
    enquiryType = serializers.CharField(source="enquiry_type", required=False, default="Vehicle")
    fullName = serializers.CharField(source="full_name")
    offerCode = serializers.CharField(source="offer_code", required=False, allow_blank=True, default="")
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)

    class Meta:
        model = Enquiry
        fields = [
            "id",
            "userId",
            "vehicleId",
            "vehicleName",
            "enquiryType",
            "fullName",
            "email",
            "phone",
            "city",
            "message",
            "offerCode",
            "status",
            "createdAt",
        ]
        read_only_fields = ["id", "userId", "status", "createdAt"]

    def create(self, validated_data: dict):
        vehicle_id = validated_data.pop("vehicle_id", None)
        vehicle = Vehicle.objects.filter(pk=vehicle_id).first() if vehicle_id else None
        return Enquiry.objects.create(vehicle=vehicle, **validated_data)


class NewsletterSubscriberSerializer(serializers.ModelSerializer):
    class Meta:
        model = NewsletterSubscriber
        fields = ["id", "email", "created_at"]
        read_only_fields = ["id", "created_at"]

    def validate_email(self, value: str) -> str:
        return value.strip().lower()


class SiteSettingsSerializer(serializers.ModelSerializer):
    cinematicEnabled = serializers.BooleanField(source="cinematic_enabled")
    cinematicDefault = serializers.BooleanField(source="cinematic_default")
    heroHeadline = serializers.CharField(source="hero_headline")
    accentColor = serializers.CharField(source="accent_color")
    updatedAt = serializers.DateTimeField(source="updated_at", read_only=True)

    class Meta:
        model = SiteSettings
        fields = [
            "cinematicEnabled",
            "cinematicDefault",
            "heroHeadline",
            "accentColor",
            "updatedAt",
        ]
