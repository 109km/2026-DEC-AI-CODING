// Xiaohongshu Mini-Tool Container Platform Bridge (window.xhs.miniTool)
// Compliant with Xiaohongshu Mini-Tool Online Spec:
//   - Storage (§3.7): window.xhs.miniTool.getStorage / setStorage (client 9.46+, buildVersion >= 9460)
//     Note: In XHS builds (__XHS_MINITOOL__), never falls back to localStorage when version is unknown or API fails.
//   - Vibration (§3.13): window.xhs.miniTool.vibrateShort (client 9.50+, buildVersion >= 9500)
//   - Keep Screen On (§3.20): window.xhs.miniTool.setKeepScreenOn (client 9.55+, buildVersion >= 9550)
//   - Safe fallback for standard web builds when __XHS_MINITOOL__ is false.

/* global __XHS_MINITOOL__ */

export const IS_XHS_BUILD = __XHS_MINITOOL__;

const STORAGE_MIN_CLIENT_VERSION = 9460;
const VIBRATE_MIN_CLIENT_VERSION = 9500;
const KEEP_SCREEN_ON_MIN_CLIENT_VERSION = 9550;

let cachedBuildVersion = null;
let buildVersionPromise = null;

function readBuildVersionFromOptions(launchOptions) {
  const miniToolEnv = launchOptions && launchOptions.miniToolEnv;
  return Number(miniToolEnv && miniToolEnv.buildVersion) || 0;
}

export function getClientVersion(buildVersion) {
  return Math.floor((Number(buildVersion) || 0) / 1000);
}

export function isClientVersionAtLeast(buildVersion, minClientVersion) {
  return getClientVersion(buildVersion) >= minClientVersion;
}

export async function getXhsBuildVersion() {
  if (cachedBuildVersion !== null && cachedBuildVersion > 0) {
    return cachedBuildVersion;
  }
  const xhs = typeof window !== 'undefined' ? window.xhs : null;
  const syncVer = readBuildVersionFromOptions(xhs && xhs.launchOptions);
  if (syncVer) {
    cachedBuildVersion = syncVer;
    return syncVer;
  }
  const miniTool = xhs && xhs.miniTool;
  if (!miniTool || typeof miniTool.getLaunchOptions !== 'function') {
    return 0;
  }
  if (!buildVersionPromise) {
    buildVersionPromise = miniTool
      .getLaunchOptions()
      .then((opts) => {
        const ver = readBuildVersionFromOptions(opts);
        if (ver) cachedBuildVersion = ver;
        return ver;
      })
      .catch(() => 0)
      .finally(() => {
        buildVersionPromise = null;
      });
  }
  return buildVersionPromise;
}

// ==================== STORAGE (§3.7) ====================
export async function xhsGetStorage(key) {
  if (!__XHS_MINITOOL__) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  const miniTool = window.xhs && window.xhs.miniTool;
  const buildVersion = await getXhsBuildVersion();
  if (
    !isClientVersionAtLeast(buildVersion, STORAGE_MIN_CLIENT_VERSION) ||
    !miniTool ||
    typeof miniTool.getStorage !== 'function'
  ) {
    return null;
  }
  try {
    const res = await miniTool.getStorage({ key });
    if (!res || res.data === null || typeof res.data !== 'string') return null;
    return JSON.parse(res.data);
  } catch {
    return null;
  }
}

export async function xhsSetStorage(key, value) {
  let serialized;
  try {
    serialized = JSON.stringify(value);
  } catch {
    return false;
  }
  if (typeof serialized !== 'string') return false;

  if (!__XHS_MINITOOL__) {
    try {
      window.localStorage.setItem(key, serialized);
      return true;
    } catch {
      return false;
    }
  }

  const miniTool = window.xhs && window.xhs.miniTool;
  const buildVersion = await getXhsBuildVersion();
  if (
    !isClientVersionAtLeast(buildVersion, STORAGE_MIN_CLIENT_VERSION) ||
    !miniTool ||
    typeof miniTool.setStorage !== 'function'
  ) {
    return false;
  }
  try {
    const res = await miniTool.setStorage({ key, data: serialized });
    return Boolean(res && res.errMsg === 'setStorage:ok');
  } catch {
    return false;
  }
}

