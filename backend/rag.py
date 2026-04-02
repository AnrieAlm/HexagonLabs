# ============================================
# HexagonLabs - RAG Module
# ============================================

import chromadb
from chromadb.utils import embedding_functions
from pathlib import Path
import logging

logger = logging.getLogger(__name__)

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "backend" / "data"
RAW_DOCS_DIR = DATA_DIR / "raw_docs"
CHROMA_DIR = DATA_DIR / "chroma_db"
UPLOADS_DIR = BASE_DIR / "backend" / "uploads"

for d in [RAW_DOCS_DIR, CHROMA_DIR, UPLOADS_DIR]:
    d.mkdir(parents=True, exist_ok=True)

embedding_func = embedding_functions.SentenceTransformerEmbeddingFunction(model_name="all-MiniLM-L6-v2")
client = chromadb.PersistentClient(path=str(CHROMA_DIR))
collection = client.get_or_create_collection(name="knowledge_base", embedding_function=embedding_func)

def load_all_documents() -> str:
    all_text = []
    for d in [RAW_DOCS_DIR, UPLOADS_DIR]:
        if d.exists():
            for f in d.glob("*.txt"):
                try:
                    all_text.append(f"=== {f.name} ===\n{f.read_text(encoding='utf-8')}")
                except: pass
    return "\n\n".join(all_text)

def split_text(text: str, chunk_size: int = 500, overlap: int = 50) -> list:
    if not text: return []
    return [text[i:i+chunk_size].strip() for i in range(0, len(text), chunk_size - overlap) if text[i:i+chunk_size].strip()]

def index_document() -> bool:
    try:
        text = load_all_documents()
        if not text: return False
        chunks = split_text(text)
        if not chunks: return False
        if collection.count() == len(chunks) > 0: return True
        if collection.count() > 0:
            existing = collection.get()
            if existing.get("ids"): collection.delete(ids=existing["ids"])
        collection.add(ids=[f"chunk_{i}" for i in range(len(chunks))], documents=chunks)
        logger.info(f"✅ Indexed {len(chunks)} chunks")
        return True
    except Exception as e:
        logger.error(f"❌ Indexing failed: {e}")
        return False

def search_docs(query: str, n_results: int = 3) -> dict:
    if not query: return {"documents": [[]]}
    try:
        return collection.query(query_texts=[query], n_results=n_results, include=["documents"])
    except:
        return {"documents": [[]]}
