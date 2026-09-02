import re
from urllib.parse import urlparse
from rest_framework import serializers

YOUTUBE_REGEX = re.compile(
    r'^(https?://)?(www\.|m\.)?(youtube\.com/(watch\?v=|embed/|v/|shorts/)|youtu\.be/)([\w-]{11})([^\s]*)$',
    re.IGNORECASE
)


def validate_youtube_url(url):
    """
    Validates that a URL is a legitimate YouTube URL or empty.
    Rejects unsafe or non-YouTube URLs.
    """
    if not url or not url.strip():
        return ""
    
    url = url.strip()
    parsed = urlparse(url)
    
    if not parsed.scheme or parsed.scheme not in ["http", "https"]:
        raise serializers.ValidationError("URL must start with http:// or https://")
    
    netloc = parsed.netloc.lower()
    valid_domains = ["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"]
    
    if not any(netloc == domain or netloc.endswith("." + domain) for domain in ["youtube.com", "youtu.be"]):
        raise serializers.ValidationError("Must be a valid YouTube URL (youtube.com or youtu.be).")
        
    match = YOUTUBE_REGEX.match(url)
    if not match:
        raise serializers.ValidationError("Invalid YouTube video URL format. Please provide a standard watch or embed link.")
        
    return url


def extract_youtube_embed_url(url):
    """
    Converts any valid YouTube URL to its embeddable iframe format.
    """
    if not url:
        return ""
    match = YOUTUBE_REGEX.match(url.strip())
    if match:
        video_id = match.group(5)
        return f"https://www.youtube.com/embed/{video_id}"
    return url
