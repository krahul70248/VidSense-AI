"""Model-bounded chunk summarization for educational transcripts."""
from functools import lru_cache

MODEL_NAME = "sshleifer/distilbart-cnn-12-6"

@lru_cache(maxsize=1)
def _get_model_and_tokenizer():
    from transformers import BartTokenizer, BartForConditionalGeneration
    tokenizer = BartTokenizer.from_pretrained(MODEL_NAME)
    model = BartForConditionalGeneration.from_pretrained(MODEL_NAME)
    model.eval()
    return tokenizer, model

def summarize(text: str, max_summary_length: int = 200, min_summary_length: int = 40) -> str:
    if not isinstance(text, str) or not text.strip():
        raise ValueError("Cannot summarize an empty transcript.")
    tokenizer, model = _get_model_and_tokenizer()
    import torch
    inputs = tokenizer(text, return_tensors="pt", max_length=900, truncation=True)
    tokens = inputs["input_ids"].shape[-1]
    if tokens < 12:
        return text.strip()
    upper = max(20, min(max_summary_length, max(25, int(tokens * 0.75))))
    lower = min(min_summary_length, max(5, upper // 2))
    with torch.inference_mode():
        summary_ids = model.generate(**inputs, max_length=upper, min_length=lower,
                                     length_penalty=1.5, num_beams=4, early_stopping=True)
    return tokenizer.decode(summary_ids[0], skip_special_tokens=True)

def adaptive_recursive_summarize(text: str, chunk_size: int = 450,
                                 min_words: int = 100, max_words: int = 350) -> str:
    """Summarize all portions, never truncate the first-only section."""
    if not isinstance(text, str) or not text.strip():
        raise ValueError("Cannot summarize an empty transcript.")
    if chunk_size < 50 or max_words < 30:
        raise ValueError("Invalid summarization limits.")
    words = text.split()
    if len(words) <= chunk_size:
        return summarize(text, max_summary_length=min(200, max_words))
    chunks = [" ".join(words[i:i + chunk_size]) for i in range(0, len(words), chunk_size)]
    partials = [summarize(chunk, max_summary_length=min(180, max_words)) for chunk in chunks]
    return "\n\n".join(f"Section {index}: {content}" for index, content in enumerate(partials, 1))

def summarize_url(text: str) -> str:
    return adaptive_recursive_summarize(text)
