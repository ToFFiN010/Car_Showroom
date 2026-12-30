from django.db.models import Q
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .filters import VehicleFilter
from .models import (
    Enquiry,
    Favorite,
    NewsletterSubscriber,
    Offer,
    SiteSettings,
    TestDriveBooking,
    Vehicle,
)
from .serializers import (
    EnquirySerializer,
    FavoriteSerializer,
    NewsletterSubscriberSerializer,
    OfferSerializer,
    SiteSettingsSerializer,
    TestDriveBookingSerializer,
    VehicleSerializer,
)


class VehicleListView(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    queryset = Vehicle.objects.all()
    serializer_class = VehicleSerializer
    filterset_class = VehicleFilter
    search_fields = ["brand", "model", "variant", "body_type", "fuel_type", "description"]
    ordering_fields = ["price_inr", "year", "brand", "is_featured"]
    ordering = ["-is_featured", "-year", "brand", "model"]


class VehicleDetailView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, _request, slug_or_id: str):
        vehicle = Vehicle.objects.filter(Q(slug=slug_or_id) | Q(id=slug_or_id)).first()
        if not vehicle:
            return Response({"detail": "Vehicle not found."}, status=status.HTTP_404_NOT_FOUND)
        return Response(VehicleSerializer(vehicle).data, status=status.HTTP_200_OK)


class OfferListView(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    queryset = Offer.objects.filter(is_active=True)
    serializer_class = OfferSerializer


class FavoriteListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        favorites = Favorite.objects.filter(user=request.user)
        return Response(FavoriteSerializer(favorites, many=True).data, status=status.HTTP_200_OK)

    def post(self, request):
        vehicle_id = request.data.get("vehicleId") or request.data.get("vehicle_id")
        if not vehicle_id:
            return Response({"detail": "vehicleId is required."}, status=status.HTTP_400_BAD_REQUEST)
        vehicle = Vehicle.objects.filter(pk=vehicle_id).first()
        if not vehicle:
            return Response({"detail": "Vehicle not found."}, status=status.HTTP_404_NOT_FOUND)
        fav, _ = Favorite.objects.get_or_create(user=request.user, vehicle=vehicle)
        return Response(FavoriteSerializer(fav).data, status=status.HTTP_201_CREATED)


class FavoriteDeleteView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, vehicle_id: str):
        Favorite.objects.filter(user=request.user, vehicle_id=vehicle_id).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class TestDriveListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = TestDriveBookingSerializer

    def get_queryset(self):
        return TestDriveBooking.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user, status="Pending")


class TestDriveCancelView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk: str):
        booking = TestDriveBooking.objects.filter(pk=pk, user=request.user).first()
        if not booking:
            return Response({"detail": "Booking not found."}, status=status.HTTP_404_NOT_FOUND)
        booking.status = "Cancelled"
        booking.save(update_fields=["status"])
        return Response(TestDriveBookingSerializer(booking).data, status=status.HTTP_200_OK)


class EnquiryListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = EnquirySerializer

    def get_queryset(self):
        return Enquiry.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user, status="Received")


class NewsletterSubscribeView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        email = str(request.data.get("email", "")).strip().lower()
        if NewsletterSubscriber.objects.filter(email=email).exists():
            return Response(
                {"detail": "You are already subscribed to AutoVogue private dispatches."},
                status=status.HTTP_409_CONFLICT,
            )
        serializer = NewsletterSubscriberSerializer(data={"email": email})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class SiteSettingsView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, _request):
        settings_obj = SiteSettings.get_solo()
        return Response(SiteSettingsSerializer(settings_obj).data, status=status.HTTP_200_OK)
