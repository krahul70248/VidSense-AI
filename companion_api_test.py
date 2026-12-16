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
    def test_blank_question_or_evidence_rejected_before_ai(self):
        cases = [
            {**PAYLOAD, "question": " \t\n"},
            {**PAYLOAD, "cues": [{**PAYLOAD["cues"][0], "text": " \t"}]},
            {**PAYLOAD, "cues": [PAYLOAD["cues"][0], {"start": 26000, "end": 27000, "text": "\n"}]},
        ]
        with patch("companion_api.answer_llm") as call:
            for data in cases:
                with self.subTest(data=data):
                    response = self.client.post("/api/explain", json=data, headers={"Authorization": "Bearer " + TOKEN})
                    self.assertEqual(response.status_code, 422)
            call.assert_not_called()
            self.assertEqual(len(requests), 0)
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

class PdfBudgetTests(unittest.TestCase):
    def test_extraction_stops_before_processing_more_pages_when_budget_exhausted(self):
        from companion_api import extract_pdf
        from unittest.mock import Mock
        first, later = Mock(), Mock()
        first.extract_text.return_value = "a" * 1_900_001
        later.extract_text.return_value = "later"
        with patch("pypdf.PdfReader",return_value=Mock(is_encrypted=False,pages=[first,later])):
            with self.assertRaisesRegex(ValueError,"Extracted text is too large"):
                extract_pdf(b"%PDF-test")
        later.extract_text.assert_not_called()
    def test_extraction_does_not_run_ocr_for_over_budget_text(self):
        from companion_api import extract_pdf
        from unittest.mock import Mock
        first, scanned = Mock(), Mock()
        first.extract_text.return_value = "a" * 1_900_001
        scanned.extract_text.return_value = ""
        with patch("pypdf.PdfReader",return_value=Mock(is_encrypted=False,pages=[first,scanned])), patch("companion_api.ocr_pages") as ocr:
            with self.assertRaisesRegex(ValueError,"Extracted text is too large"):
                extract_pdf(b"%PDF-test","eng")
        ocr.assert_not_called()
