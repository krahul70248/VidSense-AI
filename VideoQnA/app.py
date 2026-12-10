"""VidSense AI learning workspace."""
import logging
import os
import streamlit as st
from Video.pipeline import prepare_transcript, youtube_url
from Video.study import LANGUAGES, LEVELS, MODES, tutoring_request, study_export
from Video.local_search import LocalIndex, DEMO
from Video.llm import answer_llm

log = logging.getLogger(__name__)
st.set_page_config(page_title="VidSense AI", page_icon="🎬", layout="wide")

def initial():
    return {"transcript": "", "title": "", "url": "", "index": None, "local": None,
            "history": [], "summary": "", "summary_kind": "", "backend": "", "previous_question": ""}
if "lesson" not in st.session_state:
    st.session_state.lesson = initial()

st.title("VidSense AI")
st.caption("Understand difficult lectures in your language • Practice • Revise")
with st.sidebar:
    st.header("Learning preferences")
    language = st.selectbox("Explanation language", LANGUAGES, index=2)
    level = st.selectbox("Knowledge level", LEVELS)
    mode = st.selectbox("Learning mode", list(MODES))
    engine = st.radio("Retrieval engine", ["Lightweight (keyword search)", "Semantic (AI embeddings)"])
    st.caption("Lightweight search runs locally. Semantic search requires model downloads.")
    st.caption("AI tutoring requires GEMINI_API_KEY. Retrieved excerpts and your question are sent to Gemini.")
    if st.button("Clear session"):
        st.session_state.lesson = initial()
        st.rerun()

left, right = st.columns([1, 1.4], gap="large")
with left:
    st.header("1. Load a lesson")
    source = st.radio("Learning source", ["Try a sample lesson", "Paste transcript", "YouTube video"])
    url = ""
    if source == "Try a sample lesson":
        st.caption("Original sample: gradient descent, backpropagation and overfitting. No video or model download required.")
        text = DEMO
    elif source == "Paste transcript":
        text = st.text_area("Lecture transcript", max_chars=200000, height=180)
    else:
        url = st.text_input("YouTube video URL", placeholder="https://www.youtube.com/watch?v=...")
        st.caption("Use videos you have permission to process. If download fails, paste an authorized transcript.")
        text = ""
    if st.button("Load lesson", type="primary"):
        try:
            with st.spinner("Preparing lesson…"):
                safe_url = youtube_url(url) if source == "YouTube video" else ""
                transcript = prepare_transcript(safe_url) if safe_url else text.strip()
                local = LocalIndex(transcript)
                index = local
                backend = "Keyword"
                if engine.startswith("Semantic"):
                    try:
                        from Video.embeddings import generate_embeddings
                        index = generate_embeddings(transcript)
                        backend = "Semantic"
                    except Exception:
                        log.exception("Semantic index unavailable")
                        st.warning("Semantic model unavailable. Using local keyword search instead.")
                # Commit state only after successful processing; preserve old lesson on failure.
                st.session_state.lesson = dict(initial(), transcript=transcript, title=source,
                    url=safe_url, local=local, index=index, backend=backend)
                st.success("Lesson ready")
        except ValueError as exc:
            st.warning(str(exc))
        except Exception:
            log.exception("Lesson preparation failed")
            st.error("Unable to load the lesson. Check the video, FFmpeg and model setup, or paste a transcript.")

    lesson = st.session_state.lesson
    if lesson["index"] is not None:
        st.subheader("Current lesson")
        st.caption(f'{lesson["title"]} · {len(lesson["transcript"].split()):,} words · {lesson["backend"]} retrieval')
        if lesson["url"]:
            st.video(lesson["url"])
        if st.button("Generate extractive overview"):
            lesson["summary"] = "\n\n".join(x.page_content for x in lesson["local"].overview())
            lesson["summary_kind"] = "Selected excerpts from across the transcript, not an AI-generated summary."
        if st.button("Generate AI summary (English BART model)"):
            try:
                from Video.summarizer import summarize_url
                with st.spinner("Generating summary…"):
                    lesson["summary"] = summarize_url(lesson["transcript"])
                    lesson["summary_kind"] = "AI-generated summary; BART is English-oriented. Verify against transcript."
            except Exception:
                st.warning("AI summary unavailable; use the extractive overview instead.")
        if lesson["summary"]:
            st.caption(lesson["summary_kind"])
            st.text(lesson["summary"])
            st.download_button("Download overview", lesson["summary"], "overview.txt")
        with st.expander("Full transcript"):
            st.text(lesson["transcript"])
        st.download_button("Download transcript", lesson["transcript"], "transcript.txt")

with right:
    st.header("2. Study and ask")
    lesson = st.session_state.lesson
    if lesson["index"] is None:
        st.info("Load a lesson to start. Try the sample for a quick walkthrough.")
    else:
        has_key = bool(os.getenv("GEMINI_API_KEY", "").strip())
        if not has_key:
            st.info("No Gemini key configured. Evidence search still works; AI explanations, quizzes and grading require a key.")
        for msg in lesson["history"]:
            with st.chat_message("user" if msg["role"] == "user" else "assistant"):
                st.markdown(msg["text"], unsafe_allow_html=False)
                if msg.get("evidence"):
                    with st.expander("Transcript evidence"):
                        for i, excerpt in enumerate(msg["evidence"], 1):
                            st.text(f"[Excerpt {i}] {excerpt}")
        with st.form("study_form", clear_on_submit=False):
            question = st.text_area("Topic, question or attempted answer", max_chars=4000,
                placeholder="Why do we need backpropagation?")
            submitted = st.form_submit_button("Find evidence / ask tutor", type="primary")
        if submitted:
            try:
                request = tutoring_request(question, language, level, mode)
                query = question.strip()
                # Follow-up context is limited to the most recent explicit user topic.
                if query and lesson["previous_question"]:
                    request += "\nPrevious student topic (context only): " + lesson["previous_question"]
                if not query:
                    chunks = lesson["local"].overview()
                else:
                    chunks = lesson["index"].similarity_search(query, k=6)
                if not chunks:
                    answer = "No matching evidence found. Try using a term from the lecture or switch to semantic retrieval."
                elif has_key:
                    try:
                        with st.spinner("Preparing your explanation…"):
                            answer = answer_llm(request, chunks)
                    except Exception:
                        log.exception("Tutor request failed")
                        answer = "AI tutor unavailable. The retrieved evidence is shown below; try again after checking your API configuration."
                else:
                    answer = "Evidence search only (AI tutor not configured). Review the matching transcript excerpts below."
                lesson["history"].extend([
                    {"role": "user", "text": f"{mode} · {language} · {level}: {question or 'Overview'}"},
                    {"role": "bot", "text": answer, "evidence": [d.page_content for d in chunks]},
                ])
                if query:
                    lesson["previous_question"] = query
                st.rerun()
            except ValueError as exc:
                st.warning(str(exc))
            except Exception:
                log.exception("Retrieval failed")
                st.error("Could not retrieve evidence. Your lesson is still available.")
        if lesson["history"]:
            st.download_button("Download study session", study_export(lesson["history"]), "study-notes.md")
