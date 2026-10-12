from django.urls import path

from .views import MaterialSearchAPIView


urlpatterns = [
    path("search/", MaterialSearchAPIView.as_view(), name="material-search"),
]