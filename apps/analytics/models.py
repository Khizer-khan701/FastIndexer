from django.db import models

class LogEntry(models.Model):
    """
    Model to track API calls, submission attempts, and background task failures.
    """
    LEVEL_CHOICES = (
        ('INFO', 'Info'),
        ('WARNING', 'Warning'),
        ('ERROR', 'Error'),
    )
    
    level = models.CharField(max_length=10, choices=LEVEL_CHOICES, default='INFO')
    message = models.TextField()
    source = models.CharField(max_length=100) # e.g., 'CeleryTask', 'SubmissionAPI'
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"[{self.level}] {self.source}: {self.message[:50]}"
