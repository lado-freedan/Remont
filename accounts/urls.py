from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .views import (
    UserProfileView,
    RegisterView,
    InternalChatMessageListCreateView,
    SuportTicketListCreateView,
    UserListCreateAdminView,
    UserDetailAdminView
)


urlpatterns = [
    path("token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("me/", UserProfileView.as_view(), name="user_profile"),
    path("register/", RegisterView.as_view(), name="register"),
    path("messages/", InternalChatMessageListCreateView.as_view(), name="internal_messages"),
    path("tickets/", SuportTicketListCreateView.as_view(), name="support_tickets"),
    path("users/", UserListCreateAdminView.as_view(), name="admin_user_list_create"),
    path("users/<int:pk>/", UserDetailAdminView.as_view(), name="admin_user_detail"),
]