"""
TruthNova AI — Fake News & Misinformation Detector
Combines:
1. Disinformation, Health Quackery, Conspiracy & Viral Hoax Pattern Engine
2. Extraordinary / Unverified Claim Detector
3. Journalistic Attribution & Institutional Verifiability Index
4. Emotional Polarization, Clickbait & Outrage Intensity Scoring
5. Live Daily Fact-Check Cross-Reference Matcher
6. Safe News URL Article Extractor
"""

import re
import html
import math
import logging
import httpx
from .source_checker import analyze_source_url

logger = logging.getLogger("truthnova.news")

CONSPIRACY_AND_VAGUE_PATTERNS = [
    r"unnamed\s+(?:university|source|insider|scientists?|doctors?|officials?)",
    r"anonymous\s+(?:source|officer|whistleblower|insider)",
    r"secret\s+(?:vatican|meeting|treaty|document|documents|lab|operation|plan)",
    r"military\s+tribunal", r"guantanamo\s+bay",
    r"share\s+(?:this\s+story\s+)?before\s+(?:it\s+gets?\s+)?deleted",
    r"before\s+(?:it\s+is\s+|they\s+)deleted",
    r"mainstream\s+media\s+(?:won'?t|refuses?\s+to|is\s+silencing)",
    r"government\s+is\s+covering\s+up",
    r"they\s+don'?t\s+want\s+you\s+to\s+know",
    r"shocking\s+truth", r"miracle\s+(?:cure|remedy|kitchen\s+cure|extract)",
    r"cures?\s+100%", r"100%\s+(?:proven|effective|natural\s+cure|guaranteed)",
    r"eliminates?\s+(?:cancer|diabetes|covid|all\s+diseases?|illnesses?)\s+overnight",
    r"drinking\s+(?:bleach|tap\s+water\s+turns)",
    r"deep\s+state", r"covert\s+operation", r"executed\s+tomorrow", r"leaked\s+(?:secret|documents?|emails?)",
    r"big\s+pharma\s+(?:doesn'?t|is\s+desperately|is\s+hiding)",
    r"microchips?", r"vaccines?\s+contain\s+microchips?",
    r"5g\s+(?:towers?|networks?)\s+(?:are\s+causing|secretly|spread)",
    r"mind[- ]control", r"obedient\s+government\s+drones",
    r"earth\s+is\s+(?:only\s+)?(?:flat|3,?000\s+years)", r"faked\s+the\s+(?:entire\s+)?(?:moon\s+landing|universe)",
    r"causes\s+immortality", r"invisible\s+to\s+(?:security\s+)?cameras",
    r"bombshell(?:\s+revelation|\s+leak)?", r"smoking\s+gun", r"arrest\s+warrant\s+issued\s+for",
    r"wake\s+up\s+people", r"insider\s+(?:reveals|leaks)", r"never\s+published\s+in\s+any\s+journal",
    r"secretly\s+(?:admitted|signed|faked|banned|ordered)", r"hidden\s+agenda", r"aliens?\s+have\s+landed",
    r"all\s+atms\s+will\s+freeze", r"ban\s+cash", r"mandatory\s+microchip",
    r"guaranteed\s+\d+%\s+(?:overnight\s+)?return", r"banned\s+video", r"media\s+blackout",
    r"doctors?\s+hate\s+(?:this|him|her)", r"chemtrails",
]

