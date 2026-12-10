"""
app.py — VidSense AI · Streamlit Interface

Run with:
    streamlit run app.py
"""

import streamlit as st
from Video.pipeline import prepare_transcript
from Video.study import LANGUAGES, LEVELS, MODES, tutoring_request, study_export
from Video.summarizer import summarize_url
from Video.embeddings import generate_embeddings, closest
from Video.llm import answer_llm

# ─── Page config ────────────────────────────────────────────────────────────
st.set_page_config(
    page_title="VidSense AI",
    page_icon="🎬",
    layout="wide",
)

# ─── Custom CSS ──────────────────────────────────────────────────────────────
st.markdown(
    """
    <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

    html, body, [class*="css"] { font-family: 'Inter', sans-serif; }

    /* Dark gradient background */
    .stApp {
        background: linear-gradient(135deg, #0f0c29, #302b63, #24243e);
        color: #e2e8f0;
    }

    /* Hero title */
    .hero-title {
        font-size: 3rem;
        font-weight: 700;
        background: linear-gradient(90deg, #a78bfa, #60a5fa, #34d399);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        text-align: center;
        margin-bottom: 0.2rem;
    }
    .hero-sub {
        text-align: center;
        color: #94a3b8;
        font-size: 1.05rem;
        margin-bottom: 2rem;
    }

    /* Cards */
    .glass-card {
        background: rgba(255,255,255,0.06);
        border: 1px solid rgba(255,255,255,0.12);
        border-radius: 16px;
        padding: 1.5rem;
        backdrop-filter: blur(12px);
        margin-bottom: 1.5rem;
    }

    /* Chat bubbles */
    .chat-user {
        background: linear-gradient(135deg, #4f46e5, #7c3aed);
        color: white;
        padding: 0.75rem 1.1rem;
        border-radius: 18px 18px 4px 18px;
        margin: 0.4rem 0;
        max-width: 80%;
        margin-left: auto;
        font-size: 0.95rem;
    }
    .chat-bot {
        background: rgba(255,255,255,0.08);
        border: 1px solid rgba(255,255,255,0.1);
        color: #e2e8f0;
        padding: 0.75rem 1.1rem;
        border-radius: 18px 18px 18px 4px;
        margin: 0.4rem 0;
        max-width: 80%;
        font-size: 0.95rem;
    }

    /* Input */
    .stTextInput > div > div > input {
        background: rgba(255,255,255,0.08) !important;
        border: 1px solid rgba(255,255,255,0.2) !important;
        color: white !important;
        border-radius: 10px !important;
    }

    /* Buttons */
    .stButton > button {
        background: linear-gradient(135deg, #6d28d9, #4f46e5) !important;
        color: white !important;
        border: none !important;
        border-radius: 10px !important;
        font-weight: 600 !important;
        padding: 0.5rem 1.5rem !important;
        transition: opacity 0.2s !important;
    }
    .stButton > button:hover { opacity: 0.85 !important; }

    /* Status badge */
    .status-badge {
        display: inline-block;
        padding: 0.2rem 0.7rem;
        border-radius: 999px;
        font-size: 0.75rem;
        font-weight: 600;
        margin-left: 0.5rem;
    }
    .badge-ready { background: #065f46; color: #6ee7b7; }
    .badge-pending { background: #1e3a5f; color: #93c5fd; }
    </style>
    """,
    unsafe_allow_html=True,
)

# ─── Session state defaults ──────────────────────────────────────────────────
for key, default in {
    "transcript": None,
    "summary": None,
    "db": None,
    "chat_history": [],          # list of {"role": "user"|"bot", "text": str}
    "video_url": "",
    "processed": False,
}.items():
    if key not in st.session_state:
        st.session_state[key] = default


# ─── Header ──────────────────────────────────────────────────────────────────
st.markdown('<div class="hero-title">🎬 VidSense AI</div>', unsafe_allow_html=True)
st.markdown(
    '<div class="hero-sub">Learn from video in your language · Understand · Practice · Revise</div>',
    unsafe_allow_html=True,
)

# ─── Layout: two columns ─────────────────────────────────────────────────────
left_col, right_col = st.columns([1, 1.4], gap="large")

