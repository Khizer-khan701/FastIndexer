from rest_framework import serializers
from .models import Submission, URLRecord, InjectedLink

class URLRecordSerializer(serializers.ModelSerializer):
    class Meta:
        model = URLRecord
        fields = '__all__'

class SubmissionSerializer(serializers.ModelSerializer):
    urls = URLRecordSerializer(many=True, read_only=True)
    
    class Meta:
        model = Submission
        fields = ('id', 'user', 'created_at', 'total_urls', 'urls')
        read_only_fields = ('user', 'total_urls')

class BulkSubmissionSerializer(serializers.Serializer):
    urls = serializers.ListField(child=serializers.URLField())

class InjectedLinkSerializer(serializers.ModelSerializer):
    class Meta:
        model = InjectedLink
        fields = '__all__'
