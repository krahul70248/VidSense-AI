import unittest
from unittest.mock import MagicMock, patch
from Video import transcriber


class TranscriptionTests(unittest.TestCase):
    def test_keeps_original_language(self):
        fake_model = MagicMock()
        fake_model.transcribe.return_value = {"text": "नमस्ते "}
        with patch.object(transcriber, "_get_model", return_value=fake_model):
            self.assertEqual(transcriber.speech_to_text("audio.mp3"), "नमस्ते")
        fake_model.transcribe.assert_called_once_with(
            "audio.mp3", task="transcribe", fp16=False
        )


if __name__ == "__main__":
    unittest.main()
