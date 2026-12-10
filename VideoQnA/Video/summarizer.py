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
    # Word counts do not reliably bound model tokens (especially multilingual
    # text, punctuation and long identifiers). Process every token, not just
    # the first 900 tokens of each word-based chunk.
    token_ids = tokenizer.encode(text, add_special_tokens=False, verbose=False)
    capacity = 900 - tokenizer.num_special_tokens_to_add(pair=False)
    if not token_ids:
        return text.strip()
    summaries = []
    for start in range(0, len(token_ids), capacity):
        window = token_ids[start:start + capacity]
        inputs = tokenizer.prepare_for_model(
            window, add_special_tokens=True, return_tensors="pt",
            return_attention_mask=True,
        )
        tokens = inputs["input_ids"].shape[-1]
        if tokens < 12:
            # A short final window still contains evidence; preserve it.
            summaries.append(text.strip() if start == 0 else tokenizer.decode(window, skip_special_tokens=True))
            continue
        upper = max(20, min(max_summary_length, max(25, int(tokens * 0.75))))
        lower = min(min_summary_length, max(5, upper // 2))
        with torch.inference_mode():
            summary_ids = model.generate(**inputs, max_length=upper, min_length=lower,
                                         length_penalty=1.5, num_beams=4, early_stopping=True)
        summaries.append(tokenizer.decode(summary_ids[0], skip_special_tokens=True))
    return "\n\n".join(summaries)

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
