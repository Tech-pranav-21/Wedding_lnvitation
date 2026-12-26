#!/usr/bin/env python3
"""Automated verification suite for Neha & Vikram Wedding Invitation.

Runs static hygiene/content checks, relative asset path checks, gallery/audio
folder checks, Playwright browser E2E tests across viewports, EN/MR i18n &
persistence, sticky glass nav & mobile drawer, OG/Twitter metadata, Guest Info,
audio fallback, Gallery Arch/Grid & Lightbox, print/reduced-motion/offline PWA,
and axe-core WCAG 2.2 AA accessibility audits (when axe.min.js is available).
"""
import http.server
import json
import os
import re
import socketserver
import subprocess
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
CANONICAL_URL = "https://tech-pranav-21.github.io/Wedding_lnvitation/"
AXE_CANDIDATES = [
    os.environ.get("AXE_PATH", ""),
    "/tmp/qr_tools/node_modules/axe-core/axe.min.js",
    str(ROOT / "node_modules/axe-core/axe.min.js"),
]
OUT_DIR = Path(os.environ.get("QA_SCREENSHOT_DIR", "")) if os.environ.get("QA_SCREENSHOT_DIR") else None


def find_axe():
    for c in AXE_CANDIDATES:
        if c and Path(c).is_file():
            return Path(c)
    return None


def static_checks():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    css = (ROOT / "assets/css/styles.css").read_text(encoding="utf-8")
    i18n = (ROOT / "assets/js/i18n.js").read_text(encoding="utf-8")
    js = (ROOT / "assets/js/main.js").read_text(encoding="utf-8")
    ics = (ROOT / "assets/calendar/neha-vikram-wedding.ics").read_text(encoding="utf-8")
    manifest = json.loads((ROOT / "manifest.webmanifest").read_text(encoding="utf-8"))
    combined = "\n".join([html, css, i18n, js, ics])

    # Confirmed wedding details & new features must exist
    for req in [
        "Neha Jasud",
        "Vikram Mahale",
        "Vitthal &amp; Meera Jasud",
        "Vilas &amp; Manisha Mahale",
        "24 January 2027",
        "Pheras · 3:00 PM IST",
        "Until Pheras · 3:00 PM",
        "Mayur Lawns, Shirur",
        "Two Families, One Beautiful Union",
        "Together with family blessings",
        "A New Beginning",
        "With love and blessings",
        "Jasud &amp; Mahale",
        "Date, time and venue details to follow",
        "dates=20270124/20270125",
        "DTSTART;VALUE=DATE:20270124",
        "DTEND;VALUE=DATE:20270125",
        CANONICAL_URL,
        "og:title",
        "og:description",
        "og:url",
        "og:image",
        "assets/images/og-preview.png",
        "twitter:card",
        "twitter:image",
        "नेहा जासूद",
        "विक्रम महाले",
        "दोन कुटुंबे, एक सुंदर मिलन",
    ]:
        assert req in combined, f"Missing required text: {req}"

    # Unconfirmed / removed strings must NOT appear anywhere in public files
    for bad in [
        "Haldi",
        "haldi",
        "11:00",
        "Wear yellow",
        "yellow",
        "123000Z",
        "6:00",
        "claude:search",
        "Our Story",
        "Moments of us",
        "Eyes only for each other",
        "parking",
        "accommodation",
        "RSVP",
    ]:
        assert bad not in combined, f"Forbidden/unconfirmed text found: {bad}"

    # Single H1 check
    assert len(re.findall(r"<h1\b", html)) == 1, "Expected exactly 1 <h1>"

    # Relative asset path verification (no leading slashes)
    for _, val in re.findall(r'(href|src)="([^"]+)"', html):
        if val.startswith(("http://", "https://", "data:", "#")) or not val:
            continue
        assert not val.startswith("/"), f"Leading slash not allowed: {val}"
        assert (ROOT / val).is_file(), f"Missing HTML asset: {val}"

    for val in re.findall(r'url\(["\']?([^"\')]+)["\']?\)', css):
        if val.startswith(("http://", "https://", "data:")):
            continue
        assert not val.startswith("/"), f"Leading slash in CSS url: {val}"
        target = (ROOT / "assets/css" / val).resolve()
        assert target.is_file(), f"Missing CSS asset: {val} -> {target}"

    for icon in manifest["icons"]:
        assert not icon["src"].startswith("/"), f"Leading slash in manifest: {icon['src']}"
        assert (ROOT / icon["src"]).is_file(), f"Missing manifest icon: {icon['src']}"

    # Expected gallery & audio folder structure
    for folder in [
        "assets/audio/family-greeting",
        "assets/images/gallery/couple",
        "assets/images/gallery/family",
        "assets/images/gallery/celebration",
        "assets/images/gallery/venue",
    ]:
        assert (ROOT / folder).is_dir(), f"Missing directory: {folder}"
    assert (ROOT / "assets/audio/family-greeting/README.md").is_file()
    assert (ROOT / "assets/images/gallery/README.md").is_file()
    assert (ROOT / "assets/images/og-preview.png").is_file()

    # Check JS syntax
    subprocess.run(["node", "--check", str(ROOT / "assets/js/i18n.js")], check=True)
    subprocess.run(["node", "--check", str(ROOT / "assets/js/main.js")], check=True)
    subprocess.run(["node", "--check", str(ROOT / "sw.js")], check=True)
    print("[PASS] Static content, relative paths, folders, READMEs, manifest, .ics, and JS syntax")


