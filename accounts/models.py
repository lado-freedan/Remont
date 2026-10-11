from django.db import models
from django.contrib.auth.models import AbstractUser


class User(AbstractUser):
    class Role(models.TextChoices):
        SUPERUSER = "SUPERUSER", "Superuser"
        OWNER = "OWNER", "Owner / Manager"
        STAFF = "STAFF", "Staff / Designer"

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.STAFF
    )

    def is_owner(self):
        return self.role == self.Role.OWNER or self.is_superuser

    def is_staff_member(self):
        return self.role == self.Role.STAFF