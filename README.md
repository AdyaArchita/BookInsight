# BookInsight - Document Intelligence Platform (AI Book Insight System)

A high-end, production-ready AI Book Insight system built for the Document Intelligence Platform assignment. This project uses RAG (Retrieval-Augmented Generation) with a **Local LLM** for privacy and efficiency.

## 🚀 Final Internship Submission Overview
- **Deadline:** April 18, 2026, 11:55 PM
- **Core Goal:** Build a full-stack platform that scrapes, processes, and queries book data using AI.

## 🛠️ Tech Stack
- **Backend:** Django 5, Django REST Framework, MySQL 8.0
- **Vector Store:** ChromaDB (Persistence enabled)
- **Frontend:** Next.js 15, Tailwind CSS, Lucide Icons
- **AI Integration:** **Local LLM (LM Studio)** / OpenAI fallback
- **RAG Engine:** LangChain + Sentence Transformers (`all-MiniLM-L6-v2`)
- **Automation:** Selenium (Headless Chrome)

## ✨ Premium Features (Bonus Marks Included)
- **[Bonus] Local LLM Integration:** Optimized for LM Studio using `host.docker.internal` bridge.
- **[Bonus] Smart Chunking:** Implements Recursive Character Splitting (1000 size / 200 overlap) for high-quality RAG context.
- **[Bonus] Response Caching:** AI responses are cached to minimize redundant local model calls.
- **[Bonus] Multi-Page Scraper:** Selenium-based engine with a background processing API.
- **[Requirement] Source Citations:** Every AI answer includes clickable source book links.
- **[Requirement] AI Insights:** Automated Summary, Genre Classification, and Sentiment Analysis.

## 🐳 Docker Setup Instructions

### 1. Prerequisites
- **Docker & Docker Compose**
- **LM Studio** (Running on your host machine)

### 2. Configure LM Studio (Host Machine)
- Load a model (e.g., `Llama 3`, `Mistral`).
- Go to the **Local Server** tab.
- Set port to `1234`.
- **CRITICAL:** Ensure "Cross-Origin Resource Sharing (CORS)" is **ON**.
- Start the Server.

### 3. Launch with Docker
1. Clone the repository and navigate to the root.
2. Build and start the containers:
   ```bash
   docker-compose up --build
   ```
3. The system will automatically:
   - Start MySQL and wait for it to be healthy.
   - Launch the Django backend on `http://localhost:8000`.
   - Launch the Next.js frontend on `http://localhost:3000`.

## 📖 API Documentation (REST)
- `GET /api/books/`: List all scraped books.
- `GET /api/books/{id}/recommend/`: Get vector-based recommendations.
- `POST /api/books/process/`: Trigger automated Selenium scraper.
- `POST /api/rag/query/`: Ask context-aware questions.

## ❓ Sample Q&A from the System
- **User:** "What themes are prevalent in the science fiction books?"
- **AI:** "Based on the internal library, the science fiction collection focuses heavily on space exploration and sentient AI... (Source: *The Martian*, *Foundation*)"
- **User:** "Recommend a book similar to '1984'."
- **AI:** "You might enjoy 'Brave New World' which also explores dystopian themes through vector similarity analysis."

## 🚀 Quick Start (Scraping Data)
Once the app is running:
1. Go to `http://localhost:3000/upload`.
2. Click **"Start Auto-Scraper"**.
3. Wait for 1-2 minutes; the system will scrape the web, generate AI insights, and index everything into the vector database.
4. Go to **"Ask AI"** to start querying.