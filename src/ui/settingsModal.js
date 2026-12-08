/**
 * Shadow-DOM-isolated Settings Modal for Bili Trans.
 * Adapts to Bilibili light/dark theme and uses native Bilibili #00aeec toggle switches.
 */
import { getSettings, saveSettings } from '../core/gm.js';
import { sharedCache } from '../core/cache.js';
import { clearTranslationSessionCache, LOCALE_OPTIONS } from '../core/api.js';

const MODAL_HOST_ID = 'bili-trans-settings-modal-host';

export function parseColorLuminance(colorStr) {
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

export function isBiliDarkTheme() {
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

export function closeSettingsModal() {
  const host = document.getElementById(MODAL_HOST_ID);
  if (host) host.remove();
}

/**
 * Open the Settings Modal.
 * @param {{ onChanged?: () => void }} [opts]
 */
export function openSettingsModal(opts = {}) {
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
