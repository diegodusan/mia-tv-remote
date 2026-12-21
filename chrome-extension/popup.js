import { DEFAULT_MIA_TV, HDMI_SOURCES, VERIFIED_APPS, SamsungTVClient } from './tv-client.js';
import { getAppBrand } from './app-logos.js';

const STORAGE_KEY = 'mia_tv_chrome_ext_v2';

function hasChromeStorage() {
  return typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;
}

async function loadState() {
  const defaults = {
    profile: { ...DEFAULT_MIA_TV },
    theme: 'dark',
    demoMode: false
  };
  try {
    if (hasChromeStorage()) {
      const data = await chrome.storage.local.get(STORAGE_KEY);
      if (data && data[STORAGE_KEY]) {
        return {
          ...defaults,
          ...data[STORAGE_KEY],
          profile: { ...DEFAULT_MIA_TV, ...(data[STORAGE_KEY].profile || {}) }
        };
      }
    } else {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          ...defaults,
          ...parsed,
          profile: { ...DEFAULT_MIA_TV, ...(parsed.profile || {}) }
        };
      }
    }
  } catch (_) {}
  return defaults;
}

function saveState(state) {
  try {
    if (hasChromeStorage()) chrome.storage.local.set({ [STORAGE_KEY]: state });
    else localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {}
}

let state = { profile: { ...DEFAULT_MIA_TV }, theme: 'dark', demoMode: false };
let syncedApps = [];
let activeInputSource = '';
let toastTimer = null;
let pulseTimer = null;

const island = document.getElementById('extStatusBtn');
const statusDot = document.getElementById('extStatusDot');
const tvNameEl = document.getElementById('extTvName');
const tvMetaEl = document.getElementById('extTvMeta');
const connectBtn = document.getElementById('extConnectBtn');
const connBanner = document.getElementById('extConnBanner');
const connMsg = document.getElementById('extConnMsg');
const bannerCertBtn = document.getElementById('extBannerCertBtn');
const bannerPinBtn = document.getElementById('extBannerPinBtn');
const toastEl = document.getElementById('extToast');
const hdmiStripEl = document.getElementById('extHdmiStrip');
const ribbonEl = document.getElementById('extAppsRibbon');
const appsGridEl = document.getElementById('extAppsGrid');
const appsSubEl = document.getElementById('extAppsSub');
const appSearchEl = document.getElementById('extAppSearch');
const consoleEl = document.getElementById('extConsole');
const themeBtn = document.getElementById('extThemeBtn');
const prefNight = document.getElementById('extPrefNight');
const prefDemo = document.getElementById('extPrefDemo');

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('visible');
  island.classList.add('pulse');
  clearTimeout(pulseTimer);
  pulseTimer = setTimeout(() => island.classList.remove('pulse'), 300);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('visible'), 1800);
}

function applyTheme(theme) {
  const isDark = theme === 'dark';
  state.theme = isDark ? 'dark' : 'light';
  document.documentElement.dataset.theme = state.theme;
  prefNight.checked = isDark;
}

function openPinnedWindow() {
  if (typeof chrome !== 'undefined' && chrome.windows && chrome.windows.create) {
    chrome.windows.create({
      url: chrome.runtime.getURL('popup.html?pinned=1'),
      type: 'popup',
      width: 400,
      height: 646
    });
  } else {
    window.open(window.location.href, '_blank', 'width=400,height=646');
  }
}

const isPinnedOrPanel = new URLSearchParams(window.location.search).get('pinned') === '1' || window.innerWidth > 410 || window.innerHeight > 620;
if (isPinnedOrPanel) {
  document.documentElement.classList.add('is-expanded');
}

