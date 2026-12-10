"""
downloader.py
Handles downloading YouTube audio and compressing it for transcription.
"""

import subprocess
from pathlib import Path
import yt_dlp


def download_audio(link: str, file_name: str = "audio.mp3") -> str:
    """Download audio from a YouTube URL using yt-dlp."""
    ydl_opts = {
        "noplaylist": True,
        "postprocessors": [{"key": "FFmpegExtractAudio", "preferredcodec": "mp3"}],
        "format": "bestaudio/best",
        "overwrites": True,
        "outtmpl": str(Path(file_name).with_suffix(".%(ext)s")),
    }
    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        ydl.extract_info(link, download=True)
    return file_name


def compress_audio(input_file: str, output_file: str = "compressed.mp3") -> str:
    """Compress and resample audio to 16kHz mono using ffmpeg."""
    subprocess.run(
        ["ffmpeg", "-nostdin", "-y", "-i", input_file, "-ar", "16000", "-ac", "1", output_file],
        check=True,
    )
    return output_file
