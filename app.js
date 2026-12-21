import {
  DEFAULT_MIA_TV,
  HDMI_SOURCES,
  VERIFIED_APPS,
  SamsungTVClient
} from './tv-client.js';
import { getAppBrand } from './app-logos.js';

const STORAGE_KEY = 'mia_tv_remote_v6';
const IDB_NAME = 'mia_tv_eternal_db';
const IDB_STORE = 'state';

function idbOpen() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) return reject(new Error('No IDB'));
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(IDB_STORE)) req.result.createObjectStore(IDB_STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbWrite(value) {
  try {
    const db = await idbOpen();
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(value, 'appState');
  } catch (_) {}
}

async function idbRead() {
  try {
    const db = await idbOpen();
    return await new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get('appState');
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch (_) {
    return null;
  }
}

function hydrateState(parsed) {
  return {
    profiles: Array.isArray(parsed.profiles) && parsed.profiles.length
      ? parsed.profiles.map((p) => {
          const merged = { ...DEFAULT_MIA_TV, ...p };
          if (!merged.transport || merged.transport === 'local') {
            merged.transport = 'auto';
          }
          if (merged.token) merged.pairedForever = true;
          return merged;
        })
      : [{ ...DEFAULT_MIA_TV }],
    activeProfileId: parsed.activeProfileId || DEFAULT_MIA_TV.id,
    textHistory: Array.isArray(parsed.textHistory) ? parsed.textHistory : [],
    prefs: {
      theme: 'light',
      demoMode: false,
      haptics: true,
      sound: false,
      wakeLock: false,
      leftHand: false,
      remoteLayout: 'quick',
      ...(parsed.prefs || {})
    }
  };
}

function loadState() {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ||
      localStorage.getItem('mia_tv_remote_daylight_v5') ||
      localStorage.getItem('mia_tv_remote_daylight_v4') ||
      localStorage.getItem('mia_tv_remote_apple_v2') ||
      localStorage.getItem('mia_tv_remote_state_v1');
    if (raw) return hydrateState(JSON.parse(raw));
  } catch (_) {}
  return hydrateState({});
}

let appState = loadState();
let syncedTvApps = Array.isArray(getActiveProfile().installedApps) ? getActiveProfile().installedApps : [];
let activeInputSource = '';
let activeAppCategory = 'all';
let isEditingApps = false;
let wakeLockSentinel = null;
let sleepTimerInterval = null;
let sleepTimerEndsAt = 0;
let toastTimer = null;
let islandPulseTimer = null;
let islandLiveTimer = null;
let baseMetaText = 'QN75Q60D · 192.168.1.13';
let audioCtx = null;
let deferredInstallPrompt = null;

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(appState)); } catch (_) {}
  idbWrite(appState);
}

if (navigator.storage && navigator.storage.persist) {
  navigator.storage.persist().catch(() => {});
}

function getActiveProfile() {
  return appState.profiles.find((p) => p.id === appState.activeProfileId) || appState.profiles[0];
}

// ── DESKTOP DETECTION & EXTENSION-INSTALLED CHECK ──────────────
function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

function isChromeExtensionInstalled() {
  return (
    document.documentElement.dataset.miaExtInstalled === 'true' ||
    document.documentElement.classList.contains('has-mia-ext')
  );
}

function syncExtensionInstalledUI() {
  const installed = isChromeExtensionInstalled() || Boolean(appState.prefs.pwaInstalled);
  const isDesk = document.documentElement.classList.contains('is-desktop');
  const shouldShowDesktopInstall = isDesk && !installed && !isStandalone();

  const miniBanner = document.getElementById('chromeMiniBanner');
  const settingsChrome = document.getElementById('settingsChromeBlock');
  const desktopInstallCard = document.getElementById('desktopInstallCard');
  const headerInstallBtn = document.getElementById('headerInstallBtn');

  if (miniBanner) miniBanner.classList.toggle('hidden', !shouldShowDesktopInstall);
  if (settingsChrome) settingsChrome.classList.toggle('hidden', !shouldShowDesktopInstall);
  if (desktopInstallCard) desktopInstallCard.classList.toggle('hidden', !shouldShowDesktopInstall);
  if (headerInstallBtn && isDesk && installed) headerInstallBtn.classList.add('hidden');
}

function detectDesktopEnvironment() {
  const ua = navigator.userAgent || '';
  const isMobileUa = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  const finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  const wideEnough = window.innerWidth >= 700;
  const isDesktop = !isMobileUa && (finePointer || wideEnough);

  document.documentElement.classList.toggle('is-desktop', isDesktop);
  syncExtensionInstalledUI();
}
detectDesktopEnvironment();
window.addEventListener('resize', detectDesktopEnvironment);
window.addEventListener('mia-ext-detected', syncExtensionInstalledUI);

// ── TAPTIC + CRYSTAL CLICK ─────────────────────────────────────
function feedbackPulse(strong = false) {
  if (appState.prefs.haptics && navigator.vibrate) {
    navigator.vibrate(strong ? [14, 18, 10] : 9);
  }
  if (appState.prefs.sound) {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(strong ? 520 : 680, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(180, audioCtx.currentTime + 0.028);
      gain.gain.setValueAtTime(0.036, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.03);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.032);
    } catch (_) {}
  }
}

// ── DYNAMIC ISLAND LIVE ACTIVITY & TOAST ───────────────────────
const dynamicIsland = document.getElementById('openConnectSheetBtn');
const headerTvMeta = document.getElementById('headerTvMeta');
const toastEl = document.getElementById('toast');

function pulseIsland(liveText = null) {
  dynamicIsland.classList.add('pulse');
  clearTimeout(islandPulseTimer);
  islandPulseTimer = setTimeout(() => dynamicIsland.classList.remove('pulse'), 420);

  if (liveText && headerTvMeta) {
    headerTvMeta.textContent = liveText;
    clearTimeout(islandLiveTimer);
    islandLiveTimer = setTimeout(() => {
      headerTvMeta.textContent = baseMetaText;
    }, 1700);
  }
}

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('visible');
  pulseIsland(msg);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('visible'), 2000);
}

// ── THEME (MODO DÍA / MODO NOCHE) ──────────────────────────────
const themeToggleBtn = document.getElementById('themeToggleBtn');
const prefNightMode = document.getElementById('prefNightMode');
const themeColorMeta = document.getElementById('themeColorMeta');
const appleStatusBarMeta = document.getElementById('appleStatusBarMeta');

function applyTheme(theme) {
  const isDark = theme === 'dark';
  appState.prefs.theme = isDark ? 'dark' : 'light';
  document.documentElement.dataset.theme = appState.prefs.theme;
  if (themeColorMeta) themeColorMeta.setAttribute('content', isDark ? '#090c12' : '#FFFFFF');
  if (appleStatusBarMeta) appleStatusBarMeta.setAttribute('content', isDark ? 'black-translucent' : 'default');
  if (prefNightMode) prefNightMode.checked = isDark;
  if (themeToggleBtn) {
    themeToggleBtn.setAttribute('aria-label', isDark ? 'Cambiar a modo día' : 'Activar modo noche');
    themeToggleBtn.setAttribute('title', isDark ? 'Cambiar a Modo Día (N)' : 'Activar Modo Noche (N)');
  }
}

function toggleNightMode() {
  const next = appState.prefs.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  saveState();
  feedbackPulse(false);
  showToast(next === 'dark' ? 'Modo Noche activado' : 'Modo Día activado');
}

themeToggleBtn.addEventListener('click', toggleNightMode);
prefNightMode.addEventListener('change', () => {
  const next = prefNightMode.checked ? 'dark' : 'light';
  applyTheme(next);
  saveState();
  feedbackPulse(false);
  showToast(next === 'dark' ? 'Modo Noche activado' : 'Modo Día activado');
});

// ── CHROME EXTENSION DOWNLOAD & GUIDE HANDLERS ─────────────────
const chromeExtSheetBackdrop = document.getElementById('chromeExtSheetBackdrop');

