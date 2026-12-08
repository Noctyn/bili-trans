/**
 * Userscript entry point.
 * - Installs fetch/XHR passive interceptor immediately at `document-start` (zero DOM mutation).
 * - Waits via `createHydrationGate` until `load`, Vue SSR hydration, and settle window complete
 *   before bootstrapping styles, DOM observers, and translation UI injection.
 */
import { gmRegisterMenu, pageWindow } from './core/gm.js';
import { createHydrationGate, isDocumentHydrating } from './core/hydration.js';
import { installInterceptor } from './core/interceptor.js';
import { injectGlobalStyle } from './ui/styles.js';
import { openSettingsModal } from './ui/settingsModal.js';
import { initCommentsModule } from './modules/comments.js';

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
