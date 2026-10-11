from django.db import models
from django.conf import settings


class Project(models.Model):
    class CeilingType(models.TextChoices):
        STRETCH = "STRETCH", "Stretch Ceiling"
        KNAUF = "KNAUF", "Knauf"
        PAINT = "PAINT", "Simple Paint"
        OTHER = "OTHER", "Other"

    class FlooringType(models.TextChoices):
        PARQUET = "PARQUET", "Parquet"
        CERAMIC = "CERAMIC", "Ceramic"
        LAMINATE = "LAMINATE", "Laminate"
        OTHER = "OTHER", "Other"

    client_name = models.CharField(max_length=255, verbose_name="client name")

    designer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="projects",
        verbose_name="Designer Name"
    )

    ceiling = models.CharField(
        max_length=20,
        choices=CeilingType.choices,
        default=CeilingType.KNAUF,
        verbose_name="Ceiling Type"

    )
    flooring = models.CharField(
        max_length=20,
        choices=FlooringType.choices,
        default=FlooringType.PARQUET,
        verbose_name="Flooring Type"
    )

    autocad_pdf = models.FileField(upload_to="projects/pdfs/", blank=True, null=True, verbose_name="AutoCad Plan (PDF)")
    render_image = models.ImageField(upload_to="projects/renders/", blank=True, null=True, verbose_name="3D Renders")
    
    comments = models.TextField(blank=True, null=True, verbose_name="Comments")

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.client_name} - {self.designer.username}"


class ProjectMaterialItem(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="material_items")
    store_name = models.CharField(max_length=100, help_text="Domino, Modus, etc.")
    material_name = models.CharField(max_length=255)
    unit_price = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    quantity = models.DecimalField(max_digits=10, decimal_places=2, default=1.00)
    total_price = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)

    def save(self, *args, **kwargs):
        self.total_price = self.unit_price * self.quantity
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.material_name} - {self.project.client_name}"