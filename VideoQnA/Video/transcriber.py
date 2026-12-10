"""Speech-to-text using Whisper, preserving the language actually spoken."""
from functools import lru_cache
import os

@lru_cache(maxsize=1)
def _get_model():
    import whisper
    return whisper.load_model(os.getenv("WHISPER_MODEL", "base"))

def speech_to_text(audio_file: str) -> str:
    """Transcribe speech in its original language; never silently translate."""
    model = _get_model()
    result = model.transcribe(audio_file, task="transcribe", fp16=False)
    text = result.get("text", "")
    if not isinstance(text, str):
        raise ValueError("Whisper returned invalid transcript text.")
    return text.strip()
