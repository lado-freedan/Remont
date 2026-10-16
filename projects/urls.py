from django.urls import path

from .views import ExportProjectMaterialsExcelView, ProjectMaterialSwapView


urlpatterns = [
    path("<int:project_id>/export-excel/", ExportProjectMaterialsExcelView.as_view(), name="project-export-excel"),
    path("<int:project_id>/swap-material/", ProjectMaterialSwapView.as_view(), name="project-swap-material"),
]