"""Shared, isolated video processing for CLI and web sessions."""
import re
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit, parse_qs


def youtube_url(value: str) -> str:
    """Accept a single YouTube video, never an arbitrary host or playlist."""
    try:
        url = urlsplit(value.strip())
        if url.scheme != "https" or url.username is not None or url.password is not None or url.port is not None:
            raise ValueError
        if url.hostname == "youtu.be":
            match = re.fullmatch(r"/([A-Za-z0-9_-]{11})/?", url.path)
            if match is None:
                raise ValueError
            video_id = match.group(1)
        elif url.hostname in {"youtube.com", "www.youtube.com", "m.youtube.com"}:
            if url.path == "/watch":
                video_ids = parse_qs(url.query, keep_blank_values=True).get("v", [])
                if len(video_ids) != 1:
                    raise ValueError
                video_id = video_ids[0]
            elif url.path.startswith(("/shorts/", "/live/")):
                match = re.fullmatch(r"/(?:shorts|live)/([A-Za-z0-9_-]{11})/?", url.path)
                if match is None:
                    raise ValueError
                video_id = match.group(1)
            else:
                raise ValueError
        else:
            raise ValueError
        if not re.fullmatch(r"[A-Za-z0-9_-]{11}", video_id):
            raise ValueError
    except (ValueError, AttributeError):
        raise ValueError("Enter a valid HTTPS YouTube video URL.") from None
    return "https://www.youtube.com/watch?v=" + video_id


def prepare_transcript(url: str, progress=lambda message: None) -> str:
    url = youtube_url(url)
    from .downloader import download_audio, compress_audio
    from .transcriber import speech_to_text
    with TemporaryDirectory(prefix="vidsense-") as folder:
        progress("Downloading audio")
        audio = download_audio(url, str(Path(folder) / "source.mp3"))
        progress("Compressing audio")
        compressed = compress_audio(audio, str(Path(folder) / "speech.mp3"))
        progress("Transcribing audio")
        transcript = speech_to_text(compressed).strip()
    if not transcript:
        raise ValueError("No speech was detected in this video.")
    return transcript
