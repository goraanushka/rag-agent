import os
import time
from pathlib import Path
from typing import List

import chromadb
from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pypdf import PdfReader
from sentence_transformers import SentenceTransformer
from groq import Groq

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent
UPLOAD_DIR = BASE_DIR / "data"
DB_FOLDER = str(BASE_DIR / "chroma_db")
COLLECTION_NAME = "my_rag_collection"

UPLOAD_DIR.mkdir(exist_ok=True)

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
if not GROQ_API_KEY:
    print("WARNING: GROQ_API_KEY is missing. Add it in backend/.env")

app = FastAPI(title="RAG Backend API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

embedding_model = SentenceTransformer("all-MiniLM-L6-v2")
chroma_client = chromadb.PersistentClient(path=DB_FOLDER)
collection = chroma_client.get_or_create_collection(name=COLLECTION_NAME)

def get_embedding(text: str) -> List[float]:
    return embedding_model.encode(text).tolist()

def chunk_text(text: str, chunk_size: int = 500, overlap: int = 100) -> List[str]:
    chunks = []
    start = 0
    while start < len(text):
        end = start + chunk_size
        chunk = text[start:end].strip()
        if chunk:
            chunks.append(chunk)
        start += chunk_size - overlap
    return chunks

def extract_pdf_text(file_path: Path) -> str:
    reader = PdfReader(str(file_path))
    text_parts = []
    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            text_parts.append(page_text)
    return "\n".join(text_parts).strip()

def index_text(text: str, source_name: str) -> int:
    chunks = chunk_text(text)
    if not chunks:
        return 0

    timestamp = int(time.time() * 1000)
    ids = [f"{source_name}_{timestamp}_{i}" for i in range(len(chunks))]
    embeddings = [get_embedding(chunk) for chunk in chunks]
    metadatas = [{"source": source_name} for _ in chunks]

    collection.add(
        ids=ids,
        embeddings=embeddings,
        documents=chunks,
        metadatas=metadatas,
    )
    return len(chunks)

def retrieve_context(question: str, top_k: int = 4) -> str:
    if collection.count() == 0:
        return ""

    results = collection.query(
        query_embeddings=[get_embedding(question)],
        n_results=min(top_k, collection.count()),
    )
    documents = results.get("documents", [[]])[0]
    return "\n\n".join(documents)

def ask_llm(question: str, context: str) -> str:
    if not context:
        return "I don't know based on the provided documents. Please upload a PDF or add text first."
    if not GROQ_API_KEY:
        raise HTTPException(status_code=500, detail="GROQ_API_KEY is missing in backend/.env")

    prompt = f"""
You are a helpful AI assistant.
Answer the question only using the given context.
If the answer is not present in the context, say:
"I don't know based on the provided documents."

Context:
{context}

Question:
{question}

Answer:
"""

    client = Groq(api_key=GROQ_API_KEY)
    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.2,
    )
    return response.choices[0].message.content

class LoginRequest(BaseModel):
    email: str
    password: str

class AskRequest(BaseModel):
    question: str

@app.get("/api/health")
def health():
    return {"status": "ok", "chunks": collection.count()}

@app.post("/api/login")
def login(payload: LoginRequest):
    if not payload.email or not payload.password:
        raise HTTPException(status_code=400, detail="Email and password are required")
    return {"ok": True, "user": {"email": payload.email}}

@app.post("/api/upload")
async def upload_document(file: UploadFile = File(...)):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")

    safe_name = Path(file.filename).name
    file_path = UPLOAD_DIR / safe_name
    content = await file.read()
    file_path.write_bytes(content)

    text = extract_pdf_text(file_path)
    if not text:
        raise HTTPException(status_code=400, detail="Could not extract readable text from this PDF")

    chunks_added = index_text(text, safe_name)
    return {
        "ok": True,
        "filename": safe_name,
        "size_bytes": len(content),
        "chunks_added": chunks_added,
        "total_chunks": collection.count(),
    }

@app.post("/api/ingest-text")
def ingest_text(text: str = Form(...), source: str = Form("manual_text")):
    if not text.strip():
        raise HTTPException(status_code=400, detail="Text is required")
    chunks_added = index_text(text, source)
    return {"ok": True, "source": source, "chunks_added": chunks_added, "total_chunks": collection.count()}

@app.post("/api/ask")
def ask(payload: AskRequest):
    if not payload.question.strip():
        raise HTTPException(status_code=400, detail="Question is required")
    context = retrieve_context(payload.question)
    answer = ask_llm(payload.question, context)
    return {"answer": answer}

@app.get("/api/documents")
def list_documents():
    files = []
    for path in sorted(UPLOAD_DIR.glob("*.pdf"), key=lambda p: p.stat().st_mtime, reverse=True):
        files.append({
            "name": path.name,
            "size_bytes": path.stat().st_size,
        })
    return {"documents": files, "chunks": collection.count()}
