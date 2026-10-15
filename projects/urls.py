from django.urls import path

from .views import ExportProjectMaterialsExcelView


urlpatterns = [
    path("<int:project_id>/export-excel/", ExportProjectMaterialsExcelView.as_view(), name="project-export-excel"),
]