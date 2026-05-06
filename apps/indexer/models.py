from django.db import models
from django.conf import settings
import uuid

class Submission(models.Model):
    """
    Represents a batch submission of URLs.
    """
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='submissions')
    created_at = models.DateTimeField(auto_now_add=True)
    total_urls = models.IntegerField(default=0)
    
    def __str__(self):
        return f"Submission {self.id} by {self.user.username}"

class URLRecord(models.Model):
    """
    Represents a single URL within a submission.
    """
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('submitted', 'Submitted'),
        ('indexed', 'Indexed'),
        ('failed', 'Failed'),
    )
    
    submission = models.ForeignKey(Submission, on_delete=models.CASCADE, related_name='urls')
    url = models.URLField(max_length=2000)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    last_checked_at = models.DateTimeField(null=True, blank=True)
    error_message = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('submission', 'url')

    def __str__(self):
        return self.url

class InjectedLink(models.Model):
    """
    Temporary link injection record to act as a crawler trap.
    """
    uuid = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    urls = models.JSONField()  # List of URLs to display on this page
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()

    def __str__(self):
        return str(self.uuid)
