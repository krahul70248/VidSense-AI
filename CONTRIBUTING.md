# Contributing to VidSense AI

Help improve the video transcription, summarization and question-answering pipeline.

## Getting started

Follow the [README](README.md) for Python virtual environment, FFmpeg, dependencies and local configuration. Use your own authorized API key in a local environment file. Never commit it.

## Useful contributions

- Reproduce failures when a video is unavailable or a transcript is empty.
- Improve error messages, documentation and offline test fixtures.
- Add tests for text chunking, retrieval and graceful handling of missing context.
- Improve reproducibility by recording dependency versions and test inputs.

Use small synthetic transcripts or media you have permission to process. Avoid costly API calls in automated tests; mock the model and downloader when practical.

## Pull requests

Explain the issue, show how to reproduce it, describe your fix and include test results. Preserve source attribution and check licensing before copying third-party content. Never include private transcripts, API credentials or personal data.
