
# VidSense AI — YouTube Video Summarization & Question Answering

An AI-powered application that converts YouTube video audio into text, generates concise summaries, and answers questions using Retrieval-Augmented Generation (RAG).

## 🚀 Features

- YouTube audio extraction using yt-dlp and FFmpeg.
- Speech-to-text transcription using OpenAI Whisper.
- Abstractive text summarization using BART.
- Semantic search using Hugging Face embeddings and ChromaDB.
- Context-aware question answering using Google Gemini.
- Interactive command-line interface and Streamlit web UI for multiple questions.
- Numbered transcript evidence alongside AI answers, downloadable summary and transcript.
- Validated single-video URLs and isolated temporary audio files.

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[YouTube URL] --> B[Audio Extraction]
    B --> C[Whisper Transcription]
    C --> D[Video Transcript]
    D --> E[BART Summarization]
    E --> F[Video Summary]
    D --> G[Text Chunking]
    G --> H[Text Embeddings]
    H --> I[ChromaDB]
    Q[User Question] --> I
    I --> J[Relevant Transcript Chunks]
    J --> K[Gemini LLM]
    Q --> K
    K --> L[Final Answer]
```

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Python | Core application logic |
| yt-dlp | YouTube audio extraction |
| FFmpeg | Audio processing and compression |
| OpenAI Whisper | Speech-to-text transcription |
| BART | Text summarization |
| Hugging Face | Text embeddings |
| all-MiniLM-L6-v2 | Sentence embedding model |
| LangChain | RAG pipeline |
| ChromaDB | Vector database and semantic search |
| Gemini 2.5 Pro | Answer generation |
| python-dotenv | Environment variable management |

## 📂 Project Structure

```text
Video-Q-A/
└── VideoQnA/
    ├── main.py
    ├── requirements.txt
    ├── README.md
    ├── .env.example
    └── Video/
        ├── downloader.py
        ├── transcriber.py
        ├── summarizer.py
        ├── embeddings.py
        └── llm.py
```

## ⚙️ Installation and Setup

### Prerequisites

- Python 3
- Git
- FFmpeg installed and available on PATH
- Google Gemini API Key

### 1. Clone the Repository

```bash
git clone https://github.com/krahul70248/Video-Q-A.git
cd Video-Q-A/VideoQnA
```

### 2. Create a Virtual Environment

```bash
python -m venv .venv
```

For Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

For Linux/macOS:

```bash
source .venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables

Create a `.env` file inside the `VideoQnA` directory and add your Gemini API key:

```env
GEMINI_API_KEY=your_api_key_here
```

You can obtain your API key from [Google AI Studio](https://aistudio.google.com/apikey).

**Note:** Never upload your actual API key or `.env` file to GitHub.

## ▶️ Usage

### Generate Video Summary

```bash
python main.py --url "YOUTUBE_URL" --summarize
```

### Ask a Specific Question

```bash
python main.py --url "YOUTUBE_URL" --question "What are the main topics discussed?"
```

### Interactive Question Answering

```bash
python main.py --url "YOUTUBE_URL"
```

Replace `YOUTUBE_URL` with an accessible YouTube video URL that you have permission to process.

## 🧠 How It Works

### 1. Audio Extraction

The application extracts audio from a YouTube video using yt-dlp and processes it using FFmpeg.

### 2. Speech-to-Text Transcription

OpenAI Whisper converts the extracted audio into a textual transcript.

### 3. Text Summarization

The BART transformer model generates a concise summary of the video transcript.

### 4. Text Chunking

The transcript is divided into smaller overlapping chunks to preserve context and improve information retrieval.

- Chunk size: 1000 characters
- Chunk overlap: 200 characters

### 5. Embedding Generation

The `sentence-transformers/all-MiniLM-L6-v2` model converts text chunks into 384-dimensional numerical vectors.

### 6. Vector Storage and Retrieval

The generated embeddings are stored in ChromaDB. When a user asks a question, the system performs semantic similarity search and retrieves the top three relevant transcript chunks.

### 7. Answer Generation

The retrieved context and user question are passed to Google Gemini, which generates a context-aware answer.

## 🔍 Retrieval-Augmented Generation (RAG)

RAG combines information retrieval with large language models to generate answers based on relevant external context.

```mermaid
flowchart LR
    A[User Question] --> B[Semantic Search]
    B --> C[ChromaDB]
    C --> D[Top 3 Relevant Chunks]
    D --> E[Context and Question]
    E --> F[Gemini LLM]
    F --> G[Generated Answer]
```

### Benefits of RAG

- Improves context relevance.
- Helps reduce hallucinations.
- Reduces unnecessary token consumption.
- Enables question answering over long video transcripts.
- Does not require training a language model from scratch.

## 💡 Example Use Cases

- Summarizing lengthy educational videos.
- Extracting important information from online lectures.
- Question answering over tutorials and podcasts.
- Understanding technical presentations.
- Generating quick revision notes for students.
- Extracting key insights from interviews.

### Example Questions

- What are the main topics discussed in this video?
- What is supervised learning?
- What is the difference between classification and regression?
- Which algorithms are explained in the lecture?

## ⚠️ Current Limitations

- The system primarily analyzes spoken content rather than visual frames.
- Transcription accuracy depends on audio quality.
- Model downloads and transcription may require substantial computing resources.
- Gemini API access is required for question answering.
- Generated summaries and answers may contain inaccuracies.
- Persistent vector storage should be isolated between different videos to prevent context mixing.

## 🔮 Future Enhancements

- [ ] Streamlit or React-based web interface.
- [ ] Timestamp-based answer citations.
- [ ] Video-specific vector database collections.
- [ ] Visual frame and slide understanding.
- [ ] Summary and retrieval quality evaluation.

## 👨‍💻 Author

**Rahul Kumar**

GitHub: [@krahul70248](https://github.com/krahul70248)

## ⭐ Support

If you find this project useful, consider giving the repository a star on GitHub!

---

**VidSense AI — Extract knowledge from videos without watching the entire content.**


## Reliability and privacy

Only HTTPS YouTube video URLs are accepted (watch, short links, Shorts and live-video links). Use videos you have permission to process. Audio files are created in a temporary directory and removed after transcription, including on failures. The vector store is isolated per video. Gemini receives retrieved excerpts and the question; numbered excerpts are displayed in the web interface so users can check the answer. Excerpt numbers are not timestamps, and AI answers can still be incorrect.

The Gemini key is required only when asking questions. Keep it in a local `.env` file; never commit it.

### Offline regression checks

```bash
cd VideoQnA
python -m unittest discover -s tests -v
python -m compileall -q Video app.py main.py
```

These tests use mocked dependencies and do not certify live YouTube downloads, model inference or Gemini responses.
