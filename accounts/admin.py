from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import User, InternalChatMessage, SupportTicket


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ("Role Info", {"fields": ("role",)}),
    )
    list_display = ("username", "email", "first_name", "last_name", "role", "is_staff")
    list_filter = ("role", "is_staff", "is_superuser")


@admin.register(SupportTicket)
class SupportTicketAdmin(admin.ModelAdmin):
    list_display = ("subject", "user", "status", "created_at")
    list_filter = ("status", "created_at")
    search_fields = ("subject", "description")


@admin.register(InternalChatMessage)
class InternalChatMessageAdmin(admin.ModelAdmin):
    list_display = ("sender", "receiver", "message", "is_read", "created_at")
    list_filter = ("created_at", "sender")
    search_fields = ("message",)