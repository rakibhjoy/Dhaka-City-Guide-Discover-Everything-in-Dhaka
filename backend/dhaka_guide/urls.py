from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path


def api_root_status(request):
    return JsonResponse(
        {
            "project": "Dhaka City Guide API",
            "status": "running",
            "frontend_url": "http://127.0.0.1:5173/",
            "api_root": "/api/",
            "homepage_endpoint": "/api/homepage/",
            "smart_search_endpoint": "/api/search/?q=furniture",
            "django_admin": "/django-admin/",
        }
    )


urlpatterns = [
    path("", api_root_status, name="root-status"),
    path("django-admin/", admin.site.urls),
    path("api/", include("directory.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

