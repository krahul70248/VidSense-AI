"""VidSense pipeline exports, loaded only when requested."""
from importlib import import_module

_EXPORTS = {
    "download_audio": ".downloader",
    "compress_audio": ".downloader",
    "speech_to_text": ".transcriber",
    "generate_embeddings": ".embeddings",
    "closest": ".embeddings",
    "create_prompt": ".embeddings",
    "summarize_url": ".summarizer",
    "answer_llm": ".llm",
}
__all__ = list(_EXPORTS)


def __getattr__(name):
    if name not in _EXPORTS:
        raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
    value = getattr(import_module(_EXPORTS[name], __name__), name)
    globals()[name] = value
    return value