function openChromeGuide() {
  chromeExtSheetBackdrop.classList.remove('hidden');
}
function closeChromeGuide() {
  chromeExtSheetBackdrop.classList.add('hidden');
}
function triggerChromeDownload(showGuideAfter = true) {
  feedbackPulse(true);
  const a = document.createElement('a');
  a.href = './downloads/mia-tv-chrome-extension.zip';
  a.download = 'mia-tv-chrome-extension.zip';
  document.body.appendChild(a);
  a.click();
  a.remove();
  showToast('Descargando extensión para Chrome (.zip)...');
  if (showGuideAfter) {
    setTimeout(openChromeGuide, 350);
  }
}
async function copyChromeExtensionsUrl() {
  try {
    await navigator.clipboard.writeText('chrome://extensions');
    showToast('Copiado: chrome://extensions — pégalo en una pestaña nueva');
  } catch (_) {
    showToast('Escribe chrome://extensions en tu barra de Chrome');
  }
}

document.getElementById('miniInstallChromeBtn')?.addEventListener('click', triggerAppInstall);
document.getElementById('desktopOneClickInstallBtn')?.addEventListener('click', triggerAppInstall);
document.getElementById('settingsOneClickChromeBtn')?.addEventListener('click', triggerAppInstall);
document.getElementById('desktopDownloadExtBtn')?.addEventListener('click', () => {
  feedbackPulse(true);
  showToast('Descargando extensión v2.2 (.zip)...');
});
document.getElementById('settingsDownloadExtBtn')?.addEventListener('click', () => {
  feedbackPulse(true);
  showToast('Descargando extensión v2.2 (.zip)...');
  setTimeout(openChromeGuide, 400);
});
document.getElementById('settingsExtGuideBtn')?.addEventListener('click', openChromeGuide);
document.getElementById('companionGuideBtn')?.addEventListener('click', openChromeGuide);
document.getElementById('closeChromeSheetBtn')?.addEventListener('click', closeChromeGuide);
document.getElementById('copyChromeUrlBtn')?.addEventListener('click', copyChromeExtensionsUrl);
chromeExtSheetBackdrop?.addEventListener('click', (e) => {
  if (e.target === chromeExtSheetBackdrop) closeChromeGuide();
});

// ── TV CLIENT ──────────────────────────────────────────────────
const tvClient = new SamsungTVClient({
  onStateChange(state, error) {
    renderConnectionState(state, error);
  },
  onToken(newToken) {
    const profile = getActiveProfile();
    if (newToken && newToken !== 'PAIRED') profile.token = newToken;
    profile.pairedForever = true;
    saveState();
    renderSettingsForm();
    showToast('Vínculo eterno guardado — ya no pedirá permiso nunca más');
  },
  onSmartThingsDevice(deviceId, label) {
    const profile = getActiveProfile();
    profile.smartThingsDeviceId = deviceId;
    saveState();
    renderSettingsForm();
    showToast(`SmartThings vinculado: ${label || 'mía TV'}`);
  },
  onInstalledApps(apps, silent = false) {
    syncedTvApps = Array.isArray(apps) ? apps : [];
    const profile = getActiveProfile();
    profile.installedApps = syncedTvApps;
    saveState();
    renderAppsRibbon();
    renderAppsGrid();
    if (!silent) showToast(`${syncedTvApps.length} apps instaladas sincronizadas`);
  },
  onInputSources(sourcesMap, currentActive = '') {
    const profile = getActiveProfile();
    if (Array.isArray(sourcesMap) && sourcesMap.length) {
      profile.hdmiSources = sourcesMap;
      saveState();
    }
    if (currentActive) activeInputSource = currentActive;
    renderHdmiStrip();
  },
  onLog(_entry, allLogs) {
    renderLogs(allLogs);
  }
});

// ── DOM REFS ───────────────────────────────────────────────────
const statusDot = document.getElementById('statusDot');
const headerTvName = document.getElementById('headerTvName');
const quickConnectBtn = document.getElementById('quickConnectBtn');
const contextBanner = document.getElementById('contextBanner');
const bannerIcon = document.getElementById('bannerIcon');
const bannerText = document.getElementById('bannerText');
const bannerActionBtn = document.getElementById('bannerActionBtn');

const connectSheetBackdrop = document.getElementById('connectSheetBackdrop');
const sheetTitle = document.getElementById('sheetTitle');
const sheetSubtitle = document.getElementById('sheetSubtitle');
const sheetStateLabel = document.getElementById('sheetStateLabel');
const sheetStateDetail = document.getElementById('sheetStateDetail');
const sheetCertBtn = document.getElementById('sheetCertBtn');
const sheetConnectBtn = document.getElementById('sheetConnectBtn');
const sheetDemoBtn = document.getElementById('sheetDemoBtn');

const installBanner = document.getElementById('installBanner');
const installStatusText = document.getElementById('installStatusText');
const installSheetBackdrop = document.getElementById('installSheetBackdrop');

const trustCertLink = document.getElementById('trustCertLink');
const rockerGrid = document.getElementById('rockerGrid');
const hdmiStrip = document.getElementById('hdmiStrip');
const appsRibbon = document.getElementById('appsRibbon');
const appsGrid = document.getElementById('appsGrid');
const appsSubtitle = document.getElementById('appsSubtitle');
const appSearchInput = document.getElementById('appSearchInput');
const logConsole = document.getElementById('logConsole');
const viewsContainer = document.getElementById('viewsContainer');

// ── PWA / ANDROID WEBAPK INSTALL HANDLER ───────────────────────
function updateInstallUI() {
  const deskLabel = document.getElementById('desktopInstallBtnLabel');
  if (isStandalone()) {
    installBanner.classList.add('hidden');
    installStatusText.textContent = 'Ya estás usando mía TV instalada como App nativa.';
    const btn = document.getElementById('settingsInstallBtn');
    if (btn) btn.textContent = 'App ya instalada ✓';
    const hdrBtn = document.getElementById('headerInstallBtn');
    if (hdrBtn) hdrBtn.classList.add('hidden');
    if (deskLabel) deskLabel.textContent = 'Ya instalado en Chrome ✓';
  } else if (deferredInstallPrompt) {
    if (!document.documentElement.classList.contains('is-desktop')) {
      installBanner.classList.remove('hidden');
    }
    installStatusText.textContent = 'Lista para instalar en 1 clic como App nativa en Chrome.';
    if (deskLabel) deskLabel.textContent = 'Instalar en Chrome ahora (1 clic)';
  }
  syncExtensionInstalledUI();
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  updateInstallUI();
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  appState.prefs.pwaInstalled = true;
  saveState();
  installBanner.classList.add('hidden');
  showToast('¡mía TV instalada en tu dispositivo!');
  updateInstallUI();
});

async function triggerAppInstall() {
  feedbackPulse(true);
  if (isStandalone()) {
    showToast('La app ya está instalada en tu dispositivo');
    return;
  }
  if (deferredInstallPrompt) {
    try {
      await deferredInstallPrompt.prompt();
      const { outcome } = await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      installBanner.classList.add('hidden');
      if (outcome === 'accepted') {
        appState.prefs.pwaInstalled = true;
        saveState();
        showToast('Instalando mía TV en Chrome...');
        updateInstallUI();
      }
    } catch (_) {
      deferredInstallPrompt = null;
      installSheetBackdrop.classList.remove('hidden');
    }
    return;
  }

  // Si Chrome no entregó beforeinstallprompt (por ejemplo, si ya fue instalada antes o bloqueada por cooldown),
  // mostramos la guía directa en el panel lateral en PC y el sheet en móvil.
  const deskHint = document.getElementById('desktopInstallHint');
  if (document.documentElement.classList.contains('is-desktop') && deskHint) {
    deskHint.classList.remove('hidden');
    showToast('Usa el ícono Instalar (⊕) en la barra de Chrome arriba a la derecha');
  } else {
    installSheetBackdrop.classList.remove('hidden');
  }
}

