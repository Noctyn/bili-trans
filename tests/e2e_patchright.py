import base64
import json
import re
import urllib.error
import urllib.request
from pathlib import Path
from patchright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
ENV_CANDIDATES = [
    ROOT / '.env',
    ROOT.parent / 'bili-ip' / '.env',
]
SCRIPT_PATH = ROOT / 'bili-trans.user.js'
ARTIFACTS_DIR = ROOT / 'test-artifacts'
ARTIFACTS_DIR.mkdir(exist_ok=True)


def load_cookies():
    for p in ENV_CANDIDATES:
        if p.exists():
            text = p.read_text(encoding='utf-8')
            m = re.search(r'^COOKIE=(.*)$', text, re.M)
            if m:
                cookie_str = m.group(1).strip().strip('"').strip("'")
                cookies = []
                for part in cookie_str.split(';'):
                    if '=' in part:
                        k, v = part.strip().split('=', 1)
                        cookies.append({'name': k, 'value': v, 'domain': '.bilibili.com', 'path': '/'})
                return cookies
    raise RuntimeError('COOKIE not found in .env or ../bili-ip/.env')


def handle_gm_request(opts):
    url = opts.get('url', '')
    method = opts.get('method', 'GET').upper()
    headers = dict(opts.get('headers') or {})
    resp_type = opts.get('responseType', 'text')

    body_bytes = None
    if opts.get('dataBase64'):
        body_bytes = base64.b64decode(opts['dataBase64'])
    elif opts.get('data') is not None:
        body_bytes = str(opts['data']).encode('utf-8')

    req = urllib.request.Request(url, data=body_bytes, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=15) as r:
            raw = r.read()
            hdrs = '\r\n'.join(f'{k}: {v}' for k, v in r.headers.items())
            if resp_type == 'arraybuffer':
                return {
                    'status': r.status,
                    'responseBase64': base64.b64encode(raw).decode('ascii'),
                    'responseText': '',
                    'headers': hdrs,
                }
            return {
                'status': r.status,
                'responseText': raw.decode('utf-8', 'replace'),
                'headers': hdrs,
            }
    except urllib.error.HTTPError as e:
        raw = e.read()
        return {
            'status': e.code,
            'responseText': raw.decode('utf-8', 'replace'),
            'headers': '',
        }
    except Exception as e:
        return {'status': 0, 'responseText': '', 'error': str(e), 'headers': ''}


def assert_navbar_intact(page, label):
    page.wait_for_function(
        """() => {
            const h = document.getElementById('biliMainHeader') || document.querySelector('.bili-header');
            return !!h && h.getBoundingClientRect().height >= 56 && h.innerText.trim().length >= 15;
        }""",
        timeout=12000,
    )
    info = page.evaluate("""() => {
        const h = document.getElementById('biliMainHeader') || document.querySelector('.bili-header');
        if (!h) return { exists: false };
        const rect = h.getBoundingClientRect();
        const bar = h.querySelector('.bili-header__bar');
        return {
            exists: true,
            height: rect.height,
            textLen: h.innerText.trim().length,
            hasBar: !!bar,
            barChildCount: bar ? bar.childElementCount : 0,
        };
    }""")
    print(f'  [{label}] Navbar check:', info)
    assert info.get('exists') and info.get('height', 0) >= 56 and info.get('textLen', 0) >= 15, (
        f'[{label}] Navbar broken: {info}'
    )


