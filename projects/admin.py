from django.contrib import admin

from .models import Project, ProjectMaterialItem, ProjectReview, ProjectMedia


class ProjectReviewInline(admin.TabularInline):
    model = ProjectReview
    extra = 1


class ProjectMaterialItemInline(admin.TabularInline):
    model = ProjectMaterialItem
    extra = 1


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ("client_name", "designer", "status", "ceiling", "flooring", "created_at")
    list_filter = ("status", "designer", "ceiling", "flooring")
    search_fields = ("client_name", "comments")
    inlines = [ProjectReviewInline, ProjectMaterialItemInline]


@admin.register(ProjectReview)
class ProjectReviewAdmin(admin.ModelAdmin):
    list_display = ("project", "reviewer", "approved", "created_at")

@admin.register(ProjectMaterialItem)
class ProjectMaterialItemAsmin(admin.ModelAdmin):
    list_display = ("project", "store_name", "material_name", "unit_price", "quantity", "total_price")

@admin.register(ProjectMedia)
class ProjectMediaAdmin(admin.ModelAdmin):
    list_display = ("id", "project", "title", "media_type", "uploaded_by", "created_at")
    list_filter = ("media_type", "created_at")
    search_fields = ("title", "project__client_name")    