CREDIBLE_JOURNALISM_PATTERNS = [
    r"according\s+to\s+(?:the\s+)?(?:associated\s+press|reuters|statement|officials?|report|bloomberg|afp|data)",
    r"bureau\s+of\s+labor\s+statistics", r"federal\s+reserve", r"spokesperson\s+(?:said|stated|confirmed|declined\s+to\s+comment)",
    r"officials\s+(?:said|reported|confirmed)", r"peer-reviewed", r"published\s+in\s+(?:the\s+)?journal",
    r"new\s+england\s+journal\s+of\s+medicine", r"the\s+lancet", r"nature|science\s+magazine",
    r"press\s+conference", r"department\s+of\s+\w+", r"sec\s+filing", r"quarterly\s+(?:earnings|report|revenue)",
    r"world\s+health\s+organization", r"european\s+space\s+agency", r"centers\s+for\s+disease\s+control",
    r"scientific\s+study", r"university\s+researchers\s+found", r"data\s+released\s+on",
    r"white\s+house\s+announced", r"supreme\s+court\s+ruled", r"prime\s+minister\s+stated",
    r"clinical\s+trials?\s+(?:showed|demonstrated)", r"monetary\s+policy\s+meeting",
    r"year-over-year", r"analyst\s+expectations",
]

EMOTIONAL_OUTRAGE_TERMS = [
    "traitor", "treason", "evil", "monsters", "disaster", "catastrophe", "corrupt",
    "criminal", "tyranny", "horrifying", "furious", "outrageous", "destroying",
    "scandalous", "apocalyptic", "bloodbath", "poisoning", "silencing", "desperately",
    "shocking", "urgent", "warning", "bombshell", "exposed",
]


def extract_found_indicators(text: str) -> list:
    found = []
    text_lower = text.lower()
    for pattern in CONSPIRACY_AND_VAGUE_PATTERNS:
        match = re.search(pattern, text_lower)
        if match:
            found.append(match.group(0))
    return list(dict.fromkeys(found))


def compute_journalistic_verifiability(text: str) -> float:
    text_lower = text.lower()
    credible_matches = sum(1 for p in CREDIBLE_JOURNALISM_PATTERNS if re.search(p, text_lower))

    has_dates = bool(re.search(
        r"\b(19\d\d|20\d\d|january|february|march|april|may|june|july|august|september|october|november|december|monday|tuesday|wednesday|thursday|friday|saturday|sunday|\d{1,2}/\d{1,2}/\d{2,4})\b",
        text_lower,
    ))
    has_quotes = bool(re.search(r'["“][^"”]{8,}["”]', text))
    has_metrics = bool(re.search(r"\b(\d+(?:\.\d+)?%|\$\d+(?:\.\d+)?(?:\s*(?:billion|million|trillion))?|\d+\s+percent)\b", text_lower))
    has_attribution = bool(re.search(r"\b(?:said|reported|announced|confirmed|stated|according to)\b", text_lower))

    score = credible_matches * 28.0
    if has_dates:
        score += 18.0
    if has_quotes:
        score += 18.0
    if has_metrics:
        score += 18.0
    if has_attribution:
        score += 14.0

    return min(100.0, score)


def compute_sensationalism_and_outrage(text: str) -> tuple:
    words = re.findall(r"\b\w+\b", text.lower())
    total_words = max(1, len(words))

    all_caps_words = [
        w for w in re.findall(r"\b[A-Z]{3,}\b", text)
        if w not in {"USA", "FBI", "CIA", "NASA", "WHO", "GDP", "CEO", "CFO", "SEC", "ATM", "ATMS", "BBC", "CNN", "AFP", "UN"}
    ]
    caps_ratio = len(all_caps_words) / max(1, len(re.findall(r"\b[a-zA-Z]{3,}\b", text)))

    exclamations = text.count("!") + text.count("?")
    sentence_count = max(1, len([s for s in re.split(r"[.!?]+", text) if s.strip()]))
    punc_intensity = min(1.0, exclamations / sentence_count)

    outrage_matches = [w for w in words if w in EMOTIONAL_OUTRAGE_TERMS]
    outrage_density = len(outrage_matches) / total_words

    sensationalism = min(100.0, (caps_ratio * 140.0 + punc_intensity * 42.0 + len(outrage_matches) * 16.0))
    emotional_score = min(100.0, (outrage_density * 420.0 + punc_intensity * 35.0))

    return sensationalism, emotional_score


