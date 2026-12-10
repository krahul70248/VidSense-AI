import sys
import unittest
from unittest.mock import patch
from Video import summarizer


class SummarizerTests(unittest.TestCase):
    def test_rejects_empty_input(self):
        with self.assertRaises(ValueError):
            summarizer.adaptive_recursive_summarize("  ")

    def test_long_input_summarizes_all_chunks(self):
        chunks = []
        def fake_summary(text, **kwargs):
            chunks.append(text)
            return "summary " + str(len(chunks))
        with patch.object(summarizer, "summarize", side_effect=fake_summary):
            out = summarizer.adaptive_recursive_summarize("word " * 1200,
                                                          chunk_size=400, max_words=350)
        self.assertEqual(len(chunks), 3)
        self.assertIn("summary 3", out)

    def test_short_input_only_one_call(self):
        with patch.object(summarizer, "summarize", return_value="short") as mocked:
            self.assertEqual(summarizer.summarize_url("hello world"), "short")
            mocked.assert_called_once()


if __name__ == "__main__":
    unittest.main()