const tvClient = new SamsungTVClient({
  onStateChange(connState, err) {
    statusDot.className = `ext-dot ${connState}`;
    connectBtn.classList.toggle('ok', connState === 'connected' || connState === 'demo');
    island.classList.toggle('live', connState === 'connected' || connState === 'demo' || connState === 'waking');
    const labels = {
      disconnected: `${state.profile.ip} · Toca Wi-Fi`,
      connecting: 'Conectando...',
      pairing: 'Acepta "Permitir" en el TV',
      connected: tvClient.activeChannel === 'cloud' ? 'SmartThings Cloud ✓' : 'Wi-Fi conectado ✓',
      standby: state.profile.smartThingsPat ? 'Standby · Pulsa 🔴' : 'TV en Standby',
      waking: 'Encendiendo mía TV...',
      demo: 'Modo Demo activo',
      error: err?.code === 'cert_or_standby' ? 'Confía en :8002' : 'Revisar conexión'
    };
    tvNameEl.textContent = state.profile.name || 'mía TV';
    tvMetaEl.textContent = labels[connState] || state.profile.ip;

    if (connBanner && connMsg) {
      const certUrl = `https://${state.profile.ip || '192.168.1.13'}:${state.profile.port || 8002}/api/v2/`;
      if (bannerCertBtn) bannerCertBtn.href = certUrl;
      connBanner.classList.remove('hidden', 'danger');

      if (connState === 'pairing') {
        connMsg.textContent = '📺 Acepta "Permitir" en la pantalla de mía TV. Usa "Ventana fija" para que no se cierre mientras aceptas.';
      } else if (connState === 'error' && err?.code === 'cert_or_standby') {
        connMsg.textContent = '1) Abre "Confiar :8002" y acepta el certificado local (o abre la Web una vez para heredar tu token). 2) Pulsa "Ventana fija" para vincular.';
      } else if (connState === 'error') {
        connBanner.classList.add('danger');
        connMsg.textContent = err?.message || 'No se pudo conectar con mía TV. Revisa la IP o el certificado :8002.';
      } else {
        connBanner.classList.add('hidden');
      }
    }
  },
  onToken(token) {
    if (token && token !== 'PAIRED') state.profile.token = token;
    state.profile.pairedForever = true;
    saveState(state);
    syncSettingsForm();
    showToast('Vínculo guardado para siempre ✓');
  },
  onSmartThingsDevice(deviceId) {
    state.profile.smartThingsDeviceId = deviceId;
    saveState(state);
  },
  onInstalledApps(apps, silent) {
    syncedApps = Array.isArray(apps) ? apps : [];
    state.profile.installedApps = syncedApps;
    saveState(state);
    renderApps();
    if (!silent) showToast(`${syncedApps.length} apps instaladas`);
  },
  onInputSources(sourcesMap, currentActive = '') {
    if (Array.isArray(sourcesMap) && sourcesMap.length) {
      state.profile.hdmiSources = sourcesMap;
      saveState(state);
    }
    if (currentActive) activeInputSource = currentActive;
    renderHdmiStrip();
  },
  onLog(_e, logs) {
    if (!logs || !logs.length) {
      consoleEl.innerHTML = '<div class="ext-sub">Sin eventos aún.</div>';
      return;
    }
    consoleEl.innerHTML = logs.slice(0, 24).map((l) =>
      `<div class="ext-log"><span class="tag ${esc(l.type)}">${esc(l.type)}</span><span>${esc(l.text)}</span></div>`
    ).join('');
  }
});

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function getInstalledApps() {
  const hidden = new Set(Array.isArray(state.profile.hiddenAppIds) ? state.profile.hiddenAppIds.map(String) : []);
  let list;
  if (Array.isArray(syncedApps) && syncedApps.length > 0) {
    const seen = new Set();
    const installed = [];
    syncedApps.forEach((raw) => {
      const id = String(raw.appId || '').trim();
      if (!id || seen.has(id)) return;
      seen.add(id);
      const norm = String(raw.name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const actionType = raw.app_type === 4 ? 'NATIVE_LAUNCH' : 'DEEP_LINK';
      const match = VERIFIED_APPS.find((c) => {
        if (c.appId === id || (c.altIds || []).includes(id)) return true;
        const cn = c.name.toLowerCase().replace(/[^a-z0-9]/g, '');
        return norm && (cn === norm || (cn === 'max' && norm === 'hbomax') || (cn === 'primevideo' && norm.includes('primevideo')));
      });
      if (match) {
        const altIds = [...(match.altIds || [])];
        if (match.appId !== id && !altIds.includes(match.appId)) altIds.unshift(match.appId);
        installed.push({ ...match, appId: id, altIds, name: raw.name || match.name, verified: true, actionType });
      } else {
        installed.push({
          appId: id, altIds: [], name: raw.name || id, shortName: (raw.name || id).slice(0, 9),
          verified: true, pinned: false, actionType, color: '#007AFF', color2: '#5856D6',
          badge: (raw.name || 'APP').slice(0, 3).toUpperCase()
        });
      }
    });
    list = installed.sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  } else {
    list = VERIFIED_APPS.filter((a) => a.verified).map((a) => ({ ...a, altIds: [...(a.altIds || [])] }));
  }
  return list.filter((a) => !hidden.has(String(a.appId)));
}

async function launchTvApp(app) {
  showToast(`Abriendo ${app.name}...`);
  await tvClient.launchApp(app.appId, app.actionType, null, { altIds: app.altIds || [] });
}

function renderApps() {
  const all = getInstalledApps();
  if (appsSubEl) appsSubEl.textContent = `${all.length} apps instaladas en mía TV`;

  ribbonEl.innerHTML = '';
  all.slice(0, 8).forEach((app) => {
    const brand = getAppBrand(app);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ext-app-pill';
    btn.innerHTML = `<span class="ext-app-badge" style="background:${brand.bg}">${brand.svg}</span><span>${esc(app.shortName || app.name)}</span>`;
    btn.addEventListener('click', () => launchTvApp(app));
    ribbonEl.appendChild(btn);
  });

  const q = (appSearchEl.value || '').trim().toLowerCase();
  const list = all.filter((a) => !q || a.name.toLowerCase().includes(q) || a.appId.toLowerCase().includes(q));
  appsGridEl.innerHTML = '';
  list.forEach((app) => {
    const brand = getAppBrand(app);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ext-app-card';
    btn.innerHTML = `
      <span class="ext-app-squircle" style="background:${brand.bg}">${brand.svg}</span>
      <span class="ext-app-meta">
        <strong>${esc(app.name)}</strong>
        <small><span class="ext-vdot"></span>Instalada</small>
      </span>`;
    btn.addEventListener('click', () => launchTvApp(app));
    appsGridEl.appendChild(btn);
  });
}

function renderHdmiStrip() {
  if (!hdmiStripEl) return;
  const sources = Array.isArray(state.profile.hdmiSources) && state.profile.hdmiSources.length
    ? state.profile.hdmiSources
    : HDMI_SOURCES.map((s) => ({ id: s.id, name: s.label }));

  hdmiStripEl.innerHTML = '';
  sources.forEach((src) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    const isActive = Boolean(activeInputSource && activeInputSource.toLowerCase() === String(src.id).toLowerCase());
    btn.className = `ext-hdmi-btn${isActive ? ' is-active' : ''}`;
    btn.title = src.name !== src.id ? `${src.name} (${src.id})` : src.name;
    btn.innerHTML = `${isActive ? '<span class="ext-hdmi-dot"></span>' : ''}${esc(src.name)}`;
    btn.addEventListener('click', () => handleHdmiClick(src.id, src.name));
    hdmiStripEl.appendChild(btn);
  });

  const cycleBtn = document.createElement('button');
  cycleBtn.type = 'button';
  cycleBtn.className = 'ext-hdmi-btn tint';
  cycleBtn.textContent = 'Ciclar';
  cycleBtn.title = 'Alternar HDMI';
  cycleBtn.addEventListener('click', () => handleHdmiClick('cycle', 'Ciclar HDMI'));
  hdmiStripEl.appendChild(cycleBtn);
}

