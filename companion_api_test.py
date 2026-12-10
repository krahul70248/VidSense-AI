import os
import unittest
from unittest.mock import patch
from fastapi.testclient import TestClient
from companion_api import app, requests

TOKEN = "test-token-at-least-24-characters"
PAYLOAD = {"question":"Explain forged", "language":"Hinglish", "cutoff":45000,
           "cues":[{"start":20000,"end":25000,"text":"Someone forged the receipt."}]}

class ApiTests(unittest.TestCase):
    def setUp(self):
        requests.clear()
        self.env=patch.dict(os.environ, {"VIDSENSE_ACCESS_TOKEN":TOKEN,"GEMINI_API_KEY":"test-fake"})
        self.env.start(); self.addCleanup(self.env.stop)
        self.client=TestClient(app)
    def test_health_and_static(self):
        self.assertEqual(self.client.get("/api/health").json(),{"status":"ok"})
        self.assertIn("Watch Companion",self.client.get("/").text)
    def test_auth_and_future_rejected(self):
        self.assertEqual(self.client.post("/api/explain",json=PAYLOAD).status_code,401)
        data={**PAYLOAD,"cutoff":1000}
        self.assertEqual(self.client.post("/api/explain",json=data,headers={"Authorization":"Bearer "+TOKEN}).status_code,422)
    def test_prompt_and_failure(self):
        with patch("companion_api.answer_llm",return_value="Nakli receipt") as call:
            response=self.client.post("/api/explain",json=PAYLOAD,headers={"Authorization":"Bearer "+TOKEN})
            self.assertEqual(response.json(),{"answer":"Nakli receipt"})
            self.assertIn("Hinglish",call.call_args.args[0])
            self.assertEqual(call.call_args.args[1][0].text,PAYLOAD["cues"][0]["text"])
        with patch("companion_api.answer_llm",side_effect=RuntimeError):
            self.assertEqual(self.client.post("/api/explain",json=PAYLOAD,headers={"Authorization":"Bearer "+TOKEN}).status_code,502)
    def test_unconfigured(self):
        with patch.dict(os.environ, {"GEMINI_API_KEY":""}):
            self.assertEqual(self.client.post("/api/explain",json=PAYLOAD).status_code,503)
    def test_payload_limit(self):
        self.assertEqual(self.client.post("/api/explain",content=b"x"*32001,headers={"Authorization":"Bearer "+TOKEN}).status_code,413)
