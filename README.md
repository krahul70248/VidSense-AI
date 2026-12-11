<p align="center">
  <img src="public-web/icon-192.png" alt="VidSense AI logo" width="96">
</p>

# VidSense AI — Universal Multilingual Learning Companion

**Understand more. Learn without language barriers.**

VidSense AI is a privacy-first learning workspace built by Rahul Kumar. It brings together reading, video dialogue, language learning, speaking practice, memory and knowledge discovery in one place. What started as a YouTube transcription and Q&A pipeline has grown into a broader learning platform for the web, desktop browsers and mobile devices.

[**Open the live learning workspace**](https://vidsense-ai.krahul70248.workers.dev/) · [Start / Install](https://vidsense-ai.krahul70248.workers.dev/start.html) · [Contribute](CONTRIBUTING.md)

## Explore the platform

The public workspace is free to try with local learning tools. No account is required for those tools.

| Module | What you can do |
| --- | --- |
| [Read & Learn](https://vidsense-ai.krahul70248.workers.dev/reader.html) | Import text or Markdown, explore passages, search, listen aloud and create recall cards. |
| [Watch Companion](https://vidsense-ai.krahul70248.workers.dev/watch.html) | Study authorized subtitles alongside a video, search watched dialogue and avoid future subtitle cues. |
| [Language Lab](https://vidsense-ai.krahul70248.workers.dev/languages.html) | Explore India's 22 Scheduled Languages and the world-language directory; translate using supported device/browser models. |
| [Speaking Classroom](https://vidsense-ai.krahul70248.workers.dev/speak.html) | Practice phrases and conversations with available speech and listening capabilities. |
| [Remember & Apply](https://vidsense-ai.krahul70248.workers.dev/study.html) | Save learning cards, practice retrieval and revisit material with spaced review. |
| [Knowledge Hub](https://vidsense-ai.krahul70248.workers.dev/discover.html) | Explore learning topics, exercises, trusted resources and research discovery. |
| [Discover Your Potential](https://vidsense-ai.krahul70248.workers.dev/strengths.html) | Try activities, reflect on interests and keep a personal discovery journal. |
| [Path Studio](https://vidsense-ai.krahul70248.workers.dev/pathways.html) | Explore possible learning paths, compare fields and track practice milestones. |
| [Ask Freely](https://vidsense-ai.krahul70248.workers.dev/ask.html) | Explore questions, find source excerpts and optionally use supported on-device AI explanations. |

**Try a guided lesson:** open the original [sample chapter](https://vidsense-ai.krahul70248.workers.dev/reader.html#demo) or [sample video scene](https://vidsense-ai.krahul70248.workers.dev/watch.html#demo).

## Architecture and technology

| Component | Implementation |
| --- | --- |
| Public web workspace | JavaScript, HTML/CSS, service worker, web app manifest, local study storage and optional browser AI / translation APIs |
| Desktop companion | Chrome side-panel extension, explicitly selected tab video clock, authorized text and subtitles |
| Mobile edition | Installable PWA and Capacitor Android/iOS release candidate |
| Video AI pipeline | Python, yt-dlp, FFmpeg, Whisper, BART, LangChain, multilingual sentence embeddings and ChromaDB |
| Optional AI tutor | Google Gemini through the local Python app or token-protected private FastAPI bridge; browser-provided models where supported |
| Testing | Python unittest, Node.js tests, browser smoke tests and native build workflows |

### Evidence-grounded video learning

```mermaid
flowchart TD
    A["Authorized video or text"] --> B["Whisper transcript or imported text"]
    B --> C["Text chunks and embeddings"]
    C --> D["Evidence retrieval"]
    E["Learner question"] --> D
    D --> F["Optional AI tutor"]
    F --> G["Answer with excerpts"]
    B --> H["Summary and revision"]
```

The Python pipeline supports authorized single-video audio extraction, original-language Whisper transcription, optional English-oriented BART summarization, isolated per-video Chroma collections and retrieval-grounded Gemini Q&A. The Streamlit learning UI lets students choose explanation language, experience level and study mode (Q&A, explanation, revision, practice quiz, answer feedback or interview preparation).

## Run locally

### Public learning website (no API key for local tools)

```bash
git clone https://github.com/krahul70248/VidSense-AI.git
cd VidSense-AI
python -m http.server 8766 --directory public-web
```

Open http://localhost:8766. On a supported device, use the browser's install or Add to Home Screen option. Offline pages are cached after a successful online load; remote search, model downloads and some speech features may need connectivity.

### Python video AI and student workspace

Requirements: Python, FFmpeg on PATH, and a Gemini API key for AI answers.

```bash
cd VideoQnA
python -m venv .venv
# Activate .venv for your operating system, then:
python -m pip install -r requirements.txt
python -m streamlit run app.py
```

Copy `.env.example` to `.env` and set `GEMINI_API_KEY` locally for optional Gemini tutoring. Never commit credentials. The sample lesson and lexical retrieval work without a key; semantic retrieval and transcription require their model dependencies.

CLI examples (use an accessible YouTube video you have permission to process):

```bash
python main.py --url "YOUTUBE_URL" --summarize
python main.py --url "YOUTUBE_URL" --question "Explain the main ideas" --language Hinglish --level Beginner --mode "Explain from basics"
```

### Desktop companion and mobile builds

- [Chrome extension and optional private AI/PDF/OCR backend](companion/README.md)
- [Capacitor Android/iOS build and QA guide](mobile/README.md)

The native builds are release candidates, not signed App Store or Play Store releases. Device compatibility and signing require additional QA.

## Repository layout

| Path | Purpose |
| --- | --- |
| [public-web/](public-web/) | Public, buildless learning workspace |
| [companion/](companion/) | Desktop extension and companion web app |
| [VideoQnA/](VideoQnA/) | Python CLI, Streamlit learning workspace and AI pipeline |
| [mobile/](mobile/) | Reproducible Capacitor mobile builds |
| [companion_api.py](companion_api.py) | Optional token-protected AI and PDF extraction API |
| [.github/workflows/](.github/workflows/) | Regression checks and build workflows |

## Reliability, privacy and availability

- Local tools work without a public cloud AI key. Selected content is sent to a configured private AI backend only when that feature is used. Online source searches explicitly transmit the search phrase.
- Browser voices, translation language pairs and on-device AI vary by device and browser. The language directory is not a guarantee of AI, voice or translation support for every language.
- Video spoiler protection filters subtitle evidence by viewing position. Correct subtitle alignment is required; the app does not capture protected streams or integrate with native OTT accounts.
- Whisper preserves the original spoken language; BART summarization is English-oriented. AI answers and summaries can be inaccurate and should be checked against source evidence.
- Study cards are stored locally; backup export/import supports manual transfer. No automatic cloud sync is claimed. Spaced review is a heuristic and learner self-assessment, not a validated individualized assessment.

## Testing

```bash
cd VideoQnA
python -m unittest discover -s tests -v
python -m compileall -q Video app.py main.py
cd ..
node --test public-web/*.test.mjs
node --test companion/*.test.mjs
```

See [GitHub Actions](https://github.com/krahul70248/VidSense-AI/actions) for CI workflows. Offline and mocked regression tests do not certify live AI output quality, actual media downloads or physical-device compatibility.

## About the creator

**Rahul Kumar** · Computer Science & Artificial Intelligence · IIIT Lucknow

Built with the goal of making learning more accessible across languages, abilities and borders.

[GitHub](https://github.com/krahul70248) · [LinkedIn](https://www.linkedin.com/in/rahul-kumar-k70249/) · [Live VidSense AI](https://vidsense-ai.krahul70248.workers.dev/)

Feedback, reproducible bug reports and thoughtful contributions are welcome.

## Independent HTTPS deployment

The GitHub-linked Cloudflare Workers static deployment serves `public-web/` at the independent URL above. Pushes to `main` trigger production builds. Public homepage, sample reader pagination and sample video workspace were smoke-tested on the new origin. Local-mode features remain browser/device dependent; private AI and PDF/OCR services are not enabled by this static deployment. The original [Sites deployment](https://vidsense-ai-learning-rahul.rahul-kumar-5568.chatgpt.site/) remains available. Browser-local notes and study data are origin-specific; export a backup to transfer them.
