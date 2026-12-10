"""Bounded opt-in OCR for authorized scanned PDFs using local tools."""
import re
import shutil
import subprocess
import tempfile
import time
from pathlib import Path

def ocr_pages(raw, page_numbers, language):
    if not re.fullmatch(r"[a-z]{3}(?:\+[a-z]{3}){0,2}", language):
        raise ValueError("Select valid OCR language codes.")
    if not shutil.which("tesseract") or not shutil.which("pdftoppm"):
        raise ValueError("OCR tools are not installed on this server.")
    if len(page_numbers) > 10:
        raise ValueError("OCR handles at most 10 scanned pages per request. Split the PDF first.")
    try:
        available = subprocess.run(["tesseract", "--list-langs"], capture_output=True, text=True,
                                   check=True, timeout=10).stdout.splitlines()[1:]
        if any(code not in available for code in language.split("+")):
            raise ValueError("Requested OCR language data is not installed.")
        results = {}
        deadline = time.monotonic() + 90
        def remaining(cap):
            seconds = deadline - time.monotonic()
            if seconds <= 0:
                raise ValueError("OCR timed out. Try a smaller PDF.")
            return min(cap, seconds)
        with tempfile.TemporaryDirectory(prefix="vidsense-ocr-") as folder:
            pdf = Path(folder) / "input.pdf"
            pdf.write_bytes(raw)
            for page in page_numbers:
                prefix = Path(folder) / "scan"
                subprocess.run(["pdftoppm", "-f", str(page), "-l", str(page), "-scale-to", "1800",
                                "-singlefile", "-png", str(pdf), str(prefix)],
                               check=True, capture_output=True, timeout=remaining(15))
                image = prefix.with_suffix(".png")
                result = subprocess.run(["tesseract", str(image), "stdout", "-l", language],
                                        check=True, capture_output=True, text=True, timeout=remaining(20))
                results[page] = result.stdout.strip()
                image.unlink(missing_ok=True)
        return results
    except subprocess.TimeoutExpired:
        raise ValueError("OCR timed out. Try a smaller PDF.") from None
    except subprocess.CalledProcessError:
        raise ValueError("OCR could not read this PDF.") from None
