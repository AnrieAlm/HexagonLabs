#!/usr/bin/env python3
# ============================================
# HexagonLabs - Download Piper TTS Voice Model
# ============================================

from pathlib import Path
import requests
import sys

def download_piper_voice():
    MODEL_DIR = Path("backend/models/tts")
    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    
    # Voice: en_US-amy-medium (good quality, ~50MB)
    base_url = "https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/en/en_US/amy/medium"
    
    files = ["en_US-amy-medium.onnx", "en_US-amy-medium.onnx.json"]
    
    for filename in files:
        filepath = MODEL_DIR / filename
        if not filepath.exists():
            print(f"📥 Downloading {filename}...")
            try:
                response = requests.get(f"{base_url}/{filename}", timeout=300)
                response.raise_for_status()
                filepath.write_bytes(response.content)
                size_mb = filepath.stat().st_size / 1024 / 1024
                print(f"✅ Saved to {filepath} ({size_mb:.1f} MB)")
            except Exception as e:
                print(f"❌ Failed to download {filename}: {e}")
                return False
        else:
            size_mb = filepath.stat().st_size / 1024 / 1024
            print(f"✅ Already exists: {filepath} ({size_mb:.1f} MB)")
    
    print("\n🎤 Piper voice ready!")
    return True

if __name__ == "__main__":
    success = download_piper_voice()
    sys.exit(0 if success else 1)
