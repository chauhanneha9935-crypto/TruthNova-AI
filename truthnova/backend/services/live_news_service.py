"""
TruthNova AI — Live Daily Fake News & Misinformation Ticker Service
Fetches daily-updated fact-checks & viral hoax alerts from authoritative RSS feeds
(Snopes, PolitiFact, FactCheck.org, Google News Fact-Check), caches per calendar day,
and rotates daily multimodal deepfake alerts so the top ticker updates every day.
"""

import os
import re
import json
import html
import logging
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from typing import Optional
import httpx

logger = logging.getLogger("truthnova.livenews")

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
CACHE_FILE = os.path.join(DATA_DIR, "live_news_cache.json")

RSS_FEEDS = [
    {
        "source": "Snopes",
        "url": "https://www.snopes.com/feed/",
        "default_verdict": "FACT CHECK",
    },
    {
        "source": "PolitiFact",
        "url": "https://www.politifact.com/rss/factchecks/",
        "default_verdict": "DEBUNKED",
    },
    {
        "source": "FactCheck.org",
        "url": "https://www.factcheck.org/feed/",
        "default_verdict": "FACT CHECK",
    },
    {
        "source": "Google Fact Check",
        "url": "https://news.google.com/rss/search?q=fact+check+OR+deepfake+OR+fake+news+debunked&hl=en-US&gl=US&ceid=US:en",
        "default_verdict": "LIVE ALERT",
    },
]

# Daily rotating curated intelligence pool (ensures rich multimodal alerts even offline)
CURATED_ALERT_POOL = [
    {
        "headline": "Viral video claiming emergency bank freeze nationwide is an AI lip-sync deepfake",
        "category": "video",
        "verdict": "DEEPFAKE ALERT",
        "severity": "HIGH",
        "source": "TruthNova Threat Lab",
        "summary": "Frame-by-frame ViT analysis detected synthetic facial boundary jitter and cloned anchor voice in a viral 42-second clip.",
        "sample_text": "URGENT BREAKING: Anonymous bank insider leaks secret video confirming all ATMs will freeze tonight! Share before deleted!",
        "target_route": "/detect/video",
    },
    {
        "headline": "Fake medical post claims lemon and baking soda cure chronic illness overnight",
        "category": "news",
        "verdict": "FAKE CLAIM",
        "severity": "HIGH",
        "source": "Medical Fact-Check Desk",
        "summary": "No clinical evidence supports this claim; exhibits classic unverified miracle-cure phrasing and anti-institutional framing.",
        "sample_text": "Unnamed doctors reveal a miracle kitchen cure of lemon and baking soda that eliminates 100% of chronic diseases overnight! Big Pharma is hiding this shocking truth.",
        "target_route": "/detect/news",
    },
    {
        "headline": "Edited satellite photo of coastal flooding actually generated with diffusion model",
        "category": "image",
        "verdict": "AI GENERATED",
        "severity": "HIGH",
        "source": "Visual Forensics Unit",
        "summary": "2D FFT frequency grid anomalies and missing camera EXIF hardware tags expose synthetic image generation.",
        "sample_text": "Shocking leaked satellite image proves entire city submerged while mainstream media refuses to cover it!",
        "target_route": "/detect/image",
    },
    {
        "headline": "Cloned CEO voicemail asking finance team for urgent wire transfer flagged as TTS",
        "category": "audio",
        "verdict": "VOICE CLONE",
        "severity": "CRITICAL",
        "source": "Acoustic Security Watch",
        "summary": "Spectral analysis identified sharp high-frequency vocoder roll-off and near-zero F0 pitch micro-jitter.",
        "sample_text": "Voice clone scam targeting corporate finance departments with urgent off-hours transfer requests.",
        "target_route": "/detect/audio",
    },
    {
        "headline": "Mass-generated fake product reviews and op-eds traced to automated LLM farm",
        "category": "ai_text",
        "verdict": "AI TEXT",
        "severity": "MEDIUM",
        "source": "NLP Integrity Monitor",
        "summary": "Low sentence burstiness and repeated formulaic transitions flagged across 400+ coordinated articles.",
        "sample_text": "Furthermore, it is important to note that navigating the multifaceted landscape of modern consumer solutions necessitates a comprehensive understanding. In conclusion, this transformative innovation represents a paradigm shift.",
        "target_route": "/detect/ai-text",
    },
    {
        "headline": "Spoofed lookalike news domain mimicking major wire service spreads fabricated election memo",
        "category": "source",
        "verdict": "SPOOF SITE",
        "severity": "HIGH",
        "source": "Domain Trust Index",
        "summary": "Lookalike hyphenated domain registered recently fails verified journalistic attribution standards.",
        "sample_text": "reuters-breaking-alert.xyz",
        "target_route": "/detect/source",
    },
    {
        "headline": "Viral clip of celebrity endorsing unregulated crypto giveaway confirmed as face-swap",
        "category": "video",
        "verdict": "DEEPFAKE ALERT",
        "severity": "CRITICAL",
        "source": "Deepfake Observatory",
        "summary": "SigLIP and ViT face-crop models flagged 94% facial manipulation confidence across key frames.",
        "sample_text": "Watch this banned video before it gets deleted! Secret celebrity interview reveals guaranteed 500% overnight return!",
        "target_route": "/detect/video",
    },
    {
        "headline": "Fabricated quote attributed to central bank governor circulating on social feeds",
        "category": "news",
        "verdict": "DEBUNKED",
        "severity": "HIGH",
        "source": "Reuters / AP Check",
        "summary": "No official transcript or press release contains the alleged statement; text lacks credible institutional sourcing.",
        "sample_text": "BOMBSHELL LEAK: Central bank governor secretly admitted in a private meeting that digital currency will replace all cash next Monday!",
        "target_route": "/detect/news",
    },
    {
        "headline": "Viral 'rare wildlife' portrait revealed as Midjourney render with missing optical noise",
        "category": "image",
        "verdict": "AI GENERATED",
        "severity": "MEDIUM",
        "source": "TruthNova Image Lab",
        "summary": "Error Level Analysis and Swin Transformer confirmed synthetic diffusion artifacts.",
        "sample_text": "Incredible real photo never published in any journal — share this breathtaking discovery!",
        "target_route": "/detect/image",
    },
    {
        "headline": "Synthetic customer-support robocall clones mimicking bank fraud officers surge",
        "category": "audio",
        "verdict": "VOICE CLONE",
        "severity": "HIGH",
        "source": "Audio Forensics Feed",
        "summary": "Zero-crossing uniformity and synthetic harmonic phase coherence detected in recorded samples.",
        "sample_text": "Automated voice clone robocall pretending to verify bank OTP codes.",
        "target_route": "/detect/audio",
    },
]


