import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

import {
  pbBytes,
  pbConcat,
  pbInt,
  pbStr,
  grpcFrame,
  pbDecodeFields,
  unwrapGrpcPayload,
  encodeTranslateReplyReq,
  decodeTranslateReplyResp,
} from '../src/core/protobuf.js';
import { parseLocale, buildGrpcHeaders } from '../src/core/api.js';
import { TtlCache, RequestQueue } from '../src/core/cache.js';
import { passiveStore } from '../src/core/interceptor.js';
import {
  isHostHydrating,
  isDocumentHydrating,
  createHydrationGate,
} from '../src/core/hydration.js';
import { extractReplyPrefix, renderTranslatedContent } from '../src/ui/richText.js';
import { createTranslateIcon, createOriginalIcon, createLoadingIcon } from '../src/ui/icons.js';
import { BILI_TRANS_CSS } from '../src/ui/styles.js';
import { parseColorLuminance, isBiliDarkTheme } from '../src/ui/settingsModal.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('protobuf encodeTranslateReplyReq & decodeTranslateReplyResp preserve 64-bit rpid precision', async () => {
  const bigRpid = '3259952922881234567'; // > Number.MAX_SAFE_INTEGER (9007199254740991)
  const reqBytes = encodeTranslateReplyReq({ type: 1, oid: '80433022', rpids: [bigRpid, '4285458808'] });
  const reqFields = pbDecodeFields(reqBytes);
  assert.equal(reqFields.find((f) => f.fieldNo === 1)?.value, 1n);
  assert.equal(reqFields.find((f) => f.fieldNo === 2)?.value, 80433022n);
  const packed = reqFields.find((f) => f.fieldNo === 3)?.value;
  assert.ok(packed instanceof Uint8Array && packed.length > 0);

  // Build synthetic TranslateReplyResp with 64-bit rpid key
  const origContent = pbStr(1, 'Hello [doge]');
  const transContent = pbStr(1, '你好 [doge]');
  const replyCtrl = pbInt(37, 3); // TRANSLATION_SWITCH_SHOW_ORIGIN
  const replyInfo = pbConcat(
    pbInt(2, BigInt(bigRpid)),
    pbBytes(12, origContent),
    pbBytes(14, replyCtrl),
    pbBytes(17, transContent)
  );
  const mapEntry = pbConcat(pbInt(1, BigInt(bigRpid)), pbBytes(2, replyInfo));
  const respMsg = pbBytes(1, mapEntry);
  const framed = grpcFrame(respMsg);

  const unwrapped = await unwrapGrpcPayload(framed);
  assert.ok(unwrapped instanceof Uint8Array);
  const decoded = decodeTranslateReplyResp(unwrapped);
  assert.equal(decoded.size, 1);
  const item = decoded.get(bigRpid);
  assert.ok(item, '64-bit rpid key must match exactly');
  assert.equal(item.rpid, bigRpid);
  assert.equal(item.originalText, 'Hello [doge]');
  assert.equal(item.translatedText, '你好 [doge]');
  assert.equal(item.translationSwitch, 3);
});

test('parseLocale and buildGrpcHeaders encode target language into x-bili-locale-bin', () => {
  assert.deepEqual(parseLocale('zh-CN'), { language: 'zh', region: 'CN' });
  assert.deepEqual(parseLocale('en-US'), { language: 'en', region: 'US' });
  assert.deepEqual(parseLocale('ja'), { language: 'ja', region: 'JP' });

  const hZh = buildGrpcHeaders('zh-CN');
  const hEn = buildGrpcHeaders('en-US');
  assert.equal(hZh['Content-Type'], 'application/grpc');
  assert.notEqual(hZh['x-bili-locale-bin'], hEn['x-bili-locale-bin']);

  const localeBytes = Uint8Array.from(atob(hEn['x-bili-locale-bin']), (c) => c.charCodeAt(0));
  const fields = pbDecodeFields(localeBytes);
  const sub = pbDecodeFields(fields[0].value);
  assert.equal(new TextDecoder().decode(sub.find((f) => f.fieldNo === 1).value), 'en');
  assert.equal(new TextDecoder().decode(sub.find((f) => f.fieldNo === 3).value), 'US');
});

