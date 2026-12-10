# VidSense AI — Read, Listen & Learn

A privacy-first Chrome desktop extension and mobile-friendly progressive web app for accessible web articles, highlighted text, and authorized subtitles.

## Desktop Chrome (116+)

1. Download or clone the repository branch.
2. Open `chrome://extensions`, enable Developer mode, choose **Load unpacked**,
   and select the `companion` directory.
3. On a normal article tab, click the VidSense extension icon. The reader side panel opens. Click **Read this page** or **Read highlighted text**. Use **Listen from here**, **Translate this passage**, or **Explain this passage**. For video click **Watch video**.
4. Import the matching authorized SRT/VTT subtitles, then click **Sync selected
   browser tab**. Search any dialogue word.
5. If synchronization is unavailable, set HH:MM:SS manually. If you switch tabs
   or navigate, reconnect. Check subtitles match the exact video/episode.

Only an explicitly authorized tab's visible HTML video clock is read, at most
twice per second. No permanent broad host permissions, automatic page text reading, subtitle scraping,
stream downloading, screen capture, account access or API key. Ambiguous or
inaccessible video elements are rejected. A polling interval means evidence can
lag a seek by up to the next successful poll. This does not guarantee compatibility
with YouTube or any protected OTT player. No direct native app integration.

## Android and iPhone

The mobile Chrome extension is not supported like on desktop. Serve this directory
over HTTPS as a static website, then open it in a mobile browser; use the browser's
Add to Home Screen / Install feature where available. For local testing:

```sh
cd companion
python -m http.server 8765
```

Open http://localhost:8765 on the same machine. The web app caches its static
shell after first successful load; subtitle files and video files are not
persisted or transmitted. Play an authorized local video inside the web app
to use its real playback clock, or enter the viewing time manually for another
player. Browser support for particular video codecs depends on the device.

## Evidence and limitations

Only subtitle cues whose end timestamp is at or before the viewing position
are searched. Rewind hides later evidence. Matching is lexical (not machine
translation or AI); the original demo includes an authored Hinglish explanation.
For AI tutoring, the separate Streamlit Watch Companion uses configured Gemini.
By default the extension runs locally. The optional AI bridge sends selected text to your configured server; the provider key is never entered in the extension.
No guaranteed real-time or spoiler-free AI answers; incorrect user-supplied
subtitle alignment can expose mismatched dialogue.

## Tests

```sh
node --test companion/core.test.mjs
```

The GitHub Actions browser job runs responsive desktop/mobile checks, local
video seek timing, offline reload, unpacked extension loading, and unavailable
tab fallback. A real browser toolbar interaction with a live OTT site is not
part of the automated test.

## Optional AI for extension and mobile

Run the shared token-protected API from the repository root:

```sh
pip install -r companion_api_requirements.txt
# Configure GEMINI_API_KEY and VIDSENSE_ACCESS_TOKEN in your environment.
# Generate a private token with: python -c "import secrets; print(secrets.token_urlsafe(32))"
uvicorn companion_api:app --host 127.0.0.1 --port 8000
```

Open http://localhost:8000 on desktop (or your HTTPS deployment on mobile).
Expand **AI explanation / translation**, enter the server origin and private
companion access token, and choose a language. The Gemini key remains on the
server. For the extension use the same origin and approve its explicit host
permission prompt. Only up to six matching watched cues and the question are
sent to the configured server; no media files or browsing history. The server
validates the cutoff, bounds requests and requires a bearer token. The local
evidence remains available during provider failures. Rewinding invalidates
outdated answers. Models can still speculate or use outside knowledge.

Deploy the companion API/mobile PWA with `Dockerfile.companion` on a container
host offering HTTPS. Set the two secrets in the hosting dashboard; do not commit
them. No public instance/API key is provisioned by this repository. A shared
token is intended for a private deployment, not a public multi-user service.

## Universal Read & Learn

Open **Read & Learn** from the companion. Load the original networking lesson,
paste authorized text, select text on a webpage and use the extension capture
button, or import UTF-8 TXT/Markdown. Browse bounded passages, find exact phrases
in Unicode scripts, increase text size, and listen using your device's available
speech synthesis voices. Speech quality and language coverage vary; some voices
may use an online service.

With a configured private AI server, select any requested output language,
a learning level, and a mode (simple explanation, translation, analogy,
technical walkthrough, vocabulary, or teach-back). Only the current passage
and learner question are sent to Gemini; no browsing history, entire book,
or hidden page data is sent to the model. AI output can make mistakes and is
not live web fact-checking. Navigating to another passage hides stale AI answers.

