# VidSense AI
See the [project README](../README.md) for installation and usage.

Quick start without a key or model downloads:
```bash
python -m pip install streamlit
python -m streamlit run app.py
```

Load the original sample lesson, or paste a transcript. Lightweight keyword
search and extractive overview work locally. Gemini tutoring requires
GEMINI_API_KEY; semantic retrieval, YouTube transcription and BART summary
require the full dependencies and, for YouTube, FFmpeg.