test('passiveStore ingests replies, sub-replies, translation_switch, emotes, and composite lookup', () => {
  passiveStore.ingestUrlAndJson('https://api.bilibili.com/x/v2/reply/wbi/main?type=1&oid=80433022', {
    data: {
      replies: [
        {
          rpid_str: '3907062809',
          oid: 80433022,
          type: 1,
          mid: 12351779,
          content: {
            message: 'Hello world [doge]',
            emote: { '[doge]': { url: '//i0.hdslb.com/bfs/emote/doge.png', text: '[doge]' } },
            at_name_to_mid: { Alice: 5566 },
          },
          reply_control: { time_desc: '2025-01-01 10:00', translation_switch: 2 },
          replies: [
            {
              rpid_str: '4285458808',
              mid: 7788,
              content: { message: '回复 @Alice :so↑ do↓ I↑' },
              reply_control: { time_desc: '2025-01-01 10:05', translation_switch: 2 },
            },
          ],
        },
      ],
    },
  });

  const topMeta = passiveStore.lookupReplyMeta({ rpid: '3907062809' });
  assert.equal(topMeta?.translationSwitch, 2);
  assert.equal(topMeta?.oid, '80433022');
  assert.equal(topMeta?.type, '1');
  assert.equal(topMeta?.emotes?.['[doge]']?.url, '//i0.hdslb.com/bfs/emote/doge.png');

  const byText = passiveStore.lookupReplyMeta({ mid: '7788', text: '回复@Alice:so↑do↓I↑' });
  assert.equal(byText?.rpid, '4285458808');
  assert.equal(byText?.translationSwitch, 2);

  const byTime = passiveStore.lookupReplyMeta({ mid: '7788', timeText: '2025-01-01 10:05' });
  assert.equal(byTime?.rpid, '4285458808');
});

function createMiniDocument() {
  const makeNode = (tagName) => {
    const children = [];
    const attrs = new Map();
    return {
      nodeType: 1,
      tagName,
      children,
      className: '',
      href: '',
      src: '',
      alt: '',
      target: '',
      rel: '',
      loading: '',
      set textContent(v) {
        this._text = String(v);
      },
      get textContent() {
        if (this._text !== undefined) return this._text;
        return children.map((c) => c.textContent).join('');
      },
      setAttribute(k, v) {
        attrs.set(k, String(v));
      },
      getAttribute(k) {
        return attrs.get(k) ?? null;
      },
      appendChild(child) {
        if (child.nodeType === 11) {
          children.push(...child.children);
        } else {
          children.push(child);
        }
        return child;
      },
      append(...items) {
        for (const it of items) this.appendChild(it);
      },
    };
  };
  return {
    createDocumentFragment() {
      const children = [];
      return {
        nodeType: 11,
        children,
        get textContent() {
          return children.map((c) => c.textContent).join('');
        },
        appendChild(child) {
          children.push(child);
          return child;
        },
      };
    },
    createTextNode(text) {
      return { nodeType: 3, textContent: String(text) };
    },
    createElement(tag) {
      return makeNode(tag.toUpperCase());
    },
    createElementNS(_ns, tag) {
      return makeNode(tag);
    },
  };
}

test('renderTranslatedContent preserves sub-reply prefix, safe emotes, links, and blocks XSS', () => {
  const prevDoc = globalThis.document;
  globalThis.document = createMiniDocument();
  try {
    const prefix = extractReplyPrefix('回复 @惠惠Megumin_ :Original text');
    assert.deepEqual(prefix, { prefix: '回复 @惠惠Megumin_ :', name: '惠惠Megumin_' });

    const frag = renderTranslatedContent({
      translatedText: '这是译文[doge]查看 https://www.bilibili.com <script>alert(1)</script>',
      originalMessage: '回复 @惠惠Megumin_ :Original text',
      emotesMap: {
        '[doge]': { url: '//i0.hdslb.com/bfs/emote/doge.png' },
        '[bad]': { url: 'javascript:alert(1)' },
      },
      atNameToMid: { '惠惠Megumin_': 12345 },
    });

    assert.equal(frag.children[0].textContent, '回复 ');
    assert.equal(frag.children[1].tagName, 'A');
    assert.equal(frag.children[1].href, '//space.bilibili.com/12345');
    assert.equal(frag.children[1].textContent, '@惠惠Megumin_');

    const img = frag.children.find((c) => c.tagName === 'IMG');
    assert.ok(img);
    assert.equal(img.src, '//i0.hdslb.com/bfs/emote/doge.png');
    assert.equal(img.alt, '[doge]');

    const link = frag.children.find((c) => c.tagName === 'A' && c.href.startsWith('https://'));
    assert.ok(link);
    assert.equal(link.href, 'https://www.bilibili.com');

    // <script> must remain a text node, never a SCRIPT element
    assert.equal(frag.children.some((c) => c.tagName === 'SCRIPT'), false);
    assert.ok(frag.textContent.includes('<script>alert(1)</script>'));
  } finally {
    globalThis.document = prevDoc;
  }
});

