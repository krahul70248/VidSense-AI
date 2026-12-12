import unittest
from Video.pipeline import youtube_url

class URLTests(unittest.TestCase):
    def test_canonicalizes_video(self):
        self.assertEqual(youtube_url("https://youtu.be/dQw4w9WgXcQ?t=20"), "https://www.youtube.com/watch?v=dQw4w9WgXcQ")
    def test_rejects_invalid_or_non_youtube(self):
        for url in ("http://youtu.be/dQw4w9WgXcQ", "https://evil.example/watch?v=dQw4w9WgXcQ", "https://youtube.com@evil.example/watch?v=dQw4w9WgXcQ", "https://www.youtube.com/playlist?list=abc", "https://www.youtube.com/watch?v=bad"):
            with self.subTest(url=url), self.assertRaises(ValueError):
                youtube_url(url)

    def test_rejects_ambiguous_video_id(self):
        for query in ("v=dQw4w9WgXcQ&v=abcdefghijk", "v=&v=dQw4w9WgXcQ"):
            with self.subTest(query=query), self.assertRaises(ValueError):
                youtube_url("https://www.youtube.com/watch?" + query)

    def test_rejects_extra_path_components(self):
        for path in ("/shorts/dQw4w9WgXcQ/extra", "/live/dQw4w9WgXcQ/extra",
                     "/shorts/dQw4w9WgXcQ//", "/live/dQw4w9WgXcQ/other"):
            with self.subTest(path=path), self.assertRaises(ValueError):
                youtube_url("https://www.youtube.com" + path)
        for path in ("/shorts/dQw4w9WgXcQ", "/live/dQw4w9WgXcQ/"):
            self.assertEqual(youtube_url("https://www.youtube.com" + path),
                             "https://www.youtube.com/watch?v=dQw4w9WgXcQ")

    def test_rejects_non_string_without_typeerror(self):
        for value in (None, 42, b"https://youtu.be/dQw4w9WgXcQ", [], {}):
            with self.subTest(value=value), self.assertRaises(ValueError):
                youtube_url(value)

    def test_short_link_path_and_authority_are_unambiguous(self):
        for value in ("https://youtu.be//dQw4w9WgXcQ", "https://youtu.be/dQw4w9WgXcQ//",
                      "https://@youtu.be/dQw4w9WgXcQ", "https://youtu.be:0/dQw4w9WgXcQ"):
            with self.subTest(value=value), self.assertRaises(ValueError):
                youtube_url(value)
        self.assertEqual(youtube_url("https://youtu.be/dQw4w9WgXcQ/"),
                         "https://www.youtube.com/watch?v=dQw4w9WgXcQ")
