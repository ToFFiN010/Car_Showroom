import django_filters

from .models import Vehicle


class VehicleFilter(django_filters.FilterSet):
    brand = django_filters.CharFilter(field_name="brand", lookup_expr="iexact")
    fuel_type = django_filters.CharFilter(field_name="fuel_type", lookup_expr="iexact")
    transmission = django_filters.CharFilter(field_name="transmission", lookup_expr="iexact")
    body_type = django_filters.CharFilter(field_name="body_type", lookup_expr="iexact")
    year = django_filters.NumberFilter(field_name="year")
    min_price = django_filters.NumberFilter(field_name="price_inr", lookup_expr="gte")
    max_price = django_filters.NumberFilter(field_name="price_inr", lookup_expr="lte")
    is_featured = django_filters.BooleanFilter(field_name="is_featured")
    is_new_arrival = django_filters.BooleanFilter(field_name="is_new_arrival")
    is_best_seller = django_filters.BooleanFilter(field_name="is_best_seller")

    class Meta:
        model = Vehicle
        fields = [
            "brand",
            "fuel_type",
            "transmission",
            "body_type",
            "year",
            "min_price",
            "max_price",
            "is_featured",
            "is_new_arrival",
            "is_best_seller",
        ]
