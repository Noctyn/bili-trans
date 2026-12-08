// ==UserScript==
// @name         哔哩哔哩评论区翻译 (Bili Trans)
// @namespace    https://github.com/Noctyn/bili-trans
// @version      1.0.0
// @description  给 B 站网页版视频、动态、专栏评论区及楼中楼添加手机 APP 原生翻译功能（免扫码，直连官方 gRPC 翻译接口）
// @author       Noctyn
// @license      MIT
// @icon         data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjggMTI4IiB3aWR0aD0iMTI4IiBoZWlnaHQ9IjEyOCI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJiaWxpLXRyYW5zLWJnIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwJSIgc3RvcC1jb2xvcj0iIzIzQkRGNSIgLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiMwMDhBQzUiIC8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PHJlY3Qgd2lkdGg9IjEyOCIgaGVpZ2h0PSIxMjgiIHJ4PSIyOCIgZmlsbD0idXJsKCNiaWxpLXRyYW5zLWJnKSIgLz48cmVjdCB4PSIyIiB5PSIyIiB3aWR0aD0iMTI0IiBoZWlnaHQ9IjEyNCIgcng9IjI2IiBmaWxsPSJub25lIiBzdHJva2U9InJnYmEoMjU1LDI1NSwyNTUsMC4yMikiIHN0cm9rZS13aWR0aD0iMiIgLz48ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSgxMCwxMikgc2NhbGUoMi40NSkiIGZpbGw9IiNGRkZGRkYiPjxwYXRoIGQ9Ik05LjU4IDE1LjljMC0wLjQgMC4zNC0wLjc0IDAuNzUtMC43NEgyOS4xYzAuNDEgMCAwLjc1IDAuMzMgMC43NSAwLjc1IDAgMC40MS0wLjM0IDAuNzUtMC43NSAwLjc1SDEwLjMzYy0wLjQxIDAtMC43NS0wLjM0LTAuNzUtMC43NVoiIC8+PHBhdGggZD0iTTE3LjkgMTEuNGMwLjMzLTAuMjUgMC44LTAuMTggMS4wNSAwLjE1bDIuOTMgMy45YzAuMjUgMC4zNCAwLjE4IDAuODEtMC4xNSAxLjA2LTAuMzMgMC4yNS0wLjggMC4xOC0xLjA1LTAuMTVsLTIuOTMtMy45MWMtMC4yNS0wLjMzLTAuMTgtMC44IDAuMTUtMS4wNVoiIC8+PHBhdGggZD0iTTEzLjA2IDE1LjIxYzAuMzgtMC4xNSAwLjgyIDAuMDQgMC45NyAwLjQzIDIuMyA1Ljg4IDQuNjIgOS41NyA4LjcgMTIuMTIgMC4zNSAwLjIyIDAuNDYgMC42OCAwLjI0IDEuMDQtMC4yMiAwLjM1LTAuNjggMC40NS0xLjA0IDAuMjMtNC40OC0yLjgtNi45NS02Ljg1LTkuMy0xMi44NS0wLjE1LTAuMzggMC4wNC0wLjgyIDAuNDMtMC45N1oiIC8+PHBhdGggZD0iTTMxLjYgMjIuMDNjLTAuMy0wLjczLTEuMzItMC43Mi0xLjYgMGwtMy42NyA5LjE3Yy0wLjE2IDAuNC0wLjYgMC42LTAuOTkgMC40My0wLjM5LTAuMTYtMC41Ni0wLjYtMC40LTAuOThsMy42Ni05LjE4YzAuOC0yIDMuNjItMS45NiA0LjQgMGwzLjY3IDkuMmMwLjE1IDAuMzYtMC4wMyAwLjgtMC40IDAuOTYtMC40MSAwLjE2LTAuODQtMC4wNC0xLTAuNDJsLTMuNjYtOS4xOFoiIC8+PHBhdGggZD0iTTI2Ljg4IDI2LjYyYzAtMC40MSAwLjM0LTAuNzUgMC43NS0wLjc1aDYuMzRjMC40MSAwIDAuNzUgMC4zNCAwLjc1IDAuNzUgMCAwLjQyLTAuMzQgMC43NS0wLjc1IDAuNzVoLTYuMzRjLTAuNDEgMC0wLjc1LTAuMzMtMC43NS0wLjc1WiIgLz48cGF0aCBkPSJNMjUuNDcgMTUuNjRjMC4xNS0wLjM5IDAuNTgtMC41OCAwLjk3LTAuNDMgMC4zOCAwLjE1IDAuNTcgMC41OSAwLjQyIDAuOTctMS42MSA0LjE0LTMuMyA3LjM2LTUuNjcgOS44OC0yLjM4IDIuNTQtNS40IDQuMzEtOS42MyA1LjY1LTAuNCAwLjEzLTAuODItMC4wOS0wLjk0LTAuNDgtMC4xMy0wLjQgMC4xLTAuODIgMC40OS0wLjk1IDQuMDQtMS4yOCA2LjgzLTIuOTQgOS01LjI1IDIuMTctMi4zIDMuNzYtNS4zMiA1LjM2LTkuNFoiIC8+PC9nPjwvc3ZnPg==
// @homepageURL  https://github.com/Noctyn/bili-trans
// @supportURL   https://github.com/Noctyn/bili-trans/issues
// @updateURL    https://raw.githubusercontent.com/Noctyn/bili-trans/main/bili-trans.user.js
// @downloadURL  https://raw.githubusercontent.com/Noctyn/bili-trans/main/bili-trans.user.js
// @match        https://www.bilibili.com/*
// @match        https://t.bilibili.com/*
// @match        https://space.bilibili.com/*
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addStyle
// @grant        GM_registerMenuCommand
// @grant        unsafeWindow
// @grant        window.onurlchange
// @connect      app.bilibili.com
// @connect      grpc.biliapi.net
// @run-at       document-start
// ==/UserScript==

