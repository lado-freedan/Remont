from rest_framework import serializers

from .models import Project, ProjectMaterialItem, ProjectReview


class ProjectSerializer(serializers.ModelSerializer):
    designer_username = serializers.CharField(source="designer.username", read_only=True)
    total_cost = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = [
            "id", "client_name", "designer", "designer_username",
            "status", "ceiling", "flooring", "comments",
            "total_cost", "created_at"
        ]
        read_only_fields = ["id", "created_at"]

    def get_total_cost(self, obj):
        items = ProjectMaterialItem.objects.filter(project=obj)
        return sum(float(item.unit_price or 0) * (item.quantitty or 0) for item in items)


class ProjectMaterialItemSerializer(serializers.ModelSerializer):
    total_price = serializers.SerializerMethodField()

    class Meta:
        models = ProjectMaterialItem
        fields = ["id", "project", "name", "store_name", "unit_price", "quantity", "product_url", "image_url"]

    def get_total_price(self, obj):
        return float(obj.unit_price * obj.quantity)


class MaterialSwapSerializer(serializers.Serializer):
    material_item_id = serializers.IntegerField(required=False)
    name = serializers.CharField(max_length=255)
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