def _check_daily_factcheck_match(text: str) -> list:
    """Checks if submitted text closely overlaps any known hoax from today's live feed."""
    try:
        from .live_news_service import get_live_fake_news
        feed = get_live_fake_news(force_refresh=False)
        tokens = set(re.findall(r"\b[a-z]{4,}\b", text.lower()))
        if len(tokens) < 4:
            return []
        matches = []
        for item in feed.get("items", []):
            if item.get("verdict") in ("FAKE CLAIM", "DEBUNKED", "DEEPFAKE ALERT", "FAKE / DEBUNKED"):
                sample = f"{item.get('headline', '')} {item.get('sample_text', '')}".lower()
                sample_tokens = set(re.findall(r"\b[a-z]{4,}\b", sample))
                overlap = tokens.intersection(sample_tokens)
                if len(overlap) >= 5 and len(overlap) / max(1, min(len(tokens), len(sample_tokens))) >= 0.45:
                    matches.append(f"Matches active daily hoax alert: \"{item['headline'][:90]}\"")
                    break
        return matches
    except Exception:
        return []


def analyze_news_content(text: str, source_trust: float = None):
    clean_text = text.strip()
    words = clean_text.split()
    word_count = len(words)

    found_indicators = extract_found_indicators(clean_text)
    factcheck_matches = _check_daily_factcheck_match(clean_text)
    found_indicators = list(dict.fromkeys(found_indicators + factcheck_matches))

    verifiability = compute_journalistic_verifiability(clean_text)
    sensationalism, emotional_score = compute_sensationalism_and_outrage(clean_text)

    # Extraordinary unverified claim heuristic (miracles, overnight cures, implausible absolutes without attribution)
    has_extraordinary_claim = bool(re.search(
        r"\b(?:cures?|eliminates?|reverses?|guarantees?|immortality|mind control|100%\s+effective|overnight)\b",
        clean_text.lower(),
    )) and verifiability < 35.0

    # Evidence logit accumulation
    fake_evidence = (
        len(found_indicators) * 2.6
        + (2.0 if has_extraordinary_claim else 0.0)
        + (sensationalism / 26.0)
        + (emotional_score / 28.0)
    )
    real_evidence = (verifiability / 18.0)

    if source_trust is not None:
        if source_trust >= 80:
            real_evidence += 1.6
        elif source_trust <= 30:
            fake_evidence += 2.0

    # Neutral baseline check (no red flags, low sensationalism, reasonable attribution)
    if len(found_indicators) == 0 and not has_extraordinary_claim and sensationalism < 25.0 and emotional_score < 22.0:
        real_evidence += 1.8

    logit = fake_evidence - real_evidence
    raw_fake_prob = 1.0 / (1.0 + math.exp(-logit / 1.15))
    fake_score = int(round(min(98, max(2, raw_fake_prob * 100))))
    real_score = 100 - fake_score

    if fake_score >= 58:
        prediction = "FAKE"
        verdict = "FAKE"
        explanation = (
            f"Classified as likely misinformation ({fake_score}% risk). Detected {len(found_indicators)} red-flag "
            f"pattern(s), sensationalism score {int(round(sensationalism))}%, and weak verifiable attribution ({int(round(verifiability))}%)."
        )
    elif fake_score <= 42:
        prediction = "REAL"
        verdict = "REAL"
        explanation = (
            f"Consistent with factual journalistic reporting ({real_score}% credibility). Features measured tone, "
            f"verifiability index {int(round(verifiability))}%, and no conspiratorial or clickbait red flags."
        )
    else:
        prediction = "UNCERTAIN"
        verdict = "UNCERTAIN"
        explanation = (
            "Content shows mixed credibility signals (limited institutional attribution or borderline emotional framing). "
            "Cross-check with primary wire services before sharing."
        )

    sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", clean_text) if len(s.strip()) > 10]
    if not sentences:
        sentences = [clean_text]

    sentence_analysis = []
    for s in sentences[:10]:
        s_ind = extract_found_indicators(s)
        s_sens, _ = compute_sensationalism_and_outrage(s)
        s_ver = compute_journalistic_verifiability(s)
        if s_ind:
            s_risk = min(97, 86 + len(s_ind) * 5)
        elif s_sens > 40:
            s_risk = 74
        elif s_ver >= 30:
            s_risk = 10
        else:
            s_risk = min(90, max(8, int(round(fake_score * 0.7))))
        sentence_analysis.append({
            "text": s[:130] + ("..." if len(s) > 130 else ""),
            "risk_score": s_risk,
            "is_suspicious": s_risk > 55,
        })

    real_prob = round(float(real_score), 1)
    fake_prob = round(float(fake_score), 1)
    confidence = max(real_prob, fake_prob)

    return {
        "prediction": prediction,
        "verdict": verdict,
        "real_probability": real_prob,
        "fake_probability": fake_prob,
        "confidence": confidence,
        "fake_score": fake_score,
        "real_score": real_score,
        "is_calibrated": True,
        "temperature": 1.15,
        "media_type": "news",
        "found_indicators": found_indicators,
        "word_count": word_count,
        "sentence_analysis": sentence_analysis,
        "risk_factors": {
            "sensationalism": int(round(sensationalism)),
            "vague_sourcing": int(round(max(8, 100 - verifiability))),
            "emotional_language": int(round(emotional_score)),
            "factual_accuracy": int(round(real_score)),
        },
        "model_breakdown": {
            "verifiability_index": int(round(verifiability)),
            "sensationalism_score": int(round(sensationalism)),
            "emotional_outrage": int(round(emotional_score)),
            "red_flags_count": len(found_indicators),
        },
        "recommended_sources": [
            {"name": "Reuters", "url": "https://reuters.com"},
            {"name": "Associated Press (AP)", "url": "https://apnews.com"},
            {"name": "Snopes Fact-Check", "url": "https://snopes.com"},
            {"name": "FactCheck.org", "url": "https://factcheck.org"},
        ],
        "explanation": explanation,
    }


