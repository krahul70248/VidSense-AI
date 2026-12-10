"""
main.py — VidSense-AI entry point

Usage:
    python main.py --url "https://www.youtube.com/watch?v=..." --question "Your question"

Pipeline:
    1. Download & compress audio from YouTube
    2. Transcribe to text via Whisper
    3. Summarize the transcript
    4. Embed transcript into ChromaDB
    5. Answer questions using Gemini via RAG
"""

import argparse
from Video.pipeline import prepare_transcript
from Video.study import LANGUAGES, LEVELS, MODES, tutoring_request
from Video.summarizer import summarize_url
from Video.embeddings import generate_embeddings, closest
from Video.llm import answer_llm


def qna(question: str, db, language="English", level="Beginner", mode="Ask a question") -> str:
    """Retrieve relevant chunks and answer a question using Gemini."""
    chunks = closest(question, db)
    return answer_llm(tutoring_request(question, language, level, mode), chunks)


def main():
    parser = argparse.ArgumentParser(description="VidSense-AI — Chat with any YouTube video")
    parser.add_argument("--url", required=True, help="YouTube video URL")
    parser.add_argument("--question", default=None, help="Question to ask about the video")
    parser.add_argument("--summarize", action="store_true", help="Print a summary of the video")
    parser.add_argument("--language", choices=LANGUAGES, default="English")
    parser.add_argument("--level", choices=LEVELS, default="Beginner")
    parser.add_argument("--mode", choices=MODES, default="Ask a question")
    args = parser.parse_args()

    transcript = prepare_transcript(args.url, print)

    if args.summarize:
        print("\n📝 Summary:\n")
        print(summarize_url(transcript))

    print("\n🔍 Building vector store...")
    db = generate_embeddings(transcript)

    if args.question:
        print(f"\n❓ Question: {args.question}\n")
        print("💬 Answer:\n")
        print(qna(args.question, db, args.language, args.level, args.mode))
    else:
        # Interactive Q&A loop
        print("\n💬 Interactive Q&A mode (type 'exit' to quit)\n")
        while True:
            question = input("You: ").strip()
            if question.lower() in ("exit", "quit", "q"):
                break
            if question:
                print("Bot:", qna(question, db, args.language, args.level, args.mode), "\n")


if __name__ == "__main__":
    main()