def _clean_html(raw: str) -> str:
    if not raw:
        return ""
    text = html.unescape(raw)
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def _classify_alert(title: str, summary: str) -> tuple:
    combined = f"{title} {summary}".lower()
    if any(k in combined for k in ["deepfake video", "video", "clip", "footage", "tiktok", "youtube", "lip-sync"]):
        category = "video"
        route = "/detect/video"
    elif any(k in combined for k in ["photo", "image", "picture", "midjourney", "dall-e", "edited image", "ai-generated image"]):
        category = "image"
        route = "/detect/image"
    elif any(k in combined for k in ["voice clone", "audio", "robocall", "recording", "speech"]):
        category = "audio"
        route = "/detect/audio"
    elif any(k in combined for k in ["chatgpt", "ai-generated text", "llm", "essay", "bot-written"]):
        category = "ai_text"
        route = "/detect/ai-text"
    else:
        category = "news"
        route = "/detect/news"

    if any(k in combined for k in ["false", "fake", "debunk", "hoax", "fabricated", "scam", "not true"]):
        verdict = "FAKE / DEBUNKED"
        severity = "HIGH"
    elif any(k in combined for k in ["deepfake", "ai-generated", "synthetic", "manipulated"]):
        verdict = "DEEPFAKE ALERT"
        severity = "CRITICAL"
    elif any(k in combined for k in ["misleading", "out of context", "altered"]):
        verdict = "MISLEADING"
        severity = "MEDIUM"
    else:
        verdict = "FACT CHECK"
        severity = "MEDIUM"

    return category, verdict, severity, route


