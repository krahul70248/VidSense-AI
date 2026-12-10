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
    def test_watch_multilingual(self):
        with patch("companion_api.answer_llm",return_value="Mock answer") as call:
            response=self.client.post("/api/explain",json={**PAYLOAD,"language":"Bhojpuri"},headers={"Authorization":"Bearer "+TOKEN})
            self.assertEqual(response.status_code,200)
            self.assertIn("Bhojpuri",call.call_args.args[0])
    def test_unconfigured(self):
        with patch.dict(os.environ, {"GEMINI_API_KEY":""}):
            self.assertEqual(self.client.post("/api/explain",json=PAYLOAD).status_code,503)
    def test_payload_limit(self):
        self.assertEqual(self.client.post("/api/explain",content=b"x"*32001,headers={"Authorization":"Bearer "+TOKEN}).status_code,413)

class ReaderApiTests(unittest.TestCase):
    setUp = ApiTests.setUp
    def test_read_multilingual(self):
        payload={"text":"TCP retransmits lost bytes.", "language":"日本語", "level":"Beginner", "mode":"Teach with analogy","question":"Explain"}
        with patch("companion_api.answer_llm",return_value="Mock answer") as call:
            response=self.client.post("/api/read",json=payload,headers={"Authorization":"Bearer "+TOKEN})
            self.assertEqual(response.status_code,200)
            self.assertIn("日本語",call.call_args.args[0])
            self.assertEqual(call.call_args.args[1][0].page_content,payload["text"])
        self.assertEqual(self.client.post("/api/read",json=payload).status_code,401)
    def test_real_pdf_extract(self):
        from io import BytesIO
        from reportlab.pdfgen import canvas
        stream=BytesIO()
        pdf=canvas.Canvas(stream)
        pdf.drawString(50,700,"TCP retransmits lost bytes.")
        pdf.save()
        with patch.dict(os.environ,{"GEMINI_API_KEY":""}):
            response=self.client.post("/api/pdf",content=stream.getvalue(),headers={"Authorization":"Bearer "+TOKEN,"Content-Type":"application/pdf"})
        self.assertEqual(response.status_code,200)
        self.assertIn("TCP retransmits lost bytes.",response.json()["text"])
        self.assertEqual(self.client.post("/api/pdf",content=b"bad",headers={"Authorization":"Bearer "+TOKEN,"Content-Type":"application/pdf"}).status_code,422)

class OcrApiTests(unittest.TestCase):
    setUp = ApiTests.setUp
    def test_real_scanned_pdf(self):
        import shutil
        if not shutil.which("tesseract") or not shutil.which("pdftoppm"):
            self.skipTest("OCR binaries unavailable")
        from io import BytesIO
        from PIL import Image, ImageDraw, ImageFont
        from reportlab.pdfgen import canvas
        from reportlab.lib.utils import ImageReader
        image = Image.new("RGB", (1000, 300), "white")
        font = ImageFont.truetype("DejaVuSans.ttf", 40)
        ImageDraw.Draw(image).text((40,80), "Reliable learning starts here.", font=font, fill="black")
        buf=BytesIO(); pdf=canvas.Canvas(buf,pagesize=(1000,300))
        pdf.drawImage(ImageReader(image),0,0,width=1000,height=300);pdf.save()
        headers={"Authorization":"Bearer "+TOKEN,"Content-Type":"application/pdf"}
        self.assertEqual(self.client.post("/api/pdf",content=buf.getvalue(),headers=headers).status_code,422)
        r=self.client.post("/api/pdf?ocr=eng",content=buf.getvalue(),headers=headers)
        self.assertEqual(r.status_code,200,r.text)
        self.assertIn("Reliable learning",r.json()["text"])

