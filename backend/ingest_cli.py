import os
import chromadb
from sentence_transformers import SentenceTransformer
from pypdf import PdfReader 

DATA_FOLDER = "data"
DB_FOLDER = "chroma_db"

embedding_model = SentenceTransformer("all-MiniLM-L6-v2")

client = chromadb.PersistentClient(path=DB_FOLDER)
try:
    client.delete_collection(name="my_rag_collection")
except:
    pass

collection = client.get_or_create_collection(name="my_rag_collection")


def chunk_text(text, chunk_size=500, overlap=100):
    chunks = []
    start = 0

    while start < len(text):
        end = start + chunk_size
        chunks.append(text[start:end])
        start += chunk_size - overlap

    return chunks


def get_embedding(text):
    embedding = embedding_model.encode(text)
    return embedding.tolist()


def load_documents():
    all_chunks = []

    for filename in os.listdir(DATA_FOLDER):
        file_path = os.path.join(DATA_FOLDER, filename)
        text = ""

        if filename.endswith(".txt"):
            with open(file_path, "r", encoding="utf-8") as file:
                text = file.read()

        elif filename.endswith(".pdf"):
            reader = PdfReader(file_path)

            for page in reader.pages:
                page_text = page.extract_text()

                if page_text:
                    text += page_text + "\n"

        if text.strip():
            chunks = chunk_text(text)

            for i, chunk in enumerate(chunks):
                all_chunks.append({
                    "id": f"{filename}_{i}",
                    "text": chunk,
                    "source": filename
                })

    return all_chunks


documents = load_documents()

for doc in documents:
    embedding = get_embedding(doc["text"])

    collection.add(
        ids=[doc["id"]],
        embeddings=[embedding],
        documents=[doc["text"]],
        metadatas=[{"source": doc["source"]}]
    )

print(f"Added {len(documents)} chunks to ChromaDB.")