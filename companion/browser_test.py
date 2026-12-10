"""Real browser tests of mobile PWA and unpacked Chromium extension."""
import os, subprocess, tempfile, json
import shutil
try:
    import imageio_ffmpeg
except ImportError:
    imageio_ffmpeg = None
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe() if imageio_ffmpeg else shutil.which("ffmpeg")
CHROMIUM = os.environ.get("VIDSENSE_CHROMIUM")
LAUNCH = {"executable_path": CHROMIUM} if CHROMIUM else {}
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parent
URL = "http://localhost:8765/index.html"

def exercise(page):
    page.get_by_role("button", name="Try demo").click()
    page.get_by_placeholder("What does forged mean?").fill("forged")
    page.get_by_role("button", name="Find dialogue").click()
    expect(page.locator("#demoAnswer")).to_contain_text("nakli")
    page.locator("#manual").fill("00:00:15")
    page.get_by_role("button", name="Set time").click()
    expect(page.locator("#demoAnswer")).to_be_hidden()
    page.locator("#manual").fill("00:00:30")
    page.get_by_role("button", name="Set time").click()
    expect(page.locator("#demoAnswer")).to_be_visible()
    page.locator("#manual").fill("00:00:15")
    page.get_by_role("button", name="Set time").click()
    expect(page.locator("#demoAnswer")).to_be_hidden()
    page.get_by_placeholder("What does forged mean?").fill("clock tower")
    page.get_by_role("button", name="Find dialogue").click()
    expect(page.locator("#resultStatus")).to_contain_text("No matching dialogue")
    page.locator("#manual").fill("00:02:20")
    page.get_by_role("button", name="Set time").click()
    expect(page.locator("#results")).to_contain_text("clock tower")
    page.locator("#manual").fill("00:00:45")
    page.get_by_role("button", name="Set time").click()
    expect(page.locator("#results")).not_to_contain_text("clock tower")
    assert not page.evaluate("document.documentElement.scrollWidth > innerWidth")

