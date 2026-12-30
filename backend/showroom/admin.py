from django.contrib import admin

from .models import Enquiry, Favorite, NewsletterSubscriber, Offer, TestDriveBooking, Vehicle


@admin.register(Vehicle)
class VehicleAdmin(admin.ModelAdmin):
    list_display = ("brand", "model", "year", "price_inr", "fuel_type", "stock_status", "is_featured")
    list_filter = ("brand", "fuel_type", "transmission", "year", "stock_status", "is_featured")
    search_fields = ("brand", "model", "variant", "slug")


@admin.register(Offer)
class OfferAdmin(admin.ModelAdmin):
    list_display = ("title", "code", "discount_label", "valid_until", "is_active")
    list_filter = ("is_active",)


@admin.register(Favorite)
class FavoriteAdmin(admin.ModelAdmin):
    list_display = ("user", "vehicle", "created_at")


@admin.register(TestDriveBooking)
class TestDriveBookingAdmin(admin.ModelAdmin):
    list_display = ("vehicle_name", "full_name", "showroom_location", "preferred_date", "preferred_time", "status")
    list_filter = ("status", "showroom_location")
    search_fields = ("vehicle_name", "full_name", "email", "phone")


@admin.register(Enquiry)
class EnquiryAdmin(admin.ModelAdmin):
    list_display = ("enquiry_type", "vehicle_name", "full_name", "city", "status", "created_at")
    list_filter = ("enquiry_type", "status")
    search_fields = ("full_name", "email", "vehicle_name", "offer_code")


@admin.register(NewsletterSubscriber)
class NewsletterSubscriberAdmin(admin.ModelAdmin):
    list_display = ("email", "created_at")
