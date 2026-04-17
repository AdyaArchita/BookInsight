import os
import json
import requests
from openai import OpenAI
from langchain_openai import OpenAIEmbeddings, ChatOpenAI
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.vectorstores import Chroma
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain.chains import RetrievalQA
from django.conf import settings
from .models import Book, BookChunk
from django.core.cache import cache

class AIService:
    def __init__(self):
        self.use_local = os.getenv("USE_LOCAL_LLM", "False").lower() == "true"
        self.local_url = os.getenv("LOCAL_LLM_URL", "http://host.docker.internal:1234/v1")
        self.local_model = os.getenv("LOCAL_LLM_MODEL", "llama3")
        self.api_key = os.getenv("OPENAI_API_KEY")
        
        if self.use_local:
            # Use local embeddings (sentence-transformers) running locally on CPU/GPU
            self.embeddings = HuggingFaceEmbeddings(
                model_name="sentence-transformers/all-MiniLM-L6-v2"
            )
            self.model_name = self.local_model
        else:
            self.embeddings = OpenAIEmbeddings(openai_api_key=self.api_key)
            self.model_name = "gpt-4o-mini"

        self.vector_store_path = os.getenv("CHROMA_DB_PATH", "./chroma_db")

    def _call_llm(self, prompt, system_prompt="You are a helpful assistant."):
        """Robust caller for both Local and OpenAI models with caching."""
        cache_key = f"llm_resp_{hash(prompt + self.model_name)}"
        cached_resp = cache.get(cache_key)
        if cached_resp:
            return cached_resp

        if self.use_local:
            url = f"{self.local_url}/chat/completions"
            payload = {
                "model": self.model_name,
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": prompt}
                ],
                "temperature": 0.2, # Lower = more factual for RAG
                "stream": False
            }
            try:
                response = requests.post(url, json=payload, timeout=90)
                content = response.json()['choices'][0]['message']['content']
                cache.set(cache_key, content, 3600) # Cache for 1 hour
                return content
            except Exception as e:
                return f"Local LLM Error: {str(e)}"
        else:
            client = OpenAI(api_key=self.api_key)
            response = client.chat.completions.create(
                model=self.model_name,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.2
            )
            content = response.choices[0].message.content
            cache.set(cache_key, content, 3600)
            return content

    def generate_insights(self, book: Book):
        """Generates Summary, Genre, and Sentiment."""
        prompt = f"""
        Analyze the following book description and provide:
        1. A 150-200 word summary.
        2. A genre classification.
        3. Sentiment analysis of the description (Positive, Neutral, or Negative).
        
        Book Title: {book.title}
        Description: {book.description}
        
        Return the result in JSON format ONLY with keys: summary, genre, sentiment.
        """
        content = self._call_llm(prompt, system_prompt="You are a book analyst. Always return valid JSON.")
        
        try:
            # Handle potential markdown formatting from local LLMs
            if "```json" in content:
                content = content.split("```json")[1].split("```")[0].strip()
            elif "```" in content:
                content = content.split("```")[1].split("```")[0].strip()
            
            data = json.loads(content)
            book.summary = data.get('summary')
            book.genre = data.get('genre')
            book.sentiment = data.get('sentiment')
            book.save()
            return data
        except Exception as e:
            print(f"Error parsing AI response: {e}")
            return None

    def index_book(self, book: Book):
        """Smart Chunking: 1000 characters with 200 overlap."""
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=200
        )
        chunks = text_splitter.split_text(book.description)
        
        texts = []
        metadatas = []
        ids = []
        
        for i, text in enumerate(chunks):
            # We don't necessarily need to save every chunk in MySQL if Chroma handles it,
            # but we keep BookChunk for source traceability if requested.
            BookChunk.objects.create(
                book=book,
                chunk_text=text,
                chunk_index=i
            )
            texts.append(text)
            metadatas.append({"book_id": book.id, "title": book.title, "chunk_index": i})
            ids.append(f"book_{book.id}_chunk_{i}")
            
        vectorstore = Chroma(
            persist_directory=self.vector_store_path,
            embedding_function=self.embeddings,
            collection_name="books_collection"
        )
        vectorstore.add_texts(texts=texts, metadatas=metadatas, ids=ids)
        return len(chunks)

    def query_rag(self, query: str):
        """RAG pipeline to answer questions."""
        vectorstore = Chroma(
            persist_directory=self.vector_store_path,
            embedding_function=self.embeddings,
            collection_name="books_collection"
        )
        
        # We manually build the context for more control with local models
        docs = vectorstore.similarity_search(query, k=4)
        context = "\n\n".join([doc.page_content for doc in docs])
        
        prompt = f"""
        Use the following context to answer the question. If the answer isn't in the context, say you don't know based on the provided library.
        
        CONTEXT:
        {context}
        
        QUESTION: {query}
        
        Provide a detailed answer and mention the book titles used for the answer.
        """
        
        answer = self._call_llm(prompt, system_prompt="You are a helpful book research assistant.")
        
        sources = []
        seen_books = set()
        for doc in docs:
            bid = doc.metadata.get("book_id")
            if bid not in seen_books:
                sources.append({
                    "book_id": bid,
                    "title": doc.metadata.get("title")
                })
                seen_books.add(bid)
            
        return {
            "answer": answer,
            "sources": sources
        }

    def get_recommendations(self, book_id: int):
        """Vector-based similarity search (Bonus Feature)."""
        try:
            target_book = Book.objects.get(id=book_id)
            vectorstore = Chroma(
                persist_directory=self.vector_store_path,
                embedding_function=self.embeddings,
                collection_name="books_collection"
            )
            
            docs = vectorstore.similarity_search(target_book.description, k=6)
            recommended_ids = []
            for doc in docs:
                bid = doc.metadata.get("book_id")
                if bid and bid != target_book.id and bid not in recommended_ids:
                    recommended_ids.append(bid)
            
            return Book.objects.filter(id__in=recommended_ids[:4])
        except Exception:
            return Book.objects.none()
