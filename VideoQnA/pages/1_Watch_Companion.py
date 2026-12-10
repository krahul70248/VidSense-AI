"""A separate side-by-side companion; no OTT account or stream access."""
import hashlib
import os
import streamlit as st
from Video.watch import DEMO, MAX_BYTES, parse_subtitles, timestamp, find_scene, watched
from Video.llm import answer_llm

st.set_page_config(page_title="VidSense Watch Companion", page_icon="🎬", layout="wide")
st.title("Watch Companion")
st.caption("Understand the scene without leaving your viewing point.")
st.info("Keep your video open separately. This companion does not connect to OTT accounts, read protected playback or automatically sync time. Use subtitles you have permission to process.")
source = st.radio("Subtitle source", ["Original mystery demo", "Upload SRT / VTT", "Paste SRT / VTT"])
raw = DEMO if source == "Original mystery demo" else ""
if source == "Upload SRT / VTT":
    upload = st.file_uploader("Authorized subtitles", type=["srt", "vtt"])
    if upload is not None:
        if upload.size > MAX_BYTES:
            st.error("Subtitle file must be under 2 MB.")
            st.stop()
        try:
            raw = upload.getvalue().decode("utf-8-sig")
        except UnicodeDecodeError:
            st.error("Please save subtitles as UTF-8.")
            st.stop()
elif source == "Paste SRT / VTT":
    raw = st.text_area("Subtitle content", max_chars=MAX_BYTES)
if not raw.strip():
    st.stop()
try:
    cues = parse_subtitles(raw)
except ValueError as e:
    st.error(str(e))
    st.stop()
identity = hashlib.sha256(raw.encode()).hexdigest()[:16]
if source == "Original mystery demo":
    st.caption("Fictional scene: The Midnight Receipt • original demonstration data, not an OTT episode.")
seconds = st.number_input("Watched up to (seconds)", min_value=0, max_value=(max(c.end for c in cues)+999)//1000,
    value=45 if source == "Original mystery demo" else 0, step=1, key="watch_pos_"+identity)
cutoff = seconds*1000
st.caption(f"Viewing point: {timestamp(cutoff)} • only fully watched subtitle cues are eligible")
seen = watched(cues, cutoff)
if not seen:
    st.info("No completed subtitles before this viewing point.")
    st.stop()
query = st.text_input("Ask about a scene or dialogue", placeholder="What does forged mean?", key="watch_query_"+identity)
matches = find_scene(cues, cutoff, query)
st.subheader("Relevant dialogue" if query.strip() else "Recent dialogue")
if not matches:
    st.info("No matching dialogue before your viewing point. Try a word from the subtitles.")
else:
    for cue in matches:
        st.text(cue.page_content)
    if source == "Original mystery demo" and "forged" in query.casefold() and cutoff >= 40000:
        st.success("Hinglish demo: Forged ka matlab hai kisi asli document jaisi nakli copy banana. Yahan delivery receipt nakli banayi gayi thi.")
    st.caption("Local search uses exact words, not AI interpretation.")
    language = st.selectbox("AI explanation language", ["Hinglish", "Hindi", "English", "Tamil"])
    if os.getenv("GEMINI_API_KEY", "").strip():
        st.caption("AI mode sends the selected dialogue and question to Gemini. It may speculate or accidentally reveal outside knowledge; local mode is safer for spoilers.")
        if st.button("Explain watched dialogue with AI"):
            try:
                answer = answer_llm(f"Explain only the supplied watched dialogue in {language}. Do not use outside plot knowledge, speculate about unseen scenes, or reveal future events. Question: {query or 'Briefly recap the recent dialogue.'}", matches)
                st.markdown(answer)
            except Exception:
                st.warning("AI explanation unavailable. The timestamped evidence remains above.")
    else:
        st.caption("AI explanation requires a configured Gemini key. Local evidence works without a key.")
