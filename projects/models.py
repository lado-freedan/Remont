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

    class ProjectStatus(models.TextChoices):
        DRAFT = "DRAFT", "Draft"
        PENDING_REVIEW = "PENDING_REVIEW", "Pending Manager Review"
        APPROVED = "APPROVED", "approved by Manager"
        CHANGED_REQUESTED = "CHANGES_REQUESTED", "Change Requested"

    client_name = models.CharField(max_length=255, verbose_name="client name")

    designer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="projects",
        verbose_name="Designer Name"
    )

    status = models.CharField(
        max_length=25,
        choices=ProjectStatus.choices,
        default=ProjectStatus.DRAFT,
        verbose_name="Project Status"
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
    
    comments = models.TextField(blank=True, null=True, verbose_name="Designer Comments")

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.client_name} - {self.status}"


class ProjectReview(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="reviews")
    reviewer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        verbose_name="Manager/Owner"
    )
    feedback = models.TextField(verbose_name="Manager Feedback")
    approved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Review for {self.project.client_name} by {self.reviewer.username}"


class ProjectMaterialItem(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="material_items")
    store_name = models.CharField(max_length=100, help_text="Domino, Modus, etc.")
    material_name = models.CharField(max_length=255)
    unit_price = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    quantity = models.DecimalField(max_digits=10, decimal_places=2, default=1.00)
    total_price = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    product_url = models.URLField(max_length=500, blank=True, null=True)
    image_url = models.URLField(max_length=500, blank=True, null=True)

    def save(self, *args, **kwargs):
        self.total_price = self.unit_price * self.quantity
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.material_name} - {self.project.client_name}"


class ProjectMedia(models.Model):
    MEDIA_TYPES = (
        ("RENDER", "3D Render"),
        ("AUTOCAD", "AutoCAD / Plan"),
        ("DOCUMENT", "Document"),
    )

    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="media_files")
    title = models.CharField(max_length=255)
    file = models.FileField(upload_to="project_media/")
    media_type = models.CharField(max_length=20, choices=MEDIA_TYPES, default="RENDER")
    uploaded_by = models.ForeignKey("accounts.User", on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} ({self.get_media_type_display()}) - Project {self.project.id}"


class ProjectMessage(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="messages", null=True, blank=True)
    sender = models.ForeignKey("accounts.User", on_delete=models.CASCADE)
    text = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]

    def __str__(self):
        return f"Message by {self.sender.username} on Project {self.project.id}"