"""
TruthNova AI — Source Credibility & Media Bias Analyzer
Features 105+ categorized international news domains, scientific journals,
fact-checkers, wire services, satire publications, and misinformation outlets,
plus subdomain resolution and brand-spoofing detection.
"""

import re
import logging

logger = logging.getLogger("truthnova.source")

KNOWN_SOURCES = {
    # Wire Services
    "reuters.com": {"trust": 95, "bias": 6, "category": "Wire Service", "reputation": "Outstanding", "founded": 1851, "country": "UK/Global", "fact_check": "Very High Accuracy"},
    "apnews.com": {"trust": 96, "bias": 5, "category": "Wire Service", "reputation": "Outstanding", "founded": 1846, "country": "USA/Global", "fact_check": "Very High Accuracy"},
    "bloomberg.com": {"trust": 92, "bias": 12, "category": "Financial News", "reputation": "Excellent", "founded": 1990, "country": "USA", "fact_check": "High Accuracy"},
    "afp.com": {"trust": 94, "bias": 7, "category": "Wire Service", "reputation": "Outstanding", "founded": 1835, "country": "France/Global", "fact_check": "Very High Accuracy"},
    "upi.com": {"trust": 86, "bias": 12, "category": "Wire Service", "reputation": "Very Good", "founded": 1907, "country": "USA", "fact_check": "High Accuracy"},
    "pti.in": {"trust": 88, "bias": 10, "category": "Wire Service", "reputation": "Very Good", "founded": 1947, "country": "India", "fact_check": "High Accuracy"},

    # Fact Checkers
    "snopes.com": {"trust": 92, "bias": 14, "category": "Fact Checker", "reputation": "Excellent", "founded": 1994, "country": "USA", "fact_check": "Dedicated Verification"},
    "factcheck.org": {"trust": 93, "bias": 10, "category": "Fact Checker", "reputation": "Excellent", "founded": 2003, "country": "USA", "fact_check": "Annenberg Public Policy"},
    "politifact.com": {"trust": 88, "bias": 22, "category": "Fact Checker", "reputation": "Very Good", "founded": 2007, "country": "USA", "fact_check": "Poynter Institute"},
    "fullfact.org": {"trust": 92, "bias": 8, "category": "Fact Checker", "reputation": "Excellent", "founded": 2009, "country": "UK", "fact_check": "Independent Charity"},
    "altnews.in": {"trust": 88, "bias": 20, "category": "Fact Checker", "reputation": "Very Good", "founded": 2017, "country": "India", "fact_check": "IFCN Signatory"},
    "boomlive.in": {"trust": 90, "bias": 12, "category": "Fact Checker", "reputation": "Excellent", "founded": 2014, "country": "India", "fact_check": "IFCN Signatory"},
    "leadstories.com": {"trust": 90, "bias": 12, "category": "Fact Checker", "reputation": "Excellent", "founded": 2015, "country": "USA", "fact_check": "IFCN Signatory"},
    "checkyourfact.com": {"trust": 85, "bias": 25, "category": "Fact Checker", "reputation": "Good", "founded": 2017, "country": "USA", "fact_check": "IFCN Signatory"},

    # Scientific, Medical & Institutional
    "nature.com": {"trust": 97, "bias": 4, "category": "Scientific Journal", "reputation": "Outstanding", "founded": 1869, "country": "UK/Global", "fact_check": "Peer-Reviewed Science"},
    "science.org": {"trust": 97, "bias": 4, "category": "Scientific Journal", "reputation": "Outstanding", "founded": 1880, "country": "USA", "fact_check": "Peer-Reviewed AAAS"},
    "thelancet.com": {"trust": 96, "bias": 6, "category": "Medical Journal", "reputation": "Outstanding", "founded": 1823, "country": "UK", "fact_check": "Peer-Reviewed Medicine"},
    "nejm.org": {"trust": 97, "bias": 5, "category": "Medical Journal", "reputation": "Outstanding", "founded": 1812, "country": "USA", "fact_check": "Peer-Reviewed Medicine"},
    "who.int": {"trust": 93, "bias": 8, "category": "Public Health Body", "reputation": "Excellent", "founded": 1948, "country": "Global/UN", "fact_check": "Official Health Data"},
    "cdc.gov": {"trust": 93, "bias": 8, "category": "Public Health Body", "reputation": "Excellent", "founded": 1946, "country": "USA", "fact_check": "Official Health Data"},
    "nih.gov": {"trust": 95, "bias": 5, "category": "Research Agency", "reputation": "Outstanding", "founded": 1887, "country": "USA", "fact_check": "Peer-Reviewed Research"},
    "nasa.gov": {"trust": 97, "bias": 3, "category": "Space Agency", "reputation": "Outstanding", "founded": 1958, "country": "USA", "fact_check": "Primary Scientific Data"},
    "esa.int": {"trust": 96, "bias": 4, "category": "Space Agency", "reputation": "Outstanding", "founded": 1975, "country": "Europe", "fact_check": "Primary Scientific Data"},
    "un.org": {"trust": 90, "bias": 12, "category": "International Body", "reputation": "Excellent", "founded": 1945, "country": "Global", "fact_check": "Official UN Records"},
    "federalreserve.gov": {"trust": 96, "bias": 4, "category": "Central Bank", "reputation": "Outstanding", "founded": 1913, "country": "USA", "fact_check": "Official Economic Data"},

    # Public Broadcasters
    "bbc.com": {"trust": 89, "bias": 16, "category": "Public Broadcaster", "reputation": "Very Good", "founded": 1922, "country": "UK", "fact_check": "High Accuracy"},
    "bbc.co.uk": {"trust": 89, "bias": 16, "category": "Public Broadcaster", "reputation": "Very Good", "founded": 1922, "country": "UK", "fact_check": "High Accuracy"},
    "npr.org": {"trust": 87, "bias": 20, "category": "Public Broadcaster", "reputation": "Very Good", "founded": 1970, "country": "USA", "fact_check": "High Accuracy"},
    "pbs.org": {"trust": 90, "bias": 15, "category": "Public Broadcaster", "reputation": "Excellent", "founded": 1969, "country": "USA", "fact_check": "High Accuracy"},
    "dw.com": {"trust": 88, "bias": 12, "category": "Public Broadcaster", "reputation": "Very Good", "founded": 1953, "country": "Germany", "fact_check": "High Accuracy"},
    "france24.com": {"trust": 86, "bias": 15, "category": "Public Broadcaster", "reputation": "Very Good", "founded": 2006, "country": "France", "fact_check": "High Accuracy"},
    "cbc.ca": {"trust": 85, "bias": 22, "category": "Public Broadcaster", "reputation": "Very Good", "founded": 1936, "country": "Canada", "fact_check": "High Accuracy"},
    "abc.net.au": {"trust": 87, "bias": 18, "category": "Public Broadcaster", "reputation": "Very Good", "founded": 1932, "country": "Australia", "fact_check": "High Accuracy"},
    "nhk.or.jp": {"trust": 88, "bias": 12, "category": "Public Broadcaster", "reputation": "Very Good", "founded": 1926, "country": "Japan", "fact_check": "High Accuracy"},
    "euronews.com": {"trust": 84, "bias": 14, "category": "International News", "reputation": "Good", "founded": 1993, "country": "Europe", "fact_check": "High Accuracy"},
    "aljazeera.com": {"trust": 74, "bias": 32, "category": "International News", "reputation": "Mixed/Good", "founded": 1996, "country": "Qatar", "fact_check": "Strong International Coverage"},

    # Major Newspapers & Publishers
    "nytimes.com": {"trust": 84, "bias": 32, "category": "Newspaper", "reputation": "Good", "founded": 1851, "country": "USA", "fact_check": "High Editorial Standard"},
    "wsj.com": {"trust": 86, "bias": 45, "category": "Newspaper", "reputation": "Very Good", "founded": 1889, "country": "USA", "fact_check": "High Accuracy (News Section)"},
    "washingtonpost.com": {"trust": 82, "bias": 34, "category": "Newspaper", "reputation": "Good", "founded": 1877, "country": "USA", "fact_check": "Strong Reporting"},
    "theguardian.com": {"trust": 80, "bias": 35, "category": "Newspaper", "reputation": "Good", "founded": 1821, "country": "UK", "fact_check": "Good Editorial Standard"},
    "ft.com": {"trust": 90, "bias": 18, "category": "Financial News", "reputation": "Excellent", "founded": 1888, "country": "UK", "fact_check": "Very High Accuracy"},
    "economist.com": {"trust": 90, "bias": 22, "category": "Magazine", "reputation": "Excellent", "founded": 1843, "country": "UK", "fact_check": "Very High Accuracy"},
    "usatoday.com": {"trust": 78, "bias": 28, "category": "Newspaper", "reputation": "Good", "founded": 1982, "country": "USA", "fact_check": "High Accuracy"},
    "latimes.com": {"trust": 82, "bias": 30, "category": "Newspaper", "reputation": "Good", "founded": 1881, "country": "USA", "fact_check": "High Accuracy"},
    "chicagotribune.com": {"trust": 80, "bias": 40, "category": "Newspaper", "reputation": "Good", "founded": 1847, "country": "USA", "fact_check": "High Accuracy"},
    "bostonglobe.com": {"trust": 81, "bias": 30, "category": "Newspaper", "reputation": "Good", "founded": 1872, "country": "USA", "fact_check": "High Accuracy"},
    "theatlantic.com": {"trust": 82, "bias": 28, "category": "Magazine", "reputation": "Good", "founded": 1857, "country": "USA", "fact_check": "Strong Fact-Checking"},
    "newyorker.com": {"trust": 83, "bias": 26, "category": "Magazine", "reputation": "Good", "founded": 1925, "country": "USA", "fact_check": "Renowned Fact-Checking"},
    "time.com": {"trust": 80, "bias": 28, "category": "Magazine", "reputation": "Good", "founded": 1923, "country": "USA", "fact_check": "High Accuracy"},
    "thetimes.co.uk": {"trust": 82, "bias": 44, "category": "Newspaper", "reputation": "Good", "founded": 1785, "country": "UK", "fact_check": "High Accuracy"},
    "independent.co.uk": {"trust": 74, "bias": 32, "category": "Newspaper", "reputation": "Moderate", "founded": 1986, "country": "UK", "fact_check": "Generally Factual"},
    "telegraph.co.uk": {"trust": 75, "bias": 62, "category": "Newspaper", "reputation": "Moderate", "founded": 1855, "country": "UK", "fact_check": "Right-Leaning Editorial"},
    "thehindu.com": {"trust": 86, "bias": 24, "category": "Newspaper", "reputation": "Very Good", "founded": 1878, "country": "India", "fact_check": "High Editorial Standard"},
    "indianexpress.com": {"trust": 84, "bias": 25, "category": "Newspaper", "reputation": "Good", "founded": 1932, "country": "India", "fact_check": "High Editorial Standard"},
    "timesofindia.indiatimes.com": {"trust": 74, "bias": 45, "category": "Newspaper", "reputation": "Moderate", "founded": 1838, "country": "India", "fact_check": "Mainstream Broadsheet"},
    "hindustantimes.com": {"trust": 76, "bias": 44, "category": "Newspaper", "reputation": "Moderate", "founded": 1924, "country": "India", "fact_check": "Mainstream Broadsheet"},
    "ndtv.com": {"trust": 78, "bias": 32, "category": "Broadcast News", "reputation": "Good", "founded": 1988, "country": "India", "fact_check": "Mainstream News"},
    "scroll.in": {"trust": 76, "bias": 28, "category": "Digital News", "reputation": "Good", "founded": 2014, "country": "India", "fact_check": "Investigative Journalism"},
    "theprint.in": {"trust": 78, "bias": 45, "category": "Digital News", "reputation": "Good", "founded": 2017, "country": "India", "fact_check": "Balanced Analysis"},
    "straitstimes.com": {"trust": 82, "bias": 40, "category": "Newspaper", "reputation": "Good", "founded": 1845, "country": "Singapore", "fact_check": "High Accuracy"},
    "scmp.com": {"trust": 76, "bias": 42, "category": "Newspaper", "reputation": "Moderate", "founded": 1903, "country": "Hong Kong", "fact_check": "Generally Factual"},
    "japantimes.co.jp": {"trust": 84, "bias": 22, "category": "Newspaper", "reputation": "Good", "founded": 1897, "country": "Japan", "fact_check": "High Accuracy"},
    "lemonde.fr": {"trust": 86, "bias": 26, "category": "Newspaper", "reputation": "Very Good", "founded": 1944, "country": "France", "fact_check": "High Accuracy"},
    "spiegel.de": {"trust": 85, "bias": 24, "category": "Magazine", "reputation": "Very Good", "founded": 1947, "country": "Germany", "fact_check": "Strong Fact-Checking"},

    # Tech, Business & Reference
    "forbes.com": {"trust": 76, "bias": 48, "category": "Business News", "reputation": "Moderate", "founded": 1917, "country": "USA", "fact_check": "Staff Reliable / Contributors Vary"},
    "cnbc.com": {"trust": 82, "bias": 35, "category": "Financial News", "reputation": "Good", "founded": 1989, "country": "USA", "fact_check": "High Accuracy"},
    "marketwatch.com": {"trust": 78, "bias": 46, "category": "Financial News", "reputation": "Good", "founded": 1997, "country": "USA", "fact_check": "High Accuracy"},
    "techcrunch.com": {"trust": 82, "bias": 28, "category": "Tech News", "reputation": "Good", "founded": 2005, "country": "USA", "fact_check": "High Accuracy"},
    "wired.com": {"trust": 82, "bias": 28, "category": "Tech Magazine", "reputation": "Good", "founded": 1993, "country": "USA", "fact_check": "Strong Reporting"},
    "arstechnica.com": {"trust": 86, "bias": 22, "category": "Tech News", "reputation": "Very Good", "founded": 1998, "country": "USA", "fact_check": "High Technical Accuracy"},
    "theverge.com": {"trust": 80, "bias": 30, "category": "Tech News", "reputation": "Good", "founded": 2011, "country": "USA", "fact_check": "Reliable Tech Coverage"},
    "axios.com": {"trust": 84, "bias": 24, "category": "Digital News", "reputation": "Good", "founded": 2017, "country": "USA", "fact_check": "Concise Factual Reporting"},
    "politico.com": {"trust": 80, "bias": 32, "category": "Political News", "reputation": "Good", "founded": 2007, "country": "USA", "fact_check": "Strong Sourcing"},
    "thehill.com": {"trust": 78, "bias": 46, "category": "Political News", "reputation": "Good", "founded": 1994, "country": "USA", "fact_check": "Balanced News"},
    "propublica.org": {"trust": 92, "bias": 22, "category": "Investigative", "reputation": "Excellent", "founded": 2007, "country": "USA", "fact_check": "Pulitzer-Winning Verification"},
    "wikipedia.org": {"trust": 82, "bias": 15, "category": "Encyclopedia", "reputation": "Good", "founded": 2001, "country": "Global", "fact_check": "Citation-Backed Reference"},

    # Cable / Broadcast Networks
    "abcnews.go.com": {"trust": 82, "bias": 28, "category": "Broadcast News", "reputation": "Good", "founded": 1945, "country": "USA", "fact_check": "High Accuracy"},
    "cbsnews.com": {"trust": 82, "bias": 28, "category": "Broadcast News", "reputation": "Good", "founded": 1927, "country": "USA", "fact_check": "High Accuracy"},
    "nbcnews.com": {"trust": 81, "bias": 28, "category": "Broadcast News", "reputation": "Good", "founded": 1940, "country": "USA", "fact_check": "High Accuracy"},
    "cnn.com": {"trust": 73, "bias": 38, "category": "Cable News", "reputation": "Moderate", "founded": 1980, "country": "USA", "fact_check": "Generally Factual with Editorial Lean"},
    "foxnews.com": {"trust": 58, "bias": 72, "category": "Cable News", "reputation": "Mixed", "founded": 1996, "country": "USA", "fact_check": "Mixed Fact-Check Record"},
    "msnbc.com": {"trust": 65, "bias": 26, "category": "Cable News", "reputation": "Moderate", "founded": 1996, "country": "USA", "fact_check": "Opinion/Commentary Heavy"},
    "newsmax.com": {"trust": 38, "bias": 82, "category": "Partisan Cable", "reputation": "Low", "founded": 1998, "country": "USA", "fact_check": "Repeated Misleading Claims"},
    "oann.com": {"trust": 24, "bias": 90, "category": "Partisan Media", "reputation": "Not Credible", "founded": 2013, "country": "USA", "fact_check": "Frequent Disinformation"},
    "sky.com": {"trust": 80, "bias": 44, "category": "Broadcast News", "reputation": "Good", "founded": 1989, "country": "UK", "fact_check": "High Accuracy"},

    # Tabloids / Mixed / Hyper-Partisan
    "dailymail.co.uk": {"trust": 42, "bias": 68, "category": "Tabloid", "reputation": "Mixed/Low", "founded": 1896, "country": "UK", "fact_check": "Sensationalized Headlines"},
    "nypost.com": {"trust": 54, "bias": 68, "category": "Tabloid", "reputation": "Mixed", "founded": 1801, "country": "USA", "fact_check": "Sensationalized Framing"},
    "thesun.co.uk": {"trust": 38, "bias": 66, "category": "Tabloid", "reputation": "Low", "founded": 1964, "country": "UK", "fact_check": "Tabloid Sensationalism"},
    "breitbart.com": {"trust": 30, "bias": 86, "category": "Partisan Media", "reputation": "Low", "founded": 2007, "country": "USA", "fact_check": "Frequent Misleading Framing"},
    "dailywire.com": {"trust": 46, "bias": 78, "category": "Partisan Media", "reputation": "Mixed", "founded": 2015, "country": "USA", "fact_check": "Strong Ideological Lean"},
    "huffpost.com": {"trust": 62, "bias": 24, "category": "Digital News", "reputation": "Moderate", "founded": 2005, "country": "USA", "fact_check": "Left-Leaning Commentary"},
    "vox.com": {"trust": 74, "bias": 24, "category": "Digital News", "reputation": "Good", "founded": 2014, "country": "USA", "fact_check": "Explanatory Journalism"},

    # Satire Sites
    "theonion.com": {"trust": 5, "bias": 50, "category": "Satire", "reputation": "Satire Publication", "founded": 1988, "country": "USA", "fact_check": "Fictional Parody"},
    "babylonbee.com": {"trust": 8, "bias": 70, "category": "Satire", "reputation": "Satire Publication", "founded": 2016, "country": "USA", "fact_check": "Conservative Parody"},
    "clickhole.com": {"trust": 5, "bias": 50, "category": "Satire", "reputation": "Satire Publication", "founded": 2014, "country": "USA", "fact_check": "Fictional Parody"},
    "worldnewsdailyreport.com": {"trust": 4, "bias": 50, "category": "Satire/Fake", "reputation": "Satire Fabrication", "founded": 2013, "country": "Canada", "fact_check": "Purely Fictional Stories"},
    "empirenews.net": {"trust": 4, "bias": 50, "category": "Satire/Fake", "reputation": "Not Credible", "founded": 2014, "country": "USA", "fact_check": "Fabricated Viral Hoaxes"},

    # Known Misinformation, Conspiracy & State Propaganda
    "infowars.com": {"trust": 6, "bias": 95, "category": "Conspiracy Media", "reputation": "Not Credible", "founded": 1999, "country": "USA", "fact_check": "Repeatedly Fabricated Claims"},
    "naturalnews.com": {"trust": 8, "bias": 85, "category": "Medical Misinformation", "reputation": "Not Credible", "founded": 2005, "country": "USA", "fact_check": "Debunked Health Theories"},
    "beforeitsnews.com": {"trust": 10, "bias": 90, "category": "Unverified Conspiracy", "reputation": "Not Credible", "founded": 2008, "country": "USA", "fact_check": "Unmoderated Fabrication"},
    "rt.com": {"trust": 22, "bias": 80, "category": "State Media", "reputation": "Low", "founded": 2005, "country": "Russia", "fact_check": "State-Directed Propaganda"},
    "sputniknews.com": {"trust": 20, "bias": 82, "category": "State Media", "reputation": "Low", "founded": 2014, "country": "Russia", "fact_check": "State-Directed Propaganda"},
    "globaltimes.cn": {"trust": 28, "bias": 78, "category": "State Media", "reputation": "Low", "founded": 1993, "country": "China", "fact_check": "State-Directed Media"},
    "yournewswire.com": {"trust": 5, "bias": 88, "category": "Hoax Network", "reputation": "Not Credible", "founded": 2014, "country": "USA", "fact_check": "Known Fake News Network"},
    "newspunch.com": {"trust": 5, "bias": 88, "category": "Hoax Network", "reputation": "Not Credible", "founded": 2018, "country": "USA", "fact_check": "Known Fake News Network"},
    "thepeoplesvoice.tv": {"trust": 5, "bias": 90, "category": "Hoax Network", "reputation": "Not Credible", "founded": 2023, "country": "USA", "fact_check": "Rebranded NewsPunch Hoaxes"},
    "zerohedge.com": {"trust": 32, "bias": 78, "category": "Fringe Commentary", "reputation": "Low", "founded": 2009, "country": "USA", "fact_check": "Pseudonymous Conspiracy Content"},
}

