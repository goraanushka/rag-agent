# RAGmind Integrated Frontend + Backend

This package connects your React UI to your Python RAG backend through FastAPI.

## 1. Backend setup

Open PowerShell / terminal in the `backend` folder:

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```

Open `.env` and add your Groq API key:

```env
GROQ_API_KEY=your_real_groq_api_key
```

Run the backend:

```bash
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

Check backend health:

```text
http://localhost:8000/api/health
```

## 2. Frontend setup

Open another terminal in the `frontend` folder:

```bash
cd frontend
npm install
npm run dev
```

Open:

```text
http://localhost:5173
```

## 3. How it works

- Login page calls `POST /api/login`.
- PDF upload calls `POST /api/upload`.
- Questions call `POST /api/ask`.
- Uploaded PDFs are saved in `backend/data`.
- Embeddings are stored in `backend/chroma_db`.

## 4. Important note

The old `ask.py` and `ingest.py` command-line files are kept as `ask_cli.py` and `ingest_cli.py`, but the integrated app uses `backend/app.py`.
