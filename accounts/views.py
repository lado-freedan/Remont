from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import User, InternalChatMessage, SupportTicket
from .serializers import UserSerializer, RegisterSerializer, InternalChatMessageSerializer, SuportTicketSerializer


class UserProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        serialzer = UserSerializer(request.user)
        return Response(serialzer.data)

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = [permissions.IsAdminUser]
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