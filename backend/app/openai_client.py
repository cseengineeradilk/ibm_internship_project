import asyncio
import re
import logging
from typing import AsyncGenerator, List, Dict
from openai import AsyncOpenAI
from app.config import settings
from app.system_prompt import SYSTEM_PROMPT

logger = logging.getLogger("supportgenie")

# -------------------------------------------------------------------
# Initialize client - supports both OpenAI keys (sk-...) and
# OpenRouter keys (sk-or-...). Points to the configured base URL.
# -------------------------------------------------------------------
def _build_client() -> AsyncOpenAI | None:
    key = settings.OPENAI_API_KEY.strip()
    if not key:
        logger.info("No OPENAI_API_KEY set — running in local simulation mode.")
        return None
    try:
        client = AsyncOpenAI(
            api_key=key,
            base_url=settings.OPENAI_BASE_URL,
            default_headers={
                # Required by OpenRouter — identifies your app in their dashboard
                "HTTP-Referer": settings.FRONTEND_URL,
                "X-Title": settings.PROJECT_NAME,
            }
        )
        logger.info(f"AI client initialized — base URL: {settings.OPENAI_BASE_URL}, model: {settings.OPENAI_MODEL}")
        return client
    except Exception as e:
        logger.error(f"Failed to initialize AI client: {e}")
        return None

client = _build_client()


# -------------------------------------------------------------------
# High-fidelity mock responder — used ONLY when no API key is set
# -------------------------------------------------------------------
def get_mock_response(user_message: str, history: List[Dict[str, str]]) -> str:
    msg = user_message.lower()

    # Off-topic filter
    off_topic_indicators = [
        "code", "programming", "python", "javascript", "c++", "java", "html", "css",
        "president", "prime minister", "capital of", "weather in", "translate",
        "write a poem", "write a story", "recipe", "math problem", "solve equations"
    ]
    if any(i in msg for i in off_topic_indicators) and not any(kw in msg for kw in ["widget", "integration", "api"]):
        return "I couldn't confidently answer this. Please contact our human support."

    order_match = re.search(r"sg-\d{6}", msg)
    if "order" in msg or "track" in msg or "shipment" in msg or order_match:
        if order_match:
            order_id = order_match.group(0).upper()
            return (f"Certainly! I've located order **{order_id}** in our system.\n\n"
                    f"* **Status:** In Transit\n"
                    f"* **Carrier:** FedEx Ground\n"
                    f"* **Estimated Delivery:** 2 business days from today\n"
                    f"* **Tracking Link:** [Track on FedEx](https://fedex.com/track/{order_id})\n\n"
                    "Is there anything else I can help you with regarding this order?")
        return "I'd be happy to check your order status! Could you please provide your **Order ID** (format: SG-xxxxxx) and the registered email address?"

    if any(k in msg for k in ["price", "pricing", "cost", "how much", "buy", "product", "catalog"]):
        return ("We offer several premium smart home products:\n\n"
                "* **GenieHub ($149)** — Smart home controller\n"
                "* **GenieLock ($199)** — Biometric smart deadbolt\n"
                "* **GenieLight ($29)** — Color-changing smart LED bulb\n"
                "* **Premium SaaS ($19/mo or $180/yr)** — Cloud automation platform\n\n"
                "Which product are you interested in?")

    if any(k in msg for k in ["refund", "return", "money back", "cancellation", "cancel"]):
        return ("Our refund policy:\n\n"
                "* **Hardware (GenieHub, GenieLock, GenieLight):** 30-day money-back guarantee. Free return shipping in original packaging.\n"
                "* **SaaS Subscription:** Full refund within 7 days of signup. After 7 days, cancellation stops auto-renewal only.")

    if any(k in msg for k in ["ship", "shipping", "deliver", "delivery", "international"]):
        return ("Shipping options:\n\n"
                "* **Ground (3-5 days):** FREE over $50, otherwise $5.99\n"
                "* **Express (1-2 days):** $14.99\n"
                "* **International (7-14 days):** $24.99")

    if any(k in msg for k in ["password", "reset", "login", "signup", "register", "account"]):
        return ("Account help:\n\n"
                "* **Create Account:** Click Sign Up, enter your details, and verify your email.\n"
                "* **Password Reset:** On the Login page, click **'Forgot Password'**, enter your email, and follow the link sent to your inbox.")

    if any(k in msg for k in ["troubleshoot", "offline", "not working", "broken", "wifi", "connect"]):
        if "lock" in msg:
            return ("For **GenieLock** pairing issues:\n\n"
                    "1. Enable Bluetooth and stand within 3 feet of the lock.\n"
                    "2. Check that 4 AA batteries are fresh.\n"
                    "3. Open the SupportGenie app → Devices → + → follow the setup wizard.")
        elif "light" in msg or "bulb" in msg:
            return ("For **GenieLight** connectivity issues:\n\n"
                    "1. Switch off for 5 seconds, then back on.\n"
                    "2. Ensure your router broadcasts on **2.4GHz** (5GHz not supported).\n"
                    "3. Toggle power 5 times in quick succession to factory reset.")
        return ("For **GenieHub** offline issues:\n\n"
                "1. Unplug the power cable, wait 15 seconds, reconnect.\n"
                "2. Verify Wi-Fi is on **2.4GHz** band.\n"
                "3. Press the rear pinhole reset button for 5 seconds with a paperclip.")

    if any(k in msg for k in ["contact", "phone", "email", "hours", "call", "human", "agent"]):
        return ("Reach our support team:\n\n"
                "* **Email:** support@supportgenie.ai (2-hour response)\n"
                "* **Phone:** 1-800-555-GENIE (1-800-555-4364)\n"
                "* **Hours:** Mon–Fri, 9 AM – 6 PM EST")

    if any(k in msg for k in ["hello", "hi", "hey", "help", "greetings"]):
        return ("Hello! 👋 Welcome to SupportGenie AI.\n\n"
                "I can help you with:\n"
                "* Product pricing & order tracking\n"
                "* Shipping & return policies\n"
                "* Device troubleshooting\n"
                "* Account & subscription support\n\n"
                "How can I assist you today?")

    return "I couldn't confidently answer this. Please contact our human support."


