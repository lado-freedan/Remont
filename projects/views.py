import openpyxl
import io
import os
import re

from urllib.parse import quote
from django.conf import settings
from django.http import HttpResponse
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, generics, permissions
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.exceptions import PermissionDenied
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.utils.text import slugify
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
from openpyxl.drawing.image import Image as ExcelImage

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

        project_name = (
            getattr(project, "name", None)
            or getattr(project, "title", None)
            or f"Project {project.id}"
        )
        company_name = getattr(settings, "EXPORT_COMPANY_NAME", "")

        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = re.sub(r'[\[\]:*?/\\]', "", project_name)[:31] or "Materials"

        # ---------- استایل‌ها ----------
        header_font = Font(bold=True, color="FFFFFF", size=11)
        header_fill = PatternFill("solid", fgColor="1F4E78")
        total_font = Font(bold=True, size=12)
        total_fill = PatternFill("solid", fgColor="DDEBF7")
        thin = Side(style="thin", color="BFBFBF")
        border = Border(left=thin, right=thin, top=thin, bottom=thin)
        center = Alignment(horizontal="center", vertical="center")
        right = Alignment(horizontal="right")
        num_fmt = "#,##0.00"

        # ---------- لوگو (اختیاری) ----------
        logo_path = getattr(settings, "EXPORT_LOGO_PATH", None)
        if logo_path:
            try:
                from openpyxl.drawing.image import Image as XLImage
                img = XLImage(str(logo_path))
                ratio = img.width / img.height
                img.height = 80
                img.width = 80 * ratio
                ws.add_image(img, "A1")
            except Exception:
                pass

        # ---------- بالای فایل ----------
        left_mid = Alignment(horizontal="left", vertical="center", indent=1)
        ws.merge_cells("C1:F1")
        ws["C1"] = company_name
        ws["C1"].font = Font(bold=True, size=16, color="1F4E78")
        ws["C1"].alignment = left_mid
        ws.merge_cells("C2:F2")
        ws["C2"] = f"Materials List - {project.client_name}"
        ws["C2"].font = Font(bold=True, size=12)
        ws["C2"].alignment = left_mid
        ws.merge_cells("C3:F3")
        ws["C3"] = f"Exported: {timezone.localtime().strftime('%Y-%m-%d %H:%M')}"
        ws["C3"].font = Font(italic=True, color="595959")
        ws["C2"].alignment = left_mid

        for r in (1, 2, 3):
            ws.row_dimensions[r].height = 22
        ws.row_dimensions[4].height = 10

        line = Side(style="medium", color="1F4E78")
        for col in range(1, 7):
            ws.cell(row=3, column=col).border = Border(bottom=line)

        # ---------- هدر جدول ----------
        header_row = 5
        headers = ["#", "Material Name", "Store", "Quantity", "Unit Price", "Total Price"]
        for col, title in enumerate(headers, 1):
            cell = ws.cell(row=header_row, column=col, value=title)
            cell.font = header_font
            cell.fill = header_fill
            cell.alignment = center
            cell.border = border
        ws.row_dimensions[header_row].height = 22

        # ---------- داده‌ها ----------
        items = list(ProjectMaterialItem.objects.filter(project=project))
        row = header_row + 1
        first_data_row = row

        for idx, item in enumerate(items, 1):
            ws.cell(row=row, column=1, value=idx)
            ws.cell(row=row, column=2, value=item.material_name or "N/A")
            ws.cell(row=row, column=3, value=item.store_name or "N/A")
            ws.cell(row=row, column=4, value=float(item.quantity or 0))
            ws.cell(row=row, column=5, value=float(item.unit_price or 0))
            ws.cell(row=row, column=6, value=f"=D{row}*E{row}")

            for col in range(1, 7):
                cell = ws.cell(row=row, column=col)
                cell.border = border
                if col in (1, 4):
                    cell.alignment = center
                if col in (5, 6):
                    cell.number_format = num_fmt
                    cell.alignment = right
            row += 1

        last_data_row = row - 1

        # ---------- جمع کل ----------
        total_row = row + 1
        ws.cell(row=total_row, column=5, value="Grand Total:")
        ws.cell(
            row=total_row, column=6,
            value=f"=SUM(F{first_data_row}:F{last_data_row})" if items else 0,
        )
        for col in (5, 6):
            cell = ws.cell(row=total_row, column=col)
            cell.font = total_font
            cell.fill = total_fill
            cell.border = border
            cell.alignment = right
        ws.cell(row=total_row, column=6).number_format = num_fmt

        # ---------- ظاهر و چاپ ----------
        for letter, w in {"A": 8, "B": 28, "C": 22, "D": 12, "E": 18, "F": 20}.items():
            ws.column_dimensions[letter].width = w
        ws.freeze_panes = ws.cell(row=header_row + 1, column=1)
        if items:
            ws.auto_filter.ref = f"A{header_row}:F{last_data_row}"
        ws.page_setup.orientation = "landscape"
        ws.page_setup.fitToWidth = 1
        ws.page_setup.fitToHeight = 0
        ws.sheet_properties.pageSetUpPr.fitToPage = True

        # ---------- خروجی ----------
        excel_file = io.BytesIO()
        wb.save(excel_file)
        excel_file.seek(0)

        safe_name = slugify(project_name) or f"project-{project.id}"
        filename = f"{safe_name}_materials_{timezone.localdate()}.xlsx"

        response = HttpResponse(
            excel_file.read(),
            content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        )
        response["Content-Disposition"] = (
            f"attachment; filename=\"{filename}\"; filename*=UTF-8''{quote(filename)}"
        )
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