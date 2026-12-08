/**
 * Comments translation module (`bili-comments` Shadow DOM + legacy `.reply-list`).
 * Adds Bilibili App's `文A` / `A文` translate button next to `#reply` on top-level
 * comments and sub-replies, and swaps/overlays translated content cleanly without
 * mutating Lit-managed internals.
 */
import { getSettings } from '../core/gm.js';
import { translateReply } from '../core/api.js';
import { passiveStore } from '../core/interceptor.js';
import { createLoadingIcon, createOriginalIcon, createTranslateIcon } from '../ui/icons.js';
import { extractReplyPrefix, renderTranslatedContent } from '../ui/richText.js';
import { ensureShadowStyle } from '../ui/styles.js';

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

export function initCommentsModule() {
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
