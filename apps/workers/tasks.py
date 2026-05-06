from celery import shared_task
from django.utils import timezone
from datetime import timedelta
import logging
import requests

from apps.indexer.models import Submission, URLRecord, InjectedLink
from apps.indexer.utils import validate_url_for_indexing
from apps.analytics.models import LogEntry

logger = logging.getLogger(__name__)

@shared_task(bind=True, max_retries=3)
def process_submission_task(self, submission_id):
    """
    Validates URLs and initiates indexing triggers.
    """
    try:
        submission = Submission.objects.get(id=submission_id)
        urls = submission.urls.filter(status='pending')
        
        valid_urls = []
        for url_record in urls:
            is_valid, error = validate_url_for_indexing(url_record.url)
            if is_valid:
                valid_urls.append(url_record)
            else:
                url_record.status = 'failed'
                url_record.error_message = error
                url_record.save()

        if valid_urls:
            # Call triggers for valid URLs
            for url_record in valid_urls:
                trigger_indexing_signals.delay(url_record.id)
            
            # Create a crawler trap (link injection) for this batch
            create_crawler_trap.delay([u.url for u in valid_urls])

    except Exception as exc:
        LogEntry.objects.create(level='ERROR', message=str(exc), source='process_submission_task')
        logger.error(f"Error processing submission {submission_id}: {exc}")
        raise self.retry(exc=exc, countdown=60)

@shared_task
def trigger_indexing_signals(url_record_id):
    """
    Calls Google Indexing API, Pings, and updates RSS.
    """
    try:
        url_record = URLRecord.objects.get(id=url_record_id)
        url = url_record.url
        
        # 1. Google Indexing API (Pseudo-code/Mock)
        # In production, use google-api-python-client with service account
        logger.info(f"Triggering Google Indexing API for {url}")
        
        # 2. Ping Services (e.g., Pingomatic)
        ping_services(url)
        
        # 3. Update RSS Feed (Mock)
        logger.info(f"Adding {url} to RSS Feed")

        url_record.status = 'submitted'
        url_record.save()
    except Exception as e:
        logger.error(f"Error triggering signals for {url_record_id}: {e}")

def ping_services(url):
    """
    Simple ping to common services.
    """
    rpc_urls = [
        "http://rpc.pingomatic.com/",
        "http://rpc.twingly.com/",
        "http://api.feedster.com/ping",
    ]
    for rpc in rpc_urls:
        try:
            # This is a simplification; XML-RPC would be better
            requests.get(rpc, params={'url': url}, timeout=5)
        except:
            pass

@shared_task
def create_crawler_trap(urls):
    """
    Creates a temporary HTML page with the URLs.
    """
    InjectedLink.objects.create(
        urls=urls,
        expires_at=timezone.now() + timedelta(hours=24)
    )

@shared_task
def monitor_indexing_status():
    """
    Periodic task to check if URLs are indexed.
    Simulates checking via search engine or GSC API.
    """
    pending_urls = URLRecord.objects.filter(status='submitted')
    for url_record in pending_urls:
        # Simulate check
        # In reality, you'd use a proxy or API like ZenRows/ScraperAPI
        # or Google Search Console API
        is_indexed = False # Placeholder
        if is_indexed:
            url_record.status = 'indexed'
        elif (timezone.now() - url_record.updated_at).days > 7:
            url_record.status = 'failed'
            url_record.error_message = "Not indexed after 7 days"
        
        url_record.last_checked_at = timezone.now()
        url_record.save()

@shared_task
def cleanup_expired_traps():
    """
    Deletes expired link injection records.
    """
    InjectedLink.objects.filter(expires_at__lt=timezone.now()).delete()
