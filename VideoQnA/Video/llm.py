"""
llm.py
Interfaces with Google Gemini to answer questions using RAG-retrieved context.
Reads the API key from the GEMINI_API_KEY environment variable.
"""

import os
import google.generativeai as genai
from dotenv import load_dotenv
from .embeddings import create_prompt

load_dotenv()

GEMINI_MODEL = "gemini-2.5-pro"


def answer_llm(question: str, closest_chunks: list) -> str:
    """
    Generate an answer for `question` grounded in `closest_chunks`
    using the Gemini model.
    """
    prompt = create_prompt(closest_chunks, question)
    if prompt.startswith("Sorry"):
        return prompt

    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise EnvironmentError("Configure GEMINI_API_KEY before asking questions.")
    genai.configure(api_key=api_key)
    model = genai.GenerativeModel(GEMINI_MODEL)
    response = model.generate_content(prompt)

    if response.candidates and response.candidates[0].content.parts:
        return response.candidates[0].content.parts[0].text

    return "No answer could be generated."