with sync_playwright() as p, tempfile.TemporaryDirectory() as tmp:
    browser = p.chromium.launch(**LAUNCH)
    for width,height in [(390,844),(320,640),(1440,900)]:
        context=browser.new_context(viewport={"width":width,"height":height})
        page=context.new_page()
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(URL)
        exercise(page)
        if width==390:
            # Optional AI browser flow using a clearly mocked provider response.
            page.get_by_placeholder("What does forged mean?").fill("forged")
            page.get_by_role("button",name="Find dialogue").click()
            page.get_by_text("AI explanation / translation (optional)").click()
            page.locator("#accessToken").fill("test-token-12345678901234567890")
            payloads=[]
            def mocked_api(route):
                payloads.append(route.request.post_data_json)
                route.fulfill(status=200,content_type="application/json",body=json.dumps({"answer":"Mock AI: nakli receipt"}))
            page.route("**/api/explain", mocked_api)
            page.get_by_role("button",name="Explain watched dialogue with AI").click()
            expect(page.locator("#aiAnswer")).to_have_text("Mock AI: nakli receipt")
            assert payloads and all(c["end"]<=45000 for c in payloads[0]["cues"])
            page.locator("#manual").fill("00:00:10")
            page.get_by_role("button",name="Set time").click()
            expect(page.locator("#aiAnswer")).to_be_hidden()
            page.unroute("**/api/explain")
            # A real, generated local video and actual browser media clock.
            path=Path(tmp)/"sample.webm"
            subprocess.run([FFMPEG,"-v","error","-f","lavfi","-i","color=c=blue:s=160x90:r=10","-t","4","-c:v","libvpx","-pix_fmt","yuv420p",str(path)],check=True)
            page.locator("#subtitle").set_input_files({"name":"test.srt","mimeType":"text/plain","buffer":b"1\n00:00:01,000 --> 00:00:02,000\nFirst cue\n\n2\n00:00:03,000 --> 00:00:04,000\nFuture cue"})
            expect(page.locator("#source")).to_contain_text("test.srt")
            page.get_by_text("Play your own local video (optional)").click()
            page.locator("#videoFile").set_input_files(str(path))
            page.wait_for_function("document.querySelector('video').readyState >= 1")
            page.locator("#video").evaluate("(v)=>v.currentTime=2.5")
            expect(page.locator("#results")).to_contain_text("First cue")
            expect(page.locator("#results")).not_to_contain_text("Future cue")
            actual=page.evaluate("async()=>{const m=await import('/core.js');return m.readClock()}")
            assert 2 <= actual["seconds"] < 3
            page.locator("#manual").fill("00:00:00")
            page.get_by_role("button",name="Set time",exact=True).click()
            expect(page.locator("#results")).not_to_contain_text("First cue")
            page.get_by_role("button",name="Follow video clock").click()
            expect(page.locator("#results")).to_contain_text("First cue")
            page.locator("#video").evaluate("(v)=>v.currentTime=0")
            expect(page.locator("#results")).not_to_contain_text("First cue")
            # Reload offline after the service worker completes installation.
            page.evaluate("navigator.serviceWorker.ready")
            page.wait_for_function("!!navigator.serviceWorker.controller")
            context.set_offline(True)
            page.reload()
            expect(page.get_by_role("heading",name="Watch Companion",exact=True)).to_be_visible()
            exercise(page)
        page.goto("http://localhost:8765/reader.html")
        page.get_by_role("button",name="Try networking lesson").click()
        expect(page.locator("#passage")).to_contain_text("TCP")
        page.get_by_role("button",name="Next",exact=True).click()
        expect(page.locator("#passage")).to_contain_text("page 7")
        page.locator("#findText").fill("retransmit")
        page.get_by_role("button",name="Find next").click()
        expect(page.locator("#passage")).to_contain_text("retransmit")
        # Real browser controls with mocked speech synthesis (CI has no sound device).
        page.evaluate("""() => {
          window.__spoken = ''; window.speechSynthesis.speak = u => {window.__spoken=u.text;};
          window.speechSynthesis.cancel = () => {};
        }""")
        page.get_by_role("button",name="Read passage aloud").click()
        assert "TCP" in page.evaluate("window.__spoken")
        page.locator("#note").fill("Reliability means retransmission.")
        page.get_by_role("button",name="Save passage note").click()
        expect(page.locator("#noteStatus")).to_contain_text("1 saved")
        with page.expect_download() as download:
            page.get_by_role("button",name="Export study notes").click()
        assert download.value.suggested_filename=="vidsense-study-notes.txt"
        page.locator("#readerLanguage").fill("日本語")
        if width!=390:
            page.get_by_text("Connect private AI server").click()
            page.locator("#readerToken").fill("test-token-12345678901234567890")
            def mock_read(route):
                assert route.request.post_data_json["language"]=="日本語"
                assert "TCP" in route.request.post_data_json["text"]
                route.fulfill(status=200,content_type="application/json",body=json.dumps({"answer":"Mock Japanese explanation"}))
            page.route("**/api/read",mock_read)
            page.get_by_role("button",name="Explain current passage").click()
            expect(page.locator("#readerAnswer")).to_contain_text("Mock Japanese")
            page.get_by_role("button",name="Next",exact=True).click()
            expect(page.locator("#readerAnswer")).to_be_hidden()
        # Real local deck export/restore, review and Unicode source bridge.
        page.get_by_role("button", name="Make a study card").click()
        expect(page.locator("#ref")).not_to_have_value("")
        page.locator("#q").fill("TCP क्या करता है?")
        page.locator("#a").fill("खोया हुआ डेटा फिर भेजता है।")
        page.get_by_role("button",name="Add to review queue").click()
        expect(page.locator("#metrics")).to_contain_text("1 cards")
        page.get_by_role("button",name="Reveal reference answer").click()
        page.get_by_role("button",name="Got it · review later").click()
        expect(page.locator("#metrics")).to_contain_text("0 due now")
        with page.expect_download() as dl:
            page.get_by_role("button",name="Export my cards").click()
        backup=dl.value.path().read_bytes()
        with browser.new_context(viewport={"width":width,"height":height}) as fresh:
            restored=fresh.new_page()
            restored.goto("http://localhost:8765/study.html")
            restored.locator("#import").set_input_files({"name":"backup.json","mimeType":"application/json","buffer":backup})
            expect(restored.locator("#metrics")).to_contain_text("1 cards · 0 due now")
            restored.locator("#import").set_input_files({"name":"backup.json","mimeType":"application/json","buffer":backup})
            expect(restored.locator("#storageStatus")).to_contain_text("0 cards imported")
        page.reload()
        expect(page.locator("#metrics")).to_contain_text("1 cards · 0 due now")
        assert not page.evaluate("document.documentElement.scrollWidth > innerWidth")
        assert not errors, errors
        print(f"PASS web {width}x{height}")
        context.close()
    browser.close()
    context=p.chromium.launch_persistent_context(str(Path(tmp)/"profile"),headless=True,**(LAUNCH or {"channel":"chromium"}),args=[f"--disable-extensions-except={ROOT}",f"--load-extension={ROOT}"])
    workers=context.service_workers
    worker=workers[0] if workers else context.wait_for_event("serviceworker",timeout=30000)
    extension_id=worker.url.split("/")[2]
    page=context.new_page()
    page.goto(f"chrome-extension://{extension_id}/index.html")
    expect(page.get_by_role("button",name="Sync selected browser tab")).to_be_visible()
    exercise(page)
    page.get_by_role("button",name="Sync selected browser tab").click()
    expect(page.locator("#syncStatus")).to_contain_text("Sync unavailable")
    assert page.locator("#results").inner_text()==""
    # Exercise the actual injected function in a real HTML reading target.
    import re
    script=(ROOT/"reader-core.js").read_text().split("export function visibleReading()",1)[1]
    extract="function visibleReading()"+script
    article=context.new_page()
    article.route("http://localhost:8765/reading-fixture",lambda route:route.fulfill(status=200,content_type="text/html; charset=utf-8",body="""<!doctype html><html lang="hi"><meta charset="utf-8"><title>Reading test</title><body><nav><p>Navigation not content</p></nav><main><h1>गणित की कहानी</h1><article><p>TCP delivers data reliably.</p><p hidden>Hidden secret</p><form><p>Private form</p><input value="secret password"></form><p>यह एक उदाहरण है। <span style="display:none">hidden inline</span></p></article></main></body></html>"""))
    article.goto("http://localhost:8765/reading-fixture")
    result=article.evaluate("("+extract+")()")
    assert "TCP delivers data reliably." in result["text"],result
    assert "यह एक उदाहरण है।" in result["text"],result
    assert result["language"]=="hi"
    for excluded in ["Navigation not content","Hidden secret","Private form","secret password","hidden inline"]:
        assert excluded not in result["text"],result
    page.goto(f"chrome-extension://{extension_id}/reader.html")
    expect(page.get_by_role("button",name="Read this page",exact=True)).to_be_visible()
    page.get_by_role("button",name="Read this page",exact=True).click()
    expect(page.locator("#pageAccessStatus")).to_contain_text("Click the VidSense icon again")
    page.get_by_role("button",name="Try networking lesson").click()
    expect(page.get_by_role("button",name="Listen from here")).to_be_visible()
    page.get_by_role("button",name="Translate this passage").click()
    expect(page.locator('#inlineTranslator textarea')).to_have_value(re.compile("TCP"))
    print("PASS actual multilingual DOM extraction, sensitive element exclusion, reader-first UI and unauthorized-tab fallback")
    print("PASS unpacked extension UI and unsupported-tab fallback")
    context.close()