async function handleHdmiClick(id, label) {
  const res = await tvClient.switchInput(id);
  if (res.method === 'smartthings') {
    activeInputSource = id;
    renderHdmiStrip();
    showToast(`${label} (directo)`);
  } else if (res.method === 'cycle') showToast('Alternando HDMI...');
  else if (res.method === 'local_source_picker') showToast(`Fuentes (${label})`);
  else if (res.method === 'demo') {
    if (id !== 'cycle') { activeInputSource = id; renderHdmiStrip(); }
    showToast(`[Demo] ${label}`);
  } else showToast(label);
}

// TABS
const tabs = document.querySelectorAll('.ext-tab');
const views = document.querySelectorAll('.ext-view');
const tabGlider = document.getElementById('extTabGlider');
function switchTab(target, idx) {
  tabs.forEach((t, i) => {
    const active = t.dataset.target === target;
    t.classList.toggle('active', active);
    if (active && idx === undefined) idx = i;
  });
  views.forEach((v) => v.classList.toggle('active', v.dataset.view === target));
  tabGlider.style.transform = `translateX(${(idx || 0) * 100}%)`;
}
tabs.forEach((t) => t.addEventListener('click', () => switchTab(t.dataset.target, Number(t.dataset.index))));

// KEYS
async function triggerKey(keyCode, label) {
  const res = await tvClient.sendKey(keyCode, 'Click');
  if (keyCode === 'KEY_POWER' && res?.reason === 'needs_smartthings_wake') {
    showToast('Agrega Token SmartThings en Ajustes para encender desde Standby');
    switchTab('settings', 3);
    return;
  }
  showToast(label || keyCode.replace('KEY_', ''));
}

