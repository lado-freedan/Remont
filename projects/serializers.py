from rest_framework import serializers

from .models import Project, ProjectMaterialItem, ProjectReview, ProjectMedia, ProjectMessage


class ProjectMediaSerializer(serializers.ModelSerializer):
    uploaded_by_username = serializers.CharField(source="uploaded_by.username", read_only=True)

    class Meta:
        model = ProjectMedia
        fields = ["id", "project", "title", "file", "media_type", "uploaded_by", "uploaded_by_username", "created_at"]
        read_only_fields = ["id", "project", "uploaded_by", "created_at"]


class ProjectMaterialItemSerializer(serializers.ModelSerializer):
    total_price = serializers.SerializerMethodField()

    class Meta:
        model = ProjectMaterialItem
        fields = ["id", "project", "material_name", "store_name", "unit_price", "quantity", "total_price", "product_url", "image_url"]

    def get_total_price(self, obj):
        return float(obj.unit_price * obj.quantity)



class ProjectSerializer(serializers.ModelSerializer):
    designer_username = serializers.CharField(source="designer.username", read_only=True)
    total_cost = serializers.SerializerMethodField()

    media_files = ProjectMediaSerializer(many=True, read_only=True)
    material_items = ProjectMaterialItemSerializer(many=True, read_only=True)

    class Meta:
        model = Project
        fields = [
            "id", "client_name", "designer", "designer_username",
            "status", "ceiling", "flooring", "comments",
            "total_cost", "media_files", "material_items", "created_at"
        ]
        read_only_fields = ["id", "created_at"]

    def get_total_cost(self, obj):
        items = ProjectMaterialItem.objects.filter(project=obj)
        return sum(float(item.unit_price or 0) * float(item.quantity or 0) for item in items)



class MaterialSwapSerializer(serializers.Serializer):
    material_item_id = serializers.IntegerField(required=False)
    name = serializers.CharField(max_length=255, required=False)
    material_name = serializers.CharField(max_length=255, required=False)
    store_name = serializers.CharField(max_length=100)
    unit_price = serializers.DecimalField(max_digits=10, decimal_places=2)
    quantity = serializers.IntegerField(default=1)
    product_url = serializers.URLField(required=False, allow_blank=True)
    image_url = serializers.URLField(required=False, allow_blank=True)


class ProjectReviewSerializer(serializers.ModelSerializer):
    author_username = serializers.CharField(source="author.username", read_only=True)
    class Meta:
        model = ProjectReview
        fields = ["id", "project", "author", "author_username", "rating", "comment", "created_at"]
        read_only_fields = ["id", "author", "created_at"]


class ProjectMessageSerializer(serializers.ModelSerializer):
    sender_username = serializers.CharField(source="sender.username", read_only=True)

    class Meta:
        model = ProjectMessage
        fields = ["id", "project", "sender", "sender_username", "text", "created_at"]
        read_only_fields = ["id", "project", "sender", "created_at"]