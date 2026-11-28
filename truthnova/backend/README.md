---
title: TruthNova AI Backend
emoji: 🛡️
colorFrom: blue
colorTo: indigo
sdk: docker
app_port: 8000
pinned: false
---

# 🛡️ TruthNova AI Backend — Multi-Modal Detection Engine

Production-grade AI backend powered by FastAPI, PyTorch, Transformers, OpenCV, and SciPy for detecting fake news, AI-generated text, image deepfakes, and video manipulations with high accuracy.

---

## 🧠 Model Architecture & Methodology

### 1. 🖼️ Image Deepfake & Synthetic Media Detection
- **Neural Vision Classifier**: Vision Transformer (ViT) fine-tuned for deepfake vs authentic face detection (`dima806/deepfake_vs_real_image_detection`).
- **Error Level Analysis (ELA)**: Computes pixel-wise JPEG compression residuals; tampered/synthetic segments exhibit anomalous compression noise. Generates an interactive Jet-colormap visual forensic heatmap (Base64 JPEG).
- **2D Fast Fourier Transform (FFT)**: Identifies high-frequency spectral grid artifacts characteristic of GANs and diffusion denoising.
- **Hardware & Software Metadata**: Extracts EXIF tags to distinguish camera sensors (Canon, Apple, Nikon) from generative AI signatures (Midjourney, Stable Diffusion, DALL-E, Firefly).

### 2. 🎥 Video Deepfake Detection
- **OpenCV Multi-Frame Pipeline**: Extracts and analyzes frames at equidistant temporal intervals.
- **Face Isolation**: Haar Cascade face detection crops facial regions with padding for targeted neural evaluation.
- **Temporal Coherence Analysis**: Inter-frame optical flow & pixel variance computation to catch facial boundary jitter, blending seam flickers, and synthetic warping.
- **Timeline Localization**: Outputs timestamped suspicious segments (e.g., `0:04 — 0:08`) and a frame-by-frame risk bar chart.

### 3. 🤖 AI-Generated Text Detection
- **Neural Classifier**: OpenAI RoBERTa sequence classification (`roberta-base-openai-detector`).
- **Perplexity & Shannon Entropy**: Measures token transition predictability.
- **Burstiness Metric**: Evaluates the coefficient of variation in sentence length and rhythmic pacing.
- **Discourse Marker Density**: Flags characteristic formulaic AI transitions.
- **Sentence-Level Scoring**: Sentence timeline breakdown to highlight specific AI-generated passages.

### 4. 📰 Fake News & Misinformation Analysis
- **Attribution & Verifiability Index**: Checks for verifiable institutional entities, named spokespersons, statistical data, and journalistic style.
- **Sensationalism & Clickbait Lexicon**: Identifies unverified urgency phrasing, conspiracy syntax, and all-caps manipulation.
- **Emotional Polarization & Outrage Density**: Flags manipulative fear/outrage language.
- **Sentence-Level Highlighting**: Flags suspicious claims directly in the input text.

### 5. 🌐 Source Credibility & Media Bias
- **Verified Registry**: Database of 100+ global news agencies, wire services, independent fact-checkers, state propaganda, and satire publications.
- **Algorithmic Profiler**: Evaluates unknown domains on TLD reputation, spoofing syntax, and credibility indicators.

---

## 🚀 Running the Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate       # On Linux/macOS: source venv/bin/activate
pip install -r requirements.txt
uvicorn app:app --reload --port 8000
```

- API Base: `http://localhost:8000`
- Swagger UI Documentation: `http://localhost:8000/docs`

---

## 🧪 Testing & Validation

Run the automated integration test suite:

```bash
python test_api.py
python test_video.py
```

---

## 🏋️ Model Training & Fine-Tuning Pipeline

To fine-tune models on your own custom datasets:

```bash
# Fine-tune Fake News detector on custom dataset:
python train_models.py --task news --epochs 3 --batch_size 16

# Fine-tune Vision Transformer Deepfake detector:
python train_models.py --task image --epochs 5 --batch_size 32

# Fine-tune AI Text detector:
python train_models.py --task ai-text --epochs 3 --batch_size 16
```
