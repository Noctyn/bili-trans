/**
 * Passive network interceptor (fetch & XMLHttpRequest at document-start)
 * and structured in-memory store for `/x/v2/reply/` responses.
 * Captures `rpid`, `oid`, `type`, `translation_switch`, `emotes`, and `at_name_to_mid`.
 */
import { pageWindow } from './gm.js';

export function normCommentText(txt) {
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

export const passiveStore = new PassiveStore();

let interceptorInstalled = false;

function shouldInspectUrl(url) {
  return typeof url === 'string' && url.includes('/x/v2/reply/');
}

/**
 * Hook fetch and XMLHttpRequest on `pageWindow` at `document-start`.
 */
export function installInterceptor() {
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
