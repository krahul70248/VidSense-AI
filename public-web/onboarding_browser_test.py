"""Real browser test of the public onboarding, device guides and offline shell."""
from playwright.sync_api import sync_playwright, expect
import os

BASE = "http://localhost:8766"
PUBLIC = "https://vidsense-ai-learning-rahul.rahul-kumar-5568.chatgpt.site/"
PROFILES = [
    ("Android", 390, 844, "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/130.0 Mobile Safari/537.36", "Android · Chrome"),
    ("iPhone / iPad", 320, 640, "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1", "iPhone / iPad · Safari"),
    ("Desktop / laptop", 1440, 900, "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0 Safari/537.36", "Windows / Mac / Linux"),
]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))
    for device,width,height,ua,heading in PROFILES:
        with browser.new_context(viewport={"width":width,"height":height},user_agent=ua) as context:
            page=context.new_page()
            errors=[]
            page.on("pageerror",lambda err:errors.append(str(err)))
            page.goto(BASE)
            page.get_by_role("link",name="Start here / Install",exact=True).click()
            expect(page.get_by_role("button",name=device,exact=True)).to_have_attribute("aria-pressed","true")
            expect(page.get_by_role("heading",name=heading,exact=True)).to_be_visible()
            for other,_,_,_,label in PROFILES:
                page.get_by_role("button",name=other,exact=True).click()
                expect(page.get_by_role("heading",name=label,exact=True)).to_be_visible()
            expect(page.locator("#shareLink")).to_have_value(PUBLIC)
            assert page.locator("img[src='share-qr.svg']").evaluate("(el)=>el.complete&&el.naturalWidth>0")
            expect(page.locator("#offlineStatus")).to_contain_text("Core pages cached",timeout=30000)
            assert not page.evaluate("document.documentElement.scrollWidth > innerWidth")
            page.get_by_role("link",name="Open reader demo",exact=True).click()
            page.get_by_role("button",name="Open sample book chapter").click()
            expect(page.locator("#passage")).to_contain_text("TCP")
            page.get_by_role("link",name="Start / Install",exact=True).click()
            page.get_by_role("link",name="Open video demo",exact=True).click()
            page.get_by_role("button",name="Try demo",exact=True).click()
            page.locator("#query").fill("forged")
            page.get_by_role("button",name="Find dialogue").click()
            expect(page.locator("#results")).to_contain_text("forged")
            expect(page.locator("#demoAnswer")).to_contain_text("Hinglish")
            page.locator("#query").fill("clock tower")
            page.get_by_role("button",name="Find dialogue").click()
            expect(page.locator("#resultStatus")).to_contain_text("No matching dialogue")
            assert not page.locator("#demoAnswer").is_visible()
            page.get_by_role("button",name="Play sample video").click()
            # Installed Chromium may not have H.264 decoding; browser UI test has
            # separately exercised playback. Here verify the local media is linked.
            assert page.locator("#video").get_attribute("src") in ("sample-scene.mp4","sample-scene.webm")
            assert page.request.get(BASE+"/sample-scene.mp4").ok
            assert page.request.get(BASE+"/sample-scene.webm").ok
            assert not page.evaluate("document.documentElement.scrollWidth > innerWidth")
            page.get_by_role("link",name="Start / Install",exact=True).click()
            page.get_by_role("link",name="Open study queue",exact=True).click()
            page.get_by_role("button",name="Try 3 networking cards").click()
            expect(page.locator("#metrics")).to_contain_text("3 cards")
            page.goto(BASE+"/discover.html")
            expect(page.locator("#topicGrid button")).to_have_count(14)
            page.locator("#persona").select_option("business")
            expect(page.locator("#topicGrid button")).to_have_count(6)
            page.locator("#dailyTopic").click()
            expect(page.locator("#lessonTitle")).to_be_visible()
            page.locator("#persona").select_option("all")
            page.locator("#lessonLanguage").select_option("hi")
            page.locator("#topicSearch").fill("गणित")
            expect(page.locator("#topicGrid button")).to_have_count(1)
            page.locator("#topicGrid button").click()
            page.locator("#reveal").click()
            expect(page.locator("#answerText")).to_contain_text("चार सेब")
            page.locator("#level").select_option("deeper")
            expect(page.locator("#resources article").first).to_contain_text("OpenStax")
            assert not page.evaluate("document.documentElement.scrollWidth > innerWidth")
            page.locator("#saveCard").click()
            expect(page.locator("#a")).to_have_value("हर व्यक्ति को चार सेब।")
            page.goto(BASE+"/strengths.html")
            expect(page.locator("#trialGrid button")).to_have_count(8)
            page.locator("#lang").select_option("hi")
            page.locator("#trialGrid button").first.click()
            page.locator("input[value=again]").check()
            page.locator("#note").fill("एक नया विचार सीखा")
            page.locator("#save").click()
            expect(page.locator("#journal")).to_contain_text("एक नया विचार सीखा")
            expect(page.locator("#nextLink")).to_have_attribute("href","discover.html#engineering")
            page.reload()
            expect(page.locator("#journal")).to_contain_text("एक नया विचार सीखा")
            assert not page.evaluate("document.documentElement.scrollWidth > innerWidth")
            page.locator("#clear").click()
            page.locator("#cancelClear").click()
            expect(page.locator("#journal")).to_contain_text("एक नया विचार सीखा")
            page.locator("#clear").click()
            page.locator("#deleteClear").click()
            expect(page.locator("#journal")).not_to_contain_text("एक नया विचार सीखा")
            page.goto(BASE+"/pathways.html#management")
            expect(page.locator("#paths button")).to_have_count(7)
            expect(page.locator("#steps article")).to_have_count(4)
            page.locator("#steps input").first.check()
            expect(page.locator("#progress")).to_contain_text("1 / 4")
            page.reload()
            expect(page.locator("#progress")).to_contain_text("1 / 4")
            page.locator("#right").select_option("product")
            expect(page.locator("#compare")).to_contain_text("प्रोडक्ट")
            assert not page.evaluate("document.documentElement.scrollWidth > innerWidth")
            page.goto(BASE+"/study.html")
            context.set_offline(True)
            page.get_by_role("link",name="Start / Install",exact=True).click()
            expect(page.get_by_role("heading",name="Choose your device")).to_be_visible()
            assert not errors,errors
            print(f"PASS onboarding {device} {width}x{height}: device guides, QR, source tools and offline navigation")
    browser.close()
