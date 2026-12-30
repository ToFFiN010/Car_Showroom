from django.urls import path

from .views import (
    EnquiryListCreateView,
    FavoriteDeleteView,
    FavoriteListCreateView,
    NewsletterSubscribeView,
    OfferListView,
    SiteSettingsView,
    TestDriveCancelView,
    TestDriveListCreateView,
    VehicleDetailView,
    VehicleListView,
)

urlpatterns = [
    path("vehicles/", VehicleListView.as_view(), name="vehicle-list"),
    path("vehicles/<str:slug_or_id>/", VehicleDetailView.as_view(), name="vehicle-detail"),
    path("offers/", OfferListView.as_view(), name="offer-list"),
    path("favorites/", FavoriteListCreateView.as_view(), name="favorite-list-create"),
    path("favorites/<str:vehicle_id>/", FavoriteDeleteView.as_view(), name="favorite-delete"),
    path("test-drives/", TestDriveListCreateView.as_view(), name="test-drive-list-create"),
    path("test-drives/<uuid:pk>/cancel/", TestDriveCancelView.as_view(), name="test-drive-cancel"),
    path("enquiries/", EnquiryListCreateView.as_view(), name="enquiry-list-create"),
    path("newsletter/", NewsletterSubscribeView.as_view(), name="newsletter-subscribe"),
    path("site-settings/", SiteSettingsView.as_view(), name="site-settings"),
]
