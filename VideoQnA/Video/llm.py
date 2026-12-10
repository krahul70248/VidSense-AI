"""Grounded Gemini answers using the supported Google Gen AI SDK."""
import os


# Offline tests and imports should not need optional runtime packages.
try:
    from dotenv import load_dotenv
except ImportError:
    load_dotenv = None
if load_dotenv is not None:
    load_dotenv()

def answer_llm(question: str, closest_chunks: list) -> str:
    if not closest_chunks:
        return "I couldn't find enough transcript evidence to answer that. Try another question."
    key = os.getenv("GEMINI_API_KEY", "").strip()
    if not key:
        raise EnvironmentError("Add GEMINI_API_KEY to VideoQnA/.env to enable AI answers.")
    from .prompt import create_prompt
    prompt = create_prompt(closest_chunks, question)
    from google import genai
    from google.genai import types
    client = genai.Client(api_key=key)
    response = client.models.generate_content(
        model=os.getenv("GEMINI_MODEL", "gemini-2.5-flash"),
        contents=prompt,
        config=types.GenerateContentConfig(temperature=0.2),
    )
    return (getattr(response, "text", None) or "").strip() or "No answer generated. Try a clearer question."