document.getElementById('installBannerBtn').addEventListener('click', triggerAppInstall);
document.getElementById('headerInstallBtn').addEventListener('click', triggerAppInstall);
document.getElementById('settingsInstallBtn').addEventListener('click', triggerAppInstall);
document.getElementById('sheetInstallAppBtn').addEventListener('click', () => {
  closeConnectSheet();
  triggerAppInstall();
});
document.getElementById('dismissInstallBtn').addEventListener('click', () => {
  installBanner.classList.add('hidden');
});
document.getElementById('closeInstallSheetBtn').addEventListener('click', () => {
  installSheetBackdrop.classList.add('hidden');
});
document.getElementById('confirmInstallSheetBtn').addEventListener('click', () => {
  installSheetBackdrop.classList.add('hidden');
});
installSheetBackdrop.addEventListener('click', (e) => {
  if (e.target === installSheetBackdrop) installSheetBackdrop.classList.add('hidden');
});

// ── CONNECTION STATE RENDER ────────────────────────────────────
function renderConnectionState(state, error) {
  const profile = getActiveProfile();
  const certUrl = tvClient.getCertUrl();
  const isCloud = profile.transport === 'smartthings';
  const hasWake = Boolean((profile.smartThingsPat || '').trim());

  headerTvName.textContent = profile.name;
  sheetTitle.textContent = profile.name;
  sheetSubtitle.textContent = isCloud
    ? `${profile.model} · SmartThings Cloud`
    : `${profile.model} · ${profile.ip} (${profile.pairedForever ? 'Vínculo eterno ✓' : '1ra conexión'})`;
  sheetCertBtn.href = certUrl;
  trustCertLink.href = certUrl;

  const pairTitle = document.getElementById('eternalPairTitle');
  const pairSub = document.getElementById('eternalPairSub');
  if (pairTitle && pairSub) {
    if (profile.pairedForever) {
      pairTitle.textContent = 'Vínculo Wi-Fi eterno activo ✓';
      pairSub.textContent = 'Token guardado permanentemente. Reconecta automáticamente apenas enciende el TV.';
    } else {
      pairTitle.textContent = 'Vinculación única Wi-Fi (:8002)';
      pairSub.textContent = 'Empareja 1 sola vez con el TV encendido; luego reconecta solo eternamente.';
    }
  }

  statusDot.className = `status-dot ${state}`;
  quickConnectBtn.classList.toggle('is-connected', state === 'connected' || state === 'demo');
  dynamicIsland.classList.toggle('active-signal', state === 'connected' || state === 'demo' || state === 'pairing' || state === 'waking');

  const metaByState = {
    disconnected: isCloud ? 'Cloud · Toca para conectar' : `${profile.ip} · Listo`,
    connecting: isCloud ? 'Conectando Cloud...' : `Buscando a ${profile.name}...`,
    pairing: `Acepta "Permitir" en ${profile.name}`,
    connected: tvClient.activeChannel === 'cloud' ? 'Conectado · SmartThings Cloud' : 'Conectado · Vínculo eterno',
    standby: hasWake ? 'TV apagado · Toca 🔴 para encender' : 'TV apagado · Reconexión automática',
    waking: 'Encendiendo mía TV...',
    demo: 'Modo Demo · Simulación',
    error: isCloud ? 'Revisar SmartThings' : 'Enciende TV o vincula 1 vez'
  };
  baseMetaText = metaByState[state] || profile.ip;
  headerTvMeta.textContent = baseMetaText;

  const sheetLabels = {
    disconnected: ['Listo para vincular (1 sola vez)', 'Con mía TV encendido, confía 1 vez en :8002 y pulsa Conectar. Luego quedará vinculado eternamente.'],
    connecting: ['Conectando...', isCloud ? 'Conectando con SmartThings Cloud...' : `Buscando mía TV en ${profile.ip}:${profile.port}...`],
    pairing: ['Autoriza 1 sola vez en el TV', `Selecciona "Permitir" en la pantalla de ${profile.name}. El token se guardará para siempre.`],
    connected: ['Conectado (Vínculo Eterno)', tvClient.activeChannel === 'cloud' ? 'Control activo vía SmartThings Cloud.' : `Control directo, apps WSS+REST y HDMI activos con ${profile.name}.`],
    standby: [
      'mía TV está apagado (Standby)',
      hasWake
        ? 'Tu vínculo está activo. Pulsa el botón rojo 🔴 para encender mía TV ahora; luego pasará solo a Wi-Fi local.'
        : 'Tu vínculo Wi-Fi está guardado y reconectará solo apenas encienda el TV. Para encenderlo desde apagado y cambiar HDMI directo, agrega tu token SmartThings 1 sola vez en Ajustes.'
    ],
    waking: ['Despertando mía TV...', 'Se envió la orden de encendido por SmartThings. Reconectando automáticamente al Wi-Fi local...'],
    demo: ['Modo Demo activo', 'Todos los botones, apps rápidas, HDMI y gestos se simulan localmente.'],
    error: ['Conexión pendiente', error?.message || 'No se pudo conectar al televisor.']
  };
  const [stTitle, stDesc] = sheetLabels[state] || sheetLabels.disconnected;
  sheetStateLabel.textContent = stTitle;
  sheetStateDetail.textContent = stDesc;
  sheetDemoBtn.textContent = appState.prefs.demoMode ? 'Desactivar Modo Demo' : 'Activar Modo Demo (probar sin TV)';

  contextBanner.classList.remove('hidden', 'warn', 'danger');
  if (state === 'pairing') {
    contextBanner.classList.add('warn');
    bannerIcon.textContent = '📺';
    bannerText.textContent = `Pulsa "Permitir" en la pantalla de ${profile.name} (solo 1 vez).`;
    bannerActionBtn.textContent = 'Guía';
    bannerActionBtn.onclick = () => openConnectSheet();
  } else if (state === 'waking') {
    bannerIcon.textContent = '⚡';
    bannerText.textContent = 'Encendiendo mía TV y reconectando a Wi-Fi...';
    bannerActionBtn.textContent = 'Estado';
    bannerActionBtn.onclick = () => openConnectSheet();
  } else if (state === 'standby' && !hasWake) {
    bannerIcon.textContent = '🌙';
    bannerText.textContent = 'TV apagado · Activa SmartThings 1 vez para encenderlo con 🔴.';
    bannerActionBtn.textContent = 'Activar';
    bannerActionBtn.onclick = () => switchTab('settings', 3);
  } else if (state === 'error' && error?.code === 'cert_or_standby') {
    contextBanner.classList.add('warn');
    bannerIcon.textContent = '⚡';
    bannerText.textContent = 'Enciende mía TV para vincular 1 vez o activa SmartThings.';
    bannerActionBtn.textContent = 'Configurar';
    bannerActionBtn.onclick = () => switchTab('settings', 3);
  } else if (state === 'error') {
    contextBanner.classList.add('danger');
    bannerIcon.textContent = '⚠️';
    bannerText.textContent = error?.message || 'Sin conexión con mía TV.';
    bannerActionBtn.textContent = 'Ajustes';
    bannerActionBtn.onclick = () => switchTab('settings', 3);
  } else if (state === 'demo') {
    bannerIcon.textContent = '✦';
    bannerText.textContent = 'Modo Demo activo — simulando mía TV.';
    bannerActionBtn.textContent = 'Conectar';
    bannerActionBtn.onclick = () => {
      appState.prefs.demoMode = false;
      saveState();
      syncPrefsUI();
      tvClient.setDemoMode(false);
      tvClient.connect();
    };
  } else {
    contextBanner.classList.add('hidden');
  }
}

// ── FLOATING TAB BAR (4 TABS) ──────────────────────────────────
const tabItems = document.querySelectorAll('.tab-item');
const views = document.querySelectorAll('.view');
const tabGlider = document.getElementById('tabGlider');

function switchTab(target, indexOverride = null) {
  let activeIdx = indexOverride;
  tabItems.forEach((btn, idx) => {
    const isMatch = btn.dataset.target === target;
    btn.classList.toggle('active', isMatch);
    if (isMatch && activeIdx === null) activeIdx = idx;
  });
  views.forEach((v) => v.classList.toggle('active', v.dataset.view === target));
  if (tabGlider && activeIdx !== null) {
    tabGlider.style.transform = `translateX(${activeIdx * 100}%)`;
  }
  if (viewsContainer) viewsContainer.scrollTop = 0;
  feedbackPulse(false);
}

