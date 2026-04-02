# ============================================
# HexagonLabs - Production Docker Image
# Container Name: Pasta
# Simplified & Robust Version - UPDATED
# ============================================

FROM python:3.10-slim

# Environment variables
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    DEBIAN_FRONTEND=noninteractive

WORKDIR /app

# ============================================
# System Dependencies
# ============================================
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    wget \
    ffmpeg \
    libsndfile1 \
    ca-certificates \
    git \
    && rm -rf /var/lib/apt/lists/* \
    && apt-get clean

# ============================================
# Piper TTS Installation (Robust Method)
# ============================================
RUN set -e; \
    echo "🔧 Installing Piper TTS..."; \
    if curl -fsSL -o /tmp/piper.tar.gz \
        "https://github.com/rhasspy/piper/releases/download/v1.2.0/piper_linux_x86_64.tar.gz" 2>/dev/null; then \
        echo "✅ Downloaded Piper via curl"; \
        tar -xzf /tmp/piper.tar.gz -C /tmp; \
        if [ -f /tmp/piper/piper ]; then \
            mv /tmp/piper/piper /usr/local/bin/piper; \
            chmod +x /usr/local/bin/piper; \
            echo "✅ Piper installed successfully"; \
        elif [ -f /tmp/piper ]; then \
            mv /tmp/piper /usr/local/bin/piper; \
            chmod +x /usr/local/bin/piper; \
            echo "✅ Piper installed successfully"; \
        else \
            echo "⚠️  Piper binary not found in archive, skipping..."; \
        fi; \
        rm -rf /tmp/piper.tar.gz /tmp/piper; \
    else \
        echo "⚠️  Could not download Piper (network/GitHub limit), skipping..."; \
        echo "💡  Piper can be mounted as volume at runtime if needed"; \
    fi; \
    if command -v piper >/dev/null 2>&1; then \
        piper --version 2>/dev/null || echo "✅ Piper binary present"; \
    else \
        echo "⚠️  Piper not installed - TTS will require volume mount"; \
    fi

# ============================================
# Python Dependencies
# ============================================
COPY backend/requirements.txt .
RUN pip install --upgrade pip && \
    pip install -r requirements.txt && \
    rm -rf /root/.cache/pip

# ============================================
# Application Code
# ============================================
COPY backend/ ./backend/
COPY frontend/ ./frontend/
COPY scripts/ ./scripts/

# Create directories with permissions
RUN mkdir -p \
    /app/backend/data/raw_docs \
    /app/backend/data/chroma_db \
    /app/backend/outputs/audio \
    /app/backend/uploads \
    /app/backend/models/tts \
    /app/backend/models/llm && \
    chmod -R 755 /app/backend/data /app/backend/outputs /app/backend/uploads /app/backend/models

# ============================================
# Piper Voice Model (Optional)
# ============================================
RUN if command -v piper >/dev/null 2>&1; then \
        echo "🎤 Downloading Piper voice model..."; \
        curl -fsSL -o /app/backend/models/tts/en_US-amy-medium.onnx \
            "https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/amy/medium/en_US-amy-medium.onnx" 2>/dev/null || \
            echo "⚠️  Could not download voice model, will mount at runtime"; \
        curl -fsSL -o /app/backend/models/tts/en_US-amy-medium.onnx.json \
            "https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/amy/medium/en_US-amy-medium.onnx.json" 2>/dev/null || true; \
    else \
        echo "⚠️  Skipping voice download (Piper not installed)"; \
    fi

# Create .gitkeep files
RUN touch /app/backend/uploads/.gitkeep /app/backend/data/raw_docs/.gitkeep

# ============================================
# Non-Root User (Security)
# ============================================
RUN useradd -m -u 1000 appuser && \
    chown -R appuser:appuser /app
USER appuser

# ============================================
# Runtime Configuration
# ============================================
EXPOSE 7860

HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:7860/health || exit 1

ENV HF_API_TOKEN="" \
    HF_MODEL_ID="FAO0-k4mrthrohrnoai34u50u/hexagon-llm-1.1b" \
    APP_HOST="0.0.0.0" \
    APP_PORT="7860" \
    MODEL_CACHE_DIR="/app/backend/models/llm"

# Add backend to Python path
ENV PYTHONPATH=/app:/app/backend

# ============================================
# Download Fine-Tuned LLM Model (CRITICAL FIXES)
# ============================================

# Accept HF token as build arg (for private repos)
ARG HF_TOKEN=""
ENV HF_TOKEN=${HF_TOKEN}

RUN python -c "import os, sys; \
from huggingface_hub import snapshot_download; \
repo_id = 'FAO0-k4mrthrohrnoai34u50u/hexagon-llm-1.1b'; \
local_dir = '/app/backend/models/llm'; \
token = os.environ.get('HF_TOKEN') if os.environ.get('HF_TOKEN') else None; \
print(f'📥 Downloading {repo_id} to {local_dir}...'); \
try: \
    snapshot_download( \
        repo_id=repo_id, \
        local_dir=local_dir, \
        token=token, \
        ignore_patterns=['*.bin', 'tensorboard/*', 'events.out.tfevents*', '*.pt'] \
    ); \
    files = os.listdir(local_dir); \
    print(f'✅ Downloaded {len(files)} files: {files[:5]}...'); \
    required = ['config.json']; \
    has_weights = any(f.endswith(('.safetensors', '.bin', '.pt')) for f in files); \
    if not all(os.path.exists(os.path.join(local_dir, f)) for f in required): \
        print(f'❌ Missing required files: {[f for f in required if not os.path.exists(os.path.join(local_dir, f))]}'); \
        sys.exit(1); \
    if not has_weights: \
        print('❌ No model weights found (.safetensors/.bin/.pt)'); \
        sys.exit(1); \
    total = sum(os.path.getsize(os.path.join(local_dir, f)) for f in files); \
    print(f'📦 Model size: {total / 1024 / 1024:.1f} MB ({total / 1024 / 1024 / 1024:.2f} GB)'); \
except Exception as e: \
    print(f'❌ Failed to download model: {e}'); \
    sys.exit(1)"

# ============================================
# Final Startup Command
# ============================================
CMD ["uvicorn", "backend.app:app", "--host", "0.0.0.0", "--port", "7860", "--log-level", "info"]