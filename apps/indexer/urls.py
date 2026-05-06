from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import SubmissionViewSet, LinkInjectionViewSet

router = DefaultRouter()
router.register(r'submissions', SubmissionViewSet)
router.register(r'traps', LinkInjectionViewSet, basename='traps')

urlpatterns = [
    path('', include(router.urls)),
]