# ══════════════════════════════════════════════════════════════════════════════
# LEFT COLUMN — URL input + summary
# ══════════════════════════════════════════════════════════════════════════════
with left_col:
    st.markdown('<div class="glass-card">', unsafe_allow_html=True)
    st.markdown("### 🔗 YouTube Video")

    source = st.radio("Learning source", ["YouTube video", "Paste transcript"], horizontal=True)
    url_input = st.text_input(
        "Paste a YouTube URL",
        placeholder="https://www.youtube.com/watch?v=...",
        key="url_input_field",
        label_visibility="collapsed",
    ) if source == "YouTube video" else ""
    pasted = st.text_area("Paste lecture transcript", max_chars=200000) if source == "Paste transcript" else ""

    process_btn = st.button("⚡ Process Video", use_container_width=True)
    st.markdown("</div>", unsafe_allow_html=True)

    if process_btn and not (url_input.strip() or pasted.strip()):
        st.warning("Enter a video URL or paste a transcript first.")

    # ── Process pipeline ──────────────────────────────────────────────────────
    if process_btn and (url_input.strip() or pasted.strip()):
        st.session_state.video_url = url_input
        st.session_state.processed = False
        st.session_state.chat_history = []
        st.session_state.transcript = None
        st.session_state.summary = None
        st.session_state.db = None

        try:
            with st.status("Processing your video…", expanded=True) as status:
                transcript = pasted.strip() if source == "Paste transcript" else prepare_transcript(url_input, st.write)
                st.session_state.transcript = transcript

                st.write("🔍 Building vector store (ChromaDB)…")
                db = generate_embeddings(transcript)
                st.session_state.db = db

                st.session_state.processed = True
                status.update(label="✅ Ready to chat!", state="complete")

        except Exception as exc:
            st.error(f"❌ Error during processing: {exc}")

    # Make time-consuming summarization opt-in, so students can ask questions immediately.
    if st.session_state.processed and st.session_state.summary is None:
        if st.button("📝 Generate summary", use_container_width=True):
            try:
                with st.spinner("Creating study summary…"):
                    st.session_state.summary = summarize_url(st.session_state.transcript)
                st.rerun()
            except Exception:
                st.warning("Summary unavailable. You can still ask questions about the transcript.")

    # ── Summary panel ─────────────────────────────────────────────────────────
    if st.session_state.summary:
        st.markdown('<div class="glass-card">', unsafe_allow_html=True)
        st.markdown("### 📋 Video Summary")
        st.markdown(st.session_state.summary)
        st.markdown("</div>", unsafe_allow_html=True)

        st.download_button("Download summary", st.session_state.summary, "summary.txt")

    # ── Transcript expander ───────────────────────────────────────────────────
    if st.session_state.transcript:
        st.download_button("Download transcript", st.session_state.transcript, "transcript.txt")
        with st.expander("📜 Full Transcript"):
            st.text_area(
                "Transcript",
                value=st.session_state.transcript,
                height=250,
                label_visibility="collapsed",
            )

# ══════════════════════════════════════════════════════════════════════════════
# RIGHT COLUMN — Chat interface
# ══════════════════════════════════════════════════════════════════════════════
with right_col:
    # Status tag
    if st.session_state.processed:
        badge = '<span class="status-badge badge-ready">● Ready</span>'
    else:
        badge = '<span class="status-badge badge-pending">○ Awaiting video</span>'

    st.markdown(f'### 💬 Ask Questions {badge}', unsafe_allow_html=True)

    language = st.selectbox("Explanation language", LANGUAGES)
    level = st.selectbox("Your knowledge level", LEVELS)
    mode = st.selectbox("Learning mode", list(MODES))
    st.caption("Answers use selected transcript excerpts, not necessarily the entire video. Examples may be illustrative; verify important claims. Whisper preserves the spoken language; choose your preferred answer language here.")
    # Chat history display
    chat_container = st.container()
    with chat_container:
        for msg in st.session_state.chat_history:
            with st.chat_message("user" if msg["role"] == "user" else "assistant"):
                st.markdown(msg["text"], unsafe_allow_html=False)
                if msg.get("evidence"):
                    with st.expander("Retrieved transcript evidence"):
                        for index, excerpt in enumerate(msg["evidence"], 1):
                            st.text(f"[Excerpt {index}] {excerpt}")

    if st.session_state.chat_history:
        st.download_button("Download study session", study_export(st.session_state.chat_history), "study-notes.md")

    # Input area pinned to bottom of column
    st.markdown("---")
    with st.form(key="chat_form", clear_on_submit=True):
        q_col, btn_col = st.columns([5, 1])
        with q_col:
            user_question = st.text_input(
                "Ask a question",
                placeholder="Topic, question, or question + your attempted answer",
                label_visibility="collapsed",
                key="question_input",
            )
        with btn_col:
            send_btn = st.form_submit_button("Send")

    if send_btn:
        if not st.session_state.processed:
            st.warning("⚠️ Please process a video first!")
        else:
            try:
                with st.spinner("Thinking…"):
                    request = tutoring_request(user_question, language, level, mode)
                    chunks = closest(user_question.strip() or "main concepts and key takeaways", st.session_state.db, k=6)
                    answer = answer_llm(request, chunks)
                st.session_state.chat_history.extend([
                    {"role": "user", "text": f"{mode} · {language} · {level}: {user_question or chr(8212)}"},
                    {"role": "bot", "text": answer, "evidence": [doc.page_content for doc in chunks]},
                ])
                st.rerun()
            except ValueError as exc:
                st.warning(str(exc))
            except Exception:
                st.error("Could not answer right now. Check your Gemini configuration and try again.")

# ─── Footer ──────────────────────────────────────────────────────────────────
st.markdown(
    """
    <hr style="border-color:rgba(255,255,255,0.1);margin-top:3rem"/>
    <div style="text-align:center;color:#475569;font-size:0.8rem;">
        VidSense AI · Powered by Whisper · ChromaDB · Gemini
    </div>
    """,
    unsafe_allow_html=True,
)
