from datetime import date, timedelta

from django.contrib import admin
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.test import RequestFactory
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Offer, SiteSettings, Vehicle

User = get_user_model()


class ShowroomApiTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="buyer@autovogue.test",
            email="buyer@autovogue.test",
            password="BuyerPassword#2026",
            first_name="Ananya",
        )
        self.other = User.objects.create_user(
            username="other@autovogue.test",
            email="other@autovogue.test",
            password="OtherPassword#2026",
        )
        self.vehicle = Vehicle.objects.create(
            id="av-test-911",
            slug="porsche-911-test",
            brand="Porsche",
            model="911 Carrera GTS",
            variant="Coupe",
            year=2026,
            price_inr=19900000,
            body_type="Coupe",
            fuel_type="Hybrid",
            transmission="Dual-Clutch",
            mileage="10.6 km/l",
            engine="3.6L Flat-6",
            power="534 bhp",
            torque="610 Nm",
            acceleration="3.0 s",
            top_speed="312 km/h",
            drivetrain="RWD",
            seating=4,
            hero_image="/images/porsche-911-gts.jpg",
            description="Test 911 GTS",
            is_featured=True,
            is_new_arrival=True,
        )
        self.offer = Offer.objects.create(
            id="offer-test-ev",
            title="Test EV Offer",
            subtitle="Complimentary Wallbox",
            description="Demo",
            code="AV-TEST",
            discount_label="Worth ₹2 Lakh",
            valid_until=date.today() + timedelta(days=30),
            image="/images/audi-rs-etron-gt.jpg",
        )

    def _auth_as(self, email: str, password: str):
        res = self.client.post(
            "/api/v1/auth/login/",
            {"email": email, "password": password},
            format="json",
        )
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {res.data['access']}")

    def test_public_vehicle_and_offer_endpoints(self):
        # Health
        self.assertEqual(self.client.get("/api/v1/health/").status_code, status.HTTP_200_OK)

        # List + filter
        res = self.client.get("/api/v1/vehicles/?brand=Porsche&fuel_type=Hybrid")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res.data), 1)
        self.assertEqual(res.data[0]["priceInr"], 19900000.0)

        # Filter mismatch returns empty
        miss = self.client.get("/api/v1/vehicles/?brand=Tata")
        self.assertEqual(len(miss.data), 0)

        # Detail by slug
        detail = self.client.get("/api/v1/vehicles/porsche-911-test/")
        self.assertEqual(detail.status_code, status.HTTP_200_OK)
        self.assertEqual(detail.data["brand"], "Porsche")

        # 404 for unknown slug
        self.assertEqual(self.client.get("/api/v1/vehicles/does-not-exist/").status_code, status.HTTP_404_NOT_FOUND)

        # Offers
        offers = self.client.get("/api/v1/offers/")
        self.assertEqual(offers.status_code, status.HTTP_200_OK)
        self.assertEqual(len(offers.data), 1)

    def test_favorites_bookings_and_enquiries_require_auth_and_isolate_users(self):
        self.assertEqual(self.client.get("/api/v1/favorites/").status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(self.client.get("/api/v1/test-drives/").status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(self.client.get("/api/v1/enquiries/").status_code, status.HTTP_401_UNAUTHORIZED)

        self._auth_as("buyer@autovogue.test", "BuyerPassword#2026")

        # Favorites add/list/delete
        add_fav = self.client.post("/api/v1/favorites/", {"vehicleId": self.vehicle.id}, format="json")
        self.assertEqual(add_fav.status_code, status.HTTP_201_CREATED)
        self.assertEqual(len(self.client.get("/api/v1/favorites/").data), 1)

        # Test drive booking + cancel
        booking = self.client.post(
            "/api/v1/test-drives/",
            {
                "vehicleId": self.vehicle.id,
                "vehicleName": "Porsche 911 Carrera GTS",
                "fullName": "Ananya",
                "email": "buyer@autovogue.test",
                "phone": "+91 98200 22222",
                "showroomLocation": "AutoVogue Worli Flagship",
                "preferredDate": str(date.today() + timedelta(days=3)),
                "preferredTime": "02:00 PM",
                "selectedColor": "Carmine Red",
            },
            format="json",
        )
        self.assertEqual(booking.status_code, status.HTTP_201_CREATED)
        booking_id = booking.data["id"]

        # Enquiry
        enq = self.client.post(
            "/api/v1/enquiries/",
            {
                "vehicleId": self.vehicle.id,
                "vehicleName": "Porsche 911 Carrera GTS",
                "enquiryType": "Vehicle",
                "fullName": "Ananya",
                "email": "buyer@autovogue.test",
                "phone": "+91 98200 22222",
                "city": "Mumbai",
                "message": "Please share the on-road price and allocation window.",
            },
            format="json",
        )
        self.assertEqual(enq.status_code, status.HTTP_201_CREATED)

        # Cross-user isolation: another user cannot see or cancel buyer's booking/enquiry
        self._auth_as("other@autovogue.test", "OtherPassword#2026")
        self.assertEqual(len(self.client.get("/api/v1/test-drives/").data), 0)
        self.assertEqual(len(self.client.get("/api/v1/enquiries/").data), 0)
        self.assertEqual(
            self.client.patch(f"/api/v1/test-drives/{booking_id}/cancel/").status_code,
            status.HTTP_404_NOT_FOUND,
        )

        # Buyer cancels own booking and removes favorite
        self._auth_as("buyer@autovogue.test", "BuyerPassword#2026")
        cancel = self.client.patch(f"/api/v1/test-drives/{booking_id}/cancel/")
        self.assertEqual(cancel.status_code, status.HTTP_200_OK)
        self.assertEqual(cancel.data["status"], "Cancelled")
        self.assertEqual(
            self.client.delete(f"/api/v1/favorites/{self.vehicle.id}/").status_code,
            status.HTTP_204_NO_CONTENT,
        )

    def test_newsletter_signup_and_duplicate_check(self):
        first = self.client.post("/api/v1/newsletter/", {"email": "vip@autovogue.test"}, format="json")
        self.assertEqual(first.status_code, status.HTTP_201_CREATED)
        dup = self.client.post("/api/v1/newsletter/", {"email": "vip@autovogue.test"}, format="json")
        self.assertEqual(dup.status_code, status.HTTP_409_CONFLICT)

    def test_site_settings_endpoint_and_singleton_enforcement(self):
        # Public GET returns defaults even before admin creates the record
        res = self.client.get("/api/v1/site-settings/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data["cinematicEnabled"], True)
        self.assertEqual(res.data["cinematicDefault"], False)
        self.assertEqual(res.data["heroHeadline"], "Drive the Future.")
        self.assertEqual(res.data["accentColor"], "#dc2626")
        self.assertIn("updatedAt", res.data)

        # Updating the single record reflects immediately on GET
        solo = SiteSettings.get_solo()
        solo.cinematic_default = True
        solo.hero_headline = "Own the Night."
        solo.accent_color = "#e11d48"
        solo.save()

        updated = self.client.get("/api/v1/site-settings/")
        self.assertEqual(updated.status_code, status.HTTP_200_OK)
        self.assertEqual(updated.data["cinematicDefault"], True)
        self.assertEqual(updated.data["heroHeadline"], "Own the Night.")
        self.assertEqual(updated.data["accentColor"], "#e11d48")

        # Read-only endpoint rejects writes
        self.assertEqual(
            self.client.post("/api/v1/site-settings/", {"heroHeadline": "Hack"}, format="json").status_code,
            status.HTTP_405_METHOD_NOT_ALLOWED,
        )
        self.assertEqual(
            self.client.patch("/api/v1/site-settings/", {"heroHeadline": "Hack"}, format="json").status_code,
            status.HTTP_405_METHOD_NOT_ALLOWED,
        )
        self.assertEqual(
            self.client.delete("/api/v1/site-settings/").status_code,
            status.HTTP_405_METHOD_NOT_ALLOWED,
        )

        # Singleton enforcement on model
        with self.assertRaises(ValidationError):
            SiteSettings.objects.create(hero_headline="Duplicate")
        with self.assertRaises(ValidationError):
            SiteSettings(pk=2, hero_headline="Second PK").save()
        with self.assertRaises(ValidationError):
            solo.accent_color = "red"
            solo.save()
        self.assertEqual(SiteSettings.objects.count(), 1)

        # Admin restrictions: cannot add second record or delete the singleton
        model_admin = admin.site._registry[SiteSettings]
        request = RequestFactory().get("/admin/")
        self.assertFalse(model_admin.has_add_permission(request))
        self.assertFalse(model_admin.has_delete_permission(request, solo))
