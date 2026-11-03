from django.urls import path

from .views import (
    ExportProjectMaterialsExcelView,
    ProjectMaterialSwapView,
    ProjectReviewListCreateView,
    ProjectListCreateView,
    ProjectDetailView,
    ProjectMediaListCreateView,
    ProjectStatusUpdateView,
    ProjectMessageListCreateView,
    ProjectMaterialItemDetailView,
    MaterialCatalogListView
)


urlpatterns = [
    path("", ProjectListCreateView.as_view(), name="project_list_create"),
    path("<int:pk>/", ProjectDetailView.as_view(), name="project_detail"),
    path("<int:project_id>/export-excel/", ExportProjectMaterialsExcelView.as_view(), name="project-export-excel"),
    path("<int:project_id>/swap-material/", ProjectMaterialSwapView.as_view(), name="project-swap-material"),
    path("reviews/", ProjectReviewListCreateView.as_view(), name="project_reviews"),
    path("<int:project_id>/media/", ProjectMediaListCreateView.as_view(), name="project_media"),
    path("<int:project_id>/status/", ProjectStatusUpdateView.as_view(), name="project_status_update"),
    path("<int:project_id>/messages/", ProjectMessageListCreateView.as_view(), name="project_messages"),
    path("materials/<int:pk>/", ProjectMaterialItemDetailView.as_view(), name="material_detail"),
    path("materials/catalog/", MaterialCatalogListView.as_view(), name="material_catalog_list"),
]