(() => {
  'use strict';

  // --- src/core/gm.js ---
  /**
   * Tampermonkey GM_* API wrapper with optional test-bridge fallback
   * (`window.__BILI_TRANS_GM_BRIDGE__`) so the compiled userscript runs identically
   * in Tampermonkey and in Patchright E2E verification.
   */
  const pageWindow =
    typeof unsafeWindow !== 'undefined'
      ? unsafeWindow
      : typeof window !== 'undefined'
        ? window
        : globalThis;

  const MEMORY_STORE = new Map();

  function getBridge() {
    return pageWindow && pageWindow.__BILI_TRANS_GM_BRIDGE__ ? pageWindow.__BILI_TRANS_GM_BRIDGE__ : null;
  }

  /**
   * Read persisted setting or cache value.
   * @template T
   * @param {string} key
   * @param {T} defaultValue
   * @returns {T}
   */
  function gmGet(key, defaultValue) {
    const bridge = getBridge();
    if (bridge && typeof bridge.getValue === 'function') {
      const val = bridge.getValue(key);
      return val === undefined ? defaultValue : val;
    }
    if (typeof GM_getValue === 'function') {
      return GM_getValue(key, defaultValue);
    }
    return MEMORY_STORE.has(key) ? MEMORY_STORE.get(key) : defaultValue;
  }

  /**
   * Persist setting or cache value.
   * @param {string} key
   * @param {unknown} value
   */
  function gmSet(key, value) {
    const bridge = getBridge();
    if (bridge && typeof bridge.setValue === 'function') {
      bridge.setValue(key, value);
      return;
    }
    if (typeof GM_setValue === 'function') {
      GM_setValue(key, value);
      return;
    }
    MEMORY_STORE.set(key, value);
  }

  /**
   * Inject CSS stylesheet into the page document.
   * @param {string} css
   */
  function gmAddStyle(css) {
    if (typeof GM_addStyle === 'function') {
      GM_addStyle(css);
      return;
    }
    if (typeof document !== 'undefined') {
      const style = document.createElement('style');
      style.textContent = css;
      (document.head || document.documentElement).appendChild(style);
    }
  }

  /**
   * Register a Tampermonkey menu command.
   * @param {string} title
   * @param {() => void} callback
   */
  function gmRegisterMenu(title, callback) {
    if (typeof GM_registerMenuCommand === 'function') {
      GM_registerMenuCommand(title, callback);
    }
  }

  /**
   * Perform cross-origin HTTP request using GM_xmlhttpRequest or test bridge.
   * Wraps Uint8Array payloads into Blob for universal Tampermonkey compatibility,
   * and forwards dataBase64 to the test bridge.
   * @param {{
   *   method?: string,
   *   url: string,
   *   headers?: Record<string, string>,
   *   data?: string | Uint8Array | ArrayBuffer,
   *   responseType?: 'text' | 'json' | 'arraybuffer',
   *   timeout?: number,
   *   anonymous?: boolean,
   * }} opts
   * @returns {Promise<{ status: number, responseText: string, response: unknown, headers: string }>}
   */
  function gmRequest(opts) {
    const bridge = getBridge();
    if (bridge && typeof bridge.request === 'function') {
      let payload = opts;
      if (opts.data instanceof Uint8Array || opts.data instanceof ArrayBuffer) {
        const bytes = opts.data instanceof Uint8Array ? opts.data : new Uint8Array(opts.data);
        let bin = '';
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        payload = { ...opts, dataBase64: btoa(bin), data: undefined };
      }
      return Promise.resolve(bridge.request(payload)).then((res) => {
        if (opts.responseType === 'arraybuffer' && res && typeof res.responseBase64 === 'string') {
          const bin = atob(res.responseBase64);
          const arr = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
          return { ...res, response: arr.buffer };
        }
        return res;
      });
    }

    return new Promise((resolve, reject) => {
      if (typeof GM_xmlhttpRequest !== 'function') {
        reject(new Error('GM_xmlhttpRequest is unavailable'));
        return;
      }
      let body = opts.data;
      if (body instanceof Uint8Array) {
        const contentType = opts.headers?.['Content-Type'] || 'application/octet-stream';
        body = typeof Blob !== 'undefined' ? new Blob([body], { type: contentType }) : body.buffer;
      } else if (body instanceof ArrayBuffer && typeof Blob !== 'undefined') {
        const contentType = opts.headers?.['Content-Type'] || 'application/octet-stream';
        body = new Blob([body], { type: contentType });
      }
      GM_xmlhttpRequest({
        method: opts.method || 'GET',
        url: opts.url,
        headers: opts.headers || {},
        data: body,
        responseType: opts.responseType || 'text',
        timeout: opts.timeout || 15000,
        anonymous: opts.anonymous !== undefined ? opts.anonymous : true,
        onload(res) {
          resolve({
            status: res.status,
            responseText: res.responseText || '',
            response: res.response,
            headers: res.responseHeaders || '',
          });
        },
        onerror(err) {
          reject(new Error(err?.error || 'GM_xmlhttpRequest network error'));
        },
        ontimeout() {
          reject(new Error('GM_xmlhttpRequest timeout'));
        },
      });
    });
  }
  const DEFAULT_SETTINGS = {
    enabled: true,
    onlyTranslatable: true,
    autoTranslate: false,
    displayMode: 'replace', // 'replace' | 'bilingual'
    targetLocale: 'zh-CN', // 'zh-CN' | 'zh-TW' | 'en-US' | 'ja-JP' | 'ko-KR'
  };

  const SETTINGS_KEY = 'bili_trans_settings_v1';

  /**
   * Load user configuration merged with defaults.
   * @returns {typeof DEFAULT_SETTINGS}
   */
  function getSettings() {
    const saved = gmGet(SETTINGS_KEY, null);
    if (!saved || typeof saved !== 'object') {
      return { ...DEFAULT_SETTINGS };
    }
    return { ...DEFAULT_SETTINGS, ...saved };
  }

  /**
   * Persist partial configuration updates.
   * @param {Partial<typeof DEFAULT_SETTINGS>} partial
   * @returns {typeof DEFAULT_SETTINGS}
   */
  function saveSettings(partial) {
    const next = { ...getSettings(), ...partial };
    gmSet(SETTINGS_KEY, next);
    return next;
  }

  // --- src/core/hydration.js ---
  /**
   * SSR Hydration Gate to prevent mutating Bilibili DOM before Vue 2/3 finishes hydration.
   *
   * Bilibili video pages serve Vue 2 SSR markup (`#app[data-server-rendered="true"]`) and defer
   * loading `video.*.js` (`__INITIAL_STATE__.insertScripts`). Mutating any descendant inside `#app`
   * before `$mount('#app')` finishes triggers a hydration bailout -> `#app` rebuild -> duplicate
   * `BiliHeader` initialization -> 64px blank `#biliMainHeader`.
   */

  function readVueMarker(obj) {
    if (!obj || (typeof obj !== 'object' && typeof obj !== 'function')) return false;
    return Boolean(obj.__vue__ || obj.__vue_app__ || obj.__vueParentComponent);
  }

  /**
   * Check if a DOM node carries a mounted Vue 2 or Vue 3 instance.
   * @param {any} node
   * @returns {boolean}
   */
  function hasVueInstance(node) {
    if (!node) return false;
    if (readVueMarker(node)) return true;
    if (node.wrappedJSObject && readVueMarker(node.wrappedJSObject)) return true;
    return false;
  }

  /**
   * Determine if `host` (or its SSR root `#app`) is still awaiting Vue hydration.
   * @param {Element | null | undefined} host
   * @param {Window | any} [win]
   * @param {Document | any} [doc]
   * @returns {boolean}
   */
  function isHostHydrating(
    host,
    win = pageWindow,
    doc = typeof document !== 'undefined' ? document : null
  ) {
    if (!doc) return false;

    let node = host;
    while (node) {
      if (typeof node.getAttribute === 'function' && node.getAttribute('data-server-rendered') !== null) {
        return true;
      }
      node = node.parentNode || node.host || null;
    }

    const app = typeof doc.getElementById === 'function' ? doc.getElementById('app') : null;
    if (app && typeof app.getAttribute === 'function' && app.getAttribute('data-server-rendered') !== null) {
      return true;
    }

    const state = win?.__INITIAL_STATE__;
    const isDeferredSsr = !!(state && Array.isArray(state.insertScripts) && state.insertScripts.length > 0);
    if (isDeferredSsr && app) {
      if (hasVueInstance(app) || hasVueInstance(app.firstElementChild)) {
        return false;
      }
      node = host;
      while (node) {
        if (hasVueInstance(node)) return false;
        node = node.parentNode || node.host || null;
      }
      return true;
    }

    return false;
  }

  /**
   * Check document-level SSR hydration status.
   * @param {Window | any} [win]
   * @param {Document | any} [doc]
   * @returns {boolean}
   */
  function isDocumentHydrating(
    win = pageWindow,
    doc = typeof document !== 'undefined' ? document : null
  ) {
    if (!doc) return false;
    const app = typeof doc.getElementById === 'function' ? doc.getElementById('app') : null;
    if (app) {
      return isHostHydrating(app, win, doc);
    }
    if (typeof doc.querySelector === 'function' && doc.querySelector('[data-server-rendered]')) {
      return true;
    }
    return false;
  }

  /**
   * Create a lifecycle gate ensuring load + SSR hydration + brief post-hydration settle
   * all complete before any DOM observers or injections run.
   */
  function createHydrationGate({
    win = pageWindow,
    doc = typeof document !== 'undefined' ? document : null,
    postLoadWaitMs = 400,
    settleMs = 600,
    loadFallbackMs = 8000,
    now = () => Date.now(),
  } = {}) {
    let pageLoadStamp = doc && doc.readyState === 'complete' ? 0 : -1;
    let domReadyStamp = doc && doc.readyState && doc.readyState !== 'loading' ? now() : 0;
    let hydratedAt = 0;

    const onLoad = () => {
      if (pageLoadStamp < 0) pageLoadStamp = now();
    };
    const onDomReady = () => {
      if (domReadyStamp === 0) domReadyStamp = now();
    };

    if (pageLoadStamp < 0 && win && typeof win.addEventListener === 'function') {
      win.addEventListener('load', onLoad, { once: true });
    }
    if (domReadyStamp === 0 && doc && typeof doc.addEventListener === 'function') {
      doc.addEventListener('DOMContentLoaded', onDomReady, { once: true });
    }

    function markLoaded(ts = now()) {
      pageLoadStamp = ts;
    }

    function markDomReady(ts = now()) {
      domReadyStamp = ts;
    }

    function resetSettle() {
      hydratedAt = 0;
    }

    function canInject(host = null) {
      if (isDocumentHydrating(win, doc) || (host && isHostHydrating(host, win, doc))) {
        hydratedAt = 0;
        return false;
      }

      const t = now();
      const loadReady =
        pageLoadStamp === 0 ||
        (pageLoadStamp > 0 && t - pageLoadStamp >= postLoadWaitMs) ||
        (domReadyStamp > 0 && t - domReadyStamp >= loadFallbackMs);

      if (!loadReady) {
        hydratedAt = 0;
        return false;
      }

      if (hydratedAt === 0) {
        hydratedAt = t;
        return false;
      }

      return t - hydratedAt >= settleMs;
    }

    function whenReady(callback, pollMs = 200) {
      if (canInject()) {
        callback();
        return () => {};
      }

      let timer = null;
      let done = false;

      const cleanup = () => {
        if (timer !== null) {
          clearInterval(timer);
          timer = null;
        }
        if (win && typeof win.removeEventListener === 'function') {
          win.removeEventListener('load', check);
        }
      };

      const check = () => {
        if (done) return;
        if (canInject()) {
          done = true;
          cleanup();
          callback();
        }
      };

      timer = setInterval(check, pollMs);
      if (win && typeof win.addEventListener === 'function') {
        win.addEventListener('load', check, { once: true });
      }

      return () => {
        done = true;
        cleanup();
      };
    }

    return {
      markLoaded,
      markDomReady,
      resetSettle,
      canInject,
      whenReady,
    };
  }

  // --- src/core/interceptor.js ---
  /**
   * Passive network interceptor (fetch & XMLHttpRequest at document-start)
   * and structured in-memory store for `/x/v2/reply/` responses.
   * Captures `rpid`, `oid`, `type`, `translation_switch`, `emotes`, and `at_name_to_mid`.
   */
  function normCommentText(txt) {
    if (typeof txt !== 'string') return '';
    return txt.replace(/\s+/g, '').slice(0, 32);
  }

  function parseUrlSubject(url) {
    if (typeof url !== 'string') return { type: '', oid: '' };
    const tm = url.match(/[?&]type=(\d+)/);
    const om = url.match(/[?&]oid=(\d+)/);
    return {
      type: tm ? tm[1] : '',
      oid: om ? om[1] : '',
    };
  }

  class PassiveStore {
    constructor() {
      this.replyById = new Map();
      this.replyByMidText = new Map();
      this.replyByMidTime = new Map();
      this.lastSubject = { type: '', oid: '' };
      this.listeners = new Set();
    }

    onUpdate(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }

    _emit(kind) {
      for (const fn of this.listeners) {
        try {
          fn(kind);
        } catch {
          // isolate listener errors
        }
      }
    }

    /**
     * Ingest a `/x/v2/reply/*` JSON payload.
     * @param {Record<string, any>} json
     * @param {string} [sourceUrl]
     * @returns {boolean}
     */
    ingestRepliesPayload(json, sourceUrl = '') {
      const data = json?.data;
      if (!data || typeof data !== 'object') return false;

      const urlSubj = parseUrlSubject(sourceUrl);
      if (urlSubj.type && urlSubj.oid) {
        this.lastSubject = urlSubj;
      }

      let count = 0;

      const visit = (item) => {
        if (!item || typeof item !== 'object') return;
        const rpid = item.rpid_str || (item.rpid ? String(item.rpid) : '');
        const oid = item.oid_str || (item.oid ? String(item.oid) : '') || urlSubj.oid || '';
        const type = item.type !== undefined && item.type !== null ? String(item.type) : (urlSubj.type || '');
        const mid = item.mid ? String(item.mid) : '';
        const message = typeof item.content?.message === 'string' ? item.content.message : '';
        const timeDesc = (item.reply_control?.time_desc || '').trim();
        const translationSwitch = Number(item.reply_control?.translation_switch || 0);
        const emotes =
          item.content?.emote && typeof item.content.emote === 'object'
            ? item.content.emote
            : null;
        const atNameToMid =
          item.content?.at_name_to_mid && typeof item.content.at_name_to_mid === 'object'
            ? item.content.at_name_to_mid
            : null;

        if (rpid) {
          if (type && oid) {
            this.lastSubject = { type, oid };
          }
          const meta = {
            rpid,
            oid,
            type,
            mid,
            message,
            timeDesc,
            translationSwitch,
            emotes,
            atNameToMid,
          };
          this.replyById.set(rpid, meta);
          const normMsg = normCommentText(message);
          if (mid && normMsg) {
            this.replyByMidText.set(`${mid}|${normMsg}`, meta);
          }
          if (mid && timeDesc) {
            this.replyByMidTime.set(`${mid}|${timeDesc}`, meta);
          }
          count++;
        }

        if (Array.isArray(item.replies)) {
          for (const sub of item.replies) visit(sub);
        }
      };

      const lists = [data.replies, data.top_replies, data.hots];
      if (data.top?.upper) lists.push([data.top.upper]);
      if (data.root) lists.push([data.root]);
      for (const list of lists) {
        if (Array.isArray(list)) {
          for (const item of list) visit(item);
        }
      }

      if (count > 0) this._emit('reply');
      return count > 0;
    }

    /**
     * Look up captured reply metadata by rpid or composite fallback keys.
     * @param {{ rpid?: string, mid?: string, text?: string, timeText?: string }} query
     */
    lookupReplyMeta({ rpid, mid, text, timeText }) {
      if (rpid && this.replyById.has(String(rpid))) {
        return this.replyById.get(String(rpid));
      }
      const midStr = mid ? String(mid) : '';
      const normTxt = normCommentText(text);
      if (midStr && normTxt) {
        const k = `${midStr}|${normTxt}`;
        if (this.replyByMidText.has(k)) return this.replyByMidText.get(k);
      }
      const tStr = (timeText || '').trim();
      if (midStr && tStr) {
        const k2 = `${midStr}|${tStr}`;
        if (this.replyByMidTime.has(k2)) return this.replyByMidTime.get(k2);
      }
      return null;
    }

    ingestUrlAndJson(url, json) {
      if (!url || !json || typeof json !== 'object') return;
      if (url.includes('/x/v2/reply/')) {
        this.ingestRepliesPayload(json, url);
      }
    }
  }
  const passiveStore = new PassiveStore();

  let interceptorInstalled = false;

  function shouldInspectUrl(url) {
    return typeof url === 'string' && url.includes('/x/v2/reply/');
  }

  /**
   * Hook fetch and XMLHttpRequest on `pageWindow` at `document-start`.
   */
  function installInterceptor() {
    if (interceptorInstalled || !pageWindow) return;
    interceptorInstalled = true;

    const origFetch = pageWindow.fetch;
    if (typeof origFetch === 'function') {
      pageWindow.fetch = function patchedFetch(input) {
        const url = typeof input === 'string' ? input : input?.url || '';
        const p = origFetch.apply(this, arguments);
        if (shouldInspectUrl(url)) {
          p.then((resp) => {
            if (!resp || typeof resp.clone !== 'function') return;
            resp
              .clone()
              .json()
              .then((json) => passiveStore.ingestUrlAndJson(url, json))
              .catch(() => {});
          }).catch(() => {});
        }
        return p;
      };
    }

    const XHR = pageWindow.XMLHttpRequest;
    if (XHR && XHR.prototype) {
      const origOpen = XHR.prototype.open;
      const origSend = XHR.prototype.send;
      XHR.prototype.open = function patchedOpen(_method, url) {
        this.__biliTransUrl = typeof url === 'string' ? url : String(url || '');
        return origOpen.apply(this, arguments);
      };
      XHR.prototype.send = function patchedSend() {
        const url = this.__biliTransUrl || '';
        if (shouldInspectUrl(url)) {
          this.addEventListener('load', () => {
            try {
              if (this.responseType === '' || this.responseType === 'text') {
                const json = JSON.parse(this.responseText);
                passiveStore.ingestUrlAndJson(url, json);
              } else if (this.responseType === 'json' && this.response) {
                passiveStore.ingestUrlAndJson(url, this.response);
              }
            } catch {
              // ignore non-JSON responses
            }
          });
        }
        return origSend.apply(this, arguments);
      };
    }
  }

  // --- src/ui/styles.js ---
  /**
   * Native Bilibili-aligned CSS styles for the comment translation button and translated text,
   * injected globally and into open ShadowRoots.
   */
  const BILI_TRANS_CSS = `
  /* Action bar button wrapper inside bili-comment-action-buttons-renderer */
  .bili-trans-btn-wrap {
    display: inline-flex;
    align-items: center;
    margin-left: 20px;
    height: 24px;
    gap: 6px;
    flex-shrink: 0;
    vertical-align: middle;
  }

  .bili-trans-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 3px;
    min-width: 24px;
    height: 24px;
    padding: 0 3px;
    margin: 0;
    border: none;
    border-radius: 4px;
    background: transparent;
    color: inherit;
    font-family: inherit;
    font-size: 13px;
    line-height: 18px;
    cursor: pointer;
    user-select: none;
    transition: color 0.15s ease, opacity 0.15s ease;
  }

  .bili-trans-btn-wrap .bili-trans-btn:hover,
  .bili-trans-btn-wrap .bili-trans-btn.is-translated {
    color: var(--theme-color, var(--brand_blue, #00aeec)) !important;
  }

  .bili-trans-btn.is-loading {
    cursor: wait;
    opacity: 0.78;
  }

  .bili-trans-icon {
    display: inline-block;
    flex-shrink: 0;
    vertical-align: middle;
    pointer-events: none;
  }

  @keyframes bili-trans-spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  .bili-trans-icon--spin {
    animation: bili-trans-spin 0.85s linear infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    .bili-trans-icon--spin {
      animation: none;
    }
  }

  .bili-trans-tip {
    font-size: 12px;
    line-height: 18px;
    color: var(--text3, #9499a0);
    white-space: nowrap;
    user-select: none;
  }

  /* Hide original <bili-rich-text> cleanly without touching its Lit-managed shadowRoot */
  .bili-trans-hidden-rt {
    display: none !important;
  }

  /* Translated content container (replace mode matches bili-rich-text inline flow) */
  .bili-trans-content {
    display: inline;
    color: var(--bili-rich-text-color, var(--text1, #18191c));
    font-size: var(--bili-comments-font-size-content, var(--bili-rich-text-font-size, 15px));
    line-height: var(--bili-comments-line-height-content, var(--bili-rich-text-line-height, 24px));
    font-family: var(--bili-font-family, inherit);
    white-space: pre-line;
    word-break: break-word;
    -webkit-font-smoothing: antialiased;
  }

  /* Bilingual mode block */
  .bili-trans-content--bilingual {
    display: block;
    margin-top: 6px;
    padding: 5px 10px;
    border-left: 2px solid var(--theme-color-60, rgba(0, 174, 236, 0.58));
    background: var(--theme-color-10, rgba(0, 174, 236, 0.05));
    border-radius: 0 6px 6px 0;
  }

  .bili-trans-bilingual-tag {
    display: inline-block;
    margin-right: 6px;
    padding: 0 5px;
    border-radius: 3px;
    font-size: 11px;
    line-height: 16px;
    font-weight: 500;
    color: var(--theme-color, var(--brand_blue, #00aeec));
    background: var(--theme-color-10, rgba(0, 174, 236, 0.12));
    vertical-align: 1px;
    user-select: none;
  }

  .bili-trans-emote {
    display: inline-block;
    width: 1.4em;
    height: 1.4em;
    vertical-align: text-bottom;
    margin: 0 1px;
  }

  .bili-trans-link {
    color: var(--theme-color, var(--Lb6, var(--text_link, #008ac5)));
    text-decoration: none;
    background-color: transparent;
    cursor: pointer;
  }

  .bili-trans-link:hover {
    color: var(--theme-color, var(--brand_blue, #00aeec));
  }

  /* Legacy comment list compatibility */
  .reply-item .bili-trans-btn-wrap--legacy,
  .sub-reply-item .bili-trans-btn-wrap--legacy {
    margin-left: 14px;
    height: auto;
    color: var(--text3, #9499a0);
  }

  /* Dark theme adjustments (native Bilibili & Bilibili-Evolved body.dark) */
  html.night-mode .bili-trans-content,
  html[data-theme="dark"] .bili-trans-content,
  html.bili_dark .bili-trans-content,
  :host([dark]) .bili-trans-content,
  :host-context(html.night-mode) .bili-trans-content,
  :host-context(html[data-theme="dark"]) .bili-trans-content,
  :host-context(html.bili_dark) .bili-trans-content {
    color: var(--text1, #e7e9eb);
  }

  :host-context(body.dark) .bili-trans-content {
    color: var(--be-color-text-content, #eee);
  }

  html.night-mode .bili-trans-content--bilingual,
  html[data-theme="dark"] .bili-trans-content--bilingual,
  html.bili_dark .bili-trans-content--bilingual,
  :host([dark]) .bili-trans-content--bilingual,
  :host-context(body.dark) .bili-trans-content--bilingual,
  :host-context(html.night-mode) .bili-trans-content--bilingual,
  :host-context(html[data-theme="dark"]) .bili-trans-content--bilingual,
  :host-context(html.bili_dark) .bili-trans-content--bilingual {
    background: var(--theme-color-10, rgba(0, 174, 236, 0.09));
  }

  html.night-mode .bili-trans-link,
  html[data-theme="dark"] .bili-trans-link,
  html.bili_dark .bili-trans-link,
  :host([dark]) .bili-trans-link,
  :host-context(body.dark) .bili-trans-link,
  :host-context(html.night-mode) .bili-trans-link,
  :host-context(html[data-theme="dark"]) .bili-trans-link,
  :host-context(html.bili_dark) .bili-trans-link {
    color: var(--theme-color, var(--Lb6, #40c5f1));
  }

  @media (prefers-color-scheme: dark) {
    .bili-trans-content {
      color: var(--text1, #e7e9eb);
    }
    .bili-trans-content--bilingual {
      background: rgba(0, 174, 236, 0.09);
    }
  }
  `;

  let globalInjected = false;
  const styledShadows = new WeakSet();
  function injectGlobalStyle() {
    if (globalInjected) return;
    globalInjected = true;
    gmAddStyle(BILI_TRANS_CSS);
  }

  /**
   * Ensure translation CSS is injected inside an open ShadowRoot.
   * @param {ShadowRoot | null | undefined} shadowRoot
   */
  function ensureShadowStyle(shadowRoot) {
    if (!shadowRoot || styledShadows.has(shadowRoot)) return;
    styledShadows.add(shadowRoot);
    try {
      const style = document.createElement('style');
      style.setAttribute('data-bili-trans-style', '1');
      style.textContent = BILI_TRANS_CSS;
      shadowRoot.appendChild(style);
    } catch {
      // ignore closed/read-only shadow roots
    }
  }

  // --- src/core/cache.js ---
  /**
   * Persistent TTL cache, in-flight promise deduplication, and rate-limited request queue.
   */
  const TTL_TRANSLATION = 7 * 24 * 60 * 60 * 1000;

  const CACHE_STORAGE_KEY = 'bili_trans_cache_v1';
  const MAX_PERSISTED_ENTRIES = 800;
  class TtlCache {
    /**
     * @param {{ maxMemory?: number, persist?: boolean }} [opts]
     */
    constructor(opts = {}) {
      this.maxMemory = opts.maxMemory || 1600;
      this.persist = opts.persist !== false;
      this.mem = new Map();
      this.loaded = false;
    }

    _ensureLoaded() {
      if (this.loaded) return;
      this.loaded = true;
      if (!this.persist) return;
      const raw = gmGet(CACHE_STORAGE_KEY, null);
      if (raw && typeof raw === 'object') {
        const now = Date.now();
        for (const [k, entry] of Object.entries(raw)) {
          if (entry && typeof entry === 'object' && entry.exp > now) {
            this.mem.set(k, entry);
          }
        }
      }
    }

    _flush() {
      if (!this.persist) return;
      const now = Date.now();
      const obj = {};
      const entries = [...this.mem.entries()].filter(([, e]) => e.exp > now);
      const slice = entries.slice(-MAX_PERSISTED_ENTRIES);
      for (const [k, e] of slice) {
        obj[k] = e;
      }
      gmSet(CACHE_STORAGE_KEY, obj);
    }

    /**
     * @param {string} key
     * @returns {unknown | undefined}
     */
    get(key) {
      this._ensureLoaded();
      const entry = this.mem.get(key);
      if (!entry) return undefined;
      if (entry.exp <= Date.now()) {
        this.mem.delete(key);
        return undefined;
      }
      // LRU touch
      this.mem.delete(key);
      this.mem.set(key, entry);
      return entry.val;
    }

    /**
     * @param {string} key
     * @param {unknown} val
     * @param {number} ttlMs
     */
    set(key, val, ttlMs) {
      this._ensureLoaded();
      if (this.mem.has(key)) this.mem.delete(key);
      this.mem.set(key, { val, exp: Date.now() + ttlMs });
      while (this.mem.size > this.maxMemory) {
        const firstKey = this.mem.keys().next().value;
        this.mem.delete(firstKey);
      }
      this._flush();
    }

    clear() {
      this.mem.clear();
      this.loaded = true;
      if (this.persist) gmSet(CACHE_STORAGE_KEY, {});
    }
  }
  class RequestQueue {
    /**
     * @param {{ concurrency?: number, intervalMs?: number }} [opts]
     */
    constructor(opts = {}) {
      this.concurrency = opts.concurrency || 3;
      this.intervalMs = opts.intervalMs || 120;
      this.active = 0;
      this.queue = [];
      this.inFlight = new Map();
      this.lastRunAt = 0;
      this.backoffUntil = 0;
    }

    /**
     * Deduplicate identical keys in-flight and schedule within concurrency/rate bounds.
     * @template T
     * @param {string} dedupeKey
     * @param {() => Promise<T>} fn
     * @returns {Promise<T>}
     */
    run(dedupeKey, fn) {
      if (this.inFlight.has(dedupeKey)) {
        return this.inFlight.get(dedupeKey);
      }
      const p = new Promise((resolve, reject) => {
        this.queue.push({ fn, resolve, reject });
        this._drain();
      }).finally(() => {
        this.inFlight.delete(dedupeKey);
      });
      this.inFlight.set(dedupeKey, p);
      return p;
    }

    triggerBackoff(ms) {
      this.backoffUntil = Math.max(this.backoffUntil, Date.now() + ms);
    }

    _drain() {
      if (this.active >= this.concurrency || this.queue.length === 0) return;
      const now = Date.now();
      const waitMs = Math.max(0, this.backoffUntil - now, this.lastRunAt + this.intervalMs - now);
      if (waitMs > 0) {
        setTimeout(() => this._drain(), waitMs);
        return;
      }
      const item = this.queue.shift();
      if (!item) return;
      this.active++;
      this.lastRunAt = Date.now();
      Promise.resolve()
        .then(() => item.fn())
        .then(
          (res) => item.resolve(res),
          (err) => item.reject(err)
        )
        .finally(() => {
          this.active--;
          this._drain();
        });
    }
  }
  const sharedCache = new TtlCache();
  const apiQueue = new RequestQueue({ concurrency: 3, intervalMs: 120 });

  // --- src/core/protobuf.js ---
  /**
   * Minimal pure-JS Protobuf & gRPC wire codec for Bilibili Reply Translate API
   * (`bilibili.main.community.reply.v1.Reply/TranslateReply`).
   * Preserves full 64-bit rpid precision via BigInt -> string conversion.
   */

  const textEncoder = new TextEncoder();
  const textDecoder = new TextDecoder();
  function pbVarint(n) {
    let v = BigInt(n);
    const out = [];
    while (true) {
      const b = Number(v & 0x7fn);
      v >>= 7n;
      if (v > 0n) {
        out.push(b | 0x80);
      } else {
        out.push(b);
        break;
      }
    }
    return new Uint8Array(out);
  }
  function pbConcat(...parts) {
    const total = parts.reduce((acc, p) => acc + p.length, 0);
    const out = new Uint8Array(total);
    let off = 0;
    for (const p of parts) {
      out.set(p, off);
      off += p.length;
    }
    return out;
  }
  function pbBytes(fieldNo, bytes) {
    return pbConcat(pbVarint((fieldNo << 3) | 2), pbVarint(bytes.length), bytes);
  }
  function pbStr(fieldNo, str) {
    return pbBytes(fieldNo, textEncoder.encode(str));
  }
  function pbInt(fieldNo, val) {
    return pbConcat(pbVarint((fieldNo << 3) | 0), pbVarint(val));
  }
  function bytesToBase64(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) {
      bin += String.fromCharCode(bytes[i]);
    }
    return btoa(bin);
  }

  /**
   * Frame a protobuf payload into a gRPC message (5-byte prefix: 0x00 + 4-byte BE length).
   * @param {Uint8Array} payload
   * @returns {Uint8Array}
   */
  function grpcFrame(payload) {
    const framed = new Uint8Array(5 + payload.length);
    framed[0] = 0;
    new DataView(framed.buffer).setUint32(1, payload.length, false);
    framed.set(payload, 5);
    return framed;
  }

  function readVarint(buf, offset) {
    let res = 0n;
    let shift = 0n;
    let i = offset;
    while (i < buf.length) {
      const b = buf[i++];
      res |= BigInt(b & 0x7f) << shift;
      if ((b & 0x80) === 0) return [res, i];
      shift += 7n;
    }
    throw new Error('Truncated varint');
  }

  /**
   * Parse raw protobuf fields into a list of { fieldNo, wireType, value }.
   * @param {Uint8Array} buf
   * @returns {Array<{ fieldNo: number, wireType: number, value: bigint | Uint8Array }>}
   */
  function pbDecodeFields(buf) {
    const fields = [];
    let i = 0;
    while (i < buf.length) {
      const [tag, nextI] = readVarint(buf, i);
      i = nextI;
      const fieldNo = Number(tag >> 3n);
      const wireType = Number(tag & 7n);
      if (wireType === 0) {
        const [val, n] = readVarint(buf, i);
        fields.push({ fieldNo, wireType, value: val });
        i = n;
      } else if (wireType === 1) {
        if (i + 8 > buf.length) break;
        fields.push({ fieldNo, wireType, value: buf.subarray(i, i + 8) });
        i += 8;
      } else if (wireType === 2) {
        const [len, n] = readVarint(buf, i);
        const end = n + Number(len);
        if (end > buf.length) break;
        fields.push({ fieldNo, wireType, value: buf.subarray(n, end) });
        i = end;
      } else if (wireType === 5) {
        if (i + 4 > buf.length) break;
        fields.push({ fieldNo, wireType, value: buf.subarray(i, i + 4) });
        i += 4;
      } else {
        break;
      }
    }
    return fields;
  }

  /**
   * Unwrap a 5-byte framed gRPC response payload.
   * Supports compression flag 0 (raw) and flag 1 (gzip via DecompressionStream).
   * @param {ArrayBuffer | Uint8Array} rawBuffer
   * @returns {Promise<Uint8Array | null>}
   */
  async function unwrapGrpcPayload(rawBuffer) {
    if (!rawBuffer) return null;
    const raw = rawBuffer instanceof Uint8Array ? rawBuffer : new Uint8Array(rawBuffer);
    if (raw.length < 5) return null;
    const compressed = raw[0];
    const msgLen = new DataView(raw.buffer, raw.byteOffset, raw.byteLength).getUint32(1, false);
    if (5 + msgLen > raw.length) return null;
    const payload = raw.subarray(5, 5 + msgLen);
    if (compressed === 0) {
      return payload;
    }
    if (compressed === 1 && typeof DecompressionStream !== 'undefined') {
      const ds = new DecompressionStream('gzip');
      const stream = new Blob([payload]).stream().pipeThrough(ds);
      const ab = await new Response(stream).arrayBuffer();
      return new Uint8Array(ab);
    }
    return null;
  }

  /**
   * Encode `bilibili.main.community.reply.v1.TranslateReplyReq`.
   * Fields:
   *   1: int64 type
   *   2: int64 oid
   *   3: packed repeated int64 rpids
   * @param {{ type: number | string | bigint, oid: number | string | bigint, rpids: Array<number | string | bigint> }} req
   * @returns {Uint8Array}
   */
  function encodeTranslateReplyReq({ type, oid, rpids }) {
    const packedRpids = pbConcat(...rpids.map((id) => pbVarint(BigInt(id))));
    return pbConcat(
      pbInt(1, BigInt(type)),
      pbInt(2, BigInt(oid)),
      pbBytes(3, packedRpids)
    );
  }

  /**
   * Decode `bilibili.main.community.reply.v1.TranslateReplyResp` bytes.
   * Returns Map<rpidStr, { rpid, originalText, translatedText, translationSwitch }>.
   * @param {Uint8Array} msgBytes
   * @returns {Map<string, { rpid: string, originalText: string, translatedText: string, translationSwitch: number }>}
   */
  function decodeTranslateReplyResp(msgBytes) {
    const result = new Map();
    if (!msgBytes || msgBytes.length === 0) return result;

    const topFields = pbDecodeFields(msgBytes);
    for (const tf of topFields) {
      // field 1: map<int64, ReplyInfo> translated_replies
      if (tf.fieldNo !== 1 || tf.wireType !== 2) continue;
      const entryFields = pbDecodeFields(tf.value);
      const keyField = entryFields.find((f) => f.fieldNo === 1 && f.wireType === 0);
      const valField = entryFields.find((f) => f.fieldNo === 2 && f.wireType === 2);
      if (!keyField || !valField) continue;

      const rpid = BigInt.asUintN(64, keyField.value).toString();
      const replyFields = pbDecodeFields(valField.value);

      let originalText = '';
      let translatedText = '';
      let translationSwitch = 0;

      for (const rf of replyFields) {
        if (rf.fieldNo === 12 && rf.wireType === 2) {
          // Content content = 12
          const cf = pbDecodeFields(rf.value);
          const msgF = cf.find((f) => f.fieldNo === 1 && f.wireType === 2);
          if (msgF) originalText = textDecoder.decode(msgF.value);
        } else if (rf.fieldNo === 17 && rf.wireType === 2) {
          // Content translated_content = 17
          const cf = pbDecodeFields(rf.value);
          const msgF = cf.find((f) => f.fieldNo === 1 && f.wireType === 2);
          if (msgF) translatedText = textDecoder.decode(msgF.value);
        } else if (rf.fieldNo === 14 && rf.wireType === 2) {
          // ReplyControl reply_control = 14 -> translation_switch = 37
          const rcf = pbDecodeFields(rf.value);
          const tsF = rcf.find((f) => f.fieldNo === 37 && f.wireType === 0);
          if (tsF) translationSwitch = Number(tsF.value);
        }
      }

      result.set(rpid, {
        rpid,
        originalText,
        translatedText,
        translationSwitch,
      });
    }

    return result;
  }

  // --- src/core/api.js ---
  /**
   * Bilibili Mobile App gRPC Comment Translation API
   * (`bilibili.main.community.reply.v1.Reply/TranslateReply`).
   * Works completely anonymously (no access_key, no Cookie required).
   */

  const APP_UA =
    'Mozilla/5.0 BiliDroid/9.22.0 (bbcallen@gmail.com) os/android model/Pixel 7 mobi_app/android build/9220300 channel/bili innerVer/9220310 osVer/14 network/2';

  const GRPC_ENDPOINTS = [
    'https://app.bilibili.com/bilibili.main.community.reply.v1.Reply/TranslateReply',
    'https://grpc.biliapi.net/bilibili.main.community.reply.v1.Reply/TranslateReply',
  ];

  const BUVID = 'XY1234567890ABCDEF1234567890ABCDEF123';
  const emptySessionCache = new Set();
  const LOCALE_OPTIONS = [
    { value: 'zh-CN', label: '简体中文' },
    { value: 'zh-TW', label: '繁體中文' },
    { value: 'en-US', label: 'English' },
    { value: 'ja-JP', label: '日本語' },
    { value: 'ko-KR', label: '한국어' },
  ];

  /**
   * Parse a locale string like "zh-CN" into { language, region }.
   * @param {string} localeStr
   * @returns {{ language: string, region: string }}
   */
  function parseLocale(localeStr) {
    const raw = String(localeStr || 'zh-CN').trim();
    const m = raw.match(/^([a-zA-Z]{2,3})(?:[-_]([a-zA-Z]{2,4}))?$/);
    if (!m) return { language: 'zh', region: 'CN' };
    const language = m[1].toLowerCase();
    const region = (m[2] || (language === 'zh' ? 'CN' : language === 'ja' ? 'JP' : language === 'ko' ? 'KR' : 'US')).toUpperCase();
    return { language, region };
  }

  /**
   * Build Bilibili gRPC metadata headers for the requested target locale.
   * @param {string} targetLocale
   * @returns {Record<string, string>}
   */
  function buildGrpcHeaders(targetLocale) {
    const { language, region } = parseLocale(targetLocale);
    const metadataBin = new Uint8Array([
      ...pbStr(2, 'android'),
      ...pbInt(4, 9220300),
      ...pbStr(5, 'bili'),
      ...pbStr(6, BUVID),
      ...pbStr(7, 'android'),
    ]);
    const deviceBin = new Uint8Array([
      ...pbInt(1, 1),
      ...pbInt(2, 9220300),
      ...pbStr(3, BUVID),
      ...pbStr(4, 'android'),
      ...pbStr(5, 'android'),
      ...pbStr(7, 'bili'),
      ...pbStr(8, 'Google'),
      ...pbStr(9, 'Pixel 7'),
      ...pbStr(10, '14'),
      ...pbStr(13, '9.22.0'),
    ]);
    const fawkesBin = new Uint8Array([...pbStr(1, 'android'), ...pbStr(2, 'prod')]);
    const networkBin = pbInt(1, 2);
    const localeItem = new Uint8Array([...pbStr(1, language), ...pbStr(3, region)]);
    const localeBin = new Uint8Array([
      ...pbBytes(1, localeItem),
      ...pbBytes(2, localeItem),
    ]);

    return {
      'Content-Type': 'application/grpc',
      'Accept-Encoding': 'identity',
      'User-Agent': APP_UA,
      'x-bili-metadata-bin': bytesToBase64(metadataBin),
      'x-bili-device-bin': bytesToBase64(deviceBin),
      'x-bili-fawkes-req-bin': bytesToBase64(fawkesBin),
      'x-bili-network-bin': bytesToBase64(networkBin),
      'x-bili-locale-bin': bytesToBase64(localeBin),
      'buvid': BUVID,
      'bili-http-engine': 'cronet',
    };
  }

  function parseGrpcStatus(headersStr) {
    if (typeof headersStr !== 'string' || !headersStr) return null;
    const m = headersStr.match(/^grpc-status:\s*(\d+)/im);
    return m ? Number(m[1]) : null;
  }

  /**
   * Translate a batch of comment rpids via `Reply/TranslateReply`.
   * @param {{ type: string | number, oid: string | number, rpids: Array<string | number>, targetLocale?: string }} opts
   * @returns {Promise<Map<string, { status: 'ok' | 'empty' | 'error', translatedText: string, originalText: string, translationSwitch: number }>>}
   */
  async function translateReplies({ type, oid, rpids, targetLocale = 'zh-CN' }) {
    const out = new Map();
    const uniqueIds = [...new Set((rpids || []).map((id) => String(id).trim()).filter((id) => /^\d+$/.test(id)))];
    if (!type || !oid || uniqueIds.length === 0) return out;

    const missing = [];
    for (const rpid of uniqueIds) {
      const cacheKey = `tr:${targetLocale}:${rpid}`;
      const cached = sharedCache.get(cacheKey);
      if (cached && typeof cached === 'object' && cached.status === 'ok' && cached.translatedText) {
        out.set(rpid, cached);
        continue;
      }
      if (emptySessionCache.has(cacheKey)) {
        out.set(rpid, { status: 'empty', translatedText: '', originalText: '', translationSwitch: 2 });
        continue;
      }
      missing.push(rpid);
    }

    if (missing.length === 0) return out;

    const dedupeKey = `grpc:tr:${targetLocale}:${type}:${oid}:${missing.join(',')}`;
    const fetched = await apiQueue.run(dedupeKey, async () => {
      const reqPb = encodeTranslateReplyReq({ type, oid, rpids: missing });
      const body = grpcFrame(reqPb);
      const headers = buildGrpcHeaders(targetLocale);

      let lastErr = null;
      for (const endpoint of GRPC_ENDPOINTS) {
        try {
          const res = await gmRequest({
            method: 'POST',
            url: endpoint,
            headers,
            data: body,
            responseType: 'arraybuffer',
            anonymous: true,
          });

          if (res.status === 412 || res.status === 429) {
            apiQueue.triggerBackoff(10000);
            lastErr = new Error(`HTTP ${res.status}`);
            continue;
          }
          if (res.status < 200 || res.status >= 300) {
            lastErr = new Error(`HTTP ${res.status}`);
            continue;
          }
          const grpcStatus = parseGrpcStatus(res.headers);
          if (grpcStatus !== null && grpcStatus !== 0) {
            lastErr = new Error(`gRPC status ${grpcStatus}`);
            continue;
          }

          const msgBytes = await unwrapGrpcPayload(res.response);
          if (!msgBytes) {
            lastErr = new Error('Empty gRPC payload');
            continue;
          }

          const decoded = decodeTranslateReplyResp(msgBytes);
          return { ok: true, decoded };
        } catch (err) {
          lastErr = err;
        }
      }

      return { ok: false, error: lastErr?.message || 'TranslateReply failed' };
    });

    if (!fetched.ok) {
      for (const rpid of missing) {
        out.set(rpid, { status: 'error', translatedText: '', originalText: '', translationSwitch: 0, message: fetched.error });
      }
      return out;
    }

    for (const rpid of missing) {
      const entry = fetched.decoded.get(rpid);
      const cacheKey = `tr:${targetLocale}:${rpid}`;
      if (entry && entry.translatedText) {
        const val = {
          status: 'ok',
          translatedText: entry.translatedText,
          originalText: entry.originalText,
          translationSwitch: entry.translationSwitch,
        };
        sharedCache.set(cacheKey, val, TTL_TRANSLATION);
        out.set(rpid, val);
      } else {
        emptySessionCache.add(cacheKey);
        out.set(rpid, {
          status: 'empty',
          translatedText: '',
          originalText: entry?.originalText || '',
          translationSwitch: entry?.translationSwitch || 2,
        });
      }
    }

    return out;
  }

  /**
   * Translate a single comment rpid.
   * @param {{ type: string | number, oid: string | number, rpid: string | number, targetLocale?: string }} opts
   */
  async function translateReply({ type, oid, rpid, targetLocale = 'zh-CN' }) {
    const idStr = String(rpid || '').trim();
    if (!idStr) return { status: 'error', translatedText: '', originalText: '', translationSwitch: 0 };
    const map = await translateReplies({ type, oid, rpids: [idStr], targetLocale });
    return map.get(idStr) || { status: 'error', translatedText: '', originalText: '', translationSwitch: 0 };
  }
  function clearTranslationSessionCache() {
    emptySessionCache.clear();
  }

  // --- src/ui/settingsModal.js ---
  /**
   * Shadow-DOM-isolated Settings Modal for Bili Trans.
   * Adapts to Bilibili light/dark theme and uses native Bilibili #00aeec toggle switches.
   */

  const MODAL_HOST_ID = 'bili-trans-settings-modal-host';
  function parseColorLuminance(colorStr) {
    if (typeof colorStr !== 'string') return null;
    const s = colorStr.trim().toLowerCase();
    if (!s || s === 'transparent' || s === 'none' || s === 'inherit' || s === 'initial') {
      return null;
    }

    let r;
    let g;
    let b;
    let a = 1;

    if (s.startsWith('#')) {
      const hex = s.slice(1);
      if (hex.length === 3 || hex.length === 4) {
        r = parseInt(hex[0] + hex[0], 16);
        g = parseInt(hex[1] + hex[1], 16);
        b = parseInt(hex[2] + hex[2], 16);
        if (hex.length === 4) a = parseInt(hex[3] + hex[3], 16) / 255;
      } else if (hex.length === 6 || hex.length === 8) {
        r = parseInt(hex.slice(0, 2), 16);
        g = parseInt(hex.slice(2, 4), 16);
        b = parseInt(hex.slice(4, 6), 16);
        if (hex.length === 8) a = parseInt(hex.slice(6, 8), 16) / 255;
      } else {
        return null;
      }
    } else {
      const m = s.match(
        /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/
      );
      if (!m) return null;
      r = Number(m[1]);
      g = Number(m[2]);
      b = Number(m[3]);
      if (m[4] !== undefined) {
        a = m[4].endsWith('%') ? parseFloat(m[4]) / 100 : Number(m[4]);
      }
    }

    if (![r, g, b, a].every(Number.isFinite) || a <= 0.01) {
      return null;
    }
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  function isBiliDarkTheme() {
    if (typeof document !== 'undefined' && document.body?.classList?.contains('dark')) {
      return true;
    }
    const html = typeof document !== 'undefined' ? document.documentElement : null;
    if (html) {
      if (
        html.classList.contains('night-mode') ||
        html.classList.contains('bili_dark') ||
        html.getAttribute('data-theme') === 'dark'
      ) {
        return true;
      }
      if (html.getAttribute('data-theme') === 'light') {
        return false;
      }

      try {
        const bg1Lum = parseColorLuminance(getComputedStyle(html).getPropertyValue('--bg1'));
        if (bg1Lum !== null) return bg1Lum < 128;
      } catch {
        // ignore
      }
    }

    if (typeof document !== 'undefined') {
      for (const el of [document.body, document.documentElement]) {
        if (!el) continue;
        try {
          const lum = parseColorLuminance(getComputedStyle(el).backgroundColor);
          if (lum !== null) return lum < 128;
        } catch {
          // ignore
        }
      }

      const cm = (document.cookie || '').match(/(?:^|;\s*)theme_style=(dark|light)\b/i);
      if (cm) return cm[1].toLowerCase() === 'dark';
    }

    return Boolean(
      typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches
    );
  }

  const MODAL_CSS = `
  :host {
    all: initial;
    font-family: -apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, Arial, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
  }
  .backdrop {
    --bg: #ffffff;
    --bg-soft: #f6f7f8;
    --bg-card: #fafafa;
    --bg-input: #ffffff;
    --text1: #18191c;
    --text2: #61666d;
    --text3: #9499a0;
    --line: #e3e5e7;
    --border-input: #c9ccd0;
    --brand: #00aeec;
    --brand-hover: #009bd4;
    --switch-off: #cfd3d8;
    position: fixed;
    inset: 0;
    z-index: 2147483640;
    background: rgba(0, 0, 0, 0.56);
    backdrop-filter: blur(3px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
  }
  .backdrop[data-theme="dark"] {
    --bg: #1f2023;
    --bg-soft: #292b2f;
    --bg-card: #25272b;
    --bg-input: #18191c;
    --text1: #e7e9eb;
    --text2: #a2a7ae;
    --text3: #7f848c;
    --line: #34373c;
    --border-input: #42464d;
    --switch-off: #4a4e56;
  }
  .panel {
    width: 440px;
    max-width: 96vw;
    max-height: 90vh;
    overflow-y: auto;
    background: var(--bg);
    color: var(--text1);
    border: 1px solid var(--line);
    border-radius: 12px;
    box-shadow: 0 20px 54px rgba(0, 0, 0, 0.32);
    padding: 18px 22px;
    box-sizing: border-box;
  }
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 14px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--line);
  }
  .title-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .title-icon {
    width: 22px;
    height: 22px;
    flex-shrink: 0;
    border-radius: 5px;
  }
  .title {
    font-size: 15px;
    font-weight: 600;
    margin: 0;
    color: var(--text1);
  }
  .close-btn {
    border: none;
    background: transparent;
    font-size: 20px;
    line-height: 1;
    cursor: pointer;
    color: var(--text2);
    padding: 4px 8px;
    border-radius: 6px;
  }
  .close-btn:hover {
    background: var(--bg-soft);
    color: var(--text1);
  }
  .section {
    margin-bottom: 14px;
  }
  .section-title {
    font-size: 12.5px;
    font-weight: 600;
    color: var(--text2);
    margin: 0 0 8px 0;
  }
  .toggle-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .toggle-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    font-size: 13px;
    color: var(--text1);
    cursor: pointer;
    padding: 8px 12px;
    border-radius: 8px;
    background: var(--bg-soft);
  }
  .toggle-desc {
    display: block;
    font-size: 11.5px;
    color: var(--text3);
    margin-top: 2px;
  }
  .switch {
    position: relative;
    width: 34px;
    height: 19px;
    flex-shrink: 0;
  }
  .switch input {
    opacity: 0;
    width: 0;
    height: 0;
    position: absolute;
  }
  .slider {
    position: absolute;
    inset: 0;
    border-radius: 999px;
    background: var(--switch-off);
    transition: background-color 0.18s ease;
  }
  .slider::before {
    content: "";
    position: absolute;
    left: 2.5px;
    top: 2.5px;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: #ffffff;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
    transition: transform 0.18s ease;
  }
  .switch input:checked + .slider {
    background: var(--brand);
  }
  .switch input:checked + .slider::before {
    transform: translateX(15px);
  }
  .row-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 12px;
    border-radius: 8px;
    background: var(--bg-soft);
    margin-bottom: 8px;
    font-size: 13px;
  }
  select {
    padding: 5px 10px;
    border-radius: 6px;
    border: 1px solid var(--border-input);
    background: var(--bg-input);
    color: var(--text1);
    font-size: 12.5px;
    outline: none;
    cursor: pointer;
  }
  select:focus {
    border-color: var(--brand);
  }
  .btn {
    padding: 6px 12px;
    border-radius: 6px;
    border: 1px solid var(--border-input);
    background: var(--bg-input);
    color: var(--text1);
    font-size: 12.5px;
    cursor: pointer;
    font-weight: 500;
    transition: background-color 0.15s ease, border-color 0.15s ease;
  }
  .btn:hover {
    background: var(--bg-soft);
  }
  .msg-line {
    margin-top: 6px;
    font-size: 12px;
    color: var(--brand);
    min-height: 16px;
  }
  .footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 12px;
    padding-top: 10px;
    border-top: 1px solid var(--line);
    font-size: 12px;
    color: var(--text3);
  }
  `;
  function closeSettingsModal() {
    const host = document.getElementById(MODAL_HOST_ID);
    if (host) host.remove();
  }

  /**
   * Open the Settings Modal.
   * @param {{ onChanged?: () => void }} [opts]
   */
  function openSettingsModal(opts = {}) {
    closeSettingsModal();
    const host = document.createElement('div');
    host.id = MODAL_HOST_ID;
    const shadow = host.attachShadow({ mode: 'open' });

    const style = document.createElement('style');
    style.textContent = MODAL_CSS;
    shadow.appendChild(style);

    const backdrop = document.createElement('div');
    backdrop.className = 'backdrop';
    backdrop.setAttribute('data-theme', isBiliDarkTheme() ? 'dark' : 'light');
    try {
      const themeColor = getComputedStyle(document.documentElement)
        .getPropertyValue('--theme-color')
        .trim();
      if (themeColor) {
        backdrop.style.setProperty('--brand', themeColor);
      }
    } catch {
      // ignore
    }
    const panel = document.createElement('div');
    panel.className = 'panel';
    backdrop.appendChild(panel);
    shadow.appendChild(backdrop);

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeSettingsModal();
    });

    const s = getSettings();

    // Header
    const header = document.createElement('div');
    header.className = 'header';
    const titleWrap = document.createElement('div');
    titleWrap.className = 'title-wrap';
    const svgNs = 'http://www.w3.org/2000/svg';
    const brandIcon = document.createElementNS(svgNs, 'svg');
    brandIcon.setAttribute('viewBox', '0 0 128 128');
    brandIcon.setAttribute('class', 'title-icon');
    brandIcon.setAttribute('aria-hidden', 'true');
    const bgRect = document.createElementNS(svgNs, 'rect');
    bgRect.setAttribute('width', '128');
    bgRect.setAttribute('height', '128');
    bgRect.setAttribute('rx', '28');
    bgRect.setAttribute('fill', '#00AEEC');
    brandIcon.appendChild(bgRect);
    const g = document.createElementNS(svgNs, 'g');
    g.setAttribute('transform', 'translate(10,12) scale(2.45)');
    g.setAttribute('fill', '#FFFFFF');
    const iconPaths = [
      'M9.58 15.9c0-0.4 0.34-0.74 0.75-0.74H29.1c0.41 0 0.75 0.33 0.75 0.75 0 0.41-0.34 0.75-0.75 0.75H10.33c-0.41 0-0.75-0.34-0.75-0.75Z',
      'M17.9 11.4c0.33-0.25 0.8-0.18 1.05 0.15l2.93 3.9c0.25 0.34 0.18 0.81-0.15 1.06-0.33 0.25-0.8 0.18-1.05-0.15l-2.93-3.91c-0.25-0.33-0.18-0.8 0.15-1.05Z',
      'M13.06 15.21c0.38-0.15 0.82 0.04 0.97 0.43 2.3 5.88 4.62 9.57 8.7 12.12 0.35 0.22 0.46 0.68 0.24 1.04-0.22 0.35-0.68 0.45-1.04 0.23-4.48-2.8-6.95-6.85-9.3-12.85-0.15-0.38 0.04-0.82 0.43-0.97Z',
      'M31.6 22.03c-0.3-0.73-1.32-0.72-1.6 0l-3.67 9.17c-0.16 0.4-0.6 0.6-0.99 0.43-0.39-0.16-0.56-0.6-0.4-0.98l3.66-9.18c0.8-2 3.62-1.96 4.4 0l3.67 9.2c0.15 0.36-0.03 0.8-0.4 0.96-0.41 0.16-0.84-0.04-1-0.42l-3.66-9.18Z',
      'M26.88 26.62c0-0.41 0.34-0.75 0.75-0.75h6.34c0.41 0 0.75 0.34 0.75 0.75 0 0.42-0.34 0.75-0.75 0.75h-6.34c-0.41 0-0.75-0.33-0.75-0.75Z',
      'M25.47 15.64c0.15-0.39 0.58-0.58 0.97-0.43 0.38 0.15 0.57 0.59 0.42 0.97-1.61 4.14-3.3 7.36-5.67 9.88-2.38 2.54-5.4 4.31-9.63 5.65-0.4 0.13-0.82-0.09-0.94-0.48-0.13-0.4 0.1-0.82 0.49-0.95 4.04-1.28 6.83-2.94 9-5.25 2.17-2.3 3.76-5.32 5.36-9.4Z',
    ];
    for (const d of iconPaths) {
      const p = document.createElementNS(svgNs, 'path');
      p.setAttribute('d', d);
      g.appendChild(p);
    }
    brandIcon.appendChild(g);

    const title = document.createElement('h3');
    title.className = 'title';
    title.textContent = 'Bili Trans 评论翻译设置';
    titleWrap.append(brandIcon, title);

    const closeBtn = document.createElement('button');
    closeBtn.className = 'close-btn';
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', closeSettingsModal);
    header.append(titleWrap, closeBtn);
    panel.appendChild(header);

    // Toggles section
    const togSec = document.createElement('div');
    togSec.className = 'section';
    const togTitle = document.createElement('div');
    togTitle.className = 'section-title';
    togTitle.textContent = '功能开关';
    const togList = document.createElement('div');
    togList.className = 'toggle-list';

    const toggles = [
      ['enabled', '启用评论翻译', '在视频、动态与专栏评论区显示翻译按钮'],
      ['onlyTranslatable', '仅在可翻译评论显示按钮（APP 原生模式）', '关闭后可对所有评论显示翻译按钮（适合跨语言翻译）'],
      ['autoTranslate', '自动翻译外语评论', '仅对官方标记为可翻译的评论自动请求译文'],
    ];

    for (const [key, labelText, descText] of toggles) {
      const lbl = document.createElement('label');
      lbl.className = 'toggle-item';

      const textWrap = document.createElement('div');
      const mainTxt = document.createElement('span');
      mainTxt.textContent = labelText;
      const descTxt = document.createElement('span');
      descTxt.className = 'toggle-desc';
      descTxt.textContent = descText;
      textWrap.append(mainTxt, descTxt);

      const sw = document.createElement('span');
      sw.className = 'switch';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.setAttribute('data-setting-key', key);
      cb.checked = !!s[key];
      cb.addEventListener('change', () => {
        saveSettings({ [key]: cb.checked });
        if (opts.onChanged) opts.onChanged();
      });
      const slider = document.createElement('span');
      slider.className = 'slider';
      sw.append(cb, slider);

      lbl.append(textWrap, sw);
      togList.appendChild(lbl);
    }
    togSec.append(togTitle, togList);
    panel.appendChild(togSec);

    // Display & Language section
    const optSec = document.createElement('div');
    optSec.className = 'section';
    const optTitle = document.createElement('div');
    optTitle.className = 'section-title';
    optTitle.textContent = '显示与目标语言';

    const modeRow = document.createElement('div');
    modeRow.className = 'row-card';
    const modeLbl = document.createElement('span');
    modeLbl.textContent = '显示模式';
    const modeSel = document.createElement('select');
    modeSel.setAttribute('data-setting-key', 'displayMode');
    for (const [val, txt] of [
      ['replace', '替换原文（APP 同款）'],
      ['bilingual', '双语对照'],
    ]) {
      const o = document.createElement('option');
      o.value = val;
      o.textContent = txt;
      modeSel.appendChild(o);
    }
    modeSel.value = s.displayMode || 'replace';
    modeSel.addEventListener('change', () => {
      saveSettings({ displayMode: modeSel.value });
      if (opts.onChanged) opts.onChanged();
    });
    modeRow.append(modeLbl, modeSel);

    const langRow = document.createElement('div');
    langRow.className = 'row-card';
    const langLbl = document.createElement('span');
    langLbl.textContent = '目标语言';
    const langSel = document.createElement('select');
    langSel.setAttribute('data-setting-key', 'targetLocale');
    for (const opt of LOCALE_OPTIONS) {
      const o = document.createElement('option');
      o.value = opt.value;
      o.textContent = `${opt.label} (${opt.value})`;
      langSel.appendChild(o);
    }
    langSel.value = s.targetLocale || 'zh-CN';
    langSel.addEventListener('change', () => {
      saveSettings({ targetLocale: langSel.value });
      if (opts.onChanged) opts.onChanged();
    });
    langRow.append(langLbl, langSel);

    const msgLine = document.createElement('div');
    msgLine.className = 'msg-line';

    optSec.append(optTitle, modeRow, langRow, msgLine);
    panel.appendChild(optSec);

    // Footer
    const footer = document.createElement('div');
    footer.className = 'footer';
    const cacheBtn = document.createElement('button');
    cacheBtn.className = 'btn';
    cacheBtn.textContent = '清空翻译缓存';
    cacheBtn.addEventListener('click', () => {
      sharedCache.clear();
      clearTranslationSessionCache();
      msgLine.textContent = '已清空本地翻译缓存';
      if (opts.onChanged) opts.onChanged();
    });
    const ver = document.createElement('span');
    ver.textContent = 'Bili Trans v1.0.0（免扫码直连官方接口）';
    footer.append(cacheBtn, ver);
    panel.appendChild(footer);

    (document.body || document.documentElement).appendChild(host);
  }

  // --- src/ui/icons.js ---
  /**
   * Pure DOM SVG icon builders (no innerHTML).
   * The translate icon (`文A`) uses the exact vector paths extracted from Bilibili Android App
   * (`fav_translate.xml`), cropped to `viewBox="8.5 7.2 29.5 29.5"` so the glyph fills its icon box.
   */

  const SVG_NS = 'http://www.w3.org/2000/svg';

  const TRANSLATE_PATHS = [
    'M9.58 15.9c0-0.4 0.34-0.74 0.75-0.74H29.1c0.41 0 0.75 0.33 0.75 0.75 0 0.41-0.34 0.75-0.75 0.75H10.33c-0.41 0-0.75-0.34-0.75-0.75Z',
    'M17.9 11.4c0.33-0.25 0.8-0.18 1.05 0.15l2.93 3.9c0.25 0.34 0.18 0.81-0.15 1.06-0.33 0.25-0.8 0.18-1.05-0.15l-2.93-3.91c-0.25-0.33-0.18-0.8 0.15-1.05Z',
    'M13.06 15.21c0.38-0.15 0.82 0.04 0.97 0.43 2.3 5.88 4.62 9.57 8.7 12.12 0.35 0.22 0.46 0.68 0.24 1.04-0.22 0.35-0.68 0.45-1.04 0.23-4.48-2.8-6.95-6.85-9.3-12.85-0.15-0.38 0.04-0.82 0.43-0.97Z',
    'M31.6 22.03c-0.3-0.73-1.32-0.72-1.6 0l-3.67 9.17c-0.16 0.4-0.6 0.6-0.99 0.43-0.39-0.16-0.56-0.6-0.4-0.98l3.66-9.18c0.8-2 3.62-1.96 4.4 0l3.67 9.2c0.15 0.36-0.03 0.8-0.4 0.96-0.41 0.16-0.84-0.04-1-0.42l-3.66-9.18Z',
    'M26.88 26.62c0-0.41 0.34-0.75 0.75-0.75h6.34c0.41 0 0.75 0.34 0.75 0.75 0 0.42-0.34 0.75-0.75 0.75h-6.34c-0.41 0-0.75-0.33-0.75-0.75Z',
    'M25.47 15.64c0.15-0.39 0.58-0.58 0.97-0.43 0.38 0.15 0.57 0.59 0.42 0.97-1.61 4.14-3.3 7.36-5.67 9.88-2.38 2.54-5.4 4.31-9.63 5.65-0.4 0.13-0.82-0.09-0.94-0.48-0.13-0.4 0.1-0.82 0.49-0.95 4.04-1.28 6.83-2.94 9-5.25 2.17-2.3 3.76-5.32 5.36-9.4Z',
  ];

  const CROP_VIEWBOX = '8.5 7.2 29.5 29.5';

  function createSvgRoot(viewBox, size, cls) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', viewBox);
    svg.setAttribute('width', String(size));
    svg.setAttribute('height', String(size));
    svg.setAttribute('class', cls);
    svg.setAttribute('aria-hidden', 'true');
    return svg;
  }

  /**
   * Official Bilibili App `文A` icon.
   * @param {number} [size]
   * @returns {SVGSVGElement}
   */
  function createTranslateIcon(size = 16) {
    const svg = createSvgRoot(CROP_VIEWBOX, size, 'bili-trans-icon');
    for (const d of TRANSLATE_PATHS) {
      const path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('fill', 'currentColor');
      path.setAttribute('d', d);
      svg.appendChild(path);
    }
    return svg;
  }

  /**
   * Crisp `A文` icon shown when a comment is currently displaying its translation.
   * Balanced in the same cropped viewBox as `createTranslateIcon`.
   * @param {number} [size]
   * @returns {SVGSVGElement}
   */
  function createOriginalIcon(size = 16) {
    const svg = createSvgRoot(CROP_VIEWBOX, size, 'bili-trans-icon bili-trans-icon--active');
    // Upper-left "A"
    const aLeg = document.createElementNS(SVG_NS, 'path');
    aLeg.setAttribute('fill', 'currentColor');
    aLeg.setAttribute(
      'd',
      'M15.4 11.4c-0.32-0.78-1.42-0.78-1.74 0l-4.1 10.2c-0.16 0.41 0.04 0.87 0.45 1.03 0.41 0.16 0.87-0.04 1.03-0.45l3.49-8.68 3.49 8.68c0.16 0.41 0.62 0.61 1.03 0.45 0.41-0.16 0.61-0.62 0.45-1.03l-4.1-10.2Z'
    );
    const aBar = document.createElementNS(SVG_NS, 'path');
    aBar.setAttribute('fill', 'currentColor');
    aBar.setAttribute(
      'd',
      'M10.8 18.6c0-0.44 0.36-0.8 0.8-0.8h5.86c0.44 0 0.8 0.36 0.8 0.8s-0.36 0.8-0.8 0.8h-5.86c-0.44 0-0.8-0.36-0.8-0.8Z'
    );

    // Lower-right "文" (scaled & aligned from official strokes)
    const wGroup = document.createElementNS(SVG_NS, 'g');
    wGroup.setAttribute('transform', 'translate(10.5, 6.8) scale(0.84)');
    for (const idx of [0, 1, 2, 5]) {
      const p = document.createElementNS(SVG_NS, 'path');
      p.setAttribute('fill', 'currentColor');
      p.setAttribute('d', TRANSLATE_PATHS[idx]);
      wGroup.appendChild(p);
    }

    svg.append(aLeg, aBar, wGroup);
    return svg;
  }

  /**
   * Spinning loading indicator icon.
   * @param {number} [size]
   * @returns {SVGSVGElement}
   */
  function createLoadingIcon(size = 14) {
    const svg = createSvgRoot('0 0 24 24', size, 'bili-trans-icon bili-trans-icon--spin');
    const track = document.createElementNS(SVG_NS, 'circle');
    track.setAttribute('cx', '12');
    track.setAttribute('cy', '12');
    track.setAttribute('r', '9');
    track.setAttribute('fill', 'none');
    track.setAttribute('stroke', 'currentColor');
    track.setAttribute('stroke-width', '2.2');
    track.setAttribute('stroke-opacity', '0.25');

    const arc = document.createElementNS(SVG_NS, 'path');
    arc.setAttribute('fill', 'none');
    arc.setAttribute('stroke', 'currentColor');
    arc.setAttribute('stroke-width', '2.2');
    arc.setAttribute('stroke-linecap', 'round');
    arc.setAttribute('d', 'M12 3a9 9 0 0 1 9 9');

    svg.append(track, arc);
    return svg;
  }

  // --- src/ui/richText.js ---
  /**
   * Safe, pure-DOM renderer for translated comment content.
   * Preserves sub-reply `回复 @username :` prefixes, Bilibili `[emote]` images,
   * `@mention` links, and `https?://` links without using `innerHTML`.
   */

  const REPLY_PREFIX_RE = /^(回复\s+@([^\s:：]+)\s*[:：]\s*)/;
  const EMOTE_SPLIT_RE = /(\[[^\[\]\s]{1,24}\])/g;
  const URL_OR_MENTION_RE = /(https?:\/\/[^\s<>"'\u3000]+)|(@[^\s:：@,，。！？!?\n]+)/g;

  function normalizeSafeUrl(rawUrl) {
    if (typeof rawUrl !== 'string') return '';
    const trimmed = rawUrl.trim();
    if (/^(https?:)?\/\//i.test(trimmed)) {
      return trimmed;
    }
    return '';
  }

  /**
   * Extract leading `回复 @username :` prefix metadata from original comment message.
   * @param {string} originalMessage
   * @returns {{ prefix: string, name: string } | null}
   */
  function extractReplyPrefix(originalMessage) {
    if (typeof originalMessage !== 'string' || !originalMessage) return null;
    const m = originalMessage.match(REPLY_PREFIX_RE);
    if (!m) return null;
    return { prefix: m[1], name: m[2] };
  }

  function appendPlainWithLinks(container, text, atNameToMid) {
    if (!text) return;
    let lastIdx = 0;
    URL_OR_MENTION_RE.lastIndex = 0;
    let m;
    while ((m = URL_OR_MENTION_RE.exec(text)) !== null) {
      if (m.index > lastIdx) {
        container.appendChild(document.createTextNode(text.slice(lastIdx, m.index)));
      }
      const urlToken = m[1];
      const mentionToken = m[2];
      if (urlToken) {
        const safeHref = normalizeSafeUrl(urlToken);
        if (safeHref) {
          const a = document.createElement('a');
          a.className = 'bili-trans-link';
          a.href = safeHref;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.textContent = urlToken;
          container.appendChild(a);
        } else {
          container.appendChild(document.createTextNode(urlToken));
        }
      } else if (mentionToken) {
        const uname = mentionToken.slice(1);
        const mid = atNameToMid && atNameToMid[uname];
        if (mid && /^\d+$/.test(String(mid))) {
          const a = document.createElement('a');
          a.className = 'bili-trans-link';
          a.href = `//space.bilibili.com/${mid}`;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.textContent = mentionToken;
          container.appendChild(a);
        } else {
          container.appendChild(document.createTextNode(mentionToken));
        }
      }
      lastIdx = URL_OR_MENTION_RE.lastIndex;
    }
    if (lastIdx < text.length) {
      container.appendChild(document.createTextNode(text.slice(lastIdx)));
    }
  }

  /**
   * Render translated text safely into a DocumentFragment.
   * @param {{
   *   translatedText: string,
   *   originalMessage?: string,
   *   emotesMap?: Record<string, { url?: string, text?: string } | string> | null,
   *   atNameToMid?: Record<string, number | string> | null,
   *   replyPrefixInfo?: { prefix?: string, name?: string, mid?: string } | null,
   * }} opts
   * @returns {DocumentFragment}
   */
  function renderTranslatedContent({
    translatedText,
    originalMessage = '',
    emotesMap = null,
    atNameToMid = null,
    replyPrefixInfo = null,
  }) {
    const frag = document.createDocumentFragment();
    const text = typeof translatedText === 'string' ? translatedText : '';
    if (!text) return frag;

    const mergedAt = { ...(atNameToMid || {}) };
    if (replyPrefixInfo?.name && replyPrefixInfo?.mid) {
      mergedAt[replyPrefixInfo.name] = replyPrefixInfo.mid;
    }

    // Preserve leading "回复 @name :" on sub-replies when TranslateReply omits it
    const prefixFromOrig = extractReplyPrefix(originalMessage);
    const effectivePrefix = prefixFromOrig || (replyPrefixInfo?.prefix ? { prefix: replyPrefixInfo.prefix, name: replyPrefixInfo.name || '' } : null);
    if (effectivePrefix && !/^回复\s+@/.test(text)) {
      const colonMatch = effectivePrefix.prefix.match(/\s*[:：]\s*$/);
      const sep = colonMatch ? colonMatch[0] : ' :';
      const prePart = effectivePrefix.name ? `回复 ` : effectivePrefix.prefix;
      if (effectivePrefix.name) {
        frag.appendChild(document.createTextNode(prePart));
        appendPlainWithLinks(frag, `@${effectivePrefix.name}`, mergedAt);
        frag.appendChild(document.createTextNode(sep));
      } else {
        frag.appendChild(document.createTextNode(effectivePrefix.prefix));
      }
    }

    const parts = text.split(EMOTE_SPLIT_RE);
    for (const part of parts) {
      if (!part) continue;
      const emoteEntry = emotesMap && Object.prototype.hasOwnProperty.call(emotesMap, part) ? emotesMap[part] : null;
      const rawUrl = typeof emoteEntry === 'string' ? emoteEntry : emoteEntry?.url;
      const safeSrc = normalizeSafeUrl(rawUrl);
      if (safeSrc) {
        const img = document.createElement('img');
        img.className = 'bili-trans-emote';
        img.src = safeSrc;
        img.alt = part;
        img.loading = 'lazy';
        frag.appendChild(img);
      } else {
        appendPlainWithLinks(frag, part, mergedAt);
      }
    }

    return frag;
  }

  // --- src/modules/comments.js ---
  /**
   * Comments translation module (`bili-comments` Shadow DOM + legacy `.reply-list`).
   * Adds Bilibili App's `文A` / `A文` translate button next to `#reply` on top-level
   * comments and sub-replies, and swaps/overlays translated content cleanly without
   * mutating Lit-managed internals.
   */

  const observedRoots = new WeakSet();
  const BTN_WRAP_ATTR = 'data-bili-trans-btn-wrap';
  const CONTENT_ATTR = 'data-bili-trans-content';

  function extractMidFromHref(href) {
    if (typeof href !== 'string') return '';
    const m = href.match(/space\.bilibili\.com\/(\d+)/);
    return m ? m[1] : '';
  }

  function getHostSubject(rendererEl) {
    let node = rendererEl;
    while (node) {
      if (node.tagName === 'BILI-COMMENTS') {
        const params = node.getAttribute?.('data-params') || '';
        const parts = params.split(',').map((s) => s.trim());
        if (parts.length >= 2 && /^\d+$/.test(parts[0]) && /^\d+$/.test(parts[1])) {
          return { type: parts[0], oid: parts[1] };
        }
      }
      node = node.parentNode || node.host || null;
    }
    return passiveStore.lastSubject || { type: '', oid: '' };
  }

  function getLitDataMeta(rendererEl) {
    const d = rendererEl?.data || rendererEl?.__data || rendererEl?._data;
    if (!d || typeof d !== 'object') return null;
    return {
      rpid: d.rpid_str || (d.rpid ? String(d.rpid) : ''),
      oid: d.oid_str || (d.oid ? String(d.oid) : ''),
      type: d.type !== undefined && d.type !== null ? String(d.type) : '',
      mid: d.mid ? String(d.mid) : '',
      message: typeof d.content?.message === 'string' ? d.content.message : '',
      timeDesc: (d.reply_control?.time_desc || '').trim(),
      translationSwitch: Number(d.reply_control?.translation_switch || 0),
      emotes: d.content?.emote || null,
      atNameToMid: d.content?.at_name_to_mid || null,
    };
  }

  function extractDomEmotesAndPrefix(richTextEl) {
    const emotes = {};
    let replyPrefixInfo = null;
    const sr = richTextEl?.shadowRoot;
    if (!sr) return { emotes, replyPrefixInfo };

    const imgs = sr.querySelectorAll('img[alt]');
    for (const img of imgs) {
      const alt = img.getAttribute('alt');
      const src = img.getAttribute('src');
      if (alt && src) {
        emotes[alt] = { url: src, text: alt };
      }
    }

    const contents = sr.querySelector('#contents') || sr;
    const fullText = contents.textContent || '';
    const prefixObj = extractReplyPrefix(fullText);
    if (prefixObj) {
      const firstLink = contents.querySelector('a[href*="space.bilibili.com/"]');
      const mid = firstLink ? extractMidFromHref(firstLink.getAttribute('href') || '') : '';
      replyPrefixInfo = { ...prefixObj, mid };
    }

    return { emotes, replyPrefixInfo };
  }

  function extractRendererDomMeta(rendererEl) {
    const sr = rendererEl.shadowRoot;
    if (!sr) return { mid: '', text: '', timeText: '', emotes: {}, replyPrefixInfo: null };

    const userInfo = sr.querySelector('bili-comment-user-info');
    const userNameEl = userInfo?.shadowRoot?.querySelector('#user-name');
    const lightAvatar = userInfo?.querySelector?.('[data-user-profile-id]');
    const mid =
      userNameEl?.getAttribute('data-user-profile-id') ||
      extractMidFromHref(userNameEl?.querySelector('a')?.getAttribute('href') || '') ||
      lightAvatar?.getAttribute('data-user-profile-id') ||
      extractMidFromHref(lightAvatar?.getAttribute('href') || '') ||
      '';

    const richText = sr.querySelector('bili-rich-text');
    let text = '';
    if (richText?.shadowRoot) {
      const contents = richText.shadowRoot.querySelector('#contents');
      text = contents ? contents.textContent || '' : richText.shadowRoot.textContent || '';
    } else if (richText) {
      text = richText.textContent || '';
    }

    const { emotes, replyPrefixInfo } = extractDomEmotesAndPrefix(richText);

    const actions = sr.querySelector('bili-comment-action-buttons-renderer');
    const pubdateEl = actions?.shadowRoot?.querySelector('#pubdate');
    const timeText = pubdateEl ? pubdateEl.textContent.trim() : '';

    return { mid, text, timeText, emotes, replyPrefixInfo };
  }
  function initCommentsModule() {
    let scheduled = false;
    // stateKey (`${locale}:${rpid}`) -> { translatedText, originalText, translationSwitch }
    const shownTranslations = new Map();
    const inFlightKeys = new Set();
    const autoAttemptedKeys = new Set();
    const userCollapsedKeys = new Set();

    function setButtonAppearance(btn, mode) {
      if (btn.dataset.biliTransState === mode && btn.firstChild) {
        return;
      }
      while (btn.firstChild) btn.removeChild(btn.firstChild);
      btn.classList.remove('is-translated', 'is-loading');
      if (mode === 'loading') {
        btn.classList.add('is-loading');
        btn.appendChild(createLoadingIcon(14));
        btn.title = '翻译中...';
        btn.setAttribute('aria-label', '翻译中');
        btn.dataset.biliTransState = 'loading';
      } else if (mode === 'translated') {
        btn.classList.add('is-translated');
        btn.appendChild(createOriginalIcon(16));
        btn.title = '查看原文';
        btn.setAttribute('aria-label', '查看原文');
        btn.dataset.biliTransState = 'translated';
      } else {
        btn.appendChild(createTranslateIcon(16));
        btn.title = '翻译评论';
        btn.setAttribute('aria-label', '翻译评论');
        btn.dataset.biliTransState = 'idle';
      }
    }

    function showTip(wrap, text) {
      let tip = wrap.querySelector('.bili-trans-tip');
      if (!tip) {
        tip = document.createElement('span');
        tip.className = 'bili-trans-tip';
        wrap.appendChild(tip);
      }
      tip.textContent = text;
      clearTimeout(tip.__biliTransTimer);
      tip.__biliTransTimer = setTimeout(() => {
        if (tip.parentNode) tip.remove();
      }, 2600);
    }

    function clearTip(wrap) {
      const tip = wrap?.querySelector('.bili-trans-tip');
      if (tip) {
        clearTimeout(tip.__biliTransTimer);
        tip.remove();
      }
    }

    function restoreShadowContent(rendererEl) {
      const sr = rendererEl.shadowRoot;
      if (!sr) return;
      const richText = sr.querySelector('bili-rich-text');
      if (richText && richText.classList.contains('bili-trans-hidden-rt')) {
        richText.classList.remove('bili-trans-hidden-rt');
      }
      const existing = sr.querySelector(`[${CONTENT_ATTR}]`);
      if (existing) existing.remove();
    }

    function applyTranslationToShadowContent(rendererEl, translation, meta, domMeta, displayMode, locale) {
      const sr = rendererEl.shadowRoot;
      if (!sr) return;
      const richText = sr.querySelector('bili-rich-text');
      if (!richText || !richText.parentNode) return;

      const isBilingual = displayMode === 'bilingual';
      const wantHidden = !isBilingual;
      const renderKey = `${locale}|${displayMode}|${translation.translatedText}`;
      const existing = sr.querySelector(`[${CONTENT_ATTR}]`);
      if (
        existing &&
        existing.dataset.biliTransKey === renderKey &&
        richText.classList.contains('bili-trans-hidden-rt') === wantHidden
      ) {
        return;
      }

      if (existing) existing.remove();

      if (isBilingual) {
        richText.classList.remove('bili-trans-hidden-rt');
      } else {
        richText.classList.add('bili-trans-hidden-rt');
      }

      const container = document.createElement(isBilingual ? 'div' : 'span');
      container.setAttribute(CONTENT_ATTR, '1');
      container.dataset.biliTransKey = renderKey;
      container.className = isBilingual
        ? 'bili-trans-content bili-trans-content--bilingual'
        : 'bili-trans-content';

      if (isBilingual) {
        const tag = document.createElement('span');
        tag.className = 'bili-trans-bilingual-tag';
        tag.textContent = '译文';
        container.appendChild(tag);
      }

      const mergedEmotes = { ...(domMeta.emotes || {}), ...(meta.emotes || {}) };
      const frag = renderTranslatedContent({
        translatedText: translation.translatedText,
        originalMessage: meta.message || domMeta.text || translation.originalText || '',
        emotesMap: mergedEmotes,
        atNameToMid: meta.atNameToMid || null,
        replyPrefixInfo: domMeta.replyPrefixInfo || null,
      });
      container.appendChild(frag);
      richText.insertAdjacentElement('afterend', container);
    }

    async function triggerTranslate({ rpid, type, oid, meta, domMeta, rendererEl, wrap, btn }) {
      const settings = getSettings();
      const locale = settings.targetLocale || 'zh-CN';
      const stateKey = `${locale}:${rpid}`;

      if (shownTranslations.has(stateKey)) {
        shownTranslations.delete(stateKey);
        userCollapsedKeys.add(stateKey);
        restoreShadowContent(rendererEl);
        setButtonAppearance(btn, 'idle');
        return;
      }

      if (inFlightKeys.has(stateKey)) return;
      inFlightKeys.add(stateKey);
      userCollapsedKeys.delete(stateKey);
      clearTip(wrap);
      setButtonAppearance(btn, 'loading');

      try {
        const res = await translateReply({ type, oid, rpid, targetLocale: locale });
        // Guard against Lit element recycling while request was in flight
        if (rendererEl.__biliTransBoundRpid !== rpid) return;

        if (res.status === 'ok' && res.translatedText) {
          shownTranslations.set(stateKey, res);
          const curDisplayMode = getSettings().displayMode;
          applyTranslationToShadowContent(rendererEl, res, meta, domMeta, curDisplayMode, locale);
          setButtonAppearance(btn, 'translated');
        } else if (res.status === 'empty') {
          setButtonAppearance(btn, 'idle');
          showTip(wrap, '暂不支持翻译');
        } else {
          setButtonAppearance(btn, 'idle');
          showTip(wrap, '翻译失败');
        }
      } finally {
        inFlightKeys.delete(stateKey);
      }
    }

    function ensureShadowActionButton(actionsRoot, context) {
      ensureShadowStyle(actionsRoot);
      let wrap = actionsRoot.querySelector(`[${BTN_WRAP_ATTR}]`);
      let btn = wrap ? wrap.querySelector('.bili-trans-btn') : null;

      if (!wrap || !btn) {
        wrap = document.createElement('div');
        wrap.setAttribute(BTN_WRAP_ATTR, '1');
        wrap.className = 'bili-trans-btn-wrap';

        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bili-trans-btn';
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const ctx = wrap.__biliTransCtx;
          if (!ctx) return;
          triggerTranslate({ ...ctx, wrap, btn });
        });

        wrap.appendChild(btn);

        const replyDiv = actionsRoot.querySelector('#reply');
        const moreDiv = actionsRoot.querySelector('#more');
        if (replyDiv) {
          replyDiv.insertAdjacentElement('afterend', wrap);
        } else if (moreDiv) {
          moreDiv.insertAdjacentElement('beforebegin', wrap);
        } else {
          actionsRoot.appendChild(wrap);
        }
      }

      wrap.__biliTransCtx = context;
      return { wrap, btn };
    }

    function removeShadowActionButton(actionsRoot) {
      const wrap = actionsRoot?.querySelector(`[${BTN_WRAP_ATTR}]`);
      if (wrap) wrap.remove();
    }

    function processCommentRenderer(rendererEl) {
      const sr = rendererEl.shadowRoot;
      if (!sr) return;
      observeRoot(sr);

      const actions = sr.querySelector('bili-comment-action-buttons-renderer');
      if (!actions || !actions.shadowRoot) return;
      observeRoot(actions.shadowRoot);

      const settings = getSettings();
      if (!settings.enabled) {
        removeShadowActionButton(actions.shadowRoot);
        restoreShadowContent(rendererEl);
        rendererEl.__biliTransBoundRpid = '';
        return;
      }

      const litMeta = getLitDataMeta(rendererEl);
      const domMeta = extractRendererDomMeta(rendererEl);
      const storedMeta = passiveStore.lookupReplyMeta({
        rpid: litMeta?.rpid || rendererEl.getAttribute('data-id') || '',
        mid: litMeta?.mid || domMeta.mid,
        text: litMeta?.message || domMeta.text,
        timeText: litMeta?.timeDesc || domMeta.timeText,
      });

      const hostSubj = getHostSubject(rendererEl);
      const rpid = litMeta?.rpid || storedMeta?.rpid || rendererEl.getAttribute('data-id') || '';
      const oid = litMeta?.oid || storedMeta?.oid || hostSubj.oid || '';
      const type = litMeta?.type || storedMeta?.type || hostSubj.type || '';
      const translationSwitch =
        litMeta?.translationSwitch || storedMeta?.translationSwitch || 0;

      if (!rpid || !oid || !type) {
        return;
      }

      const meta = {
        rpid,
        oid,
        type,
        mid: litMeta?.mid || storedMeta?.mid || domMeta.mid || '',
        message: litMeta?.message || storedMeta?.message || domMeta.text || '',
        translationSwitch,
        emotes: litMeta?.emotes || storedMeta?.emotes || null,
        atNameToMid: litMeta?.atNameToMid || storedMeta?.atNameToMid || null,
      };

      const locale = settings.targetLocale || 'zh-CN';
      const stateKey = `${locale}:${rpid}`;

      if (rendererEl.__biliTransBoundRpid && rendererEl.__biliTransBoundRpid !== rpid) {
        restoreShadowContent(rendererEl);
        const oldWrap = actions.shadowRoot.querySelector(`[${BTN_WRAP_ATTR}]`);
        clearTip(oldWrap);
      }
      rendererEl.__biliTransBoundRpid = rpid;

      const isOfficialTranslatable = translationSwitch === 2 || translationSwitch === 3;
      const shouldShowButton = !settings.onlyTranslatable || isOfficialTranslatable || shownTranslations.has(stateKey);

      if (!shouldShowButton) {
        removeShadowActionButton(actions.shadowRoot);
        restoreShadowContent(rendererEl);
        return;
      }

      const { wrap, btn } = ensureShadowActionButton(actions.shadowRoot, {
        rpid,
        type,
        oid,
        meta,
        domMeta,
        rendererEl,
      });

      if (inFlightKeys.has(stateKey)) {
        setButtonAppearance(btn, 'loading');
        return;
      }

      if (shownTranslations.has(stateKey)) {
        const tr = shownTranslations.get(stateKey);
        applyTranslationToShadowContent(rendererEl, tr, meta, domMeta, settings.displayMode, locale);
        setButtonAppearance(btn, 'translated');
        return;
      }

      restoreShadowContent(rendererEl);
      setButtonAppearance(btn, 'idle');

      if (
        settings.autoTranslate &&
        translationSwitch === 2 &&
        !autoAttemptedKeys.has(stateKey) &&
        !userCollapsedKeys.has(stateKey)
      ) {
        autoAttemptedKeys.add(stateKey);
        triggerTranslate({ rpid, type, oid, meta, domMeta, rendererEl, wrap, btn });
      }
    }

    function processLegacyItem(item) {
      const settings = getSettings();
      const infoEl = item.querySelector('.reply-info, .sub-reply-info');
      const msgEl = item.querySelector('.reply-content, .sub-reply-content');
      if (!infoEl || !msgEl) return;

      const existingWrap = infoEl.querySelector(`[${BTN_WRAP_ATTR}]`);
      const existingTrans = item.querySelector(`[${CONTENT_ATTR}]`);
      if (!settings.enabled) {
        if (existingWrap) existingWrap.remove();
        if (existingTrans) existingTrans.remove();
        msgEl.classList.remove('bili-trans-hidden-rt');
        return;
      }

      const rpidAttr = item.getAttribute('data-id') || '';
      const timeEl = item.querySelector('.reply-time, .sub-reply-time');
      const userLink = item.querySelector('.user-name, .sub-user-name');
      const mid =
        userLink?.getAttribute('data-user-id') ||
        extractMidFromHref(userLink?.getAttribute('href') || '') ||
        '';
      const storedMeta = passiveStore.lookupReplyMeta({
        rpid: rpidAttr,
        mid,
        text: msgEl.textContent || '',
        timeText: timeEl?.textContent || '',
      });
      const hostSubj = passiveStore.lastSubject || { type: '', oid: '' };
      const rpid = rpidAttr || storedMeta?.rpid || '';
      const type = storedMeta?.type || hostSubj.type || '';
      const oid = storedMeta?.oid || hostSubj.oid || '';
      const ts = storedMeta?.translationSwitch || 0;
      if (!rpid || !type || !oid) return;

      const locale = settings.targetLocale || 'zh-CN';
      const stateKey = `${locale}:${rpid}`;
      const shouldShow = !settings.onlyTranslatable || ts === 2 || ts === 3 || shownTranslations.has(stateKey);
      if (!shouldShow) {
        if (existingWrap) existingWrap.remove();
        if (existingTrans) existingTrans.remove();
        msgEl.classList.remove('bili-trans-hidden-rt');
        return;
      }

      let wrap = existingWrap;
      let btn = wrap?.querySelector('.bili-trans-btn');
      if (!wrap || !btn) {
        wrap = document.createElement('span');
        wrap.setAttribute(BTN_WRAP_ATTR, '1');
        wrap.className = 'bili-trans-btn-wrap bili-trans-btn-wrap--legacy';
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bili-trans-btn';
        btn.addEventListener('click', async (e) => {
          e.preventDefault();
          e.stopPropagation();
          const curLocale = getSettings().targetLocale || 'zh-CN';
          const curKey = `${curLocale}:${rpid}`;
          if (shownTranslations.has(curKey)) {
            shownTranslations.delete(curKey);
            const old = item.querySelector(`[${CONTENT_ATTR}]`);
            if (old) old.remove();
            msgEl.classList.remove('bili-trans-hidden-rt');
            setButtonAppearance(btn, 'idle');
            return;
          }
          setButtonAppearance(btn, 'loading');
          const res = await translateReply({ type, oid, rpid, targetLocale: curLocale });
          if (res.status === 'ok' && res.translatedText) {
            shownTranslations.set(curKey, res);
            refresh();
          } else {
            setButtonAppearance(btn, 'idle');
            showTip(wrap, res.status === 'empty' ? '暂不支持翻译' : '翻译失败');
          }
        });
        wrap.appendChild(btn);
        const replyBtn = infoEl.querySelector('.reply-btn, .sub-reply-btn');
        if (replyBtn) replyBtn.insertAdjacentElement('afterend', wrap);
        else infoEl.appendChild(wrap);
      }

      if (shownTranslations.has(stateKey)) {
        const tr = shownTranslations.get(stateKey);
        const isBilingual = settings.displayMode === 'bilingual';
        const wantHidden = !isBilingual;
        const renderKey = `${locale}|${settings.displayMode}|${tr.translatedText}`;
        let container = item.querySelector(`[${CONTENT_ATTR}]`);
        if (
          !container ||
          container.dataset.biliTransKey !== renderKey ||
          msgEl.classList.contains('bili-trans-hidden-rt') !== wantHidden
        ) {
          if (isBilingual) msgEl.classList.remove('bili-trans-hidden-rt');
          else msgEl.classList.add('bili-trans-hidden-rt');
          if (container) container.remove();
          container = document.createElement(isBilingual ? 'div' : 'span');
          container.setAttribute(CONTENT_ATTR, '1');
          container.dataset.biliTransKey = renderKey;
          container.className = isBilingual
            ? 'bili-trans-content bili-trans-content--bilingual'
            : 'bili-trans-content';
          if (isBilingual) {
            const tag = document.createElement('span');
            tag.className = 'bili-trans-bilingual-tag';
            tag.textContent = '译文';
            container.appendChild(tag);
          }
          container.appendChild(
            renderTranslatedContent({
              translatedText: tr.translatedText,
              originalMessage: storedMeta?.message || msgEl.textContent || '',
              emotesMap: storedMeta?.emotes || null,
              atNameToMid: storedMeta?.atNameToMid || null,
            })
          );
          msgEl.insertAdjacentElement('afterend', container);
        }
        setButtonAppearance(btn, 'translated');
      } else {
        if (existingTrans) existingTrans.remove();
        if (msgEl.classList.contains('bili-trans-hidden-rt')) {
          msgEl.classList.remove('bili-trans-hidden-rt');
        }
        setButtonAppearance(btn, 'idle');
      }
    }

    function scanShadowTree(root) {
      if (!root) return;
      observeRoot(root);

      const hosts = root.querySelectorAll('bili-comments');
      for (const h of hosts) {
        if (h.shadowRoot) {
          ensureShadowStyle(h.shadowRoot);
          scanShadowTree(h.shadowRoot);
        }
      }

      const threads = root.querySelectorAll('bili-comment-thread-renderer');
      for (const t of threads) {
        if (t.shadowRoot) scanShadowTree(t.shadowRoot);
      }

      const repliesBoxes = root.querySelectorAll('bili-comment-replies-renderer');
      for (const rb of repliesBoxes) {
        if (rb.shadowRoot) scanShadowTree(rb.shadowRoot);
      }

      const renderers = root.querySelectorAll('bili-comment-renderer, bili-comment-reply-renderer');
      for (const r of renderers) {
        processCommentRenderer(r);
      }

      const legacyItems = root.querySelectorAll('.reply-item, .sub-reply-item');
      for (const item of legacyItems) {
        processLegacyItem(item);
      }
    }

    function scheduleScan() {
      if (scheduled) return;
      scheduled = true;
      setTimeout(() => {
        scheduled = false;
        scanShadowTree(document);
      }, 120);
    }

    function isSelfNode(node) {
      if (!node || node.nodeType !== 1) return false;
      if (
        node.hasAttribute?.(BTN_WRAP_ATTR) ||
        node.hasAttribute?.(CONTENT_ATTR) ||
        node.hasAttribute?.('data-bili-trans-style') ||
        node.classList?.contains('bili-trans-tip') ||
        node.classList?.contains('bili-trans-icon')
      ) {
        return true;
      }
      return Boolean(node.closest?.(`[${BTN_WRAP_ATTR}], [${CONTENT_ATTR}]`));
    }

    function isSelfMutationOnly(records) {
      if (!Array.isArray(records) || records.length === 0) return false;
      for (const rec of records) {
        const target = rec.target;
        const targetIsSelf = target && target.nodeType === 1 && isSelfNode(target);
        for (const n of rec.addedNodes || []) {
          if (!targetIsSelf && !isSelfNode(n)) return false;
        }
        for (const n of rec.removedNodes || []) {
          if (!targetIsSelf && !isSelfNode(n)) return false;
        }
      }
      return true;
    }

    function observeRoot(root) {
      if (!root || observedRoots.has(root)) return;
      observedRoots.add(root);
      if (typeof ShadowRoot !== 'undefined' && root instanceof ShadowRoot) {
        ensureShadowStyle(root);
      }
      const mo = new MutationObserver((records) => {
        if (isSelfMutationOnly(records)) return;
        scheduleScan();
      });
      mo.observe(root, { childList: true, subtree: true });
    }

    passiveStore.onUpdate((kind) => {
      if (kind === 'reply') scheduleScan();
    });

    function refresh() {
      scanShadowTree(document);
    }

    return { refresh };
  }

  // --- src/main.js ---
  /**
   * Userscript entry point.
   * - Installs fetch/XHR passive interceptor immediately at `document-start` (zero DOM mutation).
   * - Waits via `createHydrationGate` until `load`, Vue SSR hydration, and settle window complete
   *   before bootstrapping styles, DOM observers, and translation UI injection.
   */

  // 1. Hook network at document-start before page scripts make initial API calls
  installInterceptor();

  const docRef = typeof document !== 'undefined' ? document : null;
  const hydrationGate = createHydrationGate({ win: pageWindow, doc: docRef });

  let commentsMod = null;
  let refreshScheduled = false;
  let domBootstrapped = false;

  function refreshAll() {
    if (!domBootstrapped || !commentsMod || isDocumentHydrating(pageWindow, docRef)) return;
    try {
      commentsMod.refresh();
    } catch {
      // keep page resilient
    }
  }

  function scheduleRefresh(delay = 150) {
    if (!domBootstrapped || refreshScheduled) return;
    refreshScheduled = true;
    setTimeout(() => {
      refreshScheduled = false;
      refreshAll();
    }, delay);
  }

  function openSettings() {
    injectGlobalStyle();
    openSettingsModal({
      onChanged: () => {
        refreshAll();
      },
    });
  }

  function installSpaRouteHooks() {
    let lastHrefKey = `${location.pathname}${location.search}`;

    const onRouteMaybeChanged = () => {
      try {
        const nextKey = `${location.pathname}${location.search}`;
        if (nextKey === lastHrefKey) return;
        lastHrefKey = nextKey;
        if (!domBootstrapped) return;
        hydrationGate.resetSettle();
        scheduleRefresh(250);
        setTimeout(() => scheduleRefresh(150), 800);
      } catch {
        // never let script errors propagate into host router
      }
    };

    const wrapHistory = (method) => {
      const orig = pageWindow.history && pageWindow.history[method];
      if (typeof orig !== 'function') return;
      pageWindow.history[method] = function patchedHistory() {
        const res = orig.apply(this, arguments);
        onRouteMaybeChanged();
        return res;
      };
    };
    wrapHistory('pushState');
    wrapHistory('replaceState');
    pageWindow.addEventListener('popstate', onRouteMaybeChanged);
    if (typeof window !== 'undefined' && 'onurlchange' in window) {
      window.addEventListener('urlchange', onRouteMaybeChanged);
    }
  }

  function bootstrapDom() {
    if (domBootstrapped) return;
    domBootstrapped = true;

    injectGlobalStyle();
    commentsMod = initCommentsModule();
    installSpaRouteHooks();

    const rootTarget = document.body || document.documentElement;
    if (rootTarget) {
      const mo = new MutationObserver(() => {
        scheduleRefresh();
      });
      mo.observe(rootTarget, { childList: true, subtree: true });
    }

    refreshAll();
    setTimeout(() => scheduleRefresh(150), 800);
  }

  if (docRef) {
    gmRegisterMenu('打开 Bilibili 评论翻译设置', openSettings);
    try {
      pageWindow.__BILI_TRANS_OPEN_SETTINGS__ = openSettings;
    } catch {
      // ignore read-only window
    }
    hydrationGate.whenReady(bootstrapDom);
  }
})();