class CloudApiTests(unittest.TestCase):
    def setUp(self):
        self.env = patch.dict(os.environ, {"VIDSENSE_ACCESS_TOKEN": TOKEN, "OPENAI_API_KEY": "mock-not-a-real-key", "VIDSENSE_ALLOW_PAID_AI": "1", "VIDSENSE_LOCAL_MODEL": ""})
        self.env.start()
        self.addCleanup(self.env.stop)
        self.client = TestClient(app)
        self.auth = {"Authorization": "Bearer " + TOKEN}

    def test_cloud_auth_and_missing_provider(self):
        self.assertEqual(self.client.get("/api/cloud/capabilities").status_code, 401)
        with patch.dict(os.environ, {"OPENAI_API_KEY": ""}):
            r = self.client.get("/api/cloud/capabilities", headers=self.auth)
            self.assertFalse(r.json()["voice"])
            self.assertEqual(r.headers["cache-control"], "no-store")
            self.assertEqual(self.client.post("/api/cloud/translate",
                headers=self.auth, json={"text":"hello","source":"en","target":"gu"}).status_code,503)
            same = self.client.post("/api/cloud/translate",
                headers=self.auth, json={"text":"નમસ્તે","source":"gu","target":"gu"})
            self.assertEqual(same.json(),{"text":"નમસ્તે","kind":"same"})

    def test_free_mode_never_calls_paid_provider(self):
        with patch.dict(os.environ, {"VIDSENSE_ALLOW_PAID_AI":"0","VIDSENSE_LOCAL_MODEL":"qwen3:4b"}):
            with patch("companion_ai.local_translate", return_value="नमस्ते") as local, patch("companion_ai.provider_translate") as paid:
                caps = self.client.get("/api/cloud/capabilities", headers=self.auth).json()
                self.assertTrue(caps["local_translation"])
                self.assertFalse(caps["paid_provider"])
                self.assertFalse(caps["voice"])
                r = self.client.post("/api/cloud/translate", headers=self.auth, json={"text":"hello","source":"en","target":"hi"})
                self.assertEqual(r.json(), {"text":"नमस्ते","kind":"local-model"})
                local.assert_awaited_once()
                paid.assert_not_called()

    def test_cloud_model_name_not_allowed_in_free_mode(self):
        with patch.dict(os.environ, {"VIDSENSE_ALLOW_PAID_AI":"0","VIDSENSE_LOCAL_MODEL":"some-model:cloud"}):
            caps = self.client.get("/api/cloud/capabilities", headers=self.auth).json()
            self.assertFalse(caps["translation"])
            self.assertFalse(caps["voice"])

    def test_translate_validation_and_provider(self):
        with patch("companion_ai.provider_translate", return_value="નમસ્તે") as call:
            r = self.client.post("/api/cloud/translate", headers=self.auth,
                json={"text":"hello","source":"en","target":"gu"})
            self.assertEqual(r.json(),{"text":"નમસ્તે","kind":"cloud-model"})
            self.assertEqual(call.call_args.args[0].target,"gu")
            bad = self.client.post("/api/cloud/translate",headers=self.auth,
                json={"text":"hello","source":"http://bad","target":"gu"})
            self.assertEqual(bad.status_code,422)
            self.assertEqual(call.call_count,1)

    def test_voice_permission_and_session_lifecycle(self):
        from unittest.mock import AsyncMock
        data = {"sdp":"v=0\r\no=- test SDP offer", "known":"hi", "target":"ru"}
        with TestClient(app) as client, patch("companion_ai.provider_voice", new_callable=AsyncMock) as start, patch("companion_ai.provider_hangup",new_callable=AsyncMock) as stop:
            start.return_value=("rtc_test123","v=0\r\no=- test SDP answer")
            self.assertEqual(client.post("/api/cloud/voice",json=data).status_code,401)
            r=client.post("/api/cloud/voice",headers=self.auth,json=data)
            self.assertEqual(r.status_code,200)
            self.assertEqual(r.json()["limit_seconds"],180)
            self.assertNotIn("mock-not-a-real-key",r.text)
            self.assertEqual(client.post("/api/cloud/voice",headers=self.auth,json=data).status_code,429)
            self.assertEqual(client.post("/api/cloud/voice/end",headers=self.auth,json={"call_id":"rtc_other"}).status_code,200)
            stop.assert_not_awaited()
            self.assertTrue(client.post("/api/cloud/voice/end",headers=self.auth,json={"call_id":"rtc_test123"}).json()["ended"])
            stop.assert_awaited_once_with("rtc_test123")

    def test_provider_response_shapes(self):
        import asyncio
        import httpx
        from companion_ai import provider_translate,provider_voice,Translation,VoiceOffer
        from unittest.mock import AsyncMock
        res=httpx.Response(200,json={"status":"completed","output":[{"type":"message","content":[{"type":"output_text","text":"வணக்கம்"}]}]})
        with patch("companion_ai.provider_post",new_callable=AsyncMock,return_value=res) as call:
            self.assertEqual(asyncio.run(provider_translate(Translation(text="hello",source="en",target="ta"))),"வணக்கம்")
            self.assertEqual(call.call_args.args[0],"/responses")
            self.assertFalse(call.call_args.kwargs["json"]["store"])
        res=httpx.Response(201,text="v=0\r\no=- answer",headers={"Location":"/v1/realtime/calls/rtc_example"})
        with patch("companion_ai.provider_post",new_callable=AsyncMock,return_value=res) as call:
            self.assertEqual(asyncio.run(provider_voice(VoiceOffer(sdp="v=0\r\no=- example offer",known="hi",target="kn")))[0],"rtc_example")
            self.assertEqual(call.call_args.args[0],"/realtime/calls")
            self.assertIn("session",call.call_args.kwargs["files"])
