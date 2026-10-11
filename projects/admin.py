from django.contrib import admin

from .models import Project, ProjectMaterialItem


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ("client_name", "designer", "ceiling", "flooring", "created_at")
    list_filter = ("designer", "ceiling", "flooring")
    search_fields = ("client_name", "comments")

@admin.register(ProjectMaterialItem)
class ProjectMaterialItemAsmin(admin.ModelAdmin):
    list_display = ("project", "store_name", "material_name", "unit_price", "quantity", "total_price")
    