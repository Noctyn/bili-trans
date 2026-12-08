/**
 * Native Bilibili-aligned CSS styles for the comment translation button and translated text,
 * injected globally and into open ShadowRoots.
 */
import { gmAddStyle } from '../core/gm.js';

export const BILI_TRANS_CSS = `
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

export function injectGlobalStyle() {
  if (globalInjected) return;
  globalInjected = true;
  gmAddStyle(BILI_TRANS_CSS);
}

/**
 * Ensure translation CSS is injected inside an open ShadowRoot.
 * @param {ShadowRoot | null | undefined} shadowRoot
 */
export function ensureShadowStyle(shadowRoot) {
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
