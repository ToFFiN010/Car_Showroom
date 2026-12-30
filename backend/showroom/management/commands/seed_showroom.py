import json
from datetime import date
from pathlib import Path

from django.core.management.base import BaseCommand

from showroom.models import Offer, Vehicle


class Command(BaseCommand):
    help = "Idempotently seed all AutoVogue demo vehicles (112) and seasonal offers (4)."

    def handle(self, *args, **options):
        data_path = Path(__file__).resolve().parents[2] / "data" / "seed_data.json"
        if not data_path.exists():
            self.stderr.write(self.style.ERROR(f"Seed file not found: {data_path}"))
            return

        payload = json.loads(data_path.read_text(encoding="utf-8"))
        vehicles = payload.get("vehicles", [])
        offers = payload.get("offers", [])

        v_created = 0
        for item in vehicles:
            _, created = Vehicle.objects.update_or_create(
                id=item["id"],
                defaults={
                    "slug": item["slug"],
                    "brand": item["brand"],
                    "model": item["model"],
                    "variant": item.get("variant", ""),
                    "year": item["year"],
                    "price_inr": item["priceInr"],
                    "body_type": item["bodyType"],
                    "fuel_type": item["fuelType"],
                    "transmission": item["transmission"],
                    "mileage": item["mileage"],
                    "engine": item["engine"],
                    "power": item["power"],
                    "torque": item["torque"],
                    "acceleration": item["acceleration"],
                    "top_speed": item["topSpeed"],
                    "drivetrain": item["drivetrain"],
                    "seating": item.get("seating", 5),
                    "ground_clearance": item.get("groundClearance", ""),
                    "boot_space": item.get("bootSpace", ""),
                    "safety_rating": item.get("safetyRating", "5 Star"),
                    "hero_image": item["heroImage"],
                    "gallery": item.get("gallery", []),
                    "colors": item.get("colors", []),
                    "features": item.get("features", []),
                    "highlights": item.get("highlights", []),
                    "description": item["description"],
                    "badge": item.get("badge"),
                    "is_featured": bool(item.get("isFeatured", False)),
                    "is_new_arrival": bool(item.get("isNewArrival", False)),
                    "is_best_seller": bool(item.get("isBestSeller", False)),
                    "is_demo": bool(item.get("isDemo", True)),
                    "stock_status": item.get("stockStatus", "Available"),
                    "location": item.get("location", "Mumbai Flagship"),
                },
            )
            if created:
                v_created += 1

        o_created = 0
        for item in offers:
            _, created = Offer.objects.update_or_create(
                id=item["id"],
                defaults={
                    "title": item["title"],
                    "subtitle": item["subtitle"],
                    "description": item["description"],
                    "code": item["code"],
                    "discount_label": item["discountLabel"],
                    "valid_until": date.fromisoformat(item["validUntil"]),
                    "applicable_brands": item.get("applicableBrands", []),
                    "image": item["image"],
                    "terms": item.get("terms", ""),
                    "is_active": bool(item.get("isActive", True)),
                },
            )
            if created:
                o_created += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Seeded {len(vehicles)} vehicles ({v_created} created) and {len(offers)} offers ({o_created} created)."
            )
        )
