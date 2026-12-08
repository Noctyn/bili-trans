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
export function extractReplyPrefix(originalMessage) {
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
export function renderTranslatedContent({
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
