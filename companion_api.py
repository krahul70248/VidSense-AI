"""Token-protected AI bridge and mobile web hosting; no video uploads."""
import asyncio
import hmac
import json
import os
import time
from collections import deque
from pathlib import Path
from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, ValidationError
from typing import Literal
from starlette.concurrency import run_in_threadpool
from VideoQnA.Video.llm import answer_llm
from VideoQnA.Video.watch import Cue

app = FastAPI(title="VidSense Companion", docs_url=None, redoc_url=None, openapi_url=None)
app.add_middleware(CORSMiddleware, allow_origin_regex=r"chrome-extension://[a-p]{32}",
                   allow_methods=["POST"], allow_headers=["Content-Type","Authorization"])
MAX_BODY = 32000
requests = deque()
slots = asyncio.Semaphore(2)

class Subtitle(BaseModel):
    start: int = Field(ge=0, le=3600000000)
    end: int = Field(gt=0, le=3600000000)
    text: str = Field(min_length=1, max_length=3000)

class Question(BaseModel):
    question: str = Field(min_length=1, max_length=4000)
    language: Literal["Hinglish", "Hindi", "English", "Tamil", "Telugu", "Bengali", "Marathi"]
    cutoff: int = Field(ge=0, le=3600000000)
    cues: list[Subtitle] = Field(min_length=1, max_length=6)

@app.get("/api/health")
async def health():
    return {"status":"ok"}

@app.post("/api/explain")
async def explain(request: Request):
    key = os.getenv("VIDSENSE_ACCESS_TOKEN", "").strip()
    if len(key) < 24 or not os.getenv("GEMINI_API_KEY", "").strip():
        raise HTTPException(503, "AI service is not configured.")
    supplied = request.headers.get("authorization", "")
    if not hmac.compare_digest(supplied.encode(), ("Bearer "+key).encode()):
        raise HTTPException(401, "Invalid companion access token.")
    body = bytearray()
    async for chunk in request.stream():
        body.extend(chunk)
        if len(body) > MAX_BODY:
            raise HTTPException(413, "Request too large.")
    try:
        data = Question.model_validate_json(bytes(body))
    except ValidationError:
        raise HTTPException(422, "Invalid question or subtitle evidence.") from None
    if any(c.end <= c.start or c.end > data.cutoff for c in data.cues):
        raise HTTPException(422, "Evidence exceeds viewing position.")
    now = time.monotonic()
    while requests and requests[0] < now-60:
        requests.popleft()
    if len(requests) >= 12 or slots.locked():
        raise HTTPException(429, "AI service busy; try again shortly.")
    requests.append(now)
    evidence = [Cue(c.start,c.end,c.text.strip()) for c in data.cues]
    instruction = (f"Respond in {data.language}. Explain or translate only the supplied watched dialogue. "
        "Do not use outside plot knowledge or speculate. If evidence is insufficient, say so. "
        "Question: "+data.question)
    try:
        async with slots:
            result = await run_in_threadpool(answer_llm, instruction, evidence)
        return {"answer":result}
    except Exception:
        raise HTTPException(502, "AI provider unavailable; local evidence remains available.") from None

app.mount("/", StaticFiles(directory=Path(__file__).resolve().parent/"companion", html=True), name="companion")
