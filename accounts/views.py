from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import User, InternalChatMessage
from .serializers import UserSerializer, RegisterSerializer, InternalChatMessageSerializer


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