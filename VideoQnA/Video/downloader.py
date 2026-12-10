"""Download and compress an authorized, validated YouTube video's audio."""
import subprocess
from pathlib import Path
import yt_dlp

def download_audio(link: str, file_name: str = "audio.mp3") -> str:
    from .pipeline import youtube_url
    safe_url = youtube_url(link)
    target = Path(file_name)
    target.parent.mkdir(parents=True, exist_ok=True)
    ydl_opts = {
        "noplaylist": True,
        "postprocessors": [{"key": "FFmpegExtractAudio", "preferredcodec": "mp3"}],
        "format": "bestaudio/best",
        "overwrites": True,
        "outtmpl": str(target.with_suffix(".%(ext)s")),
    }
    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        ydl.extract_info(safe_url, download=True)
    if not target.is_file() or target.stat().st_size == 0:
        raise RuntimeError("Audio extraction did not create an MP3 file.")
    return str(target)

def compress_audio(input_file: str, output_file: str = "compressed.mp3") -> str:
    subprocess.run(
        ["ffmpeg", "-nostdin", "-y", "-i", input_file, "-ar", "16000", "-ac", "1", output_file],
        check=True,
    )
    return output_file
