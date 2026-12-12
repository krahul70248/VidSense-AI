"""Timestamped subtitle evidence for user-authorized media, with a strict viewing cutoff."""
from dataclasses import dataclass
import re
from .local_search import terms

MAX_BYTES = 2_000_000
MAX_CUES = 20000
STAMP = re.compile(r"(?:(\d{1,3}):)?(\d{2}):(\d{2})[,.](\d{3})")
TIMING = re.compile(r"^\s*(\S+)\s+-->\s+(\S+)(?:\s+.*)?$")
DEMO = """1
00:00:10,000 --> 00:00:14,000
Mira: The shipment never reached the station.

2
00:00:20,000 --> 00:00:25,000
Arjun: Someone forged the delivery receipt.

3
00:00:35,000 --> 00:00:40,000
Mira: Forged means someone made a fake receipt to look genuine.

4
00:01:10,000 --> 00:01:15,000
Arjun: The warehouse camera stopped recording at midnight.

5
00:02:10,000 --> 00:02:15,000
Mira: The missing package was hidden inside the clock tower.

6
00:03:00,000 --> 00:03:05,000
Arjun: The courier was working undercover all along.
"""
STOP = set("what why who when where how is was were the a an of in to did does do it and me explain tell about ka ki ke kya hai aur ko se".split())

def millis(value):
    m = STAMP.fullmatch(value)
    if not m:
        raise ValueError("Invalid subtitle timestamp.")
    h, minute, second, ms = map(int, (m[1] or 0, m[2], m[3], m[4]))
    if minute >= 60 or second >= 60:
        raise ValueError("Invalid subtitle timestamp.")
    return ((h*60 + minute)*60 + second)*1000 + ms

def timestamp(ms):
    h, remainder = divmod(ms // 1000, 3600)
    minute, second = divmod(remainder, 60)
    return f"{h:02}:{minute:02}:{second:02}"

@dataclass(frozen=True)
class Cue:
    start: int
    end: int
    text: str

    @property
    def page_content(self):
        return f"[{timestamp(self.start)}–{timestamp(self.end)}] {self.text}"

def parse_subtitles(value):
    if not isinstance(value, str) or len(value.encode("utf-8")) > MAX_BYTES:
        raise ValueError("Subtitle file must be under 2 MB.")
    value = value.lstrip("\ufeff").replace("\r\n", "\n").replace("\r", "\n")
    cues = []
    blocks = re.split(r"\n[ \t]*\n", value.strip())
    first_line = blocks[0].split("\n", 1)[0]
    is_vtt = re.match(r"^WEBVTT(?:[ \t]|$)", first_line) is not None
    for index, block in enumerate(blocks):
        lines = block.splitlines()
        if not lines:
            continue
        # Metadata keywords must be exact; e.g. NOTE-worthy is a cue ID.
        if is_vtt and (index == 0 or lines[0] in ("STYLE", "REGION")
                       or re.match(r"^NOTE(?:[ \t]|$)", lines[0])):
            continue
        if len(lines) > 1 and "-->" not in lines[0]:
            lines = lines[1:]
        match = TIMING.fullmatch(lines[0]) if lines else None
        if not match:
            raise ValueError("Use a valid SRT or WebVTT subtitle file.")
        start, end = (millis(x) for x in match.groups())
        text = re.sub(r"<[^>]*>", "", " ".join(lines[1:])).strip()
        if end <= start or not text:
            raise ValueError("Invalid subtitle cue.")
        cues.append(Cue(start, end, text))
        if len(cues) > MAX_CUES:
            raise ValueError("Too many subtitle cues.")
    if not cues:
        raise ValueError("No subtitle cues found.")
    return sorted(cues, key=lambda c: (c.start, c.end))

def watched(cues, cutoff_ms):
    # Exclude even partly watched cues; never send future dialogue to a model.
    return [c for c in cues if c.end <= cutoff_ms]

def find_scene(cues, cutoff_ms, query="", limit=6):
    if limit <= 0:
        return []
    eligible = watched(cues, cutoff_ms)
    if not query.strip():
        return eligible[-limit:]
    keywords = set(terms(query)) - STOP
    ranked = [(len(keywords & set(terms(c.text))), c) for c in eligible]
    return [c for score, c in sorted(ranked, key=lambda item: (-item[0], -item[1].start)) if score][:limit]
