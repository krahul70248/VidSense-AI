import unittest
from Video.watch import DEMO, parse_subtitles, find_scene, watched

class WatchTests(unittest.TestCase):
    def test_cutoff(self):
        cues = parse_subtitles(DEMO)
        self.assertEqual(len(watched(cues, 45000)), 3)
        self.assertFalse(find_scene(cues, 45000, "clock tower"))
        self.assertFalse(find_scene(cues, 39000, "genuine"))
        self.assertTrue(find_scene(cues, 45000, "forged"))
    def test_vtt(self):
        cues = parse_subtitles("WEBVTT\n\n00:01.000 --> 00:02.000 align:start\n<b>Hello</b>")
        self.assertEqual(cues[0].text, "Hello")
    def test_invalid(self):
        for value in ("", "random", "1\n00:00:02,000 --> 00:00:01,000\nOops"):
            with self.assertRaises(ValueError): parse_subtitles(value)
    def test_unicode(self):
        cues = parse_subtitles("1\n00:00:01,000 --> 00:00:02,000\nनकली रसीद")
        self.assertTrue(find_scene(cues, 3000, "नकली"))
