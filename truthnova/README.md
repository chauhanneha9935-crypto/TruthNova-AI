# 🛡️ TruthNova AI

**Advanced AI-powered platform for detecting fake news, deepfakes, AI-generated content, and misinformation.**

---

## 📁 Project Structure

```
truthnova/
├── frontend/           # React.js application
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.js
│   │   │   ├── Footer.js
│   │   │   ├── LoadingScreen.js
│   │   │   ├── ConfidenceMeter.js
│   │   │   └── ScanAnimation.js
│   │   ├── context/
│   │   │   └── AuthContext.js
│   │   ├── pages/
│   │   │   ├── Home.js
│   │   │   ├── About.js
│   │   │   ├── FakeNewsDetect.js
│   │   │   ├── ImageDetect.js
│   │   │   ├── VideoDetect.js
│   │   │   ├── AITextDetect.js
│   │   │   ├── SourceChecker.js
│   │   │   ├── Dashboard.js
│   │   │   ├── Report.js
│   │   │   ├── Contact.js
│   │   │   ├── Login.js
│   │   │   └── Signup.js
│   │   ├── styles/
│   │   │   └── global.css
│   │   ├── utils/
│   │   │   └── api.js
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
│
└── backend/            # Python FastAPI server
    ├── app.py
    ├── requirements.txt
    └── README.md
```

---

## 🚀 Quick Start

### Frontend (React)

```bash
cd frontend
npm install
npm start
# Opens at http://localhost:3000
```

### Backend (Python / FastAPI)

```bash
cd backend
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app:app --reload --port 8000
# API at http://localhost:8000
# Swagger UI at http://localhost:8000/docs
```

---

## 📄 Pages

| Route | Page |
|-------|------|
| `/` | Home / Landing Page |
| `/about` | About TruthNova AI |
| `/detect/news` | Fake News Detector |
| `/detect/image` | Image Deepfake Detection |
| `/detect/video` | Video Deepfake Detection |
| `/detect/ai-text` | AI Text Detection |
| `/detect/source` | Source Credibility Checker |
| `/dashboard` | User Dashboard |
| `/report` | Analysis Report |
| `/contact` | Contact Page |
| `/login` | Login |
| `/signup` | Sign Up |

---

## 🔧 Tech Stack

**Frontend:**
- React 18
- React Router v6
- Recharts (charts & graphs)
- Custom CSS with glassmorphism design
- Space Grotesk + Syne fonts

**Backend:**
- Python 3.11+
- FastAPI
- Uvicorn ASGI server
- Pydantic v2

---

## 🎨 Features

- ✅ Fake News Detection with NLP analysis
- ✅ Image Deepfake Detection with heatmap
- ✅ Video Deepfake Detection with frame timeline
- ✅ AI Text Detection (perplexity + burstiness)
- ✅ Source Credibility Checker
- ✅ Animated Confidence Meter (gauge)
- ✅ Real-time scan animation
- ✅ Probability charts (Recharts)
- ✅ Explainable AI explanations
- ✅ Full dashboard with history
- ✅ Detailed PDF-ready reports
- ✅ Auth system (login/signup)
- ✅ Responsive mobile layout
- ✅ Hamburger menu
- ✅ Page transition animations
- ✅ Glassmorphism design

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/analyze/news` | Fake news detection |
| POST | `/analyze/ai-text` | AI text detection |
| POST | `/analyze/source` | Source credibility |
| POST | `/analyze/image` | Image deepfake |
| POST | `/analyze/video` | Video deepfake |
| GET | `/dashboard/stats` | User stats |
| GET | `/stats/global` | Platform stats |
| POST | `/auth/login` | Authentication |
| POST | `/auth/signup` | Registration |

---

© 2025 TruthNova AI. Built for truth.
