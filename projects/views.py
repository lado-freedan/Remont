import openpyxl

from django.http import HttpResponse
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, generics, permissions
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404

from .models import Project, ProjectMaterialItem, ProjectReview
from .serializers import MaterialSwapSerializer, ProjectMaterialItemSerializer, ProjectReviewSerializer, ProjectSerializer


class ProjectListCreateView(generics.ListCreateAPIView):
    serializer_class = ProjectSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if user.is_superuser or user.role == "OWNER":
            return Project.objects.all()
        return Project.objects.filter(designer=user)

    def perform_create(self, serializer):
        designer = serializer.validated_data.get("designer")
        if not designer:
            serializer.save(designer=self.request.user)
        else:
            serializer.save()


class ProjectDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ProjectSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_superuser or user.role == "OWNER":
            return Project.objects.all()
        return Project.objects.filter(designer=user)


class ProjectMaterialSwapView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, project_id):
        project = get_object_or_404(Project, id=project_id)
        serializer = MaterialSwapSerializer(data=request.data)
        
        if serializer.is_valid():
            data = serializer.validated_data
            item_id = data.get('material_item_id')

            material_name = data.get("material_name") or data.get("name", "")
            store_name = data.get("store_name", "")
            unit_price = data.get("unit_price", 0)
            quantity = data.get("quantity", 1)
            product_url = data.get("product_url", "")
            image_url = data.get("image_url", "")

            if item_id:
                material_item = get_object_or_404(ProjectMaterialItem, id=item_id, project=project)
                material_item.material_name = material_name
                material_item.store_name = store_name
                material_item.unit_price = unit_price
                material_item.quantity = quantity
                material_item.product_url = product_url
                material_item.image_url = image_url
                material_item.save()
            else:
                material_item = ProjectMaterialItem.objects.create(
                    project=project,
                    material_name=material_name,
                    store_name=store_name,
                    unit_price=unit_price,
                    quantity=quantity,
                    product_url=product_url,
                    image_url=image_url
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

        ws.append(["#", "Material Name", "Store", "Unit Price (GEL)", "Quantity", "Total Price (GEL)"])

        items = ProjectMaterialItem.objects.filter(project=project)
        total_project_cost = 0

        for idx, item in enumerate(items, 1):
            unit_price = float(item.unit_price or 0)
            quantity = item.quantity = 0
            total_price = unit_price * quantity
            total_project_cost += total_price

            ws.append([
                idx,
                item.material_name or "N/A",
                item.store_name or "N/A",
                unit_price,
                quantity,
                total_price
            ])

            ws.append([])
            ws.append(["", "", "", "", "Grand Total:", float(total_project_cost)])
            response = HttpResponse(
                content_type="application/vnd.openxmlformats_officedocument.spreadsheetml.sheet"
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