import sys
import types
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch, MagicMock
sys.modules.setdefault("yt_dlp", types.ModuleType("yt_dlp"))
from Video import downloader

class CompressionTests(unittest.TestCase):
    @patch("Video.downloader.subprocess.run")
    def test_arguments_are_not_shell_commands(self, run):
        result = downloader.compress_audio("my audio; test.mp3", "output file.mp3")
        self.assertEqual(result, "output file.mp3")
        run.assert_called_once_with(
            ["ffmpeg", "-nostdin", "-y", "-i", "my audio; test.mp3", "-ar", "16000", "-ac", "1", "output file.mp3"],
            check=True
        )

    @patch("Video.downloader.subprocess.run", side_effect=__import__("subprocess").CalledProcessError(1, "ffmpeg"))
    def test_failed_compression_does_not_return_success(self, run):
        with self.assertRaises(__import__("subprocess").CalledProcessError):
            downloader.compress_audio("missing.mp3")

    def test_download_validates_url_before_external_download(self):
        with self.assertRaises(ValueError):
            downloader.download_audio("https://youtube.com.evil.example/watch?v=dQw4w9WgXcQ")

if __name__ == "__main__":
    unittest.main()
