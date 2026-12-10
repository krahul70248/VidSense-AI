"""Real browser tests of mobile PWA and unpacked Chromium extension."""
import os, subprocess, tempfile, json
import imageio_ffmpeg
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parent
URL = "http://localhost:8765/index.html"

def exercise(page):
    page.get_by_role("button", name="Try demo").click()
    page.get_by_placeholder("What does forged mean?").fill("forged")
    page.get_by_role("button", name="Find dialogue").click()
    expect(page.locator("#demoAnswer")).to_contain_text("nakli")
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
    browser = p.chromium.launch()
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
            subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),"-v","error","-f","lavfi","-i","color=c=blue:s=160x90:r=10","-t","4","-c:v","libvpx","-pix_fmt","yuv420p",str(path)],check=True)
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
            page.locator("#video").evaluate("(v)=>v.currentTime=0")
            expect(page.locator("#results")).not_to_contain_text("First cue")
            # Reload offline after the service worker completes installation.
            page.evaluate("navigator.serviceWorker.ready")
            page.wait_for_function("!!navigator.serviceWorker.controller")
            context.set_offline(True)
            page.reload()
            expect(page.get_by_role("heading",name="Watch Companion",exact=True)).to_be_visible()
            exercise(page)
        assert not errors, errors
        print(f"PASS web {width}x{height}")
        context.close()
    browser.close()
    context=p.chromium.launch_persistent_context(str(Path(tmp)/"profile"),channel="chromium",headless=True,args=[f"--disable-extensions-except={ROOT}",f"--load-extension={ROOT}"])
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
    print("PASS unpacked extension UI and unsupported-tab fallback")
    context.close()
