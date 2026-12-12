import unittest
from Video.study import tutoring_request, study_export, MODES
from Video.local_search import LocalIndex

class StudyTests(unittest.TestCase):
    def test_hinglish_deep_dive(self):
        text = tutoring_request("Transformers", "Hinglish", "Advanced", "Deep technical dive")
        for term in ("Roman-script Hindi", "Advanced", "trade-offs", "Transformers"):
            self.assertIn(term, text)
    def test_quiz_does_not_request_answers(self):
        self.assertIn("Do not reveal answers", tutoring_request("", "Hindi", "Beginner", "Practice quiz"))
    def test_empty_question_rejected(self):
        for mode in ("Ask a question", "Check my answer"):
            with self.assertRaises(ValueError):
                tutoring_request(" ", "English", "Beginner", mode)
    def test_invalid_preference(self):
        with self.assertRaises(ValueError):
            tutoring_request("Hi", "invalid", "Beginner", "Ask a question")
    def test_each_mode_returns_instructions(self):
        for mode in MODES:
            self.assertIn(MODES[mode], tutoring_request("NLP", "English", "Intermediate", mode))
    def test_export_keeps_evidence(self):
        self.assertIn("[Excerpt 1] Attention", study_export([{"role":"bot","text":"Answer","evidence":["Attention"]}]))

    def test_nonpositive_lexical_limit_is_empty(self):
        index = LocalIndex("apple pear\n\napple orange")
        for k in (0, -1):
            with self.subTest(k=k):
                self.assertEqual(index.similarity_search("apple", k=k), [])
                self.assertEqual(index.overview(k=k), [])
