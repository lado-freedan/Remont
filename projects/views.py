import openpyxl

from django.http import HttpResponse
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, generics, permissions
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.exceptions import PermissionDenied
from django.shortcuts import get_object_or_404

from .models import Project, ProjectMaterialItem, ProjectReview, ProjectMedia, ProjectMessage
from .serializers import (
    MaterialSwapSerializer,
    ProjectMaterialItemSerializer,
    ProjectReviewSerializer,
    ProjectSerializer,
    ProjectMediaSerializer,
    ProjectMessageSerializer
)


class IsOwnerOrReadOnlyForProject(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True

        if request.method == "DELETE":
            return request.user.is_superuser or request.user.role =="OWNER"

        return request.user.is_superuser or request.user.role == "OWNER" or obj.designer == request.user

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
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrReadOnlyForProject]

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
            quantity = float(item.quantity or 0)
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


class ProjectMediaListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def get(self, request, project_id):
        project = get_object_or_404(Project, id=project_id)

        if not (request.user.is_superuser or request.user.role == "OWNER" or project.designer == request.user):
            return Response({"detail": "Access denied."}, status=status.HTTP_403_FORBIDDEN)

        media = ProjectMedia.objects.filter(project=project)
        serializer = ProjectMediaSerializer(media, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request, project_id):
        project = get_object_or_404(Project, id=project_id)
        if not (request.user.is_superuser or request.user.role == "OWNER" or project.designer == request.user):
            return Response({"detail": "Access denied."}, status=status.HTTP_403_FORBIDDEN)

        serializer = ProjectMediaSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(project=project, uploaded_by=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ProjectStatusUpdateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, project_id):
        if not (request.user.is_superuser or request.user.role == "OWNER"):
            return Response({"detail": "Only owners can change project status."}, status=status.HTTP_403_FORBIDDEN)

        project = get_object_or_404(Project, id=project_id)
        new_status = request.data.get("status")

        if not new_status:
            return Response({"status": ["This field is required."]}, status=status.HTTP_400_BAD_REQUEST)

        project.status = new_status
        project.save()
        return Response(ProjectSerializer(project).data, status=status.HTTP_200_OK)


class InternalChatListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        messages = ProjectMessage.objects.all()
        serializer = ProjectMessageSerializer(messages, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        serializer = ProjectMessageSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(sender=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ProjectMaterialItemDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ProjectMaterialItemSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_superuser or user.role == 'OWNER':
            return ProjectMaterialItem.objects.all()
        return ProjectMaterialItem.objects.filter(project__designer=user)


class MaterialCatalogListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        items = ProjectMaterialItem.objects.all().order_by("-id")
        serializer = ProjectMaterialItemSerializer(items, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class ProjectMaterialListCreateView(generics.ListCreateAPIView):
    queryset = ProjectMaterialItem.objects.all()
    serializer_class = ProjectMaterialItemSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        project_id = self.request.query_params.get("project")
        
        queryset = ProjectMaterialItem.objects.all()
        if project_id:
            queryset = queryset.filter(project_id=project_id)
            
        if user.is_superuser or user.role == "OWNER":
            return queryset
        return queryset.filter(project__designer=user)