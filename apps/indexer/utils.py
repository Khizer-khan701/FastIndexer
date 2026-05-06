import requests
from urllib.robotparser import RobotFileParser
from bs4 import BeautifulSoup
from urllib.parse import urlparse
import logging

logger = logging.getLogger(__name__)

def check_robots_txt(url):
    """
    Checks if the URL is allowed by robots.txt.
    """
    parsed_url = urlparse(url)
    robots_url = f"{parsed_url.scheme}://{parsed_url.netloc}/robots.txt"
    rp = RobotFileParser()
    try:
        response = requests.get(robots_url, timeout=5)
        if response.status_code == 200:
            rp.parse(response.text.splitlines())
            return rp.can_fetch("*", url)
        return True # Assume allowed if robots.txt doesn't exist
    except Exception as e:
        logger.error(f"Error fetching robots.txt for {url}: {e}")
        return True

def check_noindex_meta(url):
    """
    Checks if the URL has a noindex meta tag.
    """
    try:
        response = requests.get(url, timeout=10)
        if response.status_code == 200:
            soup = BeautifulSoup(response.text, 'html.parser')
            meta_robots = soup.find('meta', attrs={'name': 'robots'})
            if meta_robots:
                content = meta_robots.get('content', '').lower()
                if 'noindex' in content:
                    return False
            return True
        return False
    except Exception as e:
        logger.error(f"Error checking noindex for {url}: {e}")
        return False

def validate_url_for_indexing(url):
    """
    Combined validation: robots.txt and noindex meta tag.
    """
    if not check_robots_txt(url):
        return False, "Blocked by robots.txt"
    if not check_noindex_meta(url):
        return False, "Contains noindex meta tag or URL unreachable"
    return True, None