document.querySelectorAll('[data-key]').forEach((btn) => {
  const key = btn.dataset.key;
  const label = btn.dataset.label || key;
  if (btn.dataset.repeat !== 'true') {
    btn.addEventListener('click', () => triggerKey(key, label));
    return;
  }
  let t1 = null, t2 = null, usedPtr = false;
  const stop = () => { clearTimeout(t1); clearInterval(t2); };
  btn.addEventListener('pointerdown', (e) => {
    if (e.button && e.button !== 0) return;
    usedPtr = true;
    triggerKey(key, label);
    t1 = setTimeout(() => { t2 = setInterval(() => triggerKey(key, label), 160); }, 320);
  });
  btn.addEventListener('pointerup', stop);
  btn.addEventListener('pointerleave', stop);
  btn.addEventListener('pointercancel', stop);
  btn.addEventListener('click', () => { if (usedPtr) { usedPtr = false; return; } triggerKey(key, label); });
});

document.getElementById('extCloseAppBtn').addEventListener('click', async () => {
  showToast('Cerrando app actual...');
  await tvClient.sendHoldKey('KEY_RETURN', 1600);
});

// APPS & TEXT FORMS
appSearchEl.addEventListener('input', renderApps);
document.getElementById('extSyncAppsBtn').addEventListener('click', () => {
  tvClient.requestInstalledApps(false);
  showToast('Sincronizando apps...');
});

document.getElementById('extTextForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const inp = document.getElementById('extTextInput');
  const txt = inp.value.trim();
  if (!txt) return;
  tvClient.sendText(txt, true);
  showToast(`Buscando "${txt}"`);
  inp.value = '';
});
document.getElementById('extSendTextOnlyBtn').addEventListener('click', () => {
  const inp = document.getElementById('extTextInput');
  const txt = inp.value.trim();
  if (!txt) return;
  tvClient.sendText(txt, false);
  showToast('Texto enviado');
});
document.getElementById('extUrlForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const inp = document.getElementById('extUrlInput');
  const url = inp.value.trim();
  if (!url) return;
  tvClient.openUrl(url);
  showToast('Abriendo web en mía TV...');
  inp.value = '';
});

// THEME & SETTINGS
themeBtn.addEventListener('click', () => {
  const next = state.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  saveState(state);
  showToast(next === 'dark' ? 'Modo Noche' : 'Modo Día');
});
prefNight.addEventListener('change', () => {
  applyTheme(prefNight.checked ? 'dark' : 'light');
  saveState(state);
});
prefDemo.addEventListener('change', () => {
  state.demoMode = prefDemo.checked;
  saveState(state);
  tvClient.setDemoMode(state.demoMode);
});

