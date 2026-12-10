"""Actual Streamlit widget execution; external providers are mocked explicitly."""
import os
import unittest
from unittest.mock import patch
from streamlit.testing.v1 import AppTest
from Video.study import MODES

class StudentJourney(unittest.TestCase):
    def setUp(self):
        self.env = patch.dict(os.environ, {"GEMINI_API_KEY": ""})
        self.env.start()
        self.addCleanup(self.env.stop)
        self.app = AppTest.from_file("../app.py", default_timeout=30).run()
        self.check()
    def check(self):
        self.assertFalse(self.app.exception, list(self.app.exception))
    def button(self, label):
        next(b for b in self.app.button if b.label == label).click().run()
        self.check()
    def pick(self, widgets, label, value):
        next(w for w in widgets if w.label == label).set_value(value).run()
        self.check()
    def ask(self, question):
        next(w for w in self.app.text_area if w.label == "Topic, question or attempted answer").set_value(question)
        self.button("Find evidence / ask tutor")
    def test_sample_search_overview_and_clear(self):
        self.button("Load lesson")
        self.ask("backpropagation")
        lesson = self.app.session_state.lesson
        self.assertIn("chain rule", lesson["history"][-1]["evidence"][0])
        self.assertIn("Evidence search only", lesson["history"][-1]["text"])
        self.button("Generate extractive overview")
        self.assertIn("Overfitting", self.app.session_state.lesson["summary"])
        self.button("Clear session")
        self.assertIsNone(self.app.session_state.lesson["index"])
    def test_all_modes_and_languages_reach_mock_tutor(self):
        self.button("Load lesson")
        with patch.dict(os.environ, {"GEMINI_API_KEY": "test-placeholder"}), patch("Video.llm.answer_llm", return_value="Mock tutor response") as mocked:
            for mode in MODES:
                self.pick(self.app.selectbox, "Learning mode", mode)
                self.ask("gradient descent")
                self.assertIn("Hinglish", mocked.call_args.args[0])
                self.assertIn(MODES[mode], mocked.call_args.args[0])
                self.assertTrue(mocked.call_args.args[1])
            for language in ("Hindi", "English", "Tamil"):
                self.pick(self.app.selectbox, "Explanation language", language)
                self.ask("gradient descent")
                self.assertIn("Output language: "+language, mocked.call_args.args[0])
    def test_invalid_video_preserves_current_lesson(self):
        self.button("Load lesson")
        self.pick(self.app.radio, "Learning source", "YouTube video")
        next(w for w in self.app.text_input if w.label == "YouTube video URL").set_value("https://example.com")
        self.button("Load lesson")
        self.assertTrue(self.app.warning)
        self.assertEqual(self.app.session_state.lesson["title"], "Try a sample lesson")
    def test_paste_and_no_matching_evidence(self):
        self.pick(self.app.radio, "Learning source", "Paste transcript")
        next(w for w in self.app.text_area if w.label == "Lecture transcript").set_value("प्रकाश संश्लेषण पौधों में होता है।")
        self.button("Load lesson")
        self.ask("प्रकाश")
        self.assertTrue(self.app.session_state.lesson["history"][-1]["evidence"])
        self.ask("unrelatedxyz")
        self.assertFalse(self.app.session_state.lesson["history"][-1]["evidence"])
    def test_provider_failure_retains_evidence(self):
        self.button("Load lesson")
        with patch.dict(os.environ, {"GEMINI_API_KEY": "fake"}), patch("Video.llm.answer_llm", side_effect=RuntimeError("provider blocked")):
            self.ask("backpropagation")
        self.assertIn("unavailable", self.app.session_state.lesson["history"][-1]["text"])
        self.assertTrue(self.app.session_state.lesson["history"][-1]["evidence"])

if __name__ == "__main__":
    unittest.main()
