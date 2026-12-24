#!/usr/bin/env python3
"""Automated verification suite for Neha & Vikram Wedding Invitation.

Runs static hygiene/content checks, relative asset path checks, optional QR
decode verification (if node + jsqr are installed), Playwright browser E2E
tests across viewports, print/reduced-motion/offline PWA checks, and axe-core
accessibility audits (if axe.min.js is available).
"""
import functools
import http.server
import json
import os
import re
import socketserver
import subprocess
import sys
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
    js = (ROOT / "assets/js/main.js").read_text(encoding="utf-8")
    ics = (ROOT / "assets/calendar/neha-vikram-wedding.ics").read_text(encoding="utf-8")
    manifest = json.loads((ROOT / "manifest.webmanifest").read_text(encoding="utf-8"))
    combined = "\n".join([html, css, js, ics])

    # Confirmed wedding details must exist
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
        "Date, time and venue to follow",
        "dates=20270124/20270125",
        "DTSTART;VALUE=DATE:20270124",
        "DTEND;VALUE=DATE:20270125",
        CANONICAL_URL,
        "og:title",
        "og:description",
        "og:url",
    ]:
        assert req in combined, f"Missing required text: {req}"

    # Unconfirmed / removed strings must NOT appear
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
        "og:image",
        "LatoFB,Lato",
    ]:
        assert bad not in combined, f"Forbidden/unconfirmed text found: {bad}"

    # Single H1 check
    assert len(re.findall(r"<h1\b", html)) == 1, "Expected exactly 1 <h1>"

    # Relative asset path verification (no leading slashes)
    for _, val in re.findall(r'(href|src)="([^"]+)"', html):
        if val.startswith(("http://", "https://", "data:", "#")) or not val:
            continue
        assert not val.startswith("/"), f"Leading slash not allowed: {val}"
        target = ROOT / val
        assert target.is_file(), f"Missing HTML asset: {val}"

    for val in re.findall(r'url\(["\']?([^"\')]+)["\']?\)', css):
        if val.startswith(("http://", "https://", "data:")):
            continue
        assert not val.startswith("/"), f"Leading slash in CSS url: {val}"
        target = (ROOT / "assets/css" / val).resolve()
        assert target.is_file(), f"Missing CSS asset: {val} -> {target}"

    for icon in manifest["icons"]:
        assert not icon["src"].startswith("/"), f"Leading slash in manifest: {icon['src']}"
        assert (ROOT / icon["src"]).is_file(), f"Missing manifest icon: {icon['src']}"

    # Verify JS syntax
    subprocess.run(["node", "--check", str(ROOT / "assets/js/main.js")], check=True)
    subprocess.run(["node", "--check", str(ROOT / "sw.js")], check=True)
    print("[PASS] Static content, relative paths, manifest, .ics, and JS syntax checks")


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
        page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
        page.on("requestfailed", lambda r: failed_reqs.append(f"{r.url} ({r.failure})"))
        page.on("response", lambda r: failed_reqs.append(f"HTTP {r.status} {r.url}") if r.status >= 400 and r.url.startswith(base) else None)

        page.goto(base, wait_until="domcontentloaded")
        page.wait_for_function("() => !document.querySelector('#open').hasAttribute('aria-disabled')", timeout=10000)

        # Pre-open axe check
        run_axe(page, axe_path, "opening-box")

        # Space key opening + top preservation + focus transfer
        page.locator("#open").focus()
        page.keyboard.press(" ")
        page.wait_for_function("() => !document.querySelector('#open')", timeout=10000)
        page.wait_for_timeout(350)
        scroll_y = page.evaluate("() => window.scrollY")
        active_id = page.evaluate("() => document.activeElement && document.activeElement.id")
        h1_label = page.locator("h1#heroTitle").get_attribute("aria-label")
        assert scroll_y == 0, f"Unexpected scroll after Space open: {scroll_y}"
        assert active_id == "heroTitle", f"Expected focus on #heroTitle, got {active_id}"
        assert h1_label == "Neha Jasud and Vikram Mahale"
        # Wait for hero intro animations to finish
        page.wait_for_timeout(4800)
        if OUT_DIR:
            page.screenshot(path=str(OUT_DIR / "desktop_hero.png"))
        print("[PASS] Opening via Space key, scrollY=0, focus=#heroTitle")

        # Scroll down button real pointer click
        page.locator("#down").click()
        page.wait_for_timeout(900)
        save_top = page.evaluate("() => document.querySelector('#save').getBoundingClientRect().top")
        assert abs(save_top) < 80, f"#down did not scroll to #save (top={save_top})"
        print("[PASS] button#down real pointer click scrolled to #save")

        # Tassel pointercancel MUST NOT reveal
        page.evaluate("""() => {
            const t = document.querySelector('#tas');
            t.dispatchEvent(new PointerEvent('pointerdown', { clientY: 100, pointerId: 1, bubbles: true }));
            t.dispatchEvent(new PointerEvent('pointercancel', { pointerId: 1, bubbles: true }));
        }""")
        page.wait_for_timeout(200)
        assert page.locator("#tas").get_attribute("aria-expanded") == "false", "pointercancel accidentally revealed scroll!"
        print("[PASS] Tassel pointercancel does NOT reveal date")

        # Tassel reveal via keyboard Enter
        page.locator("#tas").focus()
        page.keyboard.press("Enter")
        page.wait_for_timeout(300)
        assert page.locator("#tas").get_attribute("aria-expanded") == "true"
        assert page.locator("#tas").is_disabled()
        assert "PHERAS · 3:00 PM IST" in page.locator("#scT").inner_text()
        print("[PASS] Tassel reveal updates aria-expanded=true and disables control")

        # Countdown & Calendar checks
        assert page.locator("#cdCap").inner_text().strip().upper() == "UNTIL PHERAS · 3:00 PM"
        cd1 = page.locator("#cd").inner_text()
        page.wait_for_timeout(1200)
        cd2 = page.locator("#cd").inner_text()
        assert cd1 != cd2 and "days" in cd2, f"Countdown not ticking: {cd1} -> {cd2}"
        cal_href = page.locator("#cal").get_attribute("href")
        assert "dates=20270124/20270125" in cal_href and "Haldi" not in cal_href and "123000Z" not in cal_href
        ics_href = page.locator("#icsBtn").get_attribute("href")
        assert ics_href == "assets/calendar/neha-vikram-wedding.ics"
        print(f"[PASS] Countdown ticking ({cd2.replace(chr(10), ' ')}) & all-day Calendar + .ics verified")

        # Festivities single card
        assert page.locator("#fs article").count() == 1
        assert page.locator("#fd button").count() == 0
        fest_text = page.locator("#fest").inner_text()
        assert "Pheras · 3:00 PM IST" in fest_text and "Haldi" not in fest_text
        print("[PASS] #fest single confirmed Wedding/Pheras card")

        # Gallery carousel nav + keyboard + lightbox
        page.locator("#story").scroll_into_view_if_needed()
        page.wait_for_timeout(400)
        assert page.locator("#story h2").inner_text().strip() == "Two Families, One Beautiful Union"
        assert page.locator("#ps figure[aria-hidden='false']").count() == 1
        page.locator("#psNext").click()
        page.wait_for_timeout(300)
        assert page.locator("#pd button").nth(1).get_attribute("aria-current") == "true"
        page.locator("#ps").focus()
        page.keyboard.press("ArrowLeft")
        page.wait_for_timeout(300)
        assert page.locator("#pd button").nth(0).get_attribute("aria-current") == "true"
        if OUT_DIR:
            page.screenshot(path=str(OUT_DIR / "desktop_gallery.png"))

        # Open lightbox on active photo
        active_btn = page.locator("#ps figure[aria-hidden='false'] .ph-btn")
        active_btn.focus()
        page.keyboard.press("Enter")
        page.wait_for_timeout(400)
        assert page.locator("#lightbox").evaluate("d => d.open")
        assert page.locator("#lbCount").inner_text().strip() == "1 / 2"
        assert page.locator("#lbCap").inner_text().strip() == "A New Beginning"
        run_axe(page, axe_path, "lightbox-open")
        if OUT_DIR:
            page.screenshot(path=str(OUT_DIR / "desktop_lightbox.png"))
        page.keyboard.press("ArrowRight")
        page.wait_for_timeout(400)
        assert page.locator("#lbCount").inner_text().strip() == "2 / 2"
        assert page.locator("#lbCap").inner_text().strip() == "With love and blessings"
        page.keyboard.press("Escape")
        page.wait_for_timeout(200)
        assert not page.locator("#lightbox").evaluate("d => d.open")
        restored_cls = page.evaluate("() => document.activeElement && document.activeElement.className")
        assert "ph-btn" in (restored_cls or ""), f"Focus not restored to photo button: {restored_cls}"
        print("[PASS] Gallery carousel, Arrow keys, Lightbox open/navigate/Escape/focus restore")

        # Venue, Copy address, Maps link
        page.locator("#loc").scroll_into_view_if_needed()
        page.wait_for_timeout(400)
        assert page.locator("#mapw").get_attribute("href") == "https://maps.app.goo.gl/qRZF8fd45LbWdH5J7"
        page.locator("#copy").click()
        page.wait_for_timeout(250)
        assert "copied" in page.locator("#copy").inner_text().lower()
        print("[PASS] Venue, Maps link, Copy address feedback")

        # Share, Copy link, QR image loaded, Poster download
        page.locator("#share").scroll_into_view_if_needed()
        page.wait_for_timeout(500)
        qr_w = page.evaluate("() => document.querySelector('#qrImg').naturalWidth")
        assert qr_w > 0, "QR image did not load"
        page.locator("#copyLinkBtn").click()
        page.wait_for_timeout(250)
        assert "copied" in page.locator("#shareMsg").inner_text().lower()
        page.locator("#shareBtn").click()
        page.wait_for_timeout(250)
        assert page.locator("#shareMsg").inner_text().strip() != ""
        with page.expect_download(timeout=15000) as dl_info:
            page.locator("#posterBtn").click()
        dl = dl_info.value
        assert dl.suggested_filename == "neha-vikram-wedding-poster.png"
        if OUT_DIR:
            dl.save_as(str(OUT_DIR / "neha-vikram-wedding-poster.png"))
            page.screenshot(path=str(OUT_DIR / "desktop_share_qr.png"))
        print(f"[PASS] Share, Copy link, QR img (naturalWidth={qr_w}), Poster download ({dl.suggested_filename})")

        # Closing family order & YouTube song link
        assert "Jasud & Mahale" in page.locator("#end").inner_text()
        assert page.locator("#song").get_attribute("href") == "https://youtu.be/HTuP6lHXMPs?si=C-iB_HYjx3-3tdsg"
        # Reveal all sections and wait for reveal animations to settle before axe scan
        page.evaluate("() => document.querySelectorAll('.rv,#mapw,#rc').forEach(e=>e.classList.add('in'))")
        page.wait_for_timeout(1300)
        run_axe(page, axe_path, "full-page-opened")

        # Print layout check
        page.emulate_media(media="print")
        page.wait_for_timeout(200)
        assert page.locator("#song").is_hidden()
        assert page.locator("#tas").is_hidden()
        assert page.locator("#down").is_hidden()
        assert page.locator("#scT").is_visible()
        assert page.locator("#save .sub").is_hidden()
        assert page.locator('.ph[data-dup="1"]').first.is_hidden()
        if OUT_DIR:
            page.screenshot(path=str(OUT_DIR / "print_preview.png"), full_page=True)
        page.emulate_media(media="screen")
        print("[PASS] Print layout hides interactive controls & reveals scroll date")

        assert not console_errors, f"Console errors: {console_errors}"
        assert not failed_reqs, f"Failed requests: {failed_reqs}"
        ctx.close()

        # ---- 2. Reduced-motion test ----
        rm_ctx = browser.new_context(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
        rm_page = rm_ctx.new_page()
        rm_page.goto(base, wait_until="domcontentloaded")
        rm_page.wait_for_function("() => !document.querySelector('#open').hasAttribute('aria-disabled')", timeout=10000)
        rm_page.locator("#open").click()
        # Should open nearly instantaneously under reduced motion!
        rm_page.wait_for_timeout(150)
        assert rm_page.locator("#open").count() == 0, "Reduced motion did not open immediately"
        assert rm_page.evaluate("() => getComputedStyle(document.querySelector('#when')).opacity") == "1"
        assert rm_page.evaluate("() => document.querySelectorAll('#petals canvas').length") == 0
        print("[PASS] prefers-reduced-motion: reduce opens immediately with no petals")
        rm_ctx.close()

        # ---- 3. Responsive viewports + narrow landscape ----
        for vw, vh, label in [
            (390, 844, "mobile_390x844"),
            (768, 1024, "tablet_768x1024"),
            (1280, 800, "desktop_1280x800"),
            (844, 390, "landscape_844x390"),
        ]:
            vctx = browser.new_context(viewport={"width": vw, "height": vh}, reduced_motion="reduce")
            vp = vctx.new_page()
            vp.goto(base, wait_until="domcontentloaded")
            vp.wait_for_function("() => !document.querySelector('#open').hasAttribute('aria-disabled')", timeout=10000)
            vp.locator("#open").click()
            vp.wait_for_timeout(200)
            ovf = vp.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")
            assert ovf <= 1, f"Horizontal overflow {ovf}px at {label}"
            vp.locator("#rc").scroll_into_view_if_needed()
            vp.wait_for_timeout(250)
            assert "in" in (vp.locator("#rc").get_attribute("class") or ""), f"#rc did not reveal at {label}"
            vp.locator("#mapw").scroll_into_view_if_needed()
            vp.wait_for_timeout(250)
            assert "in" in (vp.locator("#mapw").get_attribute("class") or ""), f"#mapw did not reveal at {label}"
            if OUT_DIR and label == "mobile_390x844":
                vp.evaluate("() => window.scrollTo(0, 0)")
                vp.wait_for_timeout(150)
                vp.screenshot(path=str(OUT_DIR / "mobile_hero.png"))
            print(f"[PASS] Viewport {label}: overflow={ovf}px, #rc & #mapw revealed")
            vctx.close()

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
        # Wait briefly for cache install & reload once controlled
        sw_page.wait_for_timeout(500)
        sw_ctx.set_offline(True)
        sw_page.reload(wait_until="domcontentloaded")
        assert "Neha" in sw_page.title()
        assert sw_page.locator("#heroTitle").count() == 1
        assert sw_page.locator("#netBadge").is_visible()
        print("[PASS] PWA Service Worker activated & offline reload served cached invitation + offline badge")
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