def start_server():
    class QuietHandler(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(ROOT), **kwargs)

        def log_message(self, format, *args):
            pass

    class ReusableServer(socketserver.TCPServer):
        allow_reuse_address = True

    httpd = ReusableServer(("127.0.0.1", 0), QuietHandler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


def run_axe(page, axe_path, label):
    if not axe_path:
        print(f"[SKIP] axe-core not found for {label}")
        return
    page.add_script_tag(path=str(axe_path))
    res = page.evaluate(
        """async () => {
            return await axe.run(document, {
                runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }
            });
        }"""
    )
    violations = res["violations"]
    serious = [v for v in violations if v["impact"] in ("critical", "serious")]
    summary = [(v["id"], v["impact"], len(v["nodes"])) for v in violations]
    print(f"[AXE] {label}: {len(violations)} total violations, {len(serious)} critical/serious -> {summary}")
    if serious:
        for v in serious:
            nodes = [n["target"] for n in v["nodes"][:3]]
            print(f"  FAIL {v['id']} ({v['impact']}): {v['help']} | nodes={nodes}")
        raise AssertionError(f"axe-core critical/serious violations on {label}: {summary}")


def run_browser_tests(port):
    base = f"http://127.0.0.1:{port}/"
    axe_path = find_axe()
    if OUT_DIR:
        OUT_DIR.mkdir(parents=True, exist_ok=True)

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)

        # ---- 1. Main desktop E2E flow (1280x800) ----
        ctx = browser.new_context(viewport={"width": 1280, "height": 800}, permissions=["clipboard-read", "clipboard-write"], accept_downloads=True)
        page = ctx.new_page()
        console_errors = []
        failed_reqs = []
        is_reloading = False

        def on_request_failed(r):
            # Chromium cancels in-flight video requests with net::ERR_ABORTED during reload.
            url_path = r.url.split("?", 1)[0].split("#", 1)[0].lower()
            is_video = r.resource_type == "media" or url_path.endswith((".mp4", ".webm", ".ogg"))
            if is_reloading and is_video and r.failure == "net::ERR_ABORTED":
                return
            failed_reqs.append(f"{r.url} ({r.failure})")

        page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
        page.on("requestfailed", on_request_failed)
        page.on("response", lambda r: failed_reqs.append(f"HTTP {r.status} {r.url}") if r.status >= 400 and r.url.startswith(base) else None)

        page.goto(base, wait_until="domcontentloaded")
        page.wait_for_function("() => document.querySelector('#envTrigger') && !document.querySelector('#envTrigger').hasAttribute('aria-disabled')", timeout=10000)

        # OG & Twitter/X metadata check
        og_img = page.locator('meta[property="og:image"]').get_attribute("content")
        assert og_img == f"{CANONICAL_URL}assets/images/og-preview.png"
        assert page.locator('meta[name="twitter:card"]').get_attribute("content") == "summary_large_image"
        og_status = page.evaluate("async () => (await fetch('assets/images/og-preview.png')).status")
        assert og_status == 200
        print("[PASS] OG & Twitter/X metadata + og-preview.png HTTP 200 verified")

        # Opening screen controls & Marathi translation check
        assert page.locator("#open").is_visible()
        assert page.locator("#envTrigger").is_visible()
        assert page.locator("#openBtn").is_visible()
        assert page.locator("#skipBtn").is_visible()
        if OUT_DIR:
            page.wait_for_timeout(350)
            page.screenshot(path=str(OUT_DIR / "desktop_open_en.png"))
        page.locator('#langFloat .lang-btn[data-lang="mr"]').click()
        page.wait_for_timeout(150)
        assert "निमंत्रण उघडा" in page.locator("#openBtn").inner_text()
        assert "सुरुवात वगळा" in page.locator("#skipBtn").inner_text()
        page.locator('#langFloat .lang-btn[data-lang="en"]').click()
        page.wait_for_timeout(150)

        # Pre-open axe check
        run_axe(page, axe_path, "opening-envelope")

        # Space key opening on envelope + repeated activation guard + mid-animation screenshot
        page.locator("#envTrigger").focus()
        page.keyboard.press(" ")
        page.wait_for_timeout(120)
        assert page.locator("#envTrigger").is_disabled(), "#envTrigger must be disabled during opening!"
        assert page.locator("#openBtn").is_disabled(), "#openBtn must be disabled during opening!"
        if OUT_DIR:
            page.wait_for_timeout(1150)
            page.screenshot(path=str(OUT_DIR / "desktop_open_emerging.png"))
        page.wait_for_function("() => !document.querySelector('#open')", timeout=10000)
        page.wait_for_timeout(350)
        assert page.evaluate("() => window.scrollY") == 0
        assert page.evaluate("() => document.activeElement && document.activeElement.id") == "heroTitle"
        page.wait_for_timeout(4600)
        assert page.evaluate("() => getComputedStyle(document.querySelector('#medal')).opacity") == "1", "#medal stayed hidden!"
        if OUT_DIR:
            page.screenshot(path=str(OUT_DIR / "desktop_hero_en.png"))
        print("[PASS] Royal envelope opening via Space key, repeated activation blocked, scrollY=0, focus=#heroTitle")

        # Sticky Glass Navigation check (7 links + smooth scroll without covering heading)
        assert page.locator("#navLinks a").count() == 7
        page.locator('#navLinks a[href="#guest"]').click()
        page.wait_for_timeout(900)
        guest_top = page.evaluate("() => document.querySelector('#guestTitle').getBoundingClientRect().top")
        nav_bot = page.evaluate("() => document.querySelector('#nav').getBoundingClientRect().bottom")
        assert guest_top >= nav_bot - 4, f"Sticky nav covers #guestTitle! heading top={guest_top}, nav bottom={nav_bot}"
        if OUT_DIR:
            page.screenshot(path=str(OUT_DIR / "desktop_guest_en.png"))
        print(f"[PASS] Sticky nav visible (7 links); #guestTitle ({guest_top:.0f}px) clear of nav ({nav_bot:.0f}px)")

        # Family Audio Greeting fallback (no empty/broken <audio> tag)
        assert page.locator("#audioCard audio").count() == 0
        assert "voice greeting" in page.locator("#audioCard").inner_text().lower()
        print("[PASS] Family Voice Greeting shows clean fallback with no broken <audio>")

        # Guest Info FAQ accordion check
        page.locator("#guest .faq details").first.locator("summary").click()
        assert page.locator("#guest .faq details").first.evaluate("d => d.open")
        print("[PASS] Guest Information Centre & FAQ accordion verified")

        # Marathi Language Switch & persistence
        page.locator('#nav .lang-btn[data-lang="mr"]').click()
        page.wait_for_timeout(250)
        assert page.evaluate("() => document.documentElement.lang") == "mr"
        assert "नेहा जासूद" in page.locator("#heroTitle").inner_text()
        assert "दोन कुटुंबे, एक सुंदर मिलन" in page.locator("#storyTitle").inner_text()
        assert "अतिथी माहिती" in page.locator("#guestTitle").inner_text()
        if OUT_DIR:
            page.screenshot(path=str(OUT_DIR / "desktop_guest_mr.png"))
            page.evaluate("() => window.scrollTo(0, 0)")
            page.wait_for_timeout(250)
            page.screenshot(path=str(OUT_DIR / "desktop_hero_mr.png"))
        # Reload and confirm Marathi persisted via localStorage
        is_reloading = True
        try:
            page.reload(wait_until="domcontentloaded")
        finally:
            is_reloading = False
        page.wait_for_function("() => !document.querySelector('#envTrigger').hasAttribute('aria-disabled')", timeout=10000)
        assert page.evaluate("() => document.documentElement.lang") == "mr", "Marathi language did not persist!"
        assert "नेहा आणि विक्रम" in page.locator("#openT").inner_text()
        if OUT_DIR:
            page.screenshot(path=str(OUT_DIR / "desktop_open_mr.png"))
        # Switch back to English for remaining checks
        page.locator('#langFloat .lang-btn[data-lang="en"]').click()
        page.wait_for_timeout(200)
        assert page.evaluate("() => document.documentElement.lang") == "en"
        # Test Skip Opening button immediately exits overlay
        page.locator("#skipBtn").click()
        page.wait_for_function("() => !document.querySelector('#open')", timeout=5000)
        page.wait_for_timeout(300)
        assert page.evaluate("() => document.activeElement && document.activeElement.id") == "heroTitle"
        print("[PASS] EN/MR language switch, persistence & Skip opening button verified")

        # Scroll down button real pointer click
        page.locator("#down").click()
        page.wait_for_timeout(900)
        save_top = page.evaluate("() => document.querySelector('#save').getBoundingClientRect().top")
        assert abs(save_top) < 100, f"#down did not scroll to #save (top={save_top})"
        print("[PASS] button#down pointer click scrolled to #save")

        # Tassel pointercancel MUST NOT reveal
        page.evaluate("""() => {
            const t = document.querySelector('#tas');
            t.dispatchEvent(new PointerEvent('pointerdown', { clientY: 100, pointerId: 1, bubbles: true }));
            t.dispatchEvent(new PointerEvent('pointercancel', { pointerId: 1, bubbles: true }));
        }""")
        page.wait_for_timeout(200)
        assert page.locator("#tas").get_attribute("aria-expanded") == "false"
        page.locator("#tas").focus()
        page.keyboard.press("Enter")
        page.wait_for_timeout(250)
        assert page.locator("#tas").get_attribute("aria-expanded") == "true"
        assert page.locator("#tas").is_disabled()
        print("[PASS] Tassel pointercancel ignored; keyboard Enter revealed date")

        # Countdown & all-day Calendar + .ics
        cd1 = page.locator("#cd").inner_text()
        page.wait_for_timeout(1200)
        cd2 = page.locator("#cd").inner_text()
        assert cd1 != cd2 and "days" in cd2
        cal_href = page.locator("#cal").get_attribute("href")
        assert "dates=20270124/20270125" in cal_href and "Haldi" not in cal_href and "123000Z" not in cal_href
        print("[PASS] Countdown ticking & all-day Calendar + .ics verified")

        # Festivities single card
        assert page.locator("#fs article").count() == 1
        assert page.locator("#fd button").count() == 0

        # Gallery Arch + Grid toggle + Lightbox
        page.locator("#story").scroll_into_view_if_needed()
        page.wait_for_timeout(400)
        assert page.locator("#ps figure[aria-hidden='false']").count() == 1
        page.locator("#viewGrid").click()
        page.wait_for_timeout(250)
        assert page.locator("#gridView").is_visible()
        assert page.locator("#gridView .eg-card").count() == 2
        if OUT_DIR:
            page.screenshot(path=str(OUT_DIR / "desktop_gallery_grid.png"))
        page.locator("#gridView .eg-btn").first.click()
        page.wait_for_timeout(350)
        assert page.locator("#lightbox").evaluate("d => d.open")
        assert page.locator("#lbCount").inner_text().strip() == "1 / 2"
        run_axe(page, axe_path, "lightbox-open")
        page.keyboard.press("ArrowRight")
        page.wait_for_timeout(300)
        assert page.locator("#lbCount").inner_text().strip() == "2 / 2"
        page.keyboard.press("Escape")
        page.wait_for_timeout(200)
        assert not page.locator("#lightbox").evaluate("d => d.open")
        page.locator("#viewArch").click()
        page.wait_for_timeout(200)
        page.locator("#ps").focus()
        page.keyboard.press("ArrowRight")
        page.wait_for_timeout(250)
        assert page.locator("#pd button").nth(1).get_attribute("aria-current") == "true"
        print("[PASS] Gallery Arch/Grid toggle, carousel arrows & Lightbox verified")

        # Venue, Copy address, Share, QR, Poster download
        page.locator("#loc").scroll_into_view_if_needed()
        page.wait_for_timeout(300)
        assert page.locator("#mapw").get_attribute("href") == "https://maps.app.goo.gl/qRZF8fd45LbWdH5J7"
        page.locator("#copy").click()
        page.wait_for_timeout(200)
        assert "copied" in page.locator("#copy").inner_text().lower()
        page.locator("#share").scroll_into_view_if_needed()
        page.wait_for_timeout(400)
        assert page.evaluate("() => document.querySelector('#qrImg').naturalWidth") > 0
        page.locator("#copyLinkBtn").click()
        page.wait_for_timeout(200)
        assert "copied" in page.locator("#shareMsg").inner_text().lower()
        with page.expect_download(timeout=15000) as dl_info:
            page.locator("#posterBtn").click()
        dl = dl_info.value
        assert dl.suggested_filename == "neha-vikram-wedding-poster.png"
        print(f"[PASS] Venue, Copy address, Share/QR, Poster ({dl.suggested_filename}) verified")

        # Full-page axe scan (EN)
        page.evaluate("() => document.querySelectorAll('.rv,#mapw,#rc').forEach(e=>e.classList.add('in'))")
        page.wait_for_timeout(1300)
        run_axe(page, axe_path, "full-page-en")

        # Print mode check
        page.emulate_media(media="print")
        page.wait_for_timeout(200)
        assert page.locator("#navWrap").is_hidden()
        assert page.locator("#song").is_hidden()
        assert page.locator("#audioCard").is_hidden()
        assert page.locator('.ph[data-dup="1"]').first.is_hidden()
        page.emulate_media(media="screen")
        print("[PASS] Print mode hides nav, floating controls, audio placeholder, and duplicate photos")

        assert not console_errors, f"Console errors: {console_errors}"
        assert not failed_reqs, f"Failed requests: {failed_reqs}"
        ctx.close()

        # ---- 2. Mobile menu, Marathi axe scan & reduced-motion test (390x844) ----
        rm_ctx = browser.new_context(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
        rm_page = rm_ctx.new_page()
        rm_page.goto(base, wait_until="domcontentloaded")
        rm_page.wait_for_function("() => !document.querySelector('#envTrigger').hasAttribute('aria-disabled')", timeout=10000)
        assert rm_page.evaluate("() => document.querySelectorAll('#openMotes .mote').length") == 0, "Opening motes must be suppressed under reduced motion!"
        rm_page.locator("#openBtn").click()
        rm_page.wait_for_timeout(150)
        assert rm_page.locator("#open").count() == 0
        assert rm_page.evaluate("() => document.querySelectorAll('#petals canvas').length") == 0
        rm_page.mouse.click(180, 420)
        rm_page.wait_for_timeout(100)
        assert rm_page.evaluate("() => document.querySelectorAll('#fx .rf-burst').length") == 0, "Royal Fusion must be suppressed under reduced motion!"
        rm_page.locator("#navToggle").click()
        rm_page.wait_for_timeout(150)
        assert rm_page.locator("#navDrawer").is_visible()
        assert rm_page.locator("#navDrawer a").count() == 7
        run_axe(rm_page, axe_path, "mobile-menu-open")
        if OUT_DIR:
            rm_page.screenshot(path=str(OUT_DIR / "mobile_menu.png"))
        rm_page.keyboard.press("Escape")
        rm_page.wait_for_timeout(150)
        assert rm_page.locator("#navDrawer").is_hidden()
        rm_page.locator('#nav .lang-btn[data-lang="mr"]').click()
        rm_page.wait_for_timeout(300)
        rm_page.evaluate("() => document.querySelectorAll('.rv,#mapw,#rc').forEach(e=>e.classList.add('in'))")
        rm_page.wait_for_timeout(200)
        run_axe(rm_page, axe_path, "mobile-full-page-mr")
        print("[PASS] Reduced-motion instant open (no motes), mobile menu open/Escape, Marathi mobile axe scan")
        rm_ctx.close()

        # ---- 3. Responsive viewports + narrow landscape ----
        for vw, vh, label in [
            (360, 740, "mobile_360x740"),
            (375, 812, "mobile_375x812"),
            (390, 844, "mobile_390x844"),
            (430, 932, "mobile_430x932"),
            (768, 1024, "tablet_768x1024"),
            (1280, 800, "desktop_1280x800"),
            (844, 390, "landscape_844x390"),
        ]:
            vctx = browser.new_context(viewport={"width": vw, "height": vh}, reduced_motion="reduce")
            vp = vctx.new_page()
            vp.goto(base, wait_until="domcontentloaded")
            vp.wait_for_function("() => !document.querySelector('#envTrigger').hasAttribute('aria-disabled')", timeout=10000)
            open_ovf = vp.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")
            assert open_ovf <= 1, f"Opening screen overflow {open_ovf}px at {label}"
            if OUT_DIR and vw in (360, 390):
                vp.wait_for_timeout(150)
                vp.screenshot(path=str(OUT_DIR / f"mobile_{vw}_open_en.png"))
            vp.locator("#openBtn").click()
            vp.wait_for_timeout(200)
            ovf = vp.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")
            assert ovf <= 1, f"Horizontal overflow {ovf}px at {label}"
            vp.locator("#rc").scroll_into_view_if_needed()
            vp.wait_for_timeout(250)
            assert "in" in (vp.locator("#rc").get_attribute("class") or "")
            vp.locator("#mapw").scroll_into_view_if_needed()
            vp.wait_for_timeout(250)
            assert "in" in (vp.locator("#mapw").get_attribute("class") or "")
            print(f"[PASS] Viewport {label}: open_ovf={open_ovf}px, overflow={ovf}px, #rc & #mapw revealed")
            vctx.close()

        # ---- 3b. Mobile touchscreen tap test (has_touch=True, single burst, no duplicate) ----
        mt_ctx = browser.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
        mt_page = mt_ctx.new_page()
        mt_page.goto(base, wait_until="domcontentloaded")
        mt_page.wait_for_function("() => !document.querySelector('#envTrigger').hasAttribute('aria-disabled')", timeout=10000)
        mt_page.locator("#envTrigger").tap()
        mt_page.wait_for_function("() => !document.querySelector('#open')", timeout=10000)
        mt_page.wait_for_timeout(1500)
        mt_page.touchscreen.tap(195, 320)
        mt_page.wait_for_timeout(120)
        mt_count = mt_page.evaluate("() => document.querySelectorAll('#fx .rf-burst').length")
        assert mt_count == 1, f"Expected exactly 1 burst on mobile tap, got {mt_count}"
        if OUT_DIR:
            mt_page.wait_for_timeout(180)
            mt_page.screenshot(path=str(OUT_DIR / "mobile_royal_fusion_bloom.png"))
        print("[PASS] Mobile touchscreen envelope tap opened & spawned exactly 1 Royal Fusion burst")
        mt_ctx.close()

        # ---- 4. PWA & Offline reload test ----
        sw_ctx = browser.new_context(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
        sw_page = sw_ctx.new_page()
        sw_page.goto(base, wait_until="networkidle")
        sw_ok = sw_page.evaluate("""async () => {
            if (!('serviceWorker' in navigator)) return false;
            const reg = await navigator.serviceWorker.ready;
            return !!reg.active;
        }""")
        assert sw_ok, "Service worker did not activate"
        sw_page.wait_for_timeout(500)
        sw_ctx.set_offline(True)
        sw_page.reload(wait_until="domcontentloaded")
        assert "Neha" in sw_page.title()
        assert sw_page.locator("#heroTitle").count() == 1
        assert sw_page.locator("#netBadge").is_visible()
        print("[PASS] PWA Service Worker v3 activated & offline reload served cached invitation")
        sw_ctx.close()

        browser.close()


def main():
    static_checks()
    httpd, port = start_server()
    try:
        run_browser_tests(port)
    finally:
        httpd.shutdown()
    print("\nALL VERIFICATION CHECKS PASSED!")


if __name__ == "__main__":
    main()
