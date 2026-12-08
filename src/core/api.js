/**
 * Bilibili Mobile App gRPC Comment Translation API
 * (`bilibili.main.community.reply.v1.Reply/TranslateReply`).
 * Works completely anonymously (no access_key, no Cookie required).
 */
import { gmRequest } from './gm.js';
import { apiQueue, sharedCache, TTL_TRANSLATION } from './cache.js';
import {
  bytesToBase64,
  decodeTranslateReplyResp,
  encodeTranslateReplyReq,
  grpcFrame,
  pbBytes,
  pbInt,
  pbStr,
  unwrapGrpcPayload,
} from './protobuf.js';

const APP_UA =
  'Mozilla/5.0 BiliDroid/9.22.0 (bbcallen@gmail.com) os/android model/Pixel 7 mobi_app/android build/9220300 channel/bili innerVer/9220310 osVer/14 network/2';

const GRPC_ENDPOINTS = [
  'https://app.bilibili.com/bilibili.main.community.reply.v1.Reply/TranslateReply',
  'https://grpc.biliapi.net/bilibili.main.community.reply.v1.Reply/TranslateReply',
];

const BUVID = 'XY1234567890ABCDEF1234567890ABCDEF123';
const emptySessionCache = new Set();

export const LOCALE_OPTIONS = [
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
export function parseLocale(localeStr) {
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
export function buildGrpcHeaders(targetLocale) {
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
export async function translateReplies({ type, oid, rpids, targetLocale = 'zh-CN' }) {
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
export async function translateReply({ type, oid, rpid, targetLocale = 'zh-CN' }) {
  const idStr = String(rpid || '').trim();
  if (!idStr) return { status: 'error', translatedText: '', originalText: '', translationSwitch: 0 };
  const map = await translateReplies({ type, oid, rpids: [idStr], targetLocale });
  return map.get(idStr) || { status: 'error', translatedText: '', originalText: '', translationSwitch: 0 };
}

export function clearTranslationSessionCache() {
  emptySessionCache.clear();
}
