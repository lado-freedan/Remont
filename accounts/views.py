from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth import get_user_model

from .models import User, InternalChatMessage, SupportTicket
from .serializers import (
    UserSerializer,
    RegisterSerializer,
    InternalChatMessageSerializer,
    SuportTicketSerializer,
    UserManagerSerializer,
    AdminCreateUserSerializer
)


User = get_user_model()

class IsOwnerOrSuperuser(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and (request.user.is_superuser or request.user.role == "OWNER")


class UserListCreateAdminView(generics.ListCreateAPIView):
    permission_classes = [IsOwnerOrSuperuser]

    def get_serializer_class(self):
        if self.request.method == "POST":
            return AdminCreateUserSerializer
        return UserManagerSerializer

    def get_queryset(self):
        return User.objects.all().order_by("-date_joined")


class UserDetailAdminView(generics.RetrieveUpdateDestroyAPIView):
    queryset = User.objects.all()
    serializer_class = UserManagerSerializer
    permission_classes = [IsOwnerOrSuperuser]


class UserProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        serialzer = UserSerializer(request.user)
        return Response(serialzer.data)

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = [IsOwnerOrSuperuser]
    serializer_class = RegisterSerializer

class InternalChatMessageListCreateView(generics.ListCreateAPIView):
    serializer_class = InternalChatMessageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        project_id = self.request.query_params.get("project")
        if project_id:
            return InternalChatMessage.objects.filter(project_id=project_id)
        return InternalChatMessage.objects.all()

    def perform_create(self, serializer):
        serializer.save(sender=self.request.user)

class SuportTicketListCreateView(generics.ListCreateAPIView):
    serializer_class = SuportTicketSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.is_superuser:
            return SupportTicket.objects.all()
        return SupportTicket.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class UserDetailAdminView(generics.RetrieveUpdateDestroyAPIView):
    queryset = User.objects.all()
    serializer_class = UserManagerSerializer
    permission_classes = [IsOwnerOrSuperuser]