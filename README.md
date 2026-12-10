# VidSense AI — Multilingual Learning Workspace

**Learn from videos, reading material and conversations at your own pace, in your preferred language.**

[Open the live learning workspace](https://vidsense-ai-learning-rahul.rahul-kumar-5568.chatgpt.site/) · [Getting started](https://vidsense-ai-learning-rahul.rahul-kumar-5568.chatgpt.site/start) · [Contributing](CONTRIBUTING.md) · [Automated checks](https://github.com/krahul70248/Video-Q-A/actions)

Founded and developed by Rahul Kumar. VidSense AI started as a video question-answering pipeline and grew into an evidence-oriented study workspace.

| Learning tool | What it offers |
| --- | --- |
| Video Q&A | Transcript-based summaries, semantic retrieval, evidence excerpts and optional Gemini tutoring |
| Watch Companion | Authorized subtitles and playback-position-aware evidence, without capturing protected streams |
| Read & Learn | Study authorized text, documents and passages; search, revise and optionally translate |
| Speaking Classroom | Starter conversations, typed practice and device-dependent speech features |
| Public learning workspace | Local study tools, research discovery, learning pathways and optional free-quota Cloudflare pilot |

**Privacy by design:** cloud actions require explicit consent for the current text and selected languages; local tools remain available without paid AI. Speech and inference depend on device capabilities and provider availability. Generated output is not guaranteed accurate.

The original Python video pipeline remains available below; the public web app, browser extension and mobile candidate have separate setup and verification paths.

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
| paraphrase-multilingual-MiniLM-L12-v2 | Sentence embedding model |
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

The `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2` model converts text chunks into 384-dimensional numerical vectors.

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

## Student learning workspace

Open the Streamlit UI using `cd VideoQnA && streamlit run app.py`. Paste an authorized YouTube link or lecture transcript. Choose a preferred explanation language (including Hindi and Roman-script Hinglish), your knowledge level, and one of seven learning modes:

- Ask a question
- Explain from basics
- Deep technical dive
- Revision notes
- Practice quiz (answers initially withheld by instruction)
- Check my answer (paste the question and your attempt)
- Interview preparation

For example, after processing a neural networks lecture, select Hinglish, Beginner, Explain from basics and enter "Backpropagation". For a deeper explanation, change the level to Advanced and select Deep technical dive. Download the study session with its retrieved excerpts as Markdown.

The multilingual embedding model supports cross-language retrieval; the response language is a Gemini instruction rather than a guaranteed translation. The original audio is translated into English by Whisper, and the BART summary remains English. Study responses are based on selected excerpts, not guaranteed comprehensive coverage. Verify important explanations and quiz feedback against the source.

CLI example:

```bash
python main.py --url "https://www.youtube.com/watch?v=VIDEO_ID" --question "Explain gradient descent" --language Hinglish --level Beginner --mode "Explain from basics"
```

Offline unit tests verify study preferences, quiz instructions, export evidence and existing safety regressions. Live model quality and actual multilingual answers require separate inference testing with configured credentials.

## Quick real-world smoke test (no API key)

From `VideoQnA`, install Streamlit (`python -m pip install streamlit`) and run
`python -m streamlit run app.py`. Choose **Try a sample lesson**, load it, and
search for "backpropagation". The local keyword engine, transcript export, and
extractive overview work without external AI services. This mode does not
generate tutoring answers, translate text, or grade quizzes. For those features
set GEMINI_API_KEY; for semantic retrieval install the full requirements and
select the semantic engine. BART summarization remains optional and English-oriented.
Whisper now defaults to base and preserves the original spoken language;
set WHISPER_MODEL=medium for a potentially more accurate but slower model.
Gemini uses the google-genai SDK and GEMINI_MODEL (default gemini-2.5-flash).

Run UI integration tests (actual Streamlit widget execution, mocked Gemini):
```bash
cd VideoQnA
python -m pip install streamlit
python -m unittest discover -s integration -v
```
The tests cover all seven learning-mode request paths, language selection,
sample and pasted transcripts, evidence search, clear session, invalid URL,
and provider failure. These tests do not verify live YouTube or Gemini output
quality, semantic-model performance, or browser visual layout.


## Watch Companion (authorized subtitles)

Open **Watch Companion** from the Streamlit sidebar. Try the original fictional
mystery demo at 45 seconds and search for "forged". Search "clock tower" to
verify that future dialogue is excluded; change the viewing point to 140
seconds to see the later cue. Rewind to 45 seconds to hide it again.

For your own video, podcast or streaming title, supply an authorized UTF-8
SRT or WebVTT subtitle file (up to 2 MB) or paste subtitle text. Keep playback
open separately and enter the current viewing position in seconds. Local
keyword search shows timestamped cues ending at or before that position.
Optional Gemini explanations send selected cues and the question to Gemini;
the model may still speculate, so use local mode for strict subtitle-only
evidence. The sample Hinglish explanation is authored demo text.

This is **not** a direct integration with Prime Video, MX Player, Netflix,
or other protected streaming services. It does not download protected content,
capture screens, sync playback, or extract subtitles from a streaming account.
Availability of authorized subtitle files varies by title and service.

## Desktop browser extension + mobile companion

The [companion directory](companion/) contains a Chrome 116+ side panel extension
and a responsive offline-capable web app for Android/iPhone browsers. No broad
host permissions or API key. Import matching authorized SRT/VTT subtitles, then
sync the explicitly selected browser tab's accessible video clock or enter
the playback time manually. Mobile users can also play an authorized local video
inside the web app and sync its clock. See [installation and limitations](companion/README.md).
This is not a protected-stream or native OTT app integration.

The companion now also includes an optional token-protected AI bridge and
container deployment file (`Dockerfile.companion`). The same server hosts the
mobile PWA and uses the original Gemini tutor. See
[setup and privacy details](companion/README.md#optional-ai-for-extension-and-mobile).

### Read & Learn (universal study mode)

The companion also supports authorized webpage selections, pasted text,
TXT/Markdown and server-side text-PDF extraction. Learn passage by passage,
search multilingual text, resize it, listen using available device voices,
and optionally ask the AI tutor to explain, translate, or check understanding
in a requested language. See [Read & Learn instructions](companion/README.md#universal-read--learn).

Optional scanned-page OCR is available via the private backend using Poppler
and Tesseract; see [companion setup](companion/README.md).

## Public multilingual learning workspace

Live: [VidSense AI](https://vidsense-ai-learning-rahul.rahul-kumar-5568.chatgpt.site/)

`public-web/` is the buildless source of the hosted public workspace. Run
`python -m http.server 8766 --directory public-web` locally. The `companion/`
extension and same-origin private mobile API edition also include the study
queue, language directory and device tutor. The public website has no private
Gemini key or cloud inference endpoint. Compatible desktop browsers may use
built-in translation and Prompt API models; model availability/language support
is checked at runtime. Mobile users can use local reading, subtitle and study
tools plus an owner-configured private API for AI. Native OTT apps and protected
streams are not captured. Study cards are local to each origin; JSON export and
merge import permit manual device transfer. No automatic cloud sync.

### Learning science

The study mode uses retrieval practice, self-explanation and spaced review.
The scheduling heuristic is not a validated individualized model, and scoring
is the learner's self-assessment. See the references in Study mode.


### Install or share VidSense AI

Visit the public [Start Here setup guide](https://vidsense-ai-learning-rahul.rahul-kumar-5568.chatgpt.site/start).
It includes Android Chrome, iPhone/iPad Safari, and desktop Chrome instructions,
browser capability checks, a QR code and shareable link, plus the optional
unpacked desktop extension installation. The web app does not require an APK,
App Store listing, or account for its local tools. Offline pages are cached after
the first successful online load; AI models, device voices and remote APIs may
still need connectivity. Desktop extension compatibility with protected OTT
players is not guaranteed. The extension is not a Chrome Web Store release.

## Native Android and iOS release candidate

The [mobile build guide](mobile/README.md) contains the reproducible Capacitor
native edition, native backup sharing, optional user-configured HTTPS private
AI, Android API 36 and iOS simulator CI build paths. The artifacts are test
builds, not signed store releases. Physical device tests and owner-managed
store enrollment, signing and review are separate release gates.