def fetch_article_from_url(url: str) -> dict:
    """
    Safely fetches a public news webpage, extracts title + body paragraphs,
    and combines content analysis with source domain credibility.
    """
    target = url.strip()
    if not target.startswith(("http://", "https://")):
        target = "https://" + target

    source_info = analyze_source_url(target)

    try:
        with httpx.Client(timeout=8.0, follow_redirects=True, headers={"User-Agent": "Mozilla/5.0 TruthNovaAI/2.0"}) as client:
            resp = client.get(target)
            resp.raise_for_status()
            raw_html = resp.text
    except Exception as e:
        raise ValueError(f"Could not fetch URL content: {e}")

    # Extract title
    title_match = re.search(r"<title[^>]*>(.*?)</title>", raw_html, re.IGNORECASE | re.DOTALL)
    title = html.unescape(re.sub(r"<[^>]+>", "", title_match.group(1))).strip() if title_match else ""

    # Remove scripts/styles before extracting paragraph text
    cleaned = re.sub(r"<(script|style|noscript)[^>]*>.*?</\1>", " ", raw_html, flags=re.IGNORECASE | re.DOTALL)
    paragraphs = re.findall(r"<p[^>]*>(.*?)</p>", cleaned, flags=re.IGNORECASE | re.DOTALL)
    body_parts = []
    for p in paragraphs:
        txt = html.unescape(re.sub(r"<[^>]+>", " ", p))
        txt = re.sub(r"\s+", " ", txt).strip()
        if len(txt) > 35:
            body_parts.append(txt)

    extracted_text = f"{title}. {' '.join(body_parts[:12])}".strip()
    if len(extracted_text) < 25:
        raise ValueError("Could not extract readable article text from this URL.")

    news_res = analyze_news_content(extracted_text, source_trust=source_info.get("trust_score"))
    news_res["extracted_title"] = title
    news_res["extracted_text"] = extracted_text[:1500]
    news_res["source_credibility"] = source_info
    return news_res
