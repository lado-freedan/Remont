import openpyxl

from django.http import HttpResponse
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404

from .models import Project


class ExportProjectMaterialsExcelView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, project_id):
        project = get_object_or_404(Project, id=project_id)

        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = f"Project {project.id} Materials"

        headers = project.materials_item.all()
        total_project_cost = 0

        for idx, item in enumerate(item, 1):
            total_price = item.unit_price * item.quantity
            total_project_cost += total_price
            ws.append([
                idx,
                item.name,
                item.store_name or "N/A",
                float(item.unit_price),
                item.quantity,
                float(total_price)
            ])

            ws.append([])
            ws.append(["", "", "", "", "Grand Total:", float(total_project_cost)])
            response = HttpResponse(
                contnt_type="application/vnd.openxmlformats_officedocument.spreadsheetml.sheet"
            )
            response["Content-Disposition"] = f'attachment; filename="Project_{project.id}_Materials.xlsx"'
            wb.save(response)

            return response