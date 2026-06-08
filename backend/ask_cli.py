import os
import chromadb
from dotenv import load_dotenv
from sentence_transformers import SentenceTransformer
from groq import Groq

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

client_groq = Groq(api_key=GROQ_API_KEY)

DB_FOLDER = "chroma_db"

embedding_model = SentenceTransformer("all-MiniLM-L6-v2")

client = chromadb.PersistentClient(path=DB_FOLDER)
collection = client.get_or_create_collection(name="my_rag_collection")


def get_embedding(text):
    embedding = embedding_model.encode(text)
    return embedding.tolist()


def retrieve_context(question, top_k=3):
    question_embedding = get_embedding(question)

    results = collection.query(
        query_embeddings=[question_embedding],
        n_results=top_k
    )

    documents = results["documents"][0]
    return "\n\n".join(documents)


def ask_llm(question, context):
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

    response = client_groq.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[
            {"role": "user", "content": prompt}
        ],
        temperature=0.2
    )

    return response.choices[0].message.content


while True:
    question = input("\nAsk your question: ")

    if question.lower() in ["exit", "quit"]:
        break

    context = retrieve_context(question)
    answer = ask_llm(question, context)

    print("\nAnswer:")
    print(answer)