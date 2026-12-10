import unittest
from Video.pipeline import youtube_url

class URLTests(unittest.TestCase):
    def test_canonicalizes_video(self):
        self.assertEqual(youtube_url("https://youtu.be/dQw4w9WgXcQ?t=20"), "https://www.youtube.com/watch?v=dQw4w9WgXcQ")
    def test_rejects_invalid_or_non_youtube(self):
        for url in ("http://youtu.be/dQw4w9WgXcQ", "https://evil.example/watch?v=dQw4w9WgXcQ", "https://youtube.com@evil.example/watch?v=dQw4w9WgXcQ", "https://www.youtube.com/playlist?list=abc", "https://www.youtube.com/watch?v=bad"):
            with self.subTest(url=url), self.assertRaises(ValueError):
                youtube_url(url)
