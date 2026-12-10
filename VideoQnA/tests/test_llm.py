import unittest
from unittest.mock import MagicMock, patch
from Video.llm import answer_llm


class LLMTests(unittest.TestCase):
    def test_empty_evidence_never_calls_provider(self):
        self.assertIn("couldn't find enough", answer_llm("question", []))

    def test_missing_key_has_useful_error(self):
        with patch.dict("os.environ", {"GEMINI_API_KEY": ""}):
            with self.assertRaisesRegex(EnvironmentError, "GEMINI_API_KEY"):
                answer_llm("question", [MagicMock()])


if __name__ == "__main__":
    unittest.main()
