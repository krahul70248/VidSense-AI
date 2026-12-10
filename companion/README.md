# VidSense Watch Companion

A privacy-first Chrome desktop extension and mobile-friendly progressive web app
(PWA) for authorized subtitles. It shares one interface and local search engine.

## Desktop Chrome (116+)

1. Download or clone the repository branch.
2. Open `chrome://extensions`, enable Developer mode, choose **Load unpacked**,
   and select the `companion` directory.
3. On a video tab, click the VidSense extension icon. The side panel opens.
4. Import the matching authorized SRT/VTT subtitles, then click **Sync selected
   browser tab**. Search any dialogue word.
5. If synchronization is unavailable, set HH:MM:SS manually. If you switch tabs
   or navigate, reconnect. Check subtitles match the exact video/episode.

Only an explicitly authorized tab's visible HTML video clock is read, at most
twice per second. No broad host permissions, page text reading, subtitle scraping,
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
This extension does not call Gemini, request secrets or use third-party services.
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