def _fetch_rss_feed(feed_cfg: dict, limit: int = 4) -> list:
    items = []
    try:
        with httpx.Client(timeout=4.0, follow_redirects=True, headers={"User-Agent": "TruthNovaAI/2.0"}) as client:
            resp = client.get(feed_cfg["url"])
            if resp.status_code != 200 or not resp.text:
                return []

        root = ET.fromstring(resp.text)
        # Support both RSS 2.0 (<channel><item>) and Atom (<entry>)
        entries = root.findall(".//item")
        is_atom = False
        if not entries:
            entries = root.findall(".//{http://www.w3.org/2005/Atom}entry")
            is_atom = True

        for entry in entries[:limit]:
            if is_atom:
                title_el = entry.find("{http://www.w3.org/2005/Atom}title")
                link_el = entry.find("{http://www.w3.org/2005/Atom}link")
                desc_el = entry.find("{http://www.w3.org/2005/Atom}summary")
                date_el = entry.find("{http://www.w3.org/2005/Atom}updated")
                link = link_el.attrib.get("href", "") if link_el is not None else ""
            else:
                title_el = entry.find("title")
                link_el = entry.find("link")
                desc_el = entry.find("description")
                date_el = entry.find("pubDate")
                link = (link_el.text or "").strip() if link_el is not None else ""

            title = _clean_html(title_el.text if title_el is not None and title_el.text else "")
            desc = _clean_html(desc_el.text if desc_el is not None and desc_el.text else "")
            pub_date = (date_el.text or "").strip() if date_el is not None and date_el.text else ""

            if not title or len(title) < 12:
                continue

            category, verdict, severity, route = _classify_alert(title, desc)
            items.append({
                "id": f"rss-{abs(hash(title)) % 1000000}",
                "headline": title[:180],
                "category": category,
                "verdict": verdict,
                "severity": severity,
                "source": feed_cfg["source"],
                "summary": (desc[:220] + "...") if len(desc) > 220 else (desc or f"Daily fact-check update from {feed_cfg['source']}."),
                "published_at": pub_date or datetime.now(timezone.utc).strftime("%Y-%m-%d"),
                "url": link,
                "sample_text": title,
                "target_route": route,
                "is_live_rss": True,
            })
    except Exception as e:
        logger.debug(f"RSS fetch skipped for {feed_cfg['source']}: {e}")
    return items


def _build_daily_curated_items(today_str: str) -> list:
    day_of_year = datetime.now().timetuple().tm_yday
    n = len(CURATED_ALERT_POOL)
    # Deterministic daily rotation so headlines reorder & refresh every calendar day
    rotated = [CURATED_ALERT_POOL[(i + day_of_year) % n] for i in range(n)]
    out = []
    for idx, item in enumerate(rotated):
        out.append({
            "id": f"daily-{today_str}-{idx+1}",
            "headline": item["headline"],
            "category": item["category"],
            "verdict": item["verdict"],
            "severity": item["severity"],
            "source": item["source"],
            "summary": item["summary"],
            "published_at": today_str,
            "url": "",
            "sample_text": item["sample_text"],
            "target_route": item["target_route"],
            "is_live_rss": False,
        })
    return out


def _read_cache() -> Optional[dict]:
    try:
        if os.path.exists(CACHE_FILE):
            with open(CACHE_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
    except Exception as e:
        logger.warning(f"Failed to read live news cache: {e}")
    return None


def _write_cache(payload: dict) -> None:
    try:
        os.makedirs(DATA_DIR, exist_ok=True)
        with open(CACHE_FILE, "w", encoding="utf-8") as f:
            json.dump(payload, f, indent=2, ensure_ascii=False)
    except Exception as e:
        logger.warning(f"Failed to write live news cache: {e}")


def get_live_fake_news(force_refresh: bool = False, category: Optional[str] = None, query: Optional[str] = None) -> dict:
    """
    Returns today's live fake news & deepfake alerts.
    Automatically refreshes once per calendar day (or immediately when force_refresh=True).
    """
    today_str = datetime.now().strftime("%Y-%m-%d")
    cached = _read_cache()

    if not force_refresh and cached and cached.get("cache_date") == today_str and cached.get("items"):
        payload = cached
    else:
        rss_items = []
        for feed_cfg in RSS_FEEDS:
            rss_items.extend(_fetch_rss_feed(feed_cfg, limit=4))

        curated_items = _build_daily_curated_items(today_str)

        # Interleave live RSS items with multimodal curated daily alerts, deduplicating headlines
        seen = set()
        merged = []
        for item in rss_items + curated_items:
            key = item["headline"].lower()[:60]
            if key not in seen:
                seen.add(key)
                merged.append(item)

        payload = {
            "cache_date": today_str,
            "date_display": datetime.now().strftime("%b %d, %Y"),
            "last_updated": datetime.now(timezone.utc).isoformat(),
            "live_rss_count": len(rss_items),
            "total_count": len(merged),
            "items": merged,
        }
        _write_cache(payload)

    items = payload.get("items", [])

    if category and category.lower() != "all":
        cat_norm = category.lower().strip()
        items = [it for it in items if it.get("category", "").lower() == cat_norm]

    if query and query.strip():
        q_norm = query.lower().strip()
        items = [
            it for it in items
            if q_norm in it.get("headline", "").lower()
            or q_norm in it.get("summary", "").lower()
            or q_norm in it.get("category", "").lower()
            or q_norm in it.get("source", "").lower()
        ]

    return {
        "cache_date": payload.get("cache_date", today_str),
        "date_display": payload.get("date_display", datetime.now().strftime("%b %d, %Y")),
        "last_updated": payload.get("last_updated"),
        "live_rss_count": payload.get("live_rss_count", 0),
        "total_count": len(items),
        "items": items,
    }