# -------------------------------------------------------------------
# Main streaming function — uses live API when key is configured,
# falls back to local simulation otherwise
# -------------------------------------------------------------------
async def stream_chat_response(messages: List[Dict[str, str]], session_id: str) -> AsyncGenerator[str, None]:
    """
    Streams response tokens back to the frontend via async generator.
    Uses OpenRouter (or any OpenAI-compatible API) when configured,
    otherwise falls back to the local high-fidelity simulator.
    """
    user_query = messages[-1]["content"] if messages else ""

    if client is not None:
        try:
            # Build message list with system prompt prepended
            api_messages = [{"role": "system", "content": SYSTEM_PROMPT}]
            api_messages.extend({"role": m["role"], "content": m["content"]} for m in messages)

            logger.info(f"Calling {settings.OPENAI_BASE_URL} with model {settings.OPENAI_MODEL}")

            response = await client.chat.completions.create(
                model=settings.OPENAI_MODEL,
                messages=api_messages,
                stream=True,
                temperature=0.4,
                max_tokens=700,
            )

            async for chunk in response:
                delta = chunk.choices[0].delta if chunk.choices else None
                if delta and delta.content:
                    yield delta.content
            return  # Success — exit generator

        except Exception as e:
            logger.error(f"Live API error: {e}. Falling back to local simulation.")
            # Falls through to local simulation below

    # ---- Local simulation fallback ----
    history_list = messages[:-1] if len(messages) > 1 else []
    reply = get_mock_response(user_query, history_list)
    for word in re.split(r'(\s+)', reply):
        if word:
            yield word
            await asyncio.sleep(0.015)
