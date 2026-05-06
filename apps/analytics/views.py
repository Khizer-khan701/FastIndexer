from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Count
from django.http import HttpResponse
import pandas as pd
import io

from apps.indexer.models import URLRecord, Submission

class DashboardStatsView(APIView):
    """
    Returns aggregated stats for the user's dashboard.
    """
    def get(self, request):
        user = request.user
        stats = URLRecord.objects.filter(submission__user=user).values('status').annotate(total=Count('status'))
        
        # Format the stats into a dictionary
        formatted_stats = {
            'pending': 0,
            'submitted': 0,
            'indexed': 0,
            'failed': 0,
            'total': URLRecord.objects.filter(submission__user=user).count()
        }
        
        for item in stats:
            formatted_stats[item['status']] = item['total']
            
        return Response(formatted_stats)

class ExportCSVView(APIView):
    """
    Exports all URL records for the user as a CSV.
    """
    def get(self, request):
        user = request.user
        urls = URLRecord.objects.filter(submission__user=user).values(
            'url', 'status', 'created_at', 'updated_at', 'error_message'
        )
        
        df = pd.DataFrame(list(urls))
        
        output = io.StringIO()
        df.to_csv(output, index=False)
        
        response = HttpResponse(output.getvalue(), content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="url_status_export.csv"'
        return response
