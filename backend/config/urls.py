from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path


def health_check(_request):
    return JsonResponse({"status": "ok", "service": "autovogue-django-api"})


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/health/", health_check, name="api-health"),
    path("api/v1/auth/", include("accounts.urls")),
    path("api/v1/", include("showroom.urls")),
]
