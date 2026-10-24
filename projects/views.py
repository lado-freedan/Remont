import openpyxl

from django.http import HttpResponse
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, generics, permissions
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404

from .models import Project, ProjectMaterialItem, ProjectReview
from .serializers import MaterialSwapSerializer, ProjectMaterialItemSerializer, ProjectReviewSerializer


class ProjectMaterialSwapView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, project_id):
        project = get_object_or_404(Project, id=project_id)
        serializer = MaterialSwapSerializer(data=request.data)
        
        if serializer.is_valid():
            data = serializer.validated_data
            item_id = data.get('material_item_id')

            if item_id:
                material_item = get_object_or_404(ProjectMaterialItem, id=item_id, project=project)
                material_item.name = data['name']
                material_item.store_name = data['store_name']
                material_item.unit_price = data['unit_price']
                material_item.quantity = data.get('quantity', material_item.quantity)
                material_item.product_url = data.get('product_url', '')
                material_item.image_url = data.get('image_url', '')
                material_item.save()
            else:
                material_item = ProjectMaterialItem.objects.create(
                    project=project,
                    name=data['name'],
                    store_name=data['store_name'],
                    unit_price=data['unit_price'],
                    quantity=data['quantity'],
                    product_url=data.get('product_url', ''),
                    image_url=data.get('image_url', '')
                )

            return Response(ProjectMaterialItemSerializer(material_item).data, status=status.HTTP_200_OK)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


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


class ProjectReviewListCreateView(generics.ListCreateAPIView):
    serializer_class = ProjectReviewSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        project_id = self.request.query_params.get("project")
        if project_id:
            return ProjectReview.objects.filter(project_id=project_id)
        return ProjectReview.objects.all()

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)