function syncSettingsForm() {
  document.getElementById('extIp').value = state.profile.ip || '192.168.1.13';
  document.getElementById('extPort').value = state.profile.port || 8002;
  document.getElementById('extToken').value = state.profile.token || '';
  document.getElementById('extStPat').value = state.profile.smartThingsPat || '';
  document.getElementById('extCertLink').href = `https://${state.profile.ip || '192.168.1.13'}:${state.profile.port || 8002}/api/v2/`;
}

document.getElementById('extConfigForm').addEventListener('submit', (e) => {
  e.preventDefault();
  state.profile.ip = document.getElementById('extIp').value.trim() || '192.168.1.13';
  state.profile.port = Number(document.getElementById('extPort').value) || 8002;
  state.profile.token = document.getElementById('extToken').value.trim();
  state.profile.smartThingsPat = document.getElementById('extStPat').value.trim();
  state.demoMode = false;
  prefDemo.checked = false;
  saveState(state);
  syncSettingsForm();
  tvClient.setProfile(state.profile);
  tvClient.setDemoMode(false);
  tvClient.connect();
  showToast('Guardado · Conectando...');
});

connectBtn.addEventListener('click', () => {
  if (state.demoMode) { switchTab('settings', 3); return; }
  tvClient.connect(false);
  showToast('Conectando a mía TV...');
});
island.addEventListener('click', () => switchTab('settings', 3));
bannerPinBtn?.addEventListener('click', openPinnedWindow);
document.getElementById('extPinWindowBtn')?.addEventListener('click', openPinnedWindow);

// Si el puente sincroniza token/SmartThings desde la web en otra pestaña, reconectamos al instante
if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !changes[STORAGE_KEY]) return;
    const next = changes[STORAGE_KEY].newValue;
    if (!next || !next.profile) return;
    const tokenChanged = next.profile.token && next.profile.token !== state.profile.token;
    const patChanged = next.profile.smartThingsPat && next.profile.smartThingsPat !== state.profile.smartThingsPat;
    state = { ...state, ...next, profile: { ...DEFAULT_MIA_TV, ...next.profile } };
    syncedApps = Array.isArray(state.profile.installedApps) ? state.profile.installedApps : syncedApps;
    applyTheme(state.theme);
    syncSettingsForm();
    tvClient.setProfile(state.profile);
    renderHdmiStrip();
    renderApps();
    if ((tokenChanged || patChanged) && !state.demoMode) {
      showToast('Token sincronizado desde Web App ✓');
      tvClient.connect(false);
    }
  });
}

// PC KEYBOARD SHORTCUTS
window.addEventListener('keydown', (e) => {
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  const map = {
    ArrowUp: ['KEY_UP', 'Arriba'], ArrowDown: ['KEY_DOWN', 'Abajo'],
    ArrowLeft: ['KEY_LEFT', 'Izquierda'], ArrowRight: ['KEY_RIGHT', 'Derecha'],
    Enter: ['KEY_ENTER', 'OK'], Backspace: ['KEY_RETURN', 'Atrás'], Escape: ['KEY_EXIT', 'Salir'],
    '+': ['KEY_VOLUP', 'Volumen +'], '=': ['KEY_VOLUP', 'Volumen +'],
    '-': ['KEY_VOLDOWN', 'Volumen −'], m: ['KEY_MUTE', 'Silenciar'], M: ['KEY_MUTE', 'Silenciar'],
    h: ['KEY_HOME', 'Inicio'], H: ['KEY_HOME', 'Inicio']
  };
  if (map[e.key]) { e.preventDefault(); triggerKey(map[e.key][0], map[e.key][1]); }
});

// INIT
(async () => {
  state = await loadState();
  syncedApps = Array.isArray(state.profile.installedApps) ? state.profile.installedApps : [];
  applyTheme(state.theme);
  prefDemo.checked = Boolean(state.demoMode);
  syncSettingsForm();
  tvClient.setProfile(state.profile);
  renderHdmiStrip();
  renderApps();
  if (state.demoMode) tvClient.setDemoMode(true);
  else tvClient.connect(false);
})();
