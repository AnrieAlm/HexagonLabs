# ⬡ Hexagon Labs - Intelligent Document Q&A System

> **A production-ready RAG (Retrieval-Augmented Generation) system with custom fine-tuned LLM, local TTS, and professional UI.**

```
┌─────────────────────────────────────────────────────────────┐
│                    HEXAGON LABS                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │   Frontend  │  │   Backend   │  │   Piper TTS │         │
│  │  React/HTML │─▶│  FastAPI    │─▶│  Local CPU  │         │
│  │  Port 3000  │  │  Port 8888  │  │  22050 Hz   │         │
│  └─────────────┘  └──────┬──────┘  └─────────────┘         │
│                          │                                   │
│                          ▼                                   │
│              ┌─────────────────────┐                        │
│              │  ChromaDB (Vector)  │                        │
│              │  Document Index     │                        │
│              └─────────────────────┘                        │
│                          │                                   │
│                          ▼                                   │
│              ┌─────────────────────┐                        │
│              │  Hugging Face Space │                        │
│              │  hexagon-llm-1.1b   │                        │
│              │  (FREE GPU/CPU)     │                        │
│              └─────────────────────┘                        │
└─────────────────────────────────────────────────────────────┘
```

---

## 📋 Table of Contents

1. [Overview](#-overview)
2. [Features](#-features)
3. [Architecture](#-architecture)
4. [Prerequisites](#-prerequisites)
5. [Installation](#-installation)
6. [Configuration](#-configuration)
7. [Usage](#-usage)
8. [API Reference](#-api-reference)
9. [Deployment Options](#-deployment-options)
10. [Troubleshooting](#-troubleshooting)
11. [Project Structure](#-project-structure)
12. [Contributing](#-contributing)
13. [License](#-license)

---

## 🎯 Overview

**Hexagon Labs** is an intelligent document question-answering system that combines:

- 🔍 **RAG Pipeline**: Retrieve relevant document chunks using ChromaDB vector search
- 🤖 **Custom LLM**: Fine-tuned `hexagon-llm-1.1b` model hosted on Hugging Face Spaces
- 🔊 **Local TTS**: Piper text-to-speech for on-device audio generation (no cloud dependency)
- 🎨 **Professional UI**: Glassmorphism design with real-time status indicators

**Use Cases:**
- Private document Q&A for teams
- Portfolio/demo project for AI engineering roles
- Educational tool for understanding RAG architectures
- Prototype for production AI assistants

**Key Differentiators:**
✅ Your custom fine-tuned model (not generic API calls)  
✅ Local TTS for privacy and offline capability  
✅ Hybrid architecture: cloud GPU for LLM + local for everything else  
✅ Production-ready code with error handling and logging  

---

## ✨ Features

### 🔍 Retrieval-Augmented Generation
- **Vector Search**: ChromaDB with sentence-transformers embeddings
- **Chunking**: Intelligent document splitting with overlap
- **Re-ranking**: Top-k retrieval with relevance scoring
- **Source Attribution**: Answers include cited document sources

### 🤖 Custom Language Model
- **Model**: `FAO0-k4mrthrohrnoai34u50u/hexagon-llm-1.1b` (fine-tuned TinyLlama)
- **Hosting**: Hugging Face Spaces with FREE GPU tier (30 hrs/month)
- **API**: Gradio client or REST API integration
- **Fallback**: Graceful degradation if cloud model unavailable

### 🔊 Text-to-Speech
- **Engine**: Piper TTS (onnxruntime, CPU-optimized)
- **Voice**: en_US-amy-medium (natural, 22050 Hz, 16-bit)
- **Output**: WAV files served via HTTP for browser playback
- **Privacy**: All audio generation happens locally

### 🎨 User Interface
- **Design**: Modern glassmorphism with dark/light mode
- **Real-time**: Live connection status, progress indicators
- **Accessibility**: Keyboard navigation, ARIA labels
- **Responsive**: Works on desktop, tablet, mobile

### 🔧 Developer Experience
- **Hot Reload**: Uvicorn + WatchFiles for instant backend updates
- **Logging**: Structured JSON logs with configurable levels
- **Testing**: curl examples, diagnostic scripts included
- **Documentation**: This README + inline code comments

---

## 🏗️ Architecture

### System Diagram

```
┌─────────────────────────────────────────────────────────┐
│                     CLIENT (Browser)                     │
│  ┌─────────────────────────────────────────────────┐   │
│  │  index.html  │  style.css  │  script.js         │   │
│  │  - Upload UI │  - Animations│  - API calls      │   │
│  │  - Chat UI   │  - Themes   │  - Audio playback │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────┬───────────────────────────────────────┘
                  │ HTTP (port 3000)
                  ▼
┌─────────────────────────────────────────────────────────┐
│                   BACKEND (FastAPI)                      │
│  ┌─────────────────────────────────────────────────┐   │
│  │  app.py              │  Main FastAPI app         │   │
│  │  rag.py              │  ChromaDB indexing/search │   │
│  │  llm.py              │  HF Space API client      │   │
│  │  tts.py              │  Piper CLI wrapper        │   │
│  │  utils.py            │  Helpers, config          │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────┬───────────────────────────────────────┘
                  │
    ┌─────────────┼─────────────┐
    ▼             ▼             ▼
┌────────┐ ┌────────┐ ┌────────┐
│ChromaDB│ │HF Space│ │Piper   │
│Vector  │ │API     │ │CLI     │
│Search  │ │(Cloud) │ │(Local) │
└────────┘ └────────┘ └────────┘
```

### Data Flow

1.  **User uploads document** → Backend chunks text → Embeds with sentence-transformers → Stores in ChromaDB
2.  **User asks question** → Backend embeds query → Retrieves top-k chunks from ChromaDB
3.  **RAG prompt construction** → Context + question formatted for LLM
4.  **LLM inference** → Call HF Space API → Receive generated answer
5.  **TTS generation** → Piper CLI converts answer to WAV → Serve via HTTP
6.  **Browser playback** → Audio element plays generated speech

### Technology Stack

| Component | Technology | Version | Purpose |
|-----------|-----------|---------|---------|
| **Frontend** | HTML5/CSS3/JS | - | User interface |
| **Backend** | FastAPI + Uvicorn | 0.104.1+ | REST API server |
| **Vector DB** | ChromaDB | 0.4.22 | Document indexing/search |
| **Embeddings** | sentence-transformers | 2.2.2 | Text vectorization |
| **LLM Client** | gradio_client / requests | 2.4.0+ | Space API communication |
| **TTS Engine** | Piper + onnxruntime | 1.4.0+ | Local speech synthesis |
| **Model Hosting** | Hugging Face Spaces | - | Cloud GPU for inference |
| **Virtual Env** | Python venv | 3.12+ | Dependency isolation |

---

## 📦 Prerequisites

### System Requirements
- **OS**: Linux (Ubuntu/Debian recommended), macOS, or WSL2 on Windows
- **Python**: 3.10+ (tested with 3.12)
- **RAM**: 8GB minimum (16GB recommended for local model loading)
- **Disk**: 10GB free space (models + vector DB + audio files)
- **Network**: Internet access for HF Space API calls

### Required System Packages (Ubuntu/Debian)
```bash
sudo apt update
sudo apt install -y \
    python3.12 \
    python3.12-venv \
    python3.12-dev \
    build-essential \
    libsndfile1-dev \
    portaudio19-dev \
    git \
    curl \
    ffmpeg
```

### Optional: Audio Playback
```bash
# For testing TTS output locally
sudo apt install -y alsa-utils  # Provides `aplay` command
```

---

## 🚀 Installation

### Step 1: Clone or Create Project Structure

```bash
# Create project directory
mkdir -p ~/Desktop/HexagonLabs/{backend,frontend}
cd ~/Desktop/HexagonLabs

# Initialize git (optional but recommended)
git init
```

### Step 2: Create Virtual Environment

```bash
# Create virtual environment
python3.12 -m venv lion

# Activate it
source lion/bin/activate

# Verify activation
which python  # Should show: ~/Desktop/HexagonLabs/lion/bin/python
```

### Step 3: Install Python Dependencies

```bash
# Create requirements.txt
cat > requirements.txt << 'EOF'
# Backend
fastapi==0.104.1
uvicorn[standard]==0.24.0
python-multipart==0.0.6

# RAG
chromadb==0.4.22
sentence-transformers==2.2.2

# LLM Client
requests==2.31.0
gradio_client>=2.4.0

# TTS
piper-tts==1.4.0
onnxruntime==1.16.3

# Utilities
python-dotenv==1.0.0
tqdm==4.66.1
EOF

# Install dependencies
pip install --upgrade pip
pip install -r requirements.txt
```

### Step 4: Download Piper TTS Model

```bash
# Create model directory
mkdir -p backend/models/tts

# Download voice model (60.3 MB)
python3 << 'EOF'
import requests
from pathlib import Path

MODEL_DIR = Path("backend/models/tts")
MODEL_DIR.mkdir(parents=True, exist_ok=True)

# Download model and config
base = "https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/en/en_US/amy/medium"
files = ["en_US-amy-medium.onnx", "en_US-amy-medium.onnx.json"]

for f in files:
    url = f"{base}/{f}"
    dest = MODEL_DIR / f
    if not dest.exists():
        print(f"Downloading {f}...")
        r = requests.get(url, stream=True)
        with open(dest, "wb") as out:
            for chunk in r.iter_content(8192):
                out.write(chunk)
        print(f"✅ Saved {dest} ({dest.stat().st_size/1e6:.1f} MB)")
    else:
        print(f"✅ Already exists: {dest}")
EOF
```

### Step 5: Configure Environment Variables

```bash
# Create .env file
cat > .env << 'EOF'
# === Hugging Face Configuration ===
# Get token at: https://huggingface.co/settings/tokens
HF_API_TOKEN=hf_YOUR_TOKEN_HERE

# Your custom model on HF Spaces
SPACE_ID=FAO0-k4mrthrohrnoai34u50u/RaccoonSpace
SPACE_API_URL=https://fa00-k4mrthrohrnoai34u50u--raccoonspace.hf.space/run/generate_answer

# Fallback: Public model if Space unavailable
HF_MODEL_ID=google/flan-t5-small
USE_LOCAL_LLM=false

# === Application Settings ===
APP_HOST=0.0.0.0
APP_PORT=8888
LOG_LEVEL=INFO

# === TTS Configuration ===
USE_LOCAL_TTS=true
PIPER_VOICE=en_US-amy-medium
PIPER_SAMPLE_RATE=22050

# === RAG Configuration ===
CHROMA_PERSIST_DIR=./backend/chroma_db
EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2
CHUNK_SIZE=512
CHUNK_OVERLAP=64
TOP_K_RETRIEVAL=3
EOF

# Set secure permissions
chmod 600 .env
```

---

## ⚙️ Configuration

### Environment Variables Reference

| Variable | Default | Description | Required |
|----------|---------|-------------|----------|
| `HF_API_TOKEN` | - | Hugging Face access token | ✅ Yes |
| `SPACE_ID` | `FAO0-k4mrthrohrnoai34u50u/RaccoonSpace` | HF Space identifier | ✅ Yes |
| `SPACE_API_URL` | Auto-generated | Full API endpoint URL | ✅ Yes |
| `HF_MODEL_ID` | `google/flan-t5-small` | Fallback model ID | ❌ No |
| `USE_LOCAL_LLM` | `false` | Load model locally instead of API | ❌ No |
| `APP_HOST` | `0.0.0.0` | Backend bind address | ❌ No |
| `APP_PORT` | `8888` | Backend port | ❌ No |
| `LOG_LEVEL` | `INFO` | Logging verbosity | ❌ No |
| `USE_LOCAL_TTS` | `true` | Use local Piper for TTS | ❌ No |
| `PIPER_VOICE` | `en_US-amy-medium` | Voice model name | ❌ No |
| `CHROMA_PERSIST_DIR` | `./backend/chroma_db` | Vector DB path | ❌ No |
| `EMBEDDING_MODEL` | `all-MiniLM-L6-v2` | Embedding model | ❌ No |
| `CHUNK_SIZE` | `512` | Document chunk size | ❌ No |
| `CHUNK_OVERLAP` | `64` | Chunk overlap tokens | ❌ No |
| `TOP_K_RETRIEVAL` | `3` | Number of chunks to retrieve | ❌ No |

### Getting Your Hugging Face Token

1.  Visit: https://huggingface.co/settings/tokens
2.  Click **"New token"**
3.  Configure:
    - **Name**: `hexagon-labs-demo`
    - **Role**: `Read` (for inference) or `Write` (for pushing models)
4.  Copy the token (starts with `hf_`)
5.  Paste into `.env` file

⚠️ **Security Note**: Never commit `.env` to version control. Add to `.gitignore`:
```bash
echo ".env" >> .gitignore
```

---

## ▶️ Usage

### Starting the Application

#### Terminal 1: Start Backend
```bash
cd ~/Desktop/HexagonLabs
source lion/bin/activate

# Kill any existing process on port 8888
lsof -ti:8888 | xargs kill -9 2>/dev/null

# Start backend with hot reload
cd backend
uvicorn app:app --reload --host 0.0.0.0 --port 8888
```

**Expected output:**
```
INFO:     Uvicorn running on http://0.0.0.0:8888
INFO:     Application startup complete.
✅ HexagonLabs AI is ready!
```

✅ **Keep this terminal open - do not press Ctrl+C**

#### Terminal 2: Start Frontend (New Window)
```bash
cd ~/Desktop/HexagonLabs/frontend
source ../lion/bin/activate

# Start simple HTTP server
python -m http.server 3000
```

**Expected output:**
```
Serving HTTP on 0.0.0.0 port 3000 (http://0.0.0.0:3000/) ...
```

✅ **Keep this terminal open too**

#### Browser: Access Application
```
http://localhost:3000
```

**You should see:**
- ✅ Hexagon Labs header with logo
- ✅ 🟢 Green "Connected" status indicator
- ✅ Upload Documents section with drag-and-drop
- ✅ Ask Questions chat interface
- ✅ System Information panel

---

### Testing the Full Flow

#### 1. Upload a Document
- Click **"Choose File"** or drag-drop a `.txt` file
- Click **"Upload & Index"**
- Watch backend logs for:
  ```
  📄 Indexing new document: TestforHexagon.txt
  Batches: 100%|████████| 13/13 [00:07<00:00, 1.66it/s]
  ✅ Indexed 404 chunks
  ✅ Document uploaded: TestforHexagon.txt
  ```

#### 2. Ask a Question
- Type in the question box: `Who is Anriel?`
- Click **"Ask"** or press Enter
- Watch backend logs for:
  ```
  🔍 Received question: Who is Anriel?
  📄 Retrieved 3 relevant chunks
  🤖 Calling Space API...
  ✅ Answer: 157 chars
  🔊 Generating speech...
  TTS: answer_*.wav (78432 bytes)
  ```

#### 3. Play the Audio
- Click **"Play Answer"** button
- 🎧 **Hear the Piper TTS voice read the answer**
- Audio files are saved to: `backend/outputs/audio/`

---

### API Testing with curl

#### Health Check
```bash
curl http://127.0.0.1:8888/
```
**Response:**
```json
{
  "status": "online",
  "message": "Hexagon Labs API running",
  "version": "1.0.0",
  "components": {
    "rag": "ok",
    "llm": "ok",
    "tts": "ok"
  }
}
```

#### Upload Document
```bash
curl -X POST http://127.0.0.1:8888/upload-document \
  -F "file=@/path/to/document.txt"
```
**Response:**
```json
{
  "message": "Document uploaded successfully",
  "filename": "document.txt",
  "chunks_indexed": 404
}
```

#### Ask Question
```bash
curl -X POST http://127.0.0.1:8888/ask \
  -H "Content-Type: application/json" \
  -d '{"question": "What is Hexagon Labs?"}'
```
**Response:**
```json
{
  "answer": "Hexagon Labs is a technology company...",
  "sources": [
    {"source": "document.txt", "score": 0.89},
    {"source": "document.txt", "score": 0.76}
  ],
  "audio_url": "/audio/answer_20260331_194027.wav"
}
```

#### List Indexed Documents
```bash
curl http://127.0.0.1:8888/documents
```
**Response:**
```json
{
  "documents": [
    {
      "filename": "TestforHexagon.txt",
      "chunks": 404,
      "indexed_at": "2026-03-31T19:40:03"
    }
  ]
}
```

---

## 🌐 API Reference

### Base URL
```
http://localhost:8888
```

### Endpoints

#### `GET /` - Health Check
```http
GET / HTTP/1.1
```

**Response (200 OK):**
```json
{
  "status": "online",
  "message": "Hexagon Labs API running",
  "version": "1.0.0",
  "components": {
    "rag": "ok",
    "llm": "ok", 
    "tts": "ok"
  },
  "uptime_seconds": 1234
}
```

#### `POST /upload-document` - Upload & Index Document
```http
POST /upload-document HTTP/1.1
Content-Type: multipart/form-data

[file]: (binary file data)
```

**Request:**
- **Content-Type**: `multipart/form-data`
- **Field**: `file` (required) - `.txt` file, max 1MB

**Response (200 OK):**
```json
{
  "message": "Document uploaded successfully",
  "filename": "document.txt",
  "chunks_indexed": 404,
  "indexed_at": "2026-03-31T19:40:03Z"
}
```

**Errors:**
- `400 Bad Request`: Invalid file type or size
- `500 Internal Server Error`: Indexing failed

#### `POST /ask` - Ask Question
```http
POST /ask HTTP/1.1
Content-Type: application/json

{
  "question": "What is Hexagon Labs?"
}
```

**Request:**
- **Content-Type**: `application/json`
- **Body**:
  - `question` (string, required): User's question

**Response (200 OK):**
```json
{
  "answer": "Hexagon Labs is a technology company specializing in AI and machine learning solutions...",
  "sources": [
    {
      "source": "document.txt",
      "score": 0.89,
      "text": "Hexagon Labs was founded to..."
    }
  ],
  "audio_url": "/audio/answer_20260331_194027.wav",
  "generated_at": "2026-03-31T19:40:27Z"
}
```

**Errors:**
- `400 Bad Request`: Missing question field
- `422 Unprocessable Entity`: Question too long
- `500 Internal Server Error`: LLM or TTS failure

#### `GET /documents` - List Indexed Documents
```http
GET /documents HTTP/1.1
```

**Response (200 OK):**
```json
{
  "documents": [
    {
      "filename": "TestforHexagon.txt",
      "chunks": 404,
      "indexed_at": "2026-03-31T19:40:03Z",
      "size_bytes": 12345
    }
  ],
  "total_chunks": 404,
  "storage_used_mb": 2.3
}
```

#### `GET /audio/{filename}` - Serve Audio File
```http
GET /audio/answer_20260331_194027.wav HTTP/1.1
```

**Response (200 OK):**
- **Content-Type**: `audio/wav`
- **Body**: Binary WAV audio data

**Headers:**
```
Content-Type: audio/wav
Content-Length: 78432
Cache-Control: public, max-age=3600
```

#### `GET /system-info` - System Diagnostics
```http
GET /system-info HTTP/1.1
```

**Response (200 OK):**
```json
{
  "app": {
    "version": "1.0.0",
    "python_version": "3.12.3",
    "platform": "Linux-6.8.0-x86_64"
  },
  "components": {
    "chromadb": {"version": "0.4.22", "status": "ok"},
    "piper": {"version": "1.4.0", "voice": "en_US-amy-medium", "status": "ok"},
    "llm": {
      "mode": "space_api",
      "space_id": "FAO0-k4mrthrohrnoai34u50u/RaccoonSpace",
      "status": "ok"
    }
  },
  "resources": {
    "memory_used_mb": 1234,
    "disk_used_gb": 5.6,
    "uptime_seconds": 3600
  }
}
```

---

## ☁️ Deployment Options

### Option 1: Local Development (Default)
✅ **Best for**: Development, testing, demos  
✅ **Cost**: Free  
✅ **Privacy**: All data stays local except LLM API calls  

**Setup**: Follow Installation section above  
**Limitations**: Requires local machine to be running  

### Option 2: Hugging Face Spaces (Cloud LLM + Local Everything Else)
✅ **Best for**: Portfolio demos, sharing with collaborators  
✅ **Cost**: Free (30 GPU hours/month)  
✅ **Scalability**: Handles multiple users via Space queue  

**Steps**:
1.  Create Space at https://huggingface.co/spaces
2.  Upload `app.py` + `requirements.txt` (Gradio interface)
3.  Request GPU upgrade in Space Settings
4.  Update local `.env` with Space API URL
5.  Keep RAG + TTS local, call Space for LLM

**Your Space**: https://huggingface.co/spaces/FAO0-k4mrthrohrnoai34u50u/RaccoonSpace

### Option 3: Full Cloud Deployment (Advanced)
✅ **Best for**: Production, enterprise use  
✅ **Cost**: $0.10-0.50/hour depending on provider  
✅ **Scalability**: Auto-scaling, load balancing  

**Platforms**:
- **Modal.com**: Serverless GPU, pay-per-second
- **RunPod**: Budget GPU instances
- **AWS SageMaker**: Enterprise ML platform
- **Google Cloud Run**: Serverless containers

**Architecture Changes**:
```
Local: [Frontend] → [Backend] → [ChromaDB] → [Piper]
Cloud: [Frontend] → [Backend API] → [ChromaDB Cloud] → [TTS Service] → [LLM Endpoint]
```

### Option 4: Fully Local (No Internet Required)
✅ **Best for**: Air-gapped environments, maximum privacy  
✅ **Cost**: Free  
✅ **Trade-off**: Slower inference, requires more RAM  

**Steps**:
1.  Download model weights locally:
    ```bash
    from huggingface_hub import snapshot_download
    snapshot_download("FAO0-k4mrthrohrnoai34u50u/hexagon-llm-1.1b", local_dir="./models/hexagon-llm")
    ```
2.  Update `llm.py` to use `transformers` pipeline instead of Space API
3.  Ensure sufficient RAM (6GB+ for 1.1B model)

**Performance**: ~5-15 seconds per answer on CPU, ~1-3 seconds on GPU

---

## 🐛 Troubleshooting

### Common Issues

#### 🔴 "Address already in use" on port 8888
```bash
# Kill process using port 8888
lsof -ti:8888 | xargs kill -9 2>/dev/null

# Or use different port
uvicorn app:app --reload --port 8889
```

#### 🔴 "Model is still loading" from Space API
- **Cause**: First-time model loading on CPU takes 5-10 minutes
- **Fix**: Wait and retry, or request GPU upgrade in Space Settings
- **Test**: `curl https://YOUR-SPACE.hf.space/run/generate_answer -d '{"data":["test",""]}'`

#### 🔴 TTS: "cannot convert 'AudioChunk' object to bytes"
- **Cause**: Piper Python API version mismatch
- **Fix**: Use CLI-based `tts.py` (included in this repo)
- **Verify**: `which piper` should return path to Piper executable

#### 🔴 Frontend shows red "Disconnected" dot
```bash
# Check backend is running
curl http://127.0.0.1:8888/

# Check frontend can reach backend
# In browser DevTools → Network tab → Look for failed requests to :8888

# Fix CORS if needed (should be enabled by default in app.py)
```

#### 🔴 Upload fails: "File type not supported"
- **Cause**: Only `.txt` files supported currently
- **Fix**: Convert PDF/DOCX to plain text first
- **Future**: Add `pypdf`, `python-docx` to requirements for more formats

#### 🔴 Audio doesn't play in browser
```bash
# Check file was created
ls -lh backend/outputs/audio/

# Test playback locally
aplay backend/outputs/audio/test.wav

# Check browser console for CORS or MIME type errors
# Ensure backend serves with Content-Type: audio/wav
```

### Diagnostic Script

Save as `diagnostic.sh` and run:
```bash
#!/bin/bash
echo "=== Hexagon Labs Diagnostic ==="

# Test backend
echo -e "\n1. Backend health:"
curl -s http://127.0.0.1:8888/ | python3 -m json.tool 2>/dev/null || echo "❌ Backend not responding"

# Test TTS
echo -e "\n2. TTS test:"
cd ~/Desktop/HexagonLabs && source lion/bin/activate
python3 -c "from backend.tts import text_to_speech; print('✅' if text_to_speech('Test','diag.wav') else '❌')" 2>&1 | tail -1

# Test Space API
echo -e "\n3. Space API test:"
python3 -c "
from gradio_client import Client
try:
    c = Client('FAO0-k4mrthrohrnoai34u50u/RaccoonSpace', verbose=False)
    ans = c.predict(question='Hi', context='', api_name='/generate_answer')
    print('✅ Space:', str(ans)[:50]+'...')
except Exception as e:
    print('❌ Space:', str(e)[:50])
" 2>/dev/null

# Check disk space
echo -e "\n4. Disk usage:"
du -sh backend/ 2>/dev/null || echo "N/A"

echo -e "\n=== Done ==="
```

Run with:
```bash
chmod +x diagnostic.sh
./diagnostic.sh
```

### Getting Help

1.  **Check logs**: Backend logs show detailed error messages
2.  **Test components individually**: Use curl examples above
3.  **Verify dependencies**: `pip list | grep -E "fastapi|chromadb|piper"`
4.  **Search issues**: Check GitHub Issues if this were a public repo
5.  **Ask for help**: Provide:
    - OS and Python version
    - Full error traceback
    - Steps to reproduce
    - Output of `./diagnostic.sh`

---

## 📁 Project Structure

```
HexagonLabs/
├── .env                      # Environment variables (DO NOT COMMIT)
├── .gitignore               # Git ignore rules
├── README.md                # This file
├── requirements.txt         # Python dependencies
├── diagnostic.sh           # Diagnostic script
│
├── lion/                    # Python virtual environment (auto-generated)
│   ├── bin/
│   ├── lib/
│   └── pyvenv.cfg
│
├── backend/                 # FastAPI backend
│   ├── app.py              # Main FastAPI application
│   ├── rag.py              # ChromaDB indexing and retrieval
│   ├── llm.py              # LLM client (Space API or local)
│   ├── tts.py              # Piper TTS wrapper (CLI-based)
│   ├── utils.py            # Helper functions, config loading
│   ├── models/             # Model files (downloaded)
│   │   └── tts/
│   │       ├── en_US-amy-medium.onnx
│   │       └── en_US-amy-medium.onnx.json
│   ├── chroma_db/          # ChromaDB persistence (auto-generated)
│   ├── outputs/            # Generated files
│   │   └── audio/          # TTS output WAV files
│   └── __pycache__/        # Python cache (auto-generated)
│
├── frontend/               # Static frontend
│   ├── index.html          # Main HTML page
│   ├── style.css           # Glassmorphism styles
│   ├── script.js           # Frontend logic, API calls
│   └── assets/             # Images, icons
│       └── logo.svg
│
└── docs/                   # Documentation (optional)
    ├── api.md             # Detailed API docs
    ├── architecture.md    # Architecture deep-dive
    └── deployment.md      # Deployment guides
```

### Key Files Explained

#### `backend/app.py`
- FastAPI application entry point
- Defines all API endpoints (`/`, `/upload-document`, `/ask`, etc.)
- Handles CORS, middleware, startup/shutdown events
- Integrates RAG, LLM, and TTS modules

#### `backend/rag.py`
- Document chunking with configurable size/overlap
- Embedding generation with sentence-transformers
- ChromaDB operations: add, query, delete
- Metadata handling for source attribution

#### `backend/llm.py`
- Space API client using `gradio_client` or `requests`
- Prompt formatting for instruction-tuned models
- Error handling and fallback logic
- Response parsing and cleanup

#### `backend/tts.py`
- Piper CLI wrapper (most reliable method)
- WAV file generation with proper headers
- Error handling and empty file prevention
- Configurable voice and sample rate

#### `frontend/script.js`
- Fetch API calls to backend endpoints
- Real-time UI updates with progress indicators
- Audio playback with Web Audio API
- Error handling and user feedback

---

## 🤝 Contributing

### Code of Conduct
- Be respectful and inclusive
- Focus on constructive feedback
- Assume good faith in discussions

### How to Contribute

1.  **Fork the repository** (if this were on GitHub)
2.  **Create a feature branch**: `git checkout -b feature/amazing-feature`
3.  **Make your changes** with clear commits
4.  **Test thoroughly**:
    ```bash
    # Run diagnostic script
    ./diagnostic.sh
    
    # Test all API endpoints with curl examples
    # Verify TTS creates playable audio
    # Check frontend works in multiple browsers
    ```
5.  **Update documentation** if adding features
6.  **Submit a pull request** with description of changes

### Pull Request Guidelines
- **Title**: Clear, concise description of change
- **Description**: What, why, how + testing performed
- **Tests**: Include or update tests if applicable
- **Documentation**: Update README or docs if user-facing change
- **Dependencies**: Note any new requirements in `requirements.txt`

### Coding Standards
- **Python**: PEP 8, type hints, docstrings
- **JavaScript**: ESLint rules, async/await over promises
- **CSS**: BEM naming, CSS variables for theming
- **Commits**: Conventional Commits format (`feat:`, `fix:`, `docs:`)

### Issue Reporting
When reporting bugs, include:
- **Environment**: OS, Python version, browser
- **Steps to reproduce**: Exact commands/actions
- **Expected vs actual behavior**
- **Logs/error messages**: Full traceback if available
- **Diagnostic output**: Results from `./diagnostic.sh`

---

## 📜 License

```
MIT License

Copyright (c) 2026 Anriel

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### Third-Party Licenses
This project depends on:
- **FastAPI**: MIT License
- **ChromaDB**: Apache 2.0 License
- **sentence-transformers**: Apache 2.0 License
- **Piper TTS**: MIT License
- **Hugging Face libraries**: Apache 2.0 License

All licenses are compatible with commercial and academic use.

---

## 🎓 Academic Use & Citation

If you use Hexagon Labs in academic work, please cite:

```bibtex
@software{anriel2026hexagonlabs,
  author = {Anriel},
  title = {Hexagon Labs: A Hybrid RAG System with Custom LLM and Local TTS},
  year = {2026},
  url = {https://github.com/anriel/hexagon-labs},
  note = {A production-ready retrieval-augmented generation system}
}
```

### Research Applications
- **RAG Evaluation**: Test different chunking strategies, embedding models
- **TTS Comparison**: Benchmark Piper against cloud TTS services
- **Hybrid Architectures**: Study cloud/local tradeoffs for AI systems
- **Fine-tuning**: Extend with your own model training pipelines

### Educational Value
- **Full-stack AI**: See how frontend, backend, ML, and DevOps integrate
- **Production Patterns**: Error handling, logging, configuration management
- **Cost Optimization**: Hybrid architecture minimizes cloud spend
- **Privacy Design**: Local TTS + selective cloud calls for sensitive data

---

## 🚀 Quick Start Summary

```bash
# 1. Clone/setup
mkdir -p ~/Desktop/HexagonLabs/{backend,frontend} && cd ~/Desktop/HexagonLabs
python3.12 -m venv lion && source lion/bin/activate
pip install -r requirements.txt

# 2. Download Piper model
mkdir -p backend/models/tts
# (Run Python download script from Installation section)

# 3. Configure
cp .env.example .env  # Then edit with your HF token

# 4. Start services
# Terminal 1: Backend
cd backend && uvicorn app:app --reload --port 8888

# Terminal 2: Frontend (new window)
cd ../frontend && python -m http.server 3000

# 5. Open browser
# http://localhost:3000
```

---

## 🙏 Acknowledgments

- **Hugging Face** for the Spaces platform and model hosting
- **Rhasspy** for the Piper TTS project
- **Chroma** team for the vector database
- **FastAPI** community for the excellent web framework
- **All open-source contributors** whose work made this possible

---

> **Hexagon Labs** - Building the future of intelligent document interaction, one question at a time. ⬡✨

*Last updated: March 31, 2026*  
*Version: 1.0.0*