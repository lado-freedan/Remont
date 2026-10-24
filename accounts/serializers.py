from rest_framework import serializers

from .models import User, InternalChatMessage, SupportTicket


class UserSerializer(serializers.ModelSerializer):
    role = serializers.CharField(source="get_role_display", read_only=True)
    
    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name", "role"]
        read_only_fields = ["id"]


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ["username", "password", "email", "first_name", "last_name", "role"]

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data.get("email", ""),
            password=validated_data["password"],
            first_name=validated_data.get("first_name", ""),
            last_name=validated_data.get("last_name",""),
            role=validated_data.get("role", User.Role.STAFF)
        )
        return user


class InternalChatMessageSerializer(serializers.ModelSerializer):
    sender_username = serializers.CharField(source="sender.username", read_only=True)

    class Meta:
        model = InternalChatMessage
        fields = ["id", "project", "sender", "sender_username", "message", "created_at"]
        read_only_fields = ["id", "sender", "created_at"]


class SuportTicketSerializer(serializers.ModelSerializer):
    user_username = serializers.CharField(source="user.username", read_only=True)

    class Meta:
        model = SupportTicket
        fields = ["id", "user", "user_username", "subject", "message", "status", "created_at"]
        read_only_fields = ["id", "user", "status", "created_at"]