from rest_framework import serializers

from .models import Project, ProjectMaterialItem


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
    product_url = serializers.URLField(required=False, allow_blaank=True)
    image_url = serializers.URLField(required=False, allow_blank=True)