tabItems.forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.target, Number(btn.dataset.index)));
});

// ── REMOTE LAYOUT SWITCHER: CONTROL RÁPIDO vs CONTROL COMPLETO ─
const layoutBtns = document.querySelectorAll('[data-remote-layout]');
const layoutGlider = document.getElementById('layoutGlider');
const fullOnlyBlocks = document.querySelectorAll('[data-full-only]');

function applyRemoteLayout(layout) {
  const isFull = layout === 'full';
  appState.prefs.remoteLayout = isFull ? 'full' : 'quick';
  layoutBtns.forEach((b) => b.classList.toggle('active', b.dataset.remoteLayout === appState.prefs.remoteLayout));
  if (layoutGlider) layoutGlider.style.transform = `translateX(${isFull ? 100 : 0}%)`;
  fullOnlyBlocks.forEach((el) => el.classList.toggle('hidden', !isFull));
}

layoutBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    applyRemoteLayout(btn.dataset.remoteLayout);
    saveState();
    feedbackPulse(false);
  });
});

// ── HDMI INPUT SWITCHER (SIEMPRE CON NOMBRES REALES DEL TV) ────
function getRealHdmiSources() {
  const profile = getActiveProfile();
  if (Array.isArray(profile.hdmiSources) && profile.hdmiSources.length) {
    return profile.hdmiSources;
  }
  return HDMI_SOURCES.map((s) => ({ id: s.id, name: s.label }));
}

function renderHdmiStrip() {
  if (!hdmiStrip) return;
  const sources = getRealHdmiSources();
  hdmiStrip.innerHTML = '';

  sources.forEach((src) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    const isActive = Boolean(activeInputSource && activeInputSource.toLowerCase() === String(src.id).toLowerCase());
    btn.className = `hdmi-chip${isActive ? ' is-active' : ''}`;
    btn.title = src.name !== src.id ? `${src.name} (${src.id})` : src.name;
    btn.innerHTML = `${isActive ? '<span class="hdmi-active-dot" aria-hidden="true"></span>' : ''}<span>${escapeHtml(src.name)}</span>`;
    btn.addEventListener('click', () => handleInputSwitch(src.id, src.name));
    hdmiStrip.appendChild(btn);
  });

  const cycleBtn = document.createElement('button');
  cycleBtn.type = 'button';
  cycleBtn.className = 'hdmi-chip tint-cycle';
  cycleBtn.title = 'Alternar HDMI activo';
  cycleBtn.innerHTML = `
    <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>
    <span>Ciclar</span>
  `;
  cycleBtn.addEventListener('click', () => handleInputSwitch('cycle', 'Siguiente HDMI'));
  hdmiStrip.appendChild(cycleBtn);
}

async function handleInputSwitch(sourceId, label) {
  feedbackPulse(true);
  const res = await tvClient.switchInput(sourceId);
  if (res.method === 'demo') {
    if (sourceId !== 'cycle') { activeInputSource = sourceId; renderHdmiStrip(); }
    showToast(`[Demo] ${label}`);
  } else if (res.method === 'smartthings') {
    activeInputSource = sourceId;
    renderHdmiStrip();
    showToast(`Cambiando a ${label} (directo)`);
  } else if (res.method === 'cycle') {
    showToast('Alternando entrada HDMI...');
  } else if (res.method === 'local_tv') {
    showToast(`Cambiando a ${label}...`);
  } else if (res.method === 'local_source_picker') {
    showToast(`Abriendo Fuentes (${label}) · Vincula SmartThings para nombres y salto directo`);
  } else if (res.method === 'offline') {
    showToast('Conectando con mía TV...');
  } else {
    showToast(label);
  }
}

// ── TURBO QUICK ACTIONS & HOLD FUNCTIONS ───────────────────────
document.getElementById('volDownBurstBtn').addEventListener('click', async () => {
  feedbackPulse(true);
  showToast('Bajando volumen (−5)');
  await tvClient.sendKeyBurst('KEY_VOLDOWN', 5, 130);
});

document.getElementById('volUpBurstBtn').addEventListener('click', async () => {
  feedbackPulse(true);
  showToast('Subiendo volumen (+5)');
  await tvClient.sendKeyBurst('KEY_VOLUP', 5, 130);
});

document.getElementById('forceCloseAppBtn').addEventListener('click', async () => {
  feedbackPulse(true);
  showToast('Cerrando app actual (Atrás sostenido)...');
  await tvClient.sendHoldKey('KEY_RETURN', 1600);
});

document.getElementById('coldRebootBtn').addEventListener('click', async () => {
  feedbackPulse(true);
  showToast('Enviando reinicio frío a mía TV (3s)...');
  await tvClient.sendHoldKey('KEY_POWER', 3200);
});

// ── CLICKWHEEL GLOW & REMOTE KEYS ──────────────────────────────
const clickwheel = document.getElementById('clickwheel');
const wheelGlow = document.getElementById('wheelGlow');
let wheelGlowTimer = null;

function lightClickwheelAt(clientX, clientY) {
  if (!clickwheel || !wheelGlow) return;
  const rect = clickwheel.getBoundingClientRect();
  wheelGlow.style.left = `${clientX - rect.left}px`;
  wheelGlow.style.top = `${clientY - rect.top}px`;
  wheelGlow.classList.add('lit');
  clearTimeout(wheelGlowTimer);
  wheelGlowTimer = setTimeout(() => wheelGlow.classList.remove('lit'), 260);
}

async function triggerKey(keyCode, label, strong = false) {
  feedbackPulse(strong);
  const res = await tvClient.sendKey(keyCode, 'Click');
  if (keyCode === 'KEY_POWER' && res && res.reason === 'needs_smartthings_wake') {
    showToast('TV apagado · Activa SmartThings 1 vez para encenderlo con 🔴');
    switchTab('settings', 3);
    return;
  }
  if (keyCode === 'KEY_POWER' && res && (res.method === 'hybrid_wake' || res.method === 'cloud')) {
    showToast('⚡ Encendiendo mía TV...');
    return;
  }
  showToast(label || keyCode.replace('KEY_', ''));
}

function bindRemoteButtons() {
  document.querySelectorAll('[data-key]').forEach((btn) => {
    const keyCode = btn.dataset.key;
    const label = btn.dataset.label || keyCode;
    const allowRepeat = btn.dataset.repeat === 'true';
    const isPower = keyCode === 'KEY_POWER';
    const isWheelBtn = btn.classList.contains('wheel-dir');

    if (!allowRepeat) {
      btn.addEventListener('click', () => triggerKey(keyCode, label, isPower));
      return;
    }

    let repeatTimeout = null;
    let repeatInterval = null;
    let firedOnPointer = false;

    const stopRepeat = () => {
      btn.classList.remove('pressed');
      clearTimeout(repeatTimeout);
      clearInterval(repeatInterval);
    };

    btn.addEventListener('pointerdown', (e) => {
      if (e.button && e.button !== 0) return;
      firedOnPointer = true;
      btn.classList.add('pressed');
      if (isWheelBtn) lightClickwheelAt(e.clientX, e.clientY);
      triggerKey(keyCode, label, false);
      repeatTimeout = setTimeout(() => {
        repeatInterval = setInterval(() => triggerKey(keyCode, label, false), 160);
      }, 330);
    });

    btn.addEventListener('pointerup', stopRepeat);
    btn.addEventListener('pointerleave', stopRepeat);
    btn.addEventListener('pointercancel', stopRepeat);

    btn.addEventListener('click', () => {
      if (firedOnPointer) { firedOnPointer = false; return; }
      triggerKey(keyCode, label, false);
    });
  });
}

// ── PAD MODE SEGMENTED CONTROL ─────────────────────────────────
const padBtns = document.querySelectorAll('[data-pad-mode]');
const segmentedGlider = document.getElementById('segmentedGlider');
const navStage = document.getElementById('navStage');
const padDpad = document.getElementById('padDpad');
const padGesture = document.getElementById('padGesture');
const padMouse = document.getElementById('padMouse');

padBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.padMode;
    const idx = Number(btn.dataset.index);
    padBtns.forEach((b) => b.classList.toggle('active', b === btn));
    segmentedGlider.style.transform = `translateX(${idx * 100}%)`;
    padDpad.classList.toggle('hidden', mode !== 'dpad');
    padGesture.classList.toggle('hidden', mode !== 'gesture');
    padMouse.classList.toggle('hidden', mode !== 'mouse');
    navStage.classList.toggle('touchpad-active', mode !== 'dpad');
    feedbackPulse(false);
    if (mode === 'gesture') gestureTrail.resize();
    if (mode === 'mouse') mouseTrail.resize();
  });
});

// ── FLUID LUMINOUS CANVAS TRAIL ────────────────────────────────
function createFluidTrail(canvas) {
  const ctx = canvas.getContext('2d');
  const particles = [];
  let animId = null;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawn(clientX, clientY, burst = false) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const count = burst ? 8 : 2;
    const isDark = document.documentElement.dataset.theme === 'dark';
    for (let i = 0; i < count; i++) {
      particles.push({
        x, y,
        r: burst ? 10 + Math.random() * 14 : 15 + Math.random() * 9,
        vx: burst ? (Math.random() - 0.5) * 3.2 : (Math.random() - 0.5) * 0.5,
        vy: burst ? (Math.random() - 0.5) * 3.2 : (Math.random() - 0.5) * 0.5,
        alpha: burst ? (isDark ? 0.72 : 0.55) : (isDark ? 0.48 : 0.35),
        hue: (isDark ? 196 : 204) + Math.random() * 28,
        lightness: isDark ? 64 : 56
      });
    }
    if (!animId) animId = requestAnimationFrame(loop);
  }

  function loop() {
    const rect = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy; p.r *= 0.96; p.alpha -= 0.03;
      if (p.alpha <= 0.02) { particles.splice(i, 1); continue; }
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      grad.addColorStop(0, `hsla(${p.hue}, 95%, ${p.lightness}%, ${p.alpha})`);
      grad.addColorStop(1, `hsla(${p.hue}, 95%, ${p.lightness}%, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    animId = particles.length ? requestAnimationFrame(loop) : null;
  }

  return { resize, spawn };
}

const gestureTrail = createFluidTrail(document.getElementById('gestureCanvas'));
const mouseTrail = createFluidTrail(document.getElementById('mouseCanvas'));

const gestureSurface = document.getElementById('gestureSurface');
const gestureFeedback = document.getElementById('gestureFeedback');
(() => {
  let startX = 0, startY = 0, moved = false, lastTapAt = 0, singleTapTimer = null;
  gestureSurface.addEventListener('pointerdown', (e) => {
    startX = e.clientX; startY = e.clientY; moved = false;
    gestureSurface.setPointerCapture(e.pointerId);
    gestureTrail.resize(); gestureTrail.spawn(e.clientX, e.clientY, true);
  });
  gestureSurface.addEventListener('pointermove', (e) => {
    if (!gestureSurface.hasPointerCapture(e.pointerId)) return;
    gestureTrail.spawn(e.clientX, e.clientY, false);
    const dx = e.clientX - startX, dy = e.clientY - startY;
    if (Math.abs(dx) >= 32 || Math.abs(dy) >= 32) {
      moved = true;
      if (Math.abs(dx) > Math.abs(dy)) {
        const key = dx > 0 ? 'KEY_RIGHT' : 'KEY_LEFT';
        const lbl = dx > 0 ? 'Derecha →' : '← Izquierda';
        gestureFeedback.textContent = lbl; triggerKey(key, lbl);
      } else {
        const key = dy > 0 ? 'KEY_DOWN' : 'KEY_UP';
        const lbl = dy > 0 ? '↓ Abajo' : '↑ Arriba';
        gestureFeedback.textContent = lbl; triggerKey(key, lbl);
      }
      startX = e.clientX; startY = e.clientY;
    }
  });
  gestureSurface.addEventListener('pointerup', (e) => {
    if (moved) return;
    gestureTrail.spawn(e.clientX, e.clientY, true);
    const now = Date.now();
    if (now - lastTapAt < 280) {
      clearTimeout(singleTapTimer); lastTapAt = 0;
      gestureFeedback.textContent = 'Doble toque → Atrás'; triggerKey('KEY_RETURN', 'Atrás');
    } else {
      lastTapAt = now;
      singleTapTimer = setTimeout(() => {
        gestureFeedback.textContent = 'Toque → OK'; triggerKey('KEY_ENTER', 'OK');
      }, 210);
    }
  });
})();

const mouseSurface = document.getElementById('mouseSurface');
(() => {
  let lastX = 0, lastY = 0, totalMove = 0, lastSentAt = 0;
  mouseSurface.addEventListener('pointerdown', (e) => {
    lastX = e.clientX; lastY = e.clientY; totalMove = 0;
    mouseSurface.setPointerCapture(e.pointerId);
    mouseTrail.resize(); mouseTrail.spawn(e.clientX, e.clientY, true);
  });
  mouseSurface.addEventListener('pointermove', (e) => {
    if (!mouseSurface.hasPointerCapture(e.pointerId)) return;
    mouseTrail.spawn(e.clientX, e.clientY, false);
    const dx = (e.clientX - lastX) * 1.8, dy = (e.clientY - lastY) * 1.8;
    totalMove += Math.hypot(dx, dy);
    lastX = e.clientX; lastY = e.clientY;
    const now = Date.now();
    if (now - lastSentAt >= 32 && (Math.abs(dx) >= 1 || Math.abs(dy) >= 1)) {
      tvClient.moveCursor(dx, dy); lastSentAt = now;
    }
  });
  mouseSurface.addEventListener('pointerup', () => {
    if (totalMove < 10) { feedbackPulse(false); tvClient.mouseClick('LeftClick'); showToast('Clic Izquierdo'); }
  });
  document.getElementById('mouseLeftBtn').addEventListener('click', () => { feedbackPulse(false); tvClient.mouseClick('LeftClick'); showToast('Clic Izquierdo'); });
  document.getElementById('mouseRightBtn').addEventListener('click', () => { feedbackPulse(false); tvClient.mouseClick('RightClick'); showToast('Clic Derecho'); });
})();

// ── APPS LIBRARY: SOLO APPS INSTALADAS EN MÍA TV ───────────────
function normalizeAppName(name) {
  return String(name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function getHiddenAppIds() {
  const p = getActiveProfile();
  return new Set(Array.isArray(p.hiddenAppIds) ? p.hiddenAppIds.map(String) : []);
}

function toggleAppHidden(appId) {
  const p = getActiveProfile();
  const list = Array.isArray(p.hiddenAppIds) ? [...p.hiddenAppIds.map(String)] : [];
  const id = String(appId);
  const idx = list.indexOf(id);
  if (idx >= 0) list.splice(idx, 1);
  else list.push(id);
  p.hiddenAppIds = list;
  saveState();
  feedbackPulse(false);
  renderAppsRibbon();
  renderAppsGrid();
}

function getAllCandidateInstalledApps() {
  // Si ya sincronizamos con mía TV, partimos de las apps reportadas por el TV
  if (Array.isArray(syncedTvApps) && syncedTvApps.length > 0) {
    const seen = new Set();
    const installed = [];

    syncedTvApps.forEach((raw) => {
      const id = String(raw.appId || '').trim();
      if (!id || seen.has(id)) return;
      seen.add(id);

      const rawNorm = normalizeAppName(raw.name);
      const resolvedAction = raw.app_type === 4 ? 'NATIVE_LAUNCH' : 'DEEP_LINK';
      const catalogMatch = VERIFIED_APPS.find((c) => {
        if (c.appId === id || (c.altIds || []).includes(id)) return true;
        if (!rawNorm) return false;
        const cNorm = normalizeAppName(c.name);
        return cNorm === rawNorm || (cNorm === 'max' && rawNorm === 'hbomax') || (cNorm === 'primevideo' && rawNorm.includes('primevideo'));
      });

      if (catalogMatch) {
        const altIds = [...(catalogMatch.altIds || [])];
        if (catalogMatch.appId !== id && !altIds.includes(catalogMatch.appId)) altIds.unshift(catalogMatch.appId);
        installed.push({
          ...catalogMatch,
          appId: id,
          altIds,
          name: raw.name || catalogMatch.name,
          version: raw.version || catalogMatch.version || '',
          verified: true,
          actionType: resolvedAction
        });
      } else {
        installed.push({
          appId: id,
          altIds: [],
          name: raw.name || id,
          shortName: (raw.name || id).slice(0, 10),
          version: raw.version || '',
          verified: true,
          pinned: false,
          category: 'other',
          actionType: resolvedAction,
          color: '#007AFF',
          color2: '#5856D6',
          badge: (raw.name || 'APP').slice(0, 3).toUpperCase()
        });
      }
    });

    return installed.sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }

  return VERIFIED_APPS.filter((a) => a.verified).map((a) => ({ ...a, altIds: [...(a.altIds || [])] }));
}

function getInstalledApps() {
  const hidden = getHiddenAppIds();
  return getAllCandidateInstalledApps().filter((a) => !hidden.has(String(a.appId)));
}

async function openTvApp(app) {
  feedbackPulse(true);
  showToast(`Abriendo ${app.name} en mía TV...`);
  await tvClient.launchApp(app.appId, app.actionType, null, { altIds: app.altIds || [] });
}

function renderAppsRibbon() {
  if (!appsRibbon) return;
  const installed = getInstalledApps().slice(0, 8);
  appsRibbon.innerHTML = '';
  installed.forEach((app) => {
    const brand = getAppBrand(app);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'app-pill';
    btn.style.setProperty('--pill-glow', brand.glow);
    btn.title = `${app.name} (${app.appId})`;
    btn.innerHTML = `
      <span class="app-pill-logo" style="background:${brand.bg}">${brand.svg}</span>
      <span>${escapeHtml(app.shortName || app.name)}</span>
    `;
    btn.addEventListener('click', () => openTvApp(app));
    appsRibbon.appendChild(btn);
  });
}

function matchesAppCategory(app, cat) {
  if (cat === 'all') return true;
  if (cat === 'streaming') return app.category === 'streaming';
  if (cat === 'music') return app.category === 'music';
  return app.category !== 'streaming' && app.category !== 'music';
}

function syncCategoryPillsVisibility(allInstalled) {
  const pills = document.querySelectorAll('[data-app-cat]');
  let visibleCount = 0;
  pills.forEach((pill) => {
    const cat = pill.dataset.appCat;
    const count = cat === 'all' ? allInstalled.length : allInstalled.filter((a) => matchesAppCategory(a, cat)).length;
    const shouldShow = cat === 'all' || count > 0;
    pill.classList.toggle('hidden', !shouldShow);
    if (shouldShow) visibleCount++;
    if (!shouldShow && activeAppCategory === cat) {
      activeAppCategory = 'all';
    }
  });
  const wrap = document.getElementById('appCatPills');
  if (wrap) wrap.classList.toggle('hidden', visibleCount <= 2);
  pills.forEach((p) => p.classList.toggle('active', p.dataset.appCat === activeAppCategory));
}

function renderAppsGrid() {
  const hiddenSet = getHiddenAppIds();
  const baseList = isEditingApps ? getAllCandidateInstalledApps() : getInstalledApps();
  const visibleInstalled = getInstalledApps();
  syncCategoryPillsVisibility(baseList);

  if (appsSubtitle) {
    appsSubtitle.textContent = isEditingApps
      ? `Editando (${visibleInstalled.length} visibles)`
      : `${visibleInstalled.length} apps instaladas en mía TV`;
  }

  const q = (appSearchInput.value || '').trim().toLowerCase();
  const list = baseList.filter((app) => {
    const matchText = !q || app.name.toLowerCase().includes(q) || app.appId.toLowerCase().includes(q);
    return matchText && matchesAppCategory(app, activeAppCategory);
  });
  appsGrid.innerHTML = '';
  if (!list.length) {
    appsGrid.innerHTML = '<p class="ios-card-sub">No hay apps visibles. Pulsa "Editar" para activarlas o "Sincronizar".</p>';
    return;
  }
  list.forEach((app) => {
    const brand = getAppBrand(app);
    const isHidden = hiddenSet.has(String(app.appId));
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `app-card${isEditingApps && isHidden ? ' is-hidden-app' : ''}`;
    btn.style.setProperty('--card-glow', brand.glow);
    btn.innerHTML = `
      <span class="app-squircle" style="background:${brand.bg};">${brand.svg}</span>
      <span class="app-info">
        <span class="app-title">${escapeHtml(app.name)}</span>
        <span class="app-sub">
          ${isEditingApps
            ? (isHidden ? 'Oculta (toca para activar)' : '<span class="verified-dot"></span>Visible')
            : `<span class="verified-dot"></span>Instalada${app.version ? ` · v${escapeHtml(app.version.split('.')[0])}` : ''}`}
        </span>
      </span>
      ${isEditingApps ? `<span class="app-edit-pill">${isHidden ? '+' : '✓'}</span>` : ''}
    `;
    btn.addEventListener('click', () => {
      if (isEditingApps) toggleAppHidden(app.appId);
      else openTvApp(app);
    });
    appsGrid.appendChild(btn);
  });
}

function setAppsEditMode(enabled) {
  isEditingApps = Boolean(enabled);
  const editBtn = document.getElementById('editAppsBtn');
  const editBanner = document.getElementById('appsEditBanner');
  if (editBtn) {
    editBtn.classList.toggle('active', isEditingApps);
    editBtn.textContent = isEditingApps ? 'Listo' : 'Editar';
  }
  if (editBanner) editBanner.classList.toggle('hidden', !isEditingApps);
  renderAppsGrid();
}

document.getElementById('editAppsBtn')?.addEventListener('click', () => {
  feedbackPulse(false);
  setAppsEditMode(!isEditingApps);
});
document.getElementById('doneEditAppsBtn')?.addEventListener('click', () => {
  feedbackPulse(false);
  setAppsEditMode(false);
});

document.querySelectorAll('[data-app-cat]').forEach((pill) => {
  pill.addEventListener('click', () => {
    activeAppCategory = pill.dataset.appCat;
    document.querySelectorAll('[data-app-cat]').forEach((p) => p.classList.toggle('active', p === pill));
    feedbackPulse(false);
    renderAppsGrid();
  });
});

appSearchInput.addEventListener('input', renderAppsGrid);
document.getElementById('syncAppsBtn').addEventListener('click', () => {
  feedbackPulse(false);
  tvClient.requestInstalledApps(false);
  showToast('Sincronizando apps con mía TV...');
});
document.getElementById('openUrlForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const url = document.getElementById('tvUrlInput').value.trim();
  if (!url) return;
  feedbackPulse(true);
  tvClient.openUrl(url);
  showToast('Abriendo sitio web en mía TV...');
});
document.getElementById('customAppForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('customAppIdInput').value.trim();
  if (!id) return;
  feedbackPulse(true);
  showToast(`Lanzando ${id}...`);
  await tvClient.launchApp(id, 'DEEP_LINK');
});

// ── KEYBOARD & DIRECT CHANNEL DIAL ─────────────────────────────
const tvTextInput = document.getElementById('tvTextInput');
const textHistoryWrap = document.getElementById('textHistoryWrap');

function pushTextHistory(text) {
  appState.textHistory = [text, ...appState.textHistory.filter((t) => t !== text)].slice(0, 8);
  saveState(); renderTextHistory();
}
function renderTextHistory() {
  textHistoryWrap.innerHTML = '';
  appState.textHistory.forEach((phrase) => {
    const chip = document.createElement('button');
    chip.type = 'button'; chip.className = 'history-chip'; chip.textContent = phrase;
    chip.addEventListener('click', () => {
      tvTextInput.value = phrase; feedbackPulse(false); tvClient.sendText(phrase, false); showToast(`Enviado: "${phrase}"`);
    });
    textHistoryWrap.appendChild(chip);
  });
}

document.getElementById('textInputForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const val = tvTextInput.value.trim(); if (!val) return;
  feedbackPulse(true); tvClient.sendText(val, true); pushTextHistory(val); showToast(`Buscando "${val}"`);
});
document.getElementById('sendTextOnlyBtn').addEventListener('click', () => {
  const val = tvTextInput.value.trim(); if (!val) return;
  feedbackPulse(false); tvClient.sendText(val, false); pushTextHistory(val); showToast('Texto enviado');
});
document.getElementById('clearInputBtn').addEventListener('click', () => { tvTextInput.value = ''; tvTextInput.focus(); });

document.getElementById('dialChannelForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const input = document.getElementById('dialChannelInput');
  const ch = input.value.trim();
  if (!ch) return;
  feedbackPulse(true);
  showToast(`Sintonizando canal ${ch}...`);
  await tvClient.dialChannel(ch);
  input.value = '';
});

// ── SLEEP TIMER ────────────────────────────────────────────────
const sleepPill = document.getElementById('sleepPill');
const sleepPillText = document.getElementById('sleepPillText');
const sleepTimerStatus = document.getElementById('sleepTimerStatus');
const cancelSleepBtn = document.getElementById('cancelSleepBtn');
const sleepChips = document.querySelectorAll('.timer-pill');

function formatRemaining(ms) {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(totalSec / 60)).padStart(2, '0')}:${String(totalSec % 60).padStart(2, '0')}`;
}
function cancelSleepTimer(silent = false) {
  clearInterval(sleepTimerInterval); sleepTimerInterval = null; sleepTimerEndsAt = 0;
  sleepPill.classList.add('hidden'); cancelSleepBtn.classList.add('hidden');
  sleepChips.forEach((c) => c.classList.remove('active'));
  sleepTimerStatus.textContent = 'Apaga mía TV automáticamente al finalizar.';
  if (!silent) showToast('Temporizador cancelado');
}
function startSleepTimer(minutes) {
  cancelSleepTimer(true);
  sleepTimerEndsAt = Date.now() + minutes * 60 * 1000;
  sleepPill.classList.remove('hidden'); cancelSleepBtn.classList.remove('hidden');
  sleepChips.forEach((c) => c.classList.toggle('active', Number(c.dataset.minutes) === minutes));
  const tick = () => {
    const rem = sleepTimerEndsAt - Date.now();
    if (rem <= 0) { cancelSleepTimer(true); tvClient.sendKey('KEY_POWER', 'Click'); showToast('Apagando mía TV'); return; }
    const formatted = formatRemaining(rem);
    sleepPillText.textContent = formatted;
    sleepTimerStatus.textContent = `Se apagará automáticamente en ${formatted}.`;
  };
  tick(); sleepTimerInterval = setInterval(tick, 1000);
  feedbackPulse(true); showToast(`Apagado programado: ${minutes} min`);
}
sleepChips.forEach((c) => c.addEventListener('click', () => startSleepTimer(Number(c.dataset.minutes))));
cancelSleepBtn.addEventListener('click', () => cancelSleepTimer(false));

// ── TRANSPORT MODE, PROFILES & SETTINGS ────────────────────────
const transportPills = document.querySelectorAll('.transport-pill');
const panelLocalCert = document.getElementById('panelLocalCert');
const panelSmartThings = document.getElementById('panelSmartThings');

function syncTransportUI() {
  const mode = getActiveProfile().transport || 'auto';
  transportPills.forEach((p) => p.classList.toggle('active', p.dataset.transport === mode));
  panelLocalCert.classList.toggle('hidden', mode === 'smartthings');
  panelSmartThings.classList.toggle('hidden', mode === 'local');
}
transportPills.forEach((pill) => {
  pill.addEventListener('click', () => {
    const p = getActiveProfile(); p.transport = pill.dataset.transport; saveState();
    tvClient.setProfile(p); syncTransportUI(); renderConnectionState(tvClient.state, tvClient.lastError); feedbackPulse(false);
  });
});
document.getElementById('smartThingsForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const p = getActiveProfile();
  if (p.transport === 'local') p.transport = 'auto';
  p.smartThingsPat = document.getElementById('cfgStPat').value.trim();
  p.smartThingsDeviceId = document.getElementById('cfgStDeviceId').value.trim();
  appState.prefs.demoMode = false; saveState(); syncPrefsUI(); tvClient.setDemoMode(false); applyActiveProfile(true);
  showToast('SmartThings guardado para siempre ✓');
});

