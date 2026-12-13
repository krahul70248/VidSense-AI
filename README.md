# VidSense AI

**Read a passage, practise saying it, then check what you remember.** VidSense brings reading, video subtitles, speaking practice and spaced review into one learning workspace.

[Open VidSense](https://vidsense-ai.krahul70248.workers.dev/) · [Try the reader](https://vidsense-ai.krahul70248.workers.dev/reader.html#demo) · [Study cards](https://vidsense-ai.krahul70248.workers.dev/study.html)

[![VidSense learning home with language selection and learning tools](docs/screenshots/home.jpg)](docs/screenshots/home.jpg)

## Try a one-minute study session

1. Open **Study** and load the three networking cards.
2. Answer the TCP question from memory. Reveal the reference answer and compare it with yours.
3. Choose **Not yet** for another attempt in ten minutes or **Got it** to advance the review interval.

[![TCP recall exercise after revealing the reference answer](docs/screenshots/study.jpg)](docs/screenshots/study.jpg)

Both images show the local web app with its built-in examples. The learner grades their own recall. [The scheduler](public-web/study-core.js) advances successful cards through 1, 3, 7, 14 and 30 days. Cards stay in the browser. Export a backup before clearing site data or changing origins.

## Architecture

```mermaid
flowchart TD
  W["Cloudflare static assets"] --> H["Web workspace"]
  H --> R["Reader and subtitles"]
  H --> S["Study cards"]
  R --> B["Browser speech tools"]
  S --> L["Local review history"]
  C["Chrome companion"] -. optional .-> A["FastAPI service"]
  A --> D["Article and PDF extraction"]
  A -. explain .-> G["Gemini"]
  V["VideoQnA input"] --> T["Whisper transcript"]
  T --> I["Chroma video index"]
  I --> Q["Relevant passages"]
  Q -. optional .-> G
```

The repository contains three independently runnable paths. [Wrangler](wrangler.jsonc) serves the web assets. That deployment alone does not start either Python process.

| Path | Where to look | What runs there |
| --- | --- | --- |
| Browser | [Home](public-web/index.html), [reader](public-web/reader.html), [video](public-web/watch.html), [review](public-web/study.html) | Language selection, text and subtitle tools, speech and review. Voice availability depends on the device. |
| Chrome 116+ | [Companion setup](companion/README.md), [API](companion_api.py) | A side panel with optional server assistance. GET `/api/health` checks availability. POST `/api/read`, `/api/pdf` and `/api/explain` handle extraction and explanation. |
| Python | [VideoQnA](VideoQnA/) | yt-dlp and FFmpeg prepare permitted media. Whisper transcribes in the original language. Embeddings retrieve passages for questions. Gemini answers and BART summaries are optional. |

## Run locally

From the repository root with Python 3, serve the static workspace and open [localhost](http://127.0.0.1:8766/).

```sh
python -m http.server 8766 --bind 127.0.0.1 --directory public-web
```

Run the browser and companion logic tests with Node.js 24 in a separate terminal.

```sh
node --test companion/*.test.mjs public-web/*.test.mjs
```

**Verification** · 59 tests passed. The local walkthrough covered the home screen and the sample recall flow. Device speech support, model downloads and live provider calls require separate checks.

<details>
<summary><strong>Optional Python workspace and deployment boundaries</strong></summary>

Install FFmpeg for video processing. In a POSIX shell, run

```sh
cd VideoQnA
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m streamlit run app.py
```

Keep `GEMINI_API_KEY` in the server environment for provider-backed features. For the companion service, configure a private `VIDSENSE_ACCESS_TOKEN` of at least 24 characters. Never put secrets in public-web. Use only media you have permission to process. Review which text leaves your device before enabling external explanations.

See [mobile packaging](mobile/README.md) for the Capacitor build. Packaging does not establish an app-store release.

</details>

## Contributing

For a scheduling change, add a test with a fixed review time. For speech issues, include the browser, operating system, language and a short public example. Keep personal recordings out of bug reports.

## Project history

[Previous README in full](https://github.com/krahul70248/VidSense-AI/blob/42166c6d937375d5172fc9a94bab83e72240444b/README.md) · [All revisions](https://github.com/krahul70248/VidSense-AI/commits/main/README.md) · [Rahul Kumar](https://github.com/krahul70248)
