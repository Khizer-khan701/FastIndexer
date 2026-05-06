from rest_framework import viewsets, status, permissions
from rest_framework.response import Response
from rest_framework.decorators import action
from django.utils import timezone
from datetime import timedelta
import pandas as pd
import io

from .models import Submission, URLRecord, InjectedLink
from .serializers import SubmissionSerializer, URLRecordSerializer, BulkSubmissionSerializer, InjectedLinkSerializer
from apps.workers.tasks import process_submission_task
from apps.analytics.models import LogEntry

class SubmissionViewSet(viewsets.ModelViewSet):
    queryset = Submission.objects.all()
    serializer_class = SubmissionSerializer

    def get_queryset(self):
        return self.queryset.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=False, methods=['post'], url_path='bulk-submit')
    def bulk_submit(self, request):
        """
        Endpoint to submit URLs in bulk via JSON list or CSV file.
        """
        urls = []
        if 'file' in request.FILES:
            file = request.FILES['file']
            if file.name.endswith('.csv'):
                df = pd.read_csv(io.StringIO(file.read().decode('utf-8')))
                if 'url' in df.columns:
                    urls = df['url'].tolist()
                else:
                    return Response({"error": "CSV must contain a 'url' column"}, status=status.HTTP_400_BAD_REQUEST)
        else:
            serializer = BulkSubmissionSerializer(data=request.data)
            if serializer.is_valid():
                urls = serializer.validated_data['urls']
            else:
                return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        if not urls:
            return Response({"error": "No URLs provided"}, status=status.HTTP_400_BAD_REQUEST)

        # Create Submission record
        submission = Submission.objects.create(user=request.user, total_urls=len(urls))
        
        # Check for duplicates in the DB for this user
        existing_urls = URLRecord.objects.filter(submission__user=request.user, url__in=urls).values_list('url', flat=True)
        unique_urls = [u for u in set(urls) if u not in existing_urls]
        
        if not unique_urls:
            submission.delete()
            return Response({"message": "All submitted URLs are already in the system."}, status=status.HTTP_200_OK)

        url_objects = [URLRecord(submission=submission, url=u) for u in unique_urls]
        URLRecord.objects.bulk_create(url_objects)

        # Trigger Celery Task
        process_submission_task.delay(submission.id)
        
        LogEntry.objects.create(
            level='INFO', 
            message=f"User {request.user.username} submitted {len(unique_urls)} URLs.",
            source='SubmissionAPI'
        )

        return Response({
            "message": f"Successfully submitted {len(unique_urls)} unique URLs for processing.",
            "submission_id": submission.id
        }, status=status.HTTP_201_CREATED)

class LinkInjectionViewSet(viewsets.ReadOnlyModelViewSet):
    """
    Viewset to serve the crawler trap pages.
    """
    queryset = InjectedLink.objects.all()
    serializer_class = InjectedLinkSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = 'uuid'

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.expires_at < timezone.now():
            return Response({"error": "This link has expired"}, status=status.HTTP_410_GONE)
        
        # In a real app, you might want to render an HTML template here.
        # For an API, we just return the URLs.
        return Response({
            "uuid": instance.uuid,
            "urls": instance.urls,
            "html_preview": f"<html><body><ul>" + "".join([f"<li><a href='{u}'>{u}</a></li>" for u in instance.urls]) + "</ul></body></html>"
        })