const profilePills = document.getElementById('profilePills');
const deleteProfileBtn = document.getElementById('deleteProfileBtn');
function renderProfiles() {
  profilePills.innerHTML = '';
  appState.profiles.forEach((p) => {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = `profile-pill ${p.id === appState.activeProfileId ? 'active' : ''}`; btn.textContent = p.name;
    btn.addEventListener('click', () => { appState.activeProfileId = p.id; saveState(); applyActiveProfile(true); });
    profilePills.appendChild(btn);
  });
  deleteProfileBtn.classList.toggle('hidden', appState.profiles.length <= 1);
}
function renderSettingsForm() {
  const p = getActiveProfile();
  document.getElementById('cfgName').value = p.name || '';
  document.getElementById('cfgIp').value = p.ip || '';
  document.getElementById('cfgProtocol').value = p.protocol || 'wss';
  document.getElementById('cfgPort').value = p.port || 8002;
  document.getElementById('cfgClientName').value = p.clientName || 'ControlWebMiaTV';
  document.getElementById('cfgMac').value = p.mac || '';
  document.getElementById('cfgToken').value = p.token || '';
  document.getElementById('cfgStPat').value = p.smartThingsPat || '';
  document.getElementById('cfgStDeviceId').value = p.smartThingsDeviceId || '';
  document.getElementById('specName').textContent = p.name;
  document.getElementById('specModel').textContent = `${p.modelLabel || 'Samsung Smart TV'} · ${p.model || 'Tizen'}`;
  document.getElementById('specIp').textContent = p.ip;
  syncTransportUI();
}
function applyActiveProfile(shouldConnect = false) {
  const p = getActiveProfile();
  syncedTvApps = Array.isArray(p.installedApps) ? p.installedApps : [];
  tvClient.setProfile(p);
  renderProfiles(); renderSettingsForm(); renderHdmiStrip(); renderAppsRibbon(); renderAppsGrid();
  renderConnectionState(tvClient.state, tvClient.lastError);
  if (shouldConnect && !appState.prefs.demoMode) tvClient.connect();
}