For text-based, authorized PDFs, the optional private server extracts text
(up to 5 MB, 100 pages). The uploaded PDF is sent to your private server, not
to Gemini. Password-protected, DRM-protected or complex-layout PDFs are not guaranteed. Optional scanned-page OCR supports installed Tesseract language data; native e-reader integration is not implemented.
The API token is required for extraction, but a Gemini key is not.

Study notes are local to the current reading session; export them before
loading another document or closing the app.

### Optional scanned PDF OCR

Select English, Hindi, or mixed OCR when extracting a PDF. The private server
uses Poppler and Tesseract on up to ten pages without embedded text, with a
90-second recognition budget. The container includes English and Hindi data;
other language data can be installed by the server operator. OCR is opt-in,
may make errors, and never sends images to Gemini. The hosted local demo does
not have the PDF/OCR backend.

### Reading-first extension 1.1.0
- Explicit Read this page imports visible semantic article/main text from the same authorized active tab (up to 20,000 characters); hidden text, forms, navigation and frames are excluded.
- Read highlighted text imports only a user selection. No password fields, background collection or cloud transfer by default.
- Listen from here reads passages in sequence when a device voice is available. Device translation and device AI depend on the browser model; optional private AI requires a configured server.
- Browser-internal pages, PDF viewers, paywalls and restricted/embedded content are not bypassed. If extraction fails, paste authorized text.
- Existing unpacked installation: replace the old companion folder with the new release and click Reload on chrome://extensions.

### Optional cloud translation and natural voice (private server)

The existing local speaking lessons and on-device translation remain free and
do not need a cloud provider. The private server edition adds an optional AI
language mentor on `/speak.html`. This uses a server-mediated WebRTC voice
session and OpenAI Responses translation. It is not a certification that every
language or dialect is supported.

Configure these values as **server-side hosting secrets/environment variables**,
never in frontend code or Git:

- `VIDSENSE_ACCESS_TOKEN`: a random private access token, at least 24 characters.
- `OPENAI_API_KEY`: an authorized API project key with model access and billing.
- Optional `VIDSENSE_TEXT_MODEL` (default `gpt-6.1-terra`) and
  `VIDSENSE_VOICE_MODEL` (default `gpt-realtime-2.1-mini`).
- `GEMINI_API_KEY` remains independent, for the earlier private reading/video tutor.

Build using `Dockerfile.companion` and run behind HTTPS, with a **single server
worker** for the private beta. Only authorized testers should receive the
private access token. The voice UI discloses AI-generated speech and asks for
microphone access only after a user starts a session. Text/audio sent to the
cloud provider is subject to that provider's data terms; the app does not
persist the token, audio or transcripts.

The private endpoints are `GET /api/cloud/capabilities`,
`POST /api/cloud/translate`, `POST /api/cloud/voice` and
`POST /api/cloud/voice/end`. All require a private bearer token (no API key in
the browser). A session is limited to one concurrent call, with a three-minute
client timer and server-side hangup attempt. The in-memory guard cannot survive
a process crash or multiple workers; configure independent provider spend
controls before use. Request throttling is an additional protection, not
a guarantee against billed usage. Standard provider quotas apply.

For a production public launch, use real per-user authentication, durable
rate limits/session cleanup, provider project budgets, consent and language
quality checks. Do not expose a shared private access token to public visitors.
The existing static public site does not automatically access this private
backend. Test supported target languages with fluent speakers before claiming
coverage; broad-model translation is not equivalent to validated IndicTrans2
support for all 22 Scheduled Languages.

Local verification: `python -m unittest companion_api_test -v`.
The cloud provider tests are mocked; no paid requests or actual audio are
made by these tests. Provider documentation:
https://developers.openai.com/api/docs/guides/realtime-webrtc
https://developers.openai.com/api/docs/guides/text


### No-paid-API local translation

On a trusted computer with Ollama installed, disable Ollama cloud features
(`OLLAMA_NO_CLOUD=1`), download a suitable local multilingual model (for example
`ollama pull qwen3:4b`), and run the companion API on that same computer.
Set `VIDSENSE_LOCAL_MODEL=qwen3:4b`, `VIDSENSE_ALLOW_PAID_AI=0` and a private
`VIDSENSE_ACCESS_TOKEN`. The OpenAI translation and realtime endpoints are
disabled by default even if an OpenAI key exists; enabling them requires
`VIDSENSE_ALLOW_PAID_AI=1`. Do not configure Gemini credentials for a
no-paid-API installation. Local inference calls loopback Ollama only and
does not automatically fall back to a paid API. Model files, RAM and electricity
are required; language quality and availability depend on the chosen model.
Open the private companion Speak page, check the backend, and translate.
Browser-native speech remains available where supported; local realtime
full-duplex voice is not included. This is not a public hosted inference service.
