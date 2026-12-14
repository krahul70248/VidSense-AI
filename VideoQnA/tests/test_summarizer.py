import sys
import unittest
from unittest.mock import patch, MagicMock
from contextlib import nullcontext
from types import SimpleNamespace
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

    def test_token_dense_transcript_preserves_every_window_and_short_tail(self):
        tokenizer = MagicMock()
        model = MagicMock()
        token_ids = list(range(1799))
        # Model the old truncating tokenizer call as well as the fixed path.
        tokenizer.return_value = {"input_ids": SimpleNamespace(shape=(1, 900))}
        tokenizer.encode.return_value = token_ids
        tokenizer.num_special_tokens_to_add.return_value = 2
        tokenizer.prepare_for_model.side_effect = lambda ids, **kwargs: {
            "input_ids": SimpleNamespace(shape=(1, len(ids) + 2)),
        }
        model.generate.return_value = [[123]]
        tokenizer.decode.side_effect = ["first", "second", "tail"]
        with patch.object(summarizer, "_get_model_and_tokenizer", return_value=(tokenizer, model)), \
             patch.dict(sys.modules, {"torch": SimpleNamespace(inference_mode=nullcontext)}):
            result = summarizer.summarize("बहुभाषी पाठ")
        windows = [call.args[0] for call in tokenizer.prepare_for_model.call_args_list]
        self.assertEqual([len(window) for window in windows], [898, 898, 3])
        self.assertEqual([token for window in windows for token in window], token_ids)
        self.assertEqual(model.generate.call_count, 2)
        self.assertEqual(result, "first\n\nsecond\n\ntail")
        tokenizer.decode.assert_called_with(token_ids[-3:], skip_special_tokens=True)

    def test_short_input_only_one_call(self):
        with patch.object(summarizer, "summarize", return_value="short") as mocked:
            self.assertEqual(summarizer.summarize_url("hello world"), "short")
            mocked.assert_called_once()


if __name__ == "__main__":
    unittest.main()