document.getElementById('tvConfigForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const p = getActiveProfile();
  p.name = document.getElementById('cfgName').value.trim() || 'mía TV';
  p.ip = document.getElementById('cfgIp').value.trim() || '192.168.1.13';
  p.protocol = document.getElementById('cfgProtocol').value;
  p.port = Number(document.getElementById('cfgPort').value) || (p.protocol === 'wss' ? 8002 : 8001);
  p.clientName = document.getElementById('cfgClientName').value.trim() || 'ControlWebMiaTV';
  p.mac = document.getElementById('cfgMac').value.trim();
  p.token = document.getElementById('cfgToken').value.trim();
  saveState(); applyActiveProfile(true); showToast('Perfil guardado');
});
document.getElementById('cfgProtocol').addEventListener('change', (e) => {
  document.getElementById('cfgPort').value = e.target.value === 'wss' ? 8002 : 8001;
});
document.getElementById('clearTokenBtn').addEventListener('click', () => {
  const p = getActiveProfile(); p.token = ''; p.pairedForever = false; saveState(); renderSettingsForm(); showToast('Token limpiado');
});
document.getElementById('addTvProfileBtn').addEventListener('click', () => {
  const id = `tv-${Date.now()}`;
  appState.profiles.push({ ...DEFAULT_MIA_TV, id, name: `Samsung TV ${appState.profiles.length + 1}`, model: 'Tizen Smart TV', modelLabel: 'Samsung Smart TV', ip: '192.168.1.', mac: '', token: '', smartThingsPat: '', smartThingsDeviceId: '' });
  appState.activeProfileId = id; saveState(); applyActiveProfile(false); showToast('Nuevo perfil creado');
});
deleteProfileBtn.addEventListener('click', () => {
  if (appState.profiles.length <= 1) return;
  appState.profiles = appState.profiles.filter((p) => p.id !== appState.activeProfileId);
  appState.activeProfileId = appState.profiles[0].id; saveState(); applyActiveProfile(false); showToast('Perfil eliminado');
});

