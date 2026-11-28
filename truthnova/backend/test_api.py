import io
import numpy as np
from PIL import Image
from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_endpoints():
    print("Testing TruthNova API Endpoints...", flush=True)

    # 1. Root & Health
    r = client.get("/")
    assert r.status_code == 200, f"Root failed: {r.status_code}"
    print("[OK] GET / passed", flush=True)

    r = client.get("/health")
    assert r.status_code == 200, f"Health failed: {r.status_code}"
    print("[OK] GET /health passed", flush=True)

    # 2. Live Daily Fake News Feed
    r = client.get("/live-news")
    assert r.status_code == 200, f"Live news failed: {r.text}"
    live_res = r.json()
    assert live_res.get("total_count", 0) > 0 and live_res.get("cache_date"), "Live news empty"
    print(f"[OK] GET /live-news passed -> date: {live_res['cache_date']}, items: {live_res['total_count']}, rss: {live_res.get('live_rss_count')}", flush=True)

    # 3. Fake News Endpoint (Fake & Real + Edge cases)
    fake_news_payload = {
        "text": "Shocking news: An unnamed source in a secret meeting confirmed that drinking bleach cures 100% of illnesses. Share before deleted!"
    }
    r = client.post("/analyze/news", json=fake_news_payload)
    assert r.status_code == 200, f"News fake failed: {r.text}"
    news_res = r.json()
    assert news_res["prediction"] == "FAKE", f"Expected FAKE, got {news_res['prediction']}"
    print(f"[OK] POST /analyze/news (Fake) passed -> verdict: {news_res['verdict']}, fake_score: {news_res['fake_score']}", flush=True)

    real_news_payload = {
        "text": "WASHINGTON — The Federal Reserve on Wednesday held its benchmark interest rate steady at a 22-year high, according to official statements."
    }
    r = client.post("/analyze/news", json=real_news_payload)
    assert r.status_code == 200, f"News real failed: {r.text}"
    news_res2 = r.json()
    assert news_res2["prediction"] == "REAL", f"Expected REAL, got {news_res2['prediction']}"
    print(f"[OK] POST /analyze/news (Real) passed -> verdict: {news_res2['verdict']}, fake_score: {news_res2['fake_score']}", flush=True)

    # 4. AI Text Endpoint
    ai_payload = {
        "text": "Furthermore, it is important to note that the integration of artificial intelligence necessitates a multifaceted understanding of this paradigm shift. In conclusion, we must leverage comprehensive solutions across diverse domains."
    }
    r = client.post("/analyze/ai-text", json=ai_payload)
    assert r.status_code == 200, f"AI text failed: {r.text}"
    ai_res = r.json()
    assert ai_res["prediction"] == "FAKE", f"Expected FAKE for AI text, got {ai_res['prediction']}"
    print(f"[OK] POST /analyze/ai-text (AI) passed -> verdict: {ai_res['verdict']}, ai_score: {ai_res['ai_score']}", flush=True)

    human_payload = {
        "text": "Yesterday I had lunch with my buddy at a small diner down the street. The fries were a bit cold, but we had a good laugh talking about our high school years. Need to visit more often."
    }
    r = client.post("/analyze/ai-text", json=human_payload)
    assert r.status_code == 200, f"Human text failed: {r.text}"
    human_res = r.json()
    assert human_res["prediction"] == "REAL", f"Expected REAL for Human text, got {human_res['prediction']}"
    print(f"[OK] POST /analyze/ai-text (Human) passed -> verdict: {human_res['verdict']}, ai_score: {human_res['ai_score']}", flush=True)

    # 5. Source Endpoint (105+ domains + subdomain + brand spoof)
    r = client.post("/analyze/source", json={"url": "https://edition.cnn.com/politics"})
    assert r.status_code == 200, f"Source subdomain failed: {r.text}"
    src_res = r.json()
    assert src_res["in_database"] is True, "Subdomain resolution failed"
    print(f"[OK] POST /analyze/source (Subdomain) passed -> trust_score: {src_res['trust_score']}, domain: {src_res['domain']}", flush=True)

    r = client.post("/analyze/source", json={"url": "reuters-breaking-alert.xyz"})
    assert r.status_code == 200, f"Source spoof failed: {r.text}"
    src_spoof = r.json()
    assert src_spoof["prediction"] == "FAKE", f"Expected FAKE for spoof domain, got {src_spoof}"
    print(f"[OK] POST /analyze/source (Spoof) passed -> trust_score: {src_spoof['trust_score']}, category: {src_spoof['category']}", flush=True)

    # 6. Image Endpoint + Auto Endpoint
    img = Image.fromarray(np.uint8(np.random.randint(0, 255, (224, 224, 3))))
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    buf.seek(0)
    files = {"file": ("test.jpg", buf, "image/jpeg")}
    r = client.post("/analyze/image", files=files)
    assert r.status_code == 200, f"Image failed: {r.text}"
    img_res = r.json()
    assert "model_breakdown" in img_res, "Missing model_breakdown"
    print(f"[OK] POST /analyze/image passed -> verdict: {img_res['verdict']}, fake_score: {img_res['fake_score']}, heatmap: {bool(img_res.get('heatmap_b64'))}", flush=True)

    buf.seek(0)
    r = client.post("/analyze/auto", files={"file": ("auto_test.jpg", buf, "image/jpeg")})
    assert r.status_code == 200, f"Auto image failed: {r.text}"
    print(f"[OK] POST /analyze/auto (Image) passed -> type: {r.json()['type']}", flush=True)

    # 7. History & Dashboard Stats
    r = client.get("/history")
    assert r.status_code == 200 and len(r.json().get("items", [])) > 0, "History empty"
    first_id = r.json()["items"][0]["id"]
    r_one = client.get(f"/history/{first_id}")
    assert r_one.status_code == 200, "Get single history item failed"
    print(f"[OK] GET /history passed -> {len(r.json()['items'])} record(s)", flush=True)

    r = client.get("/dashboard/stats")
    assert r.status_code == 200 and r.json()["total_scans"] > 0, f"Dashboard failed: {r.text}"
    print(f"[OK] GET /dashboard/stats passed -> total_scans: {r.json()['total_scans']}", flush=True)

    print("\nALL BACKEND API TESTS PASSED SUCCESSFULLY!", flush=True)


if __name__ == "__main__":
    test_endpoints()
