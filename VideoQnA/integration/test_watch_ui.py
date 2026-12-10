import unittest
from streamlit.testing.v1 import AppTest

class WatchJourney(unittest.TestCase):
    def test_demo_and_rewind(self):
        app = AppTest.from_file("../pages/1_Watch_Companion.py").run()
        self.assertFalse(app.exception)
        app.text_input[0].set_value("What does forged mean?").run()
        self.assertFalse(app.exception)
        self.assertIn("nakli", app.success[0].value)
        app.text_input[0].set_value("clock tower").run()
        self.assertIn("No matching dialogue", app.info[-1].value)
        app.number_input[0].set_value(140).run()
        self.assertTrue(any("clock tower" in t.value for t in app.text))
        app.number_input[0].set_value(45).run()
        self.assertFalse(any("clock tower" in t.value for t in app.text))
        self.assertFalse(app.exception)