def run_e2e():
    cookies = load_cookies()
    userscript_code = SCRIPT_PATH.read_text(encoding='utf-8')
    shared_store = {}

    def py_set_value(k, v):
        shared_store[k] = v

    bridge_init = """
(() => {
  const mem = {};
  const menuCommands = {};
  window.GM_registerMenuCommand = (title, cb) => {
    menuCommands[title] = cb;
  };
  document.addEventListener('__bili_trans_test_open_settings__', () => {
    const fn = menuCommands['打开 Bilibili 评论翻译设置'];
    if (typeof fn === 'function') fn();
  });
  window.__BILI_TRANS_GM_BRIDGE__ = {
    getValue(k) {
      if (Object.prototype.hasOwnProperty.call(mem, k)) return mem[k];
      if (window.__BILI_TRANS_SHARED_INIT__ && Object.prototype.hasOwnProperty.call(window.__BILI_TRANS_SHARED_INIT__, k)) {
        return window.__BILI_TRANS_SHARED_INIT__[k];
      }
      try {
        const raw = localStorage.getItem('__bili_trans_test__' + k);
        if (raw !== null) return JSON.parse(raw);
      } catch {}
      return undefined;
    },
    setValue(k, v) {
      mem[k] = v;
      if (window.__BILI_TRANS_SHARED_INIT__) window.__BILI_TRANS_SHARED_INIT__[k] = v;
      if (typeof window.__biliTransPySet === 'function') {
        try { window.__biliTransPySet(k, v); } catch {}
      }
      try {
        localStorage.setItem('__bili_trans_test__' + k, JSON.stringify(v));
      } catch {}
    },
    request(opts) {
      return window.__biliTransPyRequest(opts);
    }
  };
})();
"""

    with sync_playwright() as p:
        browser = p.chromium.launch(channel='chrome', headless=True)
        ctx = browser.new_context(viewport={'width': 1440, 'height': 900})
        ctx.add_cookies(cookies)
        ctx.expose_function('__biliTransPyRequest', handle_gm_request)
        ctx.expose_function('__biliTransPySet', py_set_value)
        ctx.add_init_script(bridge_init + '\n' + userscript_code)

        page = ctx.new_page()
        page_errors = []
        page.on('pageerror', lambda err: page_errors.append(str(err)))

        # ==========================================================
        # 1. VIDEO PAGE (BV1GJ411x7h7): App-parity button visibility
        # ==========================================================
        print('[1] Testing Video Page (BV1GJ411x7h7)...')
        page.goto('https://www.bilibili.com/video/BV1GJ411x7h7', wait_until='domcontentloaded', timeout=30000)
        assert_navbar_intact(page, 'Video page')
        for y in [700, 1200, 1700, 2200]:
            page.evaluate(f'window.scrollTo(0, {y})')
            page.wait_for_timeout(1000)

        page.wait_for_function(
            """() => {
                const host = document.querySelector('bili-comments');
                if (!host?.shadowRoot) return false;
                const btns = [];
                for (const t of host.shadowRoot.querySelectorAll('bili-comment-thread-renderer')) {
                    const c = t.shadowRoot?.querySelector('bili-comment-renderer');
                    const act = c?.shadowRoot?.querySelector('bili-comment-action-buttons-renderer');
                    const b = act?.shadowRoot?.querySelector('.bili-trans-btn');
                    if (b) btns.push(b);
                }
                return btns.length >= 1;
            }""",
            timeout=15000,
        )
        page.wait_for_timeout(600)

        visibility = page.evaluate("""() => {
            const host = document.querySelector('bili-comments');
            const threads = [...(host?.shadowRoot?.querySelectorAll('bili-comment-thread-renderer') || [])];
            let topTotal = 0, topWithBtn = 0, subTotal = 0, subWithBtn = 0;
            const samples = [];
            for (const t of threads) {
                const c = t.shadowRoot?.querySelector('bili-comment-renderer');
                if (c) {
                    topTotal++;
                    const act = c.shadowRoot?.querySelector('bili-comment-action-buttons-renderer');
                    const btn = act?.shadowRoot?.querySelector('.bili-trans-btn');
                    const rtTxt = c.shadowRoot?.querySelector('bili-rich-text')?.shadowRoot?.querySelector('#contents')?.textContent?.trim() || '';
                    if (btn) {
                        topWithBtn++;
                        samples.push({ kind: 'top', text: rtTxt.slice(0, 60), state: btn.dataset.biliTransState });
                    }
                }
                const rb = t.shadowRoot?.querySelector('bili-comment-replies-renderer');
                for (const s of (rb?.shadowRoot?.querySelectorAll('bili-comment-reply-renderer') || [])) {
                    subTotal++;
                    const sact = s.shadowRoot?.querySelector('bili-comment-action-buttons-renderer');
                    const sbtn = sact?.shadowRoot?.querySelector('.bili-trans-btn');
                    const srtTxt = s.shadowRoot?.querySelector('bili-rich-text')?.shadowRoot?.querySelector('#contents')?.textContent?.trim() || '';
                    if (sbtn) {
                        subWithBtn++;
                        samples.push({ kind: 'sub', text: srtTxt.slice(0, 60), state: sbtn.dataset.biliTransState });
                    }
                }
            }
            return { topTotal, topWithBtn, subTotal, subWithBtn, samples };
        }""")
        print('  Comment visibility stats:', json.dumps(visibility, ensure_ascii=False))
        assert visibility['topWithBtn'] >= 1, f'Expected >=1 translatable top comment button, got {visibility}'
        assert visibility['topWithBtn'] < visibility['topTotal'], (
            f'Expected App-parity selective buttons, but all {visibility["topTotal"]} had buttons'
        )
        assert visibility['subWithBtn'] >= 1, f'Expected >=1 translatable sub-reply button, got {visibility}'

        # ==========================================================
        # 2. LIVE TRANSLATE & TOGGLE ON TOP COMMENT AND SUB-REPLY
        # ==========================================================
        print('[2] Clicking translate button on top comment and sub-reply...')
        top_before = page.evaluate("""() => {
            const host = document.querySelector('bili-comments');
            for (const t of host.shadowRoot.querySelectorAll('bili-comment-thread-renderer')) {
                const c = t.shadowRoot?.querySelector('bili-comment-renderer');
                const act = c?.shadowRoot?.querySelector('bili-comment-action-buttons-renderer');
                const btn = act?.shadowRoot?.querySelector('.bili-trans-btn');
                if (btn) {
                    c.scrollIntoView({ block: 'center' });
                    const origText = c.shadowRoot.querySelector('bili-rich-text')?.shadowRoot?.querySelector('#contents')?.textContent?.trim() || '';
                    btn.click();
                    return { origText };
                }
            }
            return null;
        }""")
        assert top_before is not None
        page.wait_for_function(
            """() => {
                const host = document.querySelector('bili-comments');
                for (const t of host.shadowRoot.querySelectorAll('bili-comment-thread-renderer')) {
                    const c = t.shadowRoot?.querySelector('bili-comment-renderer');
                    if (c?.shadowRoot?.querySelector('[data-bili-trans-content]')) return true;
                }
                return false;
            }""",
            timeout=15000,
        )
        page.wait_for_timeout(400)

        top_after = page.evaluate("""() => {
            const host = document.querySelector('bili-comments');
            for (const t of host.shadowRoot.querySelectorAll('bili-comment-thread-renderer')) {
                const c = t.shadowRoot?.querySelector('bili-comment-renderer');
                const tr = c?.shadowRoot?.querySelector('[data-bili-trans-content]');
                if (tr) {
                    const rt = c.shadowRoot.querySelector('bili-rich-text');
                    const act = c.shadowRoot.querySelector('bili-comment-action-buttons-renderer');
                    const btn = act.shadowRoot.querySelector('.bili-trans-btn');
                    const icon = btn.querySelector('.bili-trans-icon');
                    const br = btn.getBoundingClientRect();
                    const ir = icon.getBoundingClientRect();
                    return {
                        transText: tr.textContent.trim(),
                        rtHidden: rt.classList.contains('bili-trans-hidden-rt') && getComputedStyle(rt).display === 'none',
                        btnState: btn.dataset.biliTransState,
                        btnActive: btn.classList.contains('is-translated'),
                        btnRect: { width: Math.round(br.width * 10) / 10, height: Math.round(br.height * 10) / 10 },
                        iconRect: { width: Math.round(ir.width * 10) / 10, height: Math.round(ir.height * 10) / 10 },
                    };
                }
            }
            return null;
        }""")
        print('  Top comment translated:', json.dumps({'before': top_before['origText'], **top_after}, ensure_ascii=False))
        assert top_after and top_after['transText'] and top_after['transText'] != top_before['origText']
        assert top_after['rtHidden'] and top_after['btnState'] == 'translated' and top_after['btnActive']
        assert 15 <= top_after['iconRect']['width'] <= 17 and 15 <= top_after['iconRect']['height'] <= 17, (
            f'Expected 16px icon (15..17), got {top_after["iconRect"]}'
        )
        assert top_after['btnRect']['width'] >= 24 and top_after['btnRect']['height'] >= 24, (
            f'Expected btn hit box >= 24x24, got {top_after["btnRect"]}'
        )

        # Verify zero idle MutationObserver churn on translated renderer & action bar
        page.evaluate("""() => {
            window.__biliTransIdleMutCount = 0;
            const host = document.querySelector('bili-comments');
            for (const t of host.shadowRoot.querySelectorAll('bili-comment-thread-renderer')) {
                const c = t.shadowRoot?.querySelector('bili-comment-renderer');
                if (c?.shadowRoot?.querySelector('[data-bili-trans-content]')) {
                    const act = c.shadowRoot.querySelector('bili-comment-action-buttons-renderer');
                    const mo = new MutationObserver((recs) => { window.__biliTransIdleMutCount += recs.length; });
                    mo.observe(c.shadowRoot, { childList: true, subtree: true });
                    mo.observe(act.shadowRoot, { childList: true, subtree: true });
                    window.__biliTransIdleMo = mo;
                    break;
                }
            }
        }""")
        page.wait_for_timeout(1000)
        idle_muts = page.evaluate("""() => {
            if (window.__biliTransIdleMo) window.__biliTransIdleMo.disconnect();
            return window.__biliTransIdleMutCount || 0;
        }""")
        print('  Idle ShadowDOM mutations over 1000ms:', idle_muts)
        assert idle_muts == 0, f'Expected 0 idle mutations (no churn loop), got {idle_muts}'

        # Also click a sub-reply translate button!
        sub_before = page.evaluate("""() => {
            const host = document.querySelector('bili-comments');
            for (const t of host.shadowRoot.querySelectorAll('bili-comment-thread-renderer')) {
                const rb = t.shadowRoot?.querySelector('bili-comment-replies-renderer');
                for (const s of (rb?.shadowRoot?.querySelectorAll('bili-comment-reply-renderer') || [])) {
                    const act = s.shadowRoot?.querySelector('bili-comment-action-buttons-renderer');
                    const btn = act?.shadowRoot?.querySelector('.bili-trans-btn');
                    if (btn) {
                        const origText = s.shadowRoot.querySelector('bili-rich-text')?.shadowRoot?.querySelector('#contents')?.textContent?.trim() || '';
                        btn.click();
                        return { origText };
                    }
                }
            }
            return null;
        }""")
        assert sub_before is not None
        page.wait_for_function(
            """() => {
                const host = document.querySelector('bili-comments');
                for (const t of host.shadowRoot.querySelectorAll('bili-comment-thread-renderer')) {
                    const rb = t.shadowRoot?.querySelector('bili-comment-replies-renderer');
                    for (const s of (rb?.shadowRoot?.querySelectorAll('bili-comment-reply-renderer') || [])) {
                        if (s.shadowRoot?.querySelector('[data-bili-trans-content]')) return true;
                    }
                }
                return false;
            }""",
            timeout=15000,
        )
        page.wait_for_timeout(400)
        sub_after = page.evaluate("""() => {
            const host = document.querySelector('bili-comments');
            for (const t of host.shadowRoot.querySelectorAll('bili-comment-thread-renderer')) {
                const rb = t.shadowRoot?.querySelector('bili-comment-replies-renderer');
                for (const s of (rb?.shadowRoot?.querySelectorAll('bili-comment-reply-renderer') || [])) {
                    const tr = s.shadowRoot?.querySelector('[data-bili-trans-content]');
                    if (tr) {
                        const rt = s.shadowRoot.querySelector('bili-rich-text');
                        return {
                            transText: tr.textContent.trim(),
                            rtHidden: getComputedStyle(rt).display === 'none',
                        };
                    }
                }
            }
            return null;
        }""")
        print('  Sub-reply translated:', json.dumps({'before': sub_before['origText'], **sub_after}, ensure_ascii=False))
        assert sub_after and sub_after['transText'] and sub_after['transText'] != sub_before['origText'] and sub_after['rtHidden']
        page.screenshot(path=str(ARTIFACTS_DIR / '01_video_translated.png'))

        # Perform 3 consecutive REAL mouse clicks with 180ms mousedown->mouseup hold on the translated top comment
        def get_target_top_btn_center():
            return page.evaluate("""() => {
                const host = document.querySelector('bili-comments');
                for (const t of host.shadowRoot.querySelectorAll('bili-comment-thread-renderer')) {
                    const c = t.shadowRoot?.querySelector('bili-comment-renderer');
                    const act = c?.shadowRoot?.querySelector('bili-comment-action-buttons-renderer');
                    const btn = act?.shadowRoot?.querySelector('.bili-trans-btn');
                    if (btn) {
                        c.scrollIntoView({ block: 'center' });
                        const r = btn.getBoundingClientRect();
                        const rt = c.shadowRoot.querySelector('bili-rich-text');
                        return {
                            x: r.x + r.width / 2,
                            y: r.y + r.height / 2,
                            state: btn.dataset.biliTransState,
                            hasTransNode: !!c.shadowRoot.querySelector('[data-bili-trans-content]'),
                            rtVisible: getComputedStyle(rt).display !== 'none',
                        };
                    }
                }
                return null;
            }""")

        for step_idx, expected_after in enumerate(['idle', 'translated', 'idle'], start=1):
            box = get_target_top_btn_center()
            assert box is not None
            page.mouse.move(box['x'], box['y'])
            page.mouse.down()
            page.wait_for_timeout(180)
            page.mouse.up()
            page.wait_for_timeout(350)
            after_state = get_target_top_btn_center()
            print(f'  Real mouse click #{step_idx} ->', after_state)
            assert after_state['state'] == expected_after, f'Click #{step_idx} expected {expected_after}, got {after_state}'
            if expected_after == 'idle':
                assert not after_state['hasTransNode'] and after_state['rtVisible']
            else:
                assert after_state['hasTransNode'] and not after_state['rtVisible']

        # ==========================================================
        # 3. SETTINGS MODAL: Bilingual mode + Show on all comments
        # ==========================================================
        print('[3] Testing Settings Modal (bilingual + show-all)...')
        page.evaluate("document.dispatchEvent(new CustomEvent('__bili_trans_test_open_settings__'))")
        page.wait_for_function(
            "() => !!document.getElementById('bili-trans-settings-modal-host')?.shadowRoot?.querySelector('.panel')",
            timeout=5000,
        )
        page.wait_for_timeout(300)
        page.screenshot(path=str(ARTIFACTS_DIR / '02_settings_modal.png'))

        page.evaluate("""() => {
            const host = document.getElementById('bili-trans-settings-modal-host');
            const sr = host.shadowRoot;
            const onlyCb = sr.querySelector('input[data-setting-key="onlyTranslatable"]');
            onlyCb.checked = false;
            onlyCb.dispatchEvent(new Event('change', { bubbles: true }));
            const modeSel = sr.querySelector('select[data-setting-key="displayMode"]');
            modeSel.value = 'bilingual';
            modeSel.dispatchEvent(new Event('change', { bubbles: true }));
            sr.querySelector('.close-btn').click();
        }""")
        page.wait_for_timeout(500)

        # Re-translate first visible comment in bilingual mode (including a Chinese comment or foreign comment)
        bilingual_check = page.evaluate("""() => {
            const host = document.querySelector('bili-comments');
            const threads = [...host.shadowRoot.querySelectorAll('bili-comment-thread-renderer')];
            let btnCount = 0;
            let clicked = false;
            for (const t of threads) {
                const c = t.shadowRoot?.querySelector('bili-comment-renderer');
                const act = c?.shadowRoot?.querySelector('bili-comment-action-buttons-renderer');
                const btn = act?.shadowRoot?.querySelector('.bili-trans-btn');
                if (btn) {
                    btnCount++;
                    if (!clicked && c.shadowRoot.querySelector('bili-rich-text')?.shadowRoot?.textContent?.includes('so do I')) {
                        c.scrollIntoView({ block: 'center' });
                        btn.click();
                        clicked = true;
                    }
                }
            }
            if (!clicked && btnCount > 0) {
                threads[0].shadowRoot.querySelector('bili-comment-renderer').shadowRoot.querySelector('bili-comment-action-buttons-renderer').shadowRoot.querySelector('.bili-trans-btn').click();
            }
            return { threadCount: threads.length, btnCount };
        }""")
        print('  Show-all mode button counts:', bilingual_check)
        assert bilingual_check['btnCount'] >= bilingual_check['threadCount'] - 2

        page.wait_for_function(
            """() => {
                const host = document.querySelector('bili-comments');
                for (const t of host.shadowRoot.querySelectorAll('bili-comment-thread-renderer')) {
                    const c = t.shadowRoot?.querySelector('bili-comment-renderer');
                    if (c?.shadowRoot?.querySelector('.bili-trans-content--bilingual')) return true;
                }
                return false;
            }""",
            timeout=15000,
        )
        page.wait_for_timeout(400)
        bilingual_dom = page.evaluate("""() => {
            const host = document.querySelector('bili-comments');
            for (const t of host.shadowRoot.querySelectorAll('bili-comment-thread-renderer')) {
                const c = t.shadowRoot?.querySelector('bili-comment-renderer');
                const tr = c?.shadowRoot?.querySelector('.bili-trans-content--bilingual');
                if (tr) {
                    const rt = c.shadowRoot.querySelector('bili-rich-text');
                    return {
                        rtVisible: getComputedStyle(rt).display !== 'none',
                        origText: rt.shadowRoot.querySelector('#contents')?.textContent?.trim(),
                        transText: tr.textContent.trim(),
                    };
                }
            }
            return null;
        }""")
        print('  Bilingual mode rendered:', json.dumps(bilingual_dom, ensure_ascii=False))
        assert bilingual_dom and bilingual_dom['rtVisible'] and bilingual_dom['transText'].startswith('译文')
        page.screenshot(path=str(ARTIFACTS_DIR / '03_video_bilingual.png'))

        # ==========================================================
        # 4. OPUS PAGE (www.bilibili.com/opus/1271245104890249267)
        # ==========================================================
        print('[4] Testing Opus Page (1271245104890249267) with English target locale...')
        page.add_init_script(f"window.__BILI_TRANS_SHARED_INIT__ = {json.dumps(shared_store, ensure_ascii=False)};")
        page.goto('https://www.bilibili.com/opus/1271245104890249267', wait_until='domcontentloaded', timeout=30000)
        page.evaluate('window.scrollTo(0, 900)')
        page.wait_for_timeout(2500)

        page.evaluate("""() => {
            document.dispatchEvent(new CustomEvent('__bili_trans_test_open_settings__'));
            const host = document.getElementById('bili-trans-settings-modal-host');
            const sr = host.shadowRoot;
            const langSel = sr.querySelector('select[data-setting-key="targetLocale"]');
            langSel.value = 'en-US';
            langSel.dispatchEvent(new Event('change', { bubbles: true }));
            const modeSel = sr.querySelector('select[data-setting-key="displayMode"]');
            modeSel.value = 'replace';
            modeSel.dispatchEvent(new Event('change', { bubbles: true }));
            sr.querySelector('.close-btn').click();
        }""")
        page.wait_for_timeout(400)

        page.wait_for_function(
            """() => {
                const host = document.querySelector('bili-comments');
                const t = host?.shadowRoot?.querySelector('bili-comment-thread-renderer');
                const c = t?.shadowRoot?.querySelector('bili-comment-renderer');
                const act = c?.shadowRoot?.querySelector('bili-comment-action-buttons-renderer');
                return !!act?.shadowRoot?.querySelector('.bili-trans-btn');
            }""",
            timeout=15000,
        )
        opus_clicked = page.evaluate("""() => {
            const host = document.querySelector('bili-comments');
            const t = host.shadowRoot.querySelector('bili-comment-thread-renderer');
            const c = t.shadowRoot.querySelector('bili-comment-renderer');
            c.scrollIntoView({ block: 'center' });
            const origText = c.shadowRoot.querySelector('bili-rich-text')?.shadowRoot?.querySelector('#contents')?.textContent?.trim() || '';
            c.shadowRoot.querySelector('bili-comment-action-buttons-renderer').shadowRoot.querySelector('.bili-trans-btn').click();
            return { origText };
        }""")
        page.wait_for_function(
            """() => {
                const host = document.querySelector('bili-comments');
                const t = host?.shadowRoot?.querySelector('bili-comment-thread-renderer');
                const c = t?.shadowRoot?.querySelector('bili-comment-renderer');
                return !!c?.shadowRoot?.querySelector('[data-bili-trans-content]');
            }""",
            timeout=15000,
        )
        page.wait_for_timeout(400)
        opus_after = page.evaluate("""() => {
            const host = document.querySelector('bili-comments');
            const t = host.shadowRoot.querySelector('bili-comment-thread-renderer');
            const c = t.shadowRoot.querySelector('bili-comment-renderer');
            return c.shadowRoot.querySelector('[data-bili-trans-content]')?.textContent?.trim() || '';
        }""")
        print('  Opus translated (en-US):', json.dumps({'before': opus_clicked['origText'][:80], 'after': opus_after[:80]}, ensure_ascii=False))
        assert opus_after and opus_after != opus_clicked['origText']
        page.screenshot(path=str(ARTIFACTS_DIR / '04_opus_translated_en.png'))

        # ==========================================================
        # 5. BILIBILI-EVOLVED DARK MODE & THEME COLOR COMPATIBILITY
        # ==========================================================
        print('[5] Testing Bilibili-Evolved body.dark & --theme-color compatibility...')
        page.evaluate("""() => {
            document.body.classList.add('dark');
            document.documentElement.style.setProperty('--theme-color', '#ff6699');
            document.documentElement.style.setProperty('--be-color-text-content', '#eeeeee');

            const host = document.querySelector('bili-comments');
            const t = host.shadowRoot.querySelector('bili-comment-thread-renderer');
            const c = t.shadowRoot.querySelector('bili-comment-renderer');
            const act = c.shadowRoot.querySelector('bili-comment-action-buttons-renderer');

            // Simulate BE dark-shadow-dom.scss forcing `#aaa !important` on buttons
            const beStyle = document.createElement('style');
            beStyle.textContent = ':host(bili-comment-action-buttons-renderer) button { color: #aaa !important; }';
            act.shadowRoot.appendChild(beStyle);
        }""")
        page.wait_for_timeout(250)
        be_compat = page.evaluate("""() => {
            const host = document.querySelector('bili-comments');
            const t = host.shadowRoot.querySelector('bili-comment-thread-renderer');
            const c = t.shadowRoot.querySelector('bili-comment-renderer');
            const act = c.shadowRoot.querySelector('bili-comment-action-buttons-renderer');
            const btn = act.shadowRoot.querySelector('.bili-trans-btn');
            const tr = c.shadowRoot.querySelector('[data-bili-trans-content]');
            return {
                btnColor: getComputedStyle(btn).color,
                trColor: getComputedStyle(tr).color,
            };
        }""")
        print('  BE dark-mode compat:', be_compat)
        assert be_compat['btnColor'] == 'rgb(255, 102, 153)', f'Expected --theme-color #ff6699 on active btn, got {be_compat}'
        assert be_compat['trColor'] == 'rgb(238, 238, 238)', f'Expected --be-color-text-content #eee, got {be_compat}'

        print('Page runtime errors:', page_errors)
        assert len(page_errors) == 0, f'Unexpected page errors: {page_errors}'
        browser.close()
        print('ALL E2E CHECKS PASSED!')


if __name__ == '__main__':
    run_e2e()
