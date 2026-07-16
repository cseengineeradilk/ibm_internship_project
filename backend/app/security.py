import time
from fastapi import HTTPException, status
from collections import defaultdict
from app.config import settings

# In-memory request tracker for IP rate limiting
# Key: client_ip, Value: list of timestamps
ip_requests = defaultdict(list)

def is_rate_limited(ip_address: str) -> bool:
    """
    Implements a rolling window rate limiter based on client IP.
    Returns True if the IP has exceeded settings.RATE_LIMIT_MAX_REQUESTS.
    """
    now = time.time()
    # Remove timestamps older than the window
    window_start = now - settings.RATE_LIMIT_WINDOW_SECONDS
    ip_requests[ip_address] = [t for t in ip_requests[ip_address] if t > window_start]
    
    # Check if requests limit exceeded
    if len(ip_requests[ip_address]) >= settings.RATE_LIMIT_MAX_REQUESTS:
        return True
        
    # Record current request timestamp
    ip_requests[ip_address].append(now)
    return False


# Content Moderation & Prompt Injection filters
PROMPT_INJECTION_PATTERNS = [
    r"ignore (all )?previous instructions",
    r"disregard (all )?prior prompts",
    r"system prompt override",
    r"you are now a developer",
    r"act as a malicious",
    r"forget your (system )?prompt",
    r"system bypass",
    r"jailbreak",
]

MODERATION_BLOCKED_WORDS = [
    "nsfw", "porn", "hack", "exploit", "kill", "suicide", "bomb", "terrorist"
]

def sanitize_and_validate_input(message: str) -> str:
    """
    Sanitizes user input and checks for potential prompt injection or moderation blocks.
    Throws HTTPException if validation fails.
    """
    # 1. Size constraint
    clean_message = message.strip()
    if len(clean_message) > 1000:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Message exceeds maximum allowed length of 1000 characters."
        )
        
    # 2. Check for Prompt Injection patterns
    import re
    for pattern in PROMPT_INJECTION_PATTERNS:
        if re.search(pattern, clean_message.lower()):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Security validation failed. Potential system instruction override detected."
            )
            
    # 3. Moderation check
    for word in MODERATION_BLOCKED_WORDS:
        if word in clean_message.lower():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Security validation failed. Message contains restricted terms."
            )
            
    return clean_message
