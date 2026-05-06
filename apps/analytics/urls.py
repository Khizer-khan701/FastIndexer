from django.urls import path
from .views import DashboardStatsView, ExportCSVView

urlpatterns = [
    path('stats/', DashboardStatsView.as_view(), name='dashboard_stats'),
    path('export/', ExportCSVView.as_view(), name='export_csv'),
]