// ── PREFERENCES & WAKE LOCK ────────────────────────────────────
const prefDemoMode = document.getElementById('prefDemoMode');
const prefHaptics = document.getElementById('prefHaptics');
const prefSound = document.getElementById('prefSound');
const prefWakeLock = document.getElementById('prefWakeLock');
const prefLeftHand = document.getElementById('prefLeftHand');

async function applyWakeLock(enabled) {
  if (!('wakeLock' in navigator)) return;
  try {
    if (enabled && !wakeLockSentinel) {
      wakeLockSentinel = await navigator.wakeLock.request('screen');
      wakeLockSentinel.addEventListener('release', () => { wakeLockSentinel = null; });
    } else if (!enabled && wakeLockSentinel) {
      await wakeLockSentinel.release(); wakeLockSentinel = null;
    }
  } catch (_) {}
}
function syncPrefsUI() {
  applyTheme(appState.prefs.theme || 'light');
  prefDemoMode.checked = appState.prefs.demoMode;
  prefHaptics.checked = appState.prefs.haptics;
  prefSound.checked = appState.prefs.sound;
  prefWakeLock.checked = appState.prefs.wakeLock;
  prefLeftHand.checked = appState.prefs.leftHand;
  rockerGrid.classList.toggle('left-handed', appState.prefs.leftHand);
  applyRemoteLayout(appState.prefs.remoteLayout || 'quick');
}
prefDemoMode.addEventListener('change', () => { appState.prefs.demoMode = prefDemoMode.checked; saveState(); tvClient.setDemoMode(appState.prefs.demoMode); });
prefHaptics.addEventListener('change', () => { appState.prefs.haptics = prefHaptics.checked; saveState(); if (appState.prefs.haptics) feedbackPulse(false); });
prefSound.addEventListener('change', () => { appState.prefs.sound = prefSound.checked; saveState(); if (appState.prefs.sound) feedbackPulse(false); });
prefWakeLock.addEventListener('change', () => { appState.prefs.wakeLock = prefWakeLock.checked; saveState(); applyWakeLock(appState.prefs.wakeLock); });
prefLeftHand.addEventListener('change', () => { appState.prefs.leftHand = prefLeftHand.checked; saveState(); rockerGrid.classList.toggle('left-handed', appState.prefs.leftHand); });

// ── CONNECTION SHEET ───────────────────────────────────────────
function openConnectSheet() { renderConnectionState(tvClient.state, tvClient.lastError); connectSheetBackdrop.classList.remove('hidden'); }
function closeConnectSheet() { connectSheetBackdrop.classList.add('hidden'); }
dynamicIsland.addEventListener('click', openConnectSheet);
document.getElementById('closeConnectSheetBtn').addEventListener('click', closeConnectSheet);
connectSheetBackdrop.addEventListener('click', (e) => { if (e.target === connectSheetBackdrop) closeConnectSheet(); });

quickConnectBtn.addEventListener('click', () => {
  feedbackPulse(false);
  if (appState.prefs.demoMode || tvClient.state === 'connected') openConnectSheet();
  else { tvClient.connect(); showToast(`Conectando a ${getActiveProfile().name}...`); }
});
sheetConnectBtn.addEventListener('click', () => {
  appState.prefs.demoMode = false; saveState(); syncPrefsUI(); tvClient.setDemoMode(false); tvClient.connect(); closeConnectSheet();
  showToast(`Conectando a ${getActiveProfile().name}...`);
});
document.getElementById('settingsConnectBtn').addEventListener('click', () => {
  appState.prefs.demoMode = false; saveState(); syncPrefsUI(); tvClient.setDemoMode(false); tvClient.connect();
  showToast(`Conectando a ${getActiveProfile().name}...`);
});
document.getElementById('sheetSmartThingsBtn').addEventListener('click', () => {
  const p = getActiveProfile(); p.transport = 'smartthings'; saveState(); applyActiveProfile(false); closeConnectSheet(); switchTab('settings', 3);
  showToast('Modo SmartThings seleccionado');
});
sheetDemoBtn.addEventListener('click', () => {
  appState.prefs.demoMode = !appState.prefs.demoMode; saveState(); syncPrefsUI(); tvClient.setDemoMode(appState.prefs.demoMode); closeConnectSheet();
});

// ── LOGS ───────────────────────────────────────────────────────
function renderLogs(logs) {
  if (!logs || !logs.length) { logConsole.innerHTML = '<div class="ios-card-sub">Sin eventos registrados aún.</div>'; return; }
  logConsole.innerHTML = logs.slice(0, 50).map(
    (l) => `<div class="log-line"><span class="log-time">${escapeHtml(l.time)}</span><span class="log-tag ${escapeHtml(l.type)}">${escapeHtml(l.type)}</span><span>${escapeHtml(l.text)}</span></div>`
  ).join('');
}
document.getElementById('clearLogsBtn').addEventListener('click', () => tvClient.clearLogs());

// ── DESKTOP KEYBOARD SHORTCUTS ─────────────────────────────────
window.addEventListener('keydown', (e) => {
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (e.key === 'n' || e.key === 'N') { e.preventDefault(); toggleNightMode(); return; }
  const map = {
    ArrowUp: ['KEY_UP', 'Arriba'], ArrowDown: ['KEY_DOWN', 'Abajo'],
    ArrowLeft: ['KEY_LEFT', 'Izquierda'], ArrowRight: ['KEY_RIGHT', 'Derecha'],
    Enter: ['KEY_ENTER', 'OK'], Backspace: ['KEY_RETURN', 'Atrás'], Escape: ['KEY_EXIT', 'Salir'],
    '+': ['KEY_VOLUP', 'Volumen +'], '=': ['KEY_VOLUP', 'Volumen +'],
    '-': ['KEY_VOLDOWN', 'Volumen −'], m: ['KEY_MUTE', 'Silenciar'], M: ['KEY_MUTE', 'Silenciar'],
    h: ['KEY_HOME', 'Inicio'], H: ['KEY_HOME', 'Inicio']
  };
  if (map[e.key]) { e.preventDefault(); triggerKey(map[e.key][0], map[e.key][1], false); }
});

function resumeEternalConnection() {
  if (appState.prefs.demoMode) return;
  const p = getActiveProfile();
  if (p.smartThingsPat) {
    tvClient.refreshSmartThingsMetadata().catch(() => {});
  }
  if (tvClient.state !== 'connected' && tvClient.state !== 'connecting' && tvClient.state !== 'pairing') {
    if (p.pairedForever || p.token || p.smartThingsPat) {
      tvClient.connect(true);
    }
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    if (appState.prefs.wakeLock) applyWakeLock(true);
    resumeEternalConnection();
  }
});
window.addEventListener('focus', resumeEternalConnection);
window.addEventListener('online', resumeEternalConnection);

function escapeHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ── INIT + RESTORE FROM INDEXEDDB IF LOCALSTORAGE WAS CLEARED ──
bindRemoteButtons();
syncPrefsUI();
applyActiveProfile(false);
renderAppsRibbon();
renderAppsGrid();
renderTextHistory();
renderLogs(tvClient.logs);
updateInstallUI();

async function bootstrapEternalState() {
  const cur = getActiveProfile();
  if (!cur.token && !cur.smartThingsPat) {
    const backup = await idbRead();
    if (backup && Array.isArray(backup.profiles) && backup.profiles.length) {
      appState = hydrateState(backup);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(appState)); } catch (_) {}
      syncPrefsUI();
      applyActiveProfile(false);
      renderAppsRibbon();
      renderAppsGrid();
      renderTextHistory();
    }
  }

  if (appState.prefs.demoMode) {
    tvClient.setDemoMode(true);
  } else {
    const p = getActiveProfile();
    if (p.pairedForever || p.token || p.smartThingsPat) {
      tvClient.connect(true);
    }
  }
}
bootstrapEternalState();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').then((reg) => {
      reg.update().catch(() => {});
    }).catch(() => {});
  });
}
