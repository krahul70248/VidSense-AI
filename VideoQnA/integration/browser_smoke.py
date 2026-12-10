"""Browser-level desktop and mobile smoke test using a running Streamlit server."""
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch()
    for width, height in [(1440, 900), (390, 844)]:
        page = browser.new_page(viewport={"width": width, "height": height})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto("http://localhost:8501", wait_until="domcontentloaded")
        page.get_by_role("button", name="Load lesson").click(timeout=30000)
        page.get_by_text("Current lesson", exact=True).wait_for()
        page.get_by_placeholder("Why do we need backpropagation?").fill("backpropagation")
        page.get_by_role("button", name="Find evidence / ask tutor").click()
        page.get_by_text("Evidence search only (AI tutor not configured).", exact=False).wait_for()
        page.get_by_text("Transcript evidence", exact=True).click()
        page.get_by_text("chain rule", exact=False).filter(visible=True).first.wait_for()
        assert not errors, errors
        assert not page.evaluate("document.documentElement.scrollWidth > innerWidth"), "Horizontal page overflow"
        print(f"PASS: {width}x{height} sample lesson, search and evidence")
        page.goto("http://localhost:8501/Watch_Companion", wait_until="domcontentloaded")
        page.get_by_role("heading", name="Watch Companion", exact=True).wait_for()
        query = page.get_by_placeholder("What does forged mean?")
        query.fill("forged")
        query.press("Enter")
        page.get_by_text("Hinglish demo:", exact=False).wait_for()
        query.fill("clock tower")
        query.press("Enter")
        page.get_by_text("No matching dialogue before your viewing point.", exact=False).wait_for()
        assert not errors, errors
        assert not page.evaluate("document.documentElement.scrollWidth > innerWidth"), "Watch page overflow"
        print(f"PASS: {width}x{height} watch companion and future-dialogue filtering")
        page.close()
    browser.close()
