"""Student-oriented tutoring instructions and bounded transcript coverage."""

LANGUAGES = ("English", "Hindi", "Hinglish", "Bengali", "Tamil", "Telugu", "Marathi", "Urdu", "Spanish", "French")
LEVELS = ("Beginner", "Intermediate", "Advanced")
MODES = {
    "Ask a question": "Answer the student's question directly, then explain why.",
    "Explain from basics": "Teach prerequisites first, define terminology, then explain step by step with a small illustrative example and a comprehension check.",
    "Deep technical dive": "Explain mechanisms, assumptions, trade-offs, edge cases and a worked example. Clearly label illustrative examples as such.",
    "Revision notes": "Produce organized study notes, definitions, key takeaways, misconceptions and a short revision checklist.",
    "Practice quiz": "Create five distinct practice questions grounded in the excerpts. Do not reveal answers; invite the student to attempt them.",
    "Check my answer": "Evaluate the student's attempted answer against the evidence, explain mistakes constructively and give a corrected explanation.",
    "Interview preparation": "Create three concept questions and concise model answers; explain likely follow-up questions.",
}


def tutoring_request(topic, language, level, mode):
    if language not in LANGUAGES or level not in LEVELS or mode not in MODES:
        raise ValueError("Unsupported study preference.")
    topic = topic.strip()
    if not topic:
        if mode in ("Ask a question", "Check my answer"):
            raise ValueError("Enter your question or attempted answer first.")
        topic = "Main concepts covered by the selected transcript excerpts"
    return (
        f"Output language: {language}. For Hinglish, use natural Roman-script Hindi with English technical terms. "
        f"Learner level: {level}. Learning task: {MODES[mode]} "
        "Distinguish what the video says from illustrative explanations; do not present extra examples as video facts. "
        "If the excerpts do not support a claim, state what is missing. "
        f"\nStudent input: {topic}"
    )


def study_export(messages):
    return "\n\n".join(
        f"## {'Student' if msg['role'] == 'user' else 'Tutor'}\n{msg['text']}"
        + ("\n\nEvidence:\n" + "\n".join(f"[Excerpt {i}] {x}" for i,x in enumerate(msg.get("evidence", []), 1)) if msg.get("evidence") else "")
        for msg in messages
    )