BRAND_SPOOF_KEYWORDS = ["reuters", "apnews", "bbc", "cnn", "nytimes", "foxnews", "who", "cdc", "snopes"]


def extract_domain(url: str) -> str:
    url = url.lower().strip()
    url = re.sub(r"^https?://", "", url)
    url = re.sub(r"^www\.", "", url)
    domain = url.split("/")[0].split("?")[0].split("#")[0].split(":")[0]
    return domain


def _resolve_known_domain(domain: str):
    if domain in KNOWN_SOURCES:
        return domain, KNOWN_SOURCES[domain]
    # Try stripping subdomains (e.g. edition.cnn.com -> cnn.com, news.bbc.co.uk -> bbc.co.uk)
    parts = domain.split(".")
    for i in range(1, len(parts) - 1):
        candidate = ".".join(parts[i:])
        if candidate in KNOWN_SOURCES:
            return candidate, KNOWN_SOURCES[candidate]
    return domain, None


def analyze_source_url(url: str):
    raw_domain = extract_domain(url)
    matched_domain, info = _resolve_known_domain(raw_domain)

    if info is not None:
        trust = info["trust"]
        bias = info["bias"]
        category = info["category"]
        reputation = info["reputation"]
        founded = info.get("founded", "Registered Organization")
        country = info.get("country", "Global")
        fact_check_record = info.get("fact_check", "Verified in Database")
        in_db = True
        domain = matched_domain
    else:
        in_db = False
        domain = raw_domain
        base_trust = 55

        suspicious_tlds = [".xyz", ".top", ".buzz", ".click", ".bid", ".loan", ".win", ".club", ".info", ".icu", ".gq", ".tk"]
        if any(domain.endswith(tld) for tld in suspicious_tlds):
            base_trust -= 26

        if domain.count("-") >= 2:
            base_trust -= 20

        # Brand spoofing check (e.g., reuters-breaking-alert.xyz or bbc-news-live.com)
        if any(brand in domain for brand in BRAND_SPOOF_KEYWORDS) and "-" in domain:
            base_trust -= 25

        if domain.endswith(".edu") or domain.endswith(".gov") or domain.endswith(".ac.uk") or domain.endswith(".edu.in"):
            base_trust += 28
        elif domain.endswith(".org"):
            base_trust += 12

        trust = min(88, max(10, base_trust))
        bias = 50
        category = "Suspected Spoof / Unverified" if trust <= 35 else "Unregistered Web Domain"
        reputation = "High Risk" if trust <= 35 else "Moderate" if trust >= 65 else "Unverified"
        founded = "Independent Domain"
        country = "Global / Web"
        fact_check_record = "Heuristic Domain & TLD Risk Profiling"

    accuracy = min(99, max(5, trust + 2))
    transparency = min(99, max(5, int(round(trust * 0.88))))
    neutrality = max(5, 100 - bias)
    sourcing = min(99, max(5, int(round(trust * 0.92))))

    trust_label = "HIGH" if trust >= 80 else "MODERATE" if trust >= 60 else "LOW"
    bias_label = "Far Left" if bias < 20 else "Left" if bias < 40 else "Center" if bias < 60 else "Right" if bias < 80 else "Far Right"
    verdict = "CREDIBLE" if trust >= 70 else "QUESTIONABLE / LOW CREDIBILITY" if trust <= 40 else "MIXED CREDIBILITY"
    prediction = "REAL" if trust >= 70 else "FAKE" if trust <= 40 else "UNCERTAIN"

    return {
        "domain": domain,
        "url": url,
        "verdict": verdict,
        "prediction": prediction,
        "credibility_score": trust,
        "trust_score": trust,
        "real_probability": float(trust),
        "fake_probability": float(round(100.0 - trust, 1)),
        "confidence": float(trust if trust >= 50 else round(100.0 - trust, 1)),
        "in_database": in_db,
        "database_size": len(KNOWN_SOURCES),
        "bias_score": bias,
        "category": category,
        "reputation": reputation,
        "founded": founded,
        "country": country,
        "fact_check": fact_check_record,
        "credibility_profile": {
            "accuracy": accuracy,
            "transparency": transparency,
            "neutrality": neutrality,
            "sourcing": sourcing,
        },
        "trust_label": trust_label,
        "bias_label": bias_label,
    }