// ==================== HAPTIC FEEDBACK (§3.13) ====================
export async function triggerHaptic(intensity = 'light') {
  if (!__XHS_MINITOOL__) {
    try {
      if (navigator.vibrate) {
        navigator.vibrate(intensity === 'heavy' ? 18 : intensity === 'medium' ? 14 : 10);
      }
    } catch {
      // Ignore on unsupported browsers
    }
    return;
  }

  const miniTool = window.xhs && window.xhs.miniTool;
  if (!miniTool || typeof miniTool.vibrateShort !== 'function') return;
  const buildVersion = await getXhsBuildVersion();
  if (!isClientVersionAtLeast(buildVersion, VIBRATE_MIN_CLIENT_VERSION)) return;
  const type = intensity === 'heavy' ? 'heavy' : intensity === 'medium' ? 'medium' : 'light';
  try {
    await miniTool.vibrateShort({ type });
  } catch {
    // Non-blocking on older clients or simulators
  }
}

// ==================== KEEP SCREEN ON (§3.20) ====================
let webWakeLockSentinel = null;

export async function setScreenKeepOn(keepOn) {
  const flag = Boolean(keepOn);

  if (!__XHS_MINITOOL__) {
    if (flag) {
      try {
        if ('wakeLock' in navigator && navigator.wakeLock && typeof navigator.wakeLock.request === 'function') {
          webWakeLockSentinel = await navigator.wakeLock.request('screen');
          if (webWakeLockSentinel && typeof webWakeLockSentinel.addEventListener === 'function') {
            webWakeLockSentinel.addEventListener('release', () => {
              webWakeLockSentinel = null;
            });
          }
        }
      } catch {
        webWakeLockSentinel = null;
      }
    } else {
      try {
        if (webWakeLockSentinel && typeof webWakeLockSentinel.release === 'function') {
          await webWakeLockSentinel.release();
        }
      } catch {
        // Ignore
      }
      webWakeLockSentinel = null;
    }
    return;
  }

  const miniTool = window.xhs && window.xhs.miniTool;
  if (!miniTool || typeof miniTool.setKeepScreenOn !== 'function') return;
  const buildVersion = await getXhsBuildVersion();
  if (!isClientVersionAtLeast(buildVersion, KEEP_SCREEN_ON_MIN_CLIENT_VERSION)) return;
  try {
    await miniTool.setKeepScreenOn({ keepScreenOn: flag });
  } catch {
    // Non-blocking on unsupported clients or simulators
  }
}

// ==================== CHROME 61 FLEX GAP BEHAVIOR DETECTION ====================
export function detectCssCapabilities() {
  if (typeof document === 'undefined' || !document.body) return;
  try {
    const flex = document.createElement('div');
    flex.style.position = 'absolute';
    flex.style.visibility = 'hidden';
    flex.style.display = 'flex';
    flex.style.flexDirection = 'column';
    flex.style.rowGap = '1px';
    flex.appendChild(document.createElement('div'));
    flex.appendChild(document.createElement('div'));
    document.body.appendChild(flex);
    const supported = flex.scrollHeight === 1;
    if (flex.parentNode) flex.parentNode.removeChild(flex);
    if (supported) {
      document.documentElement.classList.add('supports-flex-gap');
    }
  } catch {
    // Keep baseline margin layout
  }
}

// ==================== SAFE VISUAL VIEWPORT HEIGHT (--app-height) ====================
export function bindAppHeightVariable() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const update = () => {
    const h = (window.visualViewport && window.visualViewport.height) || window.innerHeight || 0;
    if (h > 0) {
      document.documentElement.style.setProperty('--app-height', `${Math.round(h)}px`);
    }
  };
  update();
  window.addEventListener('resize', update);
  if (window.visualViewport && typeof window.visualViewport.addEventListener === 'function') {
    window.visualViewport.addEventListener('resize', update);
  }
}