test('translate and original icons use cropped viewBox and 16px default size', () => {
  const prevDoc = globalThis.document;
  globalThis.document = createMiniDocument();
  try {
    const tr = createTranslateIcon();
    assert.equal(tr.getAttribute('viewBox'), '8.5 7.2 29.5 29.5');
    assert.equal(tr.getAttribute('width'), '16');
    assert.equal(tr.getAttribute('height'), '16');

    const orig = createOriginalIcon();
    assert.equal(orig.getAttribute('viewBox'), '8.5 7.2 29.5 29.5');
    assert.equal(orig.getAttribute('width'), '16');
    assert.equal(orig.getAttribute('height'), '16');

    const load = createLoadingIcon();
    assert.equal(load.getAttribute('width'), '14');
    assert.equal(load.getAttribute('height'), '14');
  } finally {
    globalThis.document = prevDoc;
  }
});

test('TtlCache expires entries and RequestQueue deduplicates in-flight calls', async () => {
  const cache = new TtlCache({ maxMemory: 10, persist: false });
  cache.set('k1', { status: 'ok', translatedText: '你好' }, 50);
  assert.deepEqual(cache.get('k1'), { status: 'ok', translatedText: '你好' });
  await new Promise((r) => setTimeout(r, 70));
  assert.equal(cache.get('k1'), undefined);

  const q = new RequestQueue({ concurrency: 2, intervalMs: 10 });
  let calls = 0;
  const fn = async () => {
    calls++;
    await new Promise((r) => setTimeout(r, 25));
    return 'translated';
  };
  const [a, b, c] = await Promise.all([q.run('same', fn), q.run('same', fn), q.run('same', fn)]);
  assert.equal(calls, 1);
  assert.deepEqual([a, b, c], ['translated', 'translated', 'translated']);
});

test('hydration gate respects data-server-rendered and settleMs', () => {
  const attrs = new Map([['data-server-rendered', 'true']]);
  const app = {
    id: 'app',
    parentNode: null,
    firstElementChild: null,
    getAttribute: (n) => attrs.get(n) ?? null,
    removeAttribute: (n) => attrs.delete(n),
  };
  const child = { parentNode: app, getAttribute: () => null };
  app.firstElementChild = child;
  const doc = {
    readyState: 'interactive',
    getElementById: (id) => (id === 'app' ? app : null),
    querySelector: () => (attrs.has('data-server-rendered') ? app : null),
  };
  const win = { __INITIAL_STATE__: { insertScripts: ['video.js'] } };

  let clock = 1000;
  const gate = createHydrationGate({ win, doc, postLoadWaitMs: 400, settleMs: 600, now: () => clock });
  gate.markLoaded(2000);
  clock = 15000;
  assert.equal(isHostHydrating(child, win, doc), true);
  assert.equal(isDocumentHydrating(win, doc), true);
  assert.equal(gate.canInject(child), false);

  app.removeAttribute('data-server-rendered');
  app.__vue__ = { _isVue: true };
  assert.equal(gate.canInject(child), false);
  clock = 15600;
  assert.equal(gate.canInject(child), true);
});

test('parseColorLuminance distinguishes light, dark, and transparent colors', () => {
  assert.ok(parseColorLuminance('#ffffff') > 250);
  assert.ok(parseColorLuminance('#17181a') < 40);
  assert.equal(parseColorLuminance('rgba(0, 0, 0, 0)'), null);
});

test('Bilibili-Evolved dark mode and theme-color compatibility', () => {
  assert.ok(BILI_TRANS_CSS.includes(':host-context(body.dark) .bili-trans-content'));
  assert.ok(BILI_TRANS_CSS.includes('var(--theme-color, var(--brand_blue, #00aeec)) !important'));

  const prevDoc = globalThis.document;
  globalThis.document = {
    body: { classList: { contains: (cls) => cls === 'dark' } },
    documentElement: null,
  };
  try {
    assert.equal(isBiliDarkTheme(), true);
  } finally {
    globalThis.document = prevDoc;
  }
});

test('built bili-trans.user.js has valid UserScript metadata and parses cleanly', () => {
  const bundlePath = path.join(rootDir, 'bili-trans.user.js');
  const code = fs.readFileSync(bundlePath, 'utf8');
  assert.ok(code.includes('// ==UserScript=='));
  assert.ok(code.includes('// @run-at       document-start'));
  assert.ok(code.includes('// @connect      app.bilibili.com'));
  assert.ok(code.includes('// @connect      grpc.biliapi.net'));
  assert.ok(code.includes('// @grant        GM_xmlhttpRequest'));
  assert.ok(code.includes('// @updateURL    https://raw.githubusercontent.com/Noctyn/bili-trans/main/bili-trans.user.js'));
  assert.ok(code.includes('// @downloadURL  https://raw.githubusercontent.com/Noctyn/bili-trans/main/bili-trans.user.js'));
  assert.doesNotThrow(() => new vm.Script(code, { filename: 'bili-trans.user.js' }));
});
