import {
  DEFAULT_MIA_TV,
  DEFAULT_MACROS,
  VERIFIED_APPS,
  SamsungTVClient
} from './tv-client.js';

const STORAGE_KEY = 'mia_tv_remote_daylight_v4';

function loadState() {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ||
      localStorage.getItem('mia_tv_remote_apple_v2') ||
      localStorage.getItem('mia_tv_remote_state_v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        profiles: Array.isArray(parsed.profiles) && parsed.profiles.length
          ? parsed.profiles.map((p) => ({ ...DEFAULT_MIA_TV, ...p }))
          : [{ ...DEFAULT_MIA_TV }],
        activeProfileId: parsed.activeProfileId || DEFAULT_MIA_TV.id,
        macros: Array.isArray(parsed.macros) && parsed.macros.length ? parsed.macros : structuredClone(DEFAULT_MACROS),
        textHistory: Array.isArray(parsed.textHistory) ? parsed.textHistory : [],
        prefs: {
          demoMode: false,
          haptics: true,
          sound: false,
          wakeLock: false,
          leftHand: false,
          remoteLayout: 'quick', // 'quick' | 'full'
          ...(parsed.prefs || {})
        }
      };
    }
  } catch (_) {}
  return {
    profiles: [{ ...DEFAULT_MIA_TV }],
    activeProfileId: DEFAULT_MIA_TV.id,
    macros: structuredClone(DEFAULT_MACROS),
    textHistory: [],
    prefs: {
      demoMode: false,
      haptics: true,
      sound: false,
      wakeLock: false,
      leftHand: false,
      remoteLayout: 'quick'
    }
  };
}

const appState = loadState();
let syncedTvApps = [];
let wakeLockSentinel = null;
let sleepTimerInterval = null;
let sleepTimerEndsAt = 0;
let toastTimer = null;
let islandPulseTimer = null;
let audioCtx = null;
let draftMacroSteps = [];
let visualVolLevel = 55;
let deferredInstallPrompt = null;

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(appState)); } catch (_) {}
}

function getActiveProfile() {
  return appState.profiles.find((p) => p.id === appState.activeProfileId) || appState.profiles[0];
}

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

// ── DYNAMIC ISLAND PULSE & TOAST ───────────────────────────────
const dynamicIsland = document.getElementById('openConnectSheetBtn');
const toastEl = document.getElementById('toast');

function pulseIsland() {
  dynamicIsland.classList.add('pulse');
  clearTimeout(islandPulseTimer);
  islandPulseTimer = setTimeout(() => dynamicIsland.classList.remove('pulse'), 340);
}

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('visible');
  pulseIsland();
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('visible'), 1800);
}

// ── TV CLIENT ──────────────────────────────────────────────────
const tvClient = new SamsungTVClient({
  onStateChange(state, error) {
    renderConnectionState(state, error);
  },
  onToken(newToken) {
    const profile = getActiveProfile();
    profile.token = newToken;
    saveState();
    renderSettingsForm();
    showToast('Token guardado — próximas conexiones automáticas');
  },
  onSmartThingsDevice(deviceId, label) {
    const profile = getActiveProfile();
    profile.smartThingsDeviceId = deviceId;
    saveState();
    renderSettingsForm();
    showToast(`SmartThings vinculado: ${label || 'mía TV'}`);
  },
  onInstalledApps(apps) {
    syncedTvApps = apps;
    renderAppsGrid();
    showToast(`${apps.length} apps sincronizadas`);
  },
  onLog(_entry, allLogs) {
    renderLogs(allLogs);
  }
});

// ── DOM REFS ───────────────────────────────────────────────────
const statusDot = document.getElementById('statusDot');
const headerTvName = document.getElementById('headerTvName');
const headerTvMeta = document.getElementById('headerTvMeta');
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
const volLevelBar = document.getElementById('volLevelBar');
const appsGrid = document.getElementById('appsGrid');
const appSearchInput = document.getElementById('appSearchInput');
const macrosList = document.getElementById('macrosList');
const logConsole = document.getElementById('logConsole');
const viewsContainer = document.getElementById('viewsContainer');

// ── PWA / ANDROID WEBAPK INSTALL HANDLER ───────────────────────
const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

function updateInstallUI() {
  if (isStandalone()) {
    installBanner.classList.add('hidden');
    installStatusText.textContent = 'Ya estás usando mía TV instalada como App nativa.';
    const btn = document.getElementById('settingsInstallBtn');
    if (btn) btn.textContent = 'App ya instalada ✓';
    const hdrBtn = document.getElementById('headerInstallBtn');
    if (hdrBtn) hdrBtn.classList.add('hidden');
  } else if (deferredInstallPrompt) {
    installBanner.classList.remove('hidden');
    installStatusText.textContent = 'Lista para instalar ahora como WebAPK nativo en tu celular.';
  }
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  updateInstallUI();
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  installBanner.classList.add('hidden');
  showToast('¡mía TV instalada como App en tu celular!');
  updateInstallUI();
});

async function triggerAppInstall() {
  feedbackPulse(true);
  if (isStandalone()) {
    showToast('La app ya está instalada en tu dispositivo');
    return;
  }
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installBanner.classList.add('hidden');
    if (outcome === 'accepted') {
      showToast('Instalando mía TV como App (WebAPK)...');
    }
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

  headerTvName.textContent = profile.name;
  sheetTitle.textContent = profile.name;
  sheetSubtitle.textContent = isCloud
    ? `${profile.model} · SmartThings Cloud (0 certs)`
    : `${profile.model} · ${profile.ip}:${profile.port}`;
  sheetCertBtn.href = certUrl;
  trustCertLink.href = certUrl;

  statusDot.className = `status-dot ${state}`;
  quickConnectBtn.classList.toggle('is-connected', state === 'connected' || state === 'demo');
  dynamicIsland.classList.toggle('active-signal', state === 'connected' || state === 'demo' || state === 'pairing');

  const metaByState = {
    disconnected: isCloud ? 'Cloud · Toca para conectar' : `${profile.ip} · Toca para conectar`,
    connecting: isCloud ? 'Conectando SmartThings...' : `Conectando a ${profile.ip}...`,
    pairing: `Acepta "Permitir" en ${profile.name}`,
    connected: isCloud ? 'Conectado · SmartThings Cloud' : `Conectado · ${profile.ip}`,
    demo: 'Modo Demo · Simulación',
    error: isCloud ? 'Revisar SmartThings' : 'Certificado / Red pendiente'
  };
  headerTvMeta.textContent = metaByState[state] || profile.ip;

  const sheetLabels = {
    disconnected: ['Listo para conectar', 'Confía una vez en el certificado local (:8002) de mía TV para activar el control y el lanzamiento directo de apps, o usa SmartThings Cloud.'],
    connecting: ['Conectando...', isCloud ? 'Conectando con Samsung SmartThings Cloud...' : `Abriendo canal seguro WSS a ${profile.ip}:${profile.port}...`],
    pairing: ['Autoriza en el televisor', `Selecciona "Permitir" en la pantalla de ${profile.name} una sola vez.`],
    connected: ['Conectado correctamente', isCloud ? 'Control en la nube activo (HTTPS oficial, sin certificados).' : `Control directo y lanzamiento REST de apps activos con ${profile.name}.`],
    demo: ['Modo Demo activo', 'Todos los botones, apps rápidas, gestos y atajos se simulan localmente.'],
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
    bannerText.textContent = `Pulsa "Permitir" en la pantalla de ${profile.name}.`;
    bannerActionBtn.textContent = 'Guía';
    bannerActionBtn.onclick = () => openConnectSheet();
  } else if (state === 'error' && error?.code === 'cert_required') {
    contextBanner.classList.add('danger');
    bannerIcon.textContent = '🔐';
    bannerText.textContent = 'Confía 1 vez en el cert. (:8002) para control y apps.';
    bannerActionBtn.textContent = 'Confiar';
    bannerActionBtn.onclick = () => window.open(certUrl, '_blank', 'noopener');
  } else if (state === 'error') {
    contextBanner.classList.add('danger');
    bannerIcon.textContent = '⚠️';
    bannerText.textContent = error?.message || 'Sin conexión con mía TV.';
    bannerActionBtn.textContent = 'Ajustes';
    bannerActionBtn.onclick = () => switchTab('settings', 4);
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

// ── FLOATING TAB BAR ───────────────────────────────────────────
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

// ── 1-TAP STREAMING APPS RIBBON ON CONTROL TAB ─────────────────
document.querySelectorAll('[data-launch-app]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const appId = btn.dataset.launchApp;
    const name = btn.dataset.appName || 'App';
    feedbackPulse(true);
    showToast(`Abriendo ${name} en mía TV...`);
    await tvClient.launchApp(appId, 'NATIVE_LAUNCH');
  });
});

// ── TURBO QUICK ACTIONS & HOLD FUNCTIONS ───────────────────────
document.getElementById('volDownBurstBtn').addEventListener('click', async () => {
  feedbackPulse(true);
  visualVolLevel = Math.max(8, visualVolLevel - 20);
  volLevelBar.style.height = `${visualVolLevel}%`;
  showToast('Bajando volumen (−5)');
  await tvClient.sendKeyBurst('KEY_VOLDOWN', 5, 130);
});

document.getElementById('volUpBurstBtn').addEventListener('click', async () => {
  feedbackPulse(true);
  visualVolLevel = Math.min(100, visualVolLevel + 20);
  volLevelBar.style.height = `${visualVolLevel}%`;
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

function triggerKey(keyCode, label, strong = false, levelHint = null) {
  feedbackPulse(strong);
  tvClient.sendKey(keyCode, 'Click');
  if (levelHint === 'vol-up') {
    visualVolLevel = Math.min(100, visualVolLevel + 6);
    volLevelBar.style.height = `${visualVolLevel}%`;
  } else if (levelHint === 'vol-down') {
    visualVolLevel = Math.max(8, visualVolLevel - 6);
    volLevelBar.style.height = `${visualVolLevel}%`;
  }
  showToast(label || keyCode.replace('KEY_', ''));
}

function bindRemoteButtons() {
  document.querySelectorAll('[data-key]').forEach((btn) => {
    const keyCode = btn.dataset.key;
    const label = btn.dataset.label || keyCode;
    const allowRepeat = btn.dataset.repeat === 'true';
    const levelHint = btn.dataset.level || null;
    const isPower = keyCode === 'KEY_POWER';
    const isWheelBtn = btn.classList.contains('wheel-dir');

    if (!allowRepeat) {
      btn.addEventListener('click', () => triggerKey(keyCode, label, isPower, levelHint));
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
      triggerKey(keyCode, label, false, levelHint);
      repeatTimeout = setTimeout(() => {
        repeatInterval = setInterval(() => triggerKey(keyCode, label, false, levelHint), 160);
      }, 330);
    });

    btn.addEventListener('pointerup', stopRepeat);
    btn.addEventListener('pointerleave', stopRepeat);
    btn.addEventListener('pointercancel', stopRepeat);

    btn.addEventListener('click', () => {
      if (firedOnPointer) { firedOnPointer = false; return; }
      triggerKey(keyCode, label, false, levelHint);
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
    for (let i = 0; i < count; i++) {
      particles.push({
        x, y,
        r: burst ? 10 + Math.random() * 14 : 15 + Math.random() * 9,
        vx: burst ? (Math.random() - 0.5) * 3.2 : (Math.random() - 0.5) * 0.5,
        vy: burst ? (Math.random() - 0.5) * 3.2 : (Math.random() - 0.5) * 0.5,
        alpha: burst ? 0.55 : 0.35,
        hue: 204 + Math.random() * 28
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
      grad.addColorStop(0, `hsla(${p.hue}, 95%, 56%, ${p.alpha})`);
      grad.addColorStop(1, `hsla(${p.hue}, 95%, 56%, 0)`);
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

// ── APPS LIBRARY ───────────────────────────────────────────────
function getCombinedApps() {
  const byId = new Map();
  VERIFIED_APPS.forEach((a) => byId.set(a.appId, { ...a }));
  syncedTvApps.forEach((raw) => {
    const id = String(raw.appId || '');
    if (!id) return;
    const existing = byId.get(id);
    if (existing) {
      existing.verified = true;
      existing.actionType = raw.app_type === 4 ? 'NATIVE_LAUNCH' : 'DEEP_LINK';
      if (raw.name) existing.name = raw.name;
    } else {
      byId.set(id, {
        appId: id, name: raw.name || id, version: '', verified: true,
        actionType: raw.app_type === 4 ? 'NATIVE_LAUNCH' : 'DEEP_LINK',
        color: '#007AFF', color2: '#5856D6', badge: (raw.name || 'APP').slice(0, 3).toUpperCase()
      });
    }
  });
  return Array.from(byId.values()).sort((a, b) => Number(b.verified) - Number(a.verified));
}

function renderAppsGrid() {
  const q = (appSearchInput.value || '').trim().toLowerCase();
  const list = getCombinedApps().filter(
    (app) => !q || app.name.toLowerCase().includes(q) || app.appId.toLowerCase().includes(q)
  );
  appsGrid.innerHTML = '';
  if (!list.length) {
    appsGrid.innerHTML = '<p class="ios-card-sub">No se encontraron aplicaciones.</p>';
    return;
  }
  list.forEach((app) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'app-card';
    btn.innerHTML = `
      <span class="app-squircle" style="background: linear-gradient(145deg, ${app.color}, ${app.color2 || '#1c1c1e'});">${escapeHtml(app.badge)}</span>
      <span class="app-info">
        <span class="app-title">${escapeHtml(app.name)}</span>
        <span class="app-sub">
          ${app.verified ? '<span class="verified-dot"></span>Instalada' : 'Catálogo Tizen'}
          ${app.version ? `· v${escapeHtml(app.version.split('.')[0])}` : ''}
        </span>
      </span>
    `;
    btn.addEventListener('click', async () => {
      feedbackPulse(true);
      showToast(`Abriendo ${app.name} en mía TV...`);
      await tvClient.launchApp(app.appId, app.actionType);
    });
    appsGrid.appendChild(btn);
  });
}

appSearchInput.addEventListener('input', renderAppsGrid);
document.getElementById('syncAppsBtn').addEventListener('click', () => {
  feedbackPulse(false); tvClient.requestInstalledApps(); showToast('Sincronizando apps con mía TV...');
});
document.getElementById('openUrlForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const url = document.getElementById('tvUrlInput').value.trim();
  if (!url) return;
  feedbackPulse(true); tvClient.openUrl(url); showToast('Abriendo sitio web en mía TV...');
});
document.getElementById('customAppForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('customAppIdInput').value.trim();
  if (!id) return;
  feedbackPulse(true); showToast(`Lanzando ${id}...`); await tvClient.launchApp(id, 'NATIVE_LAUNCH');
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

// ── SHORTCUTS / MACROS ─────────────────────────────────────────
function renderMacros() {
  macrosList.innerHTML = '';
  appState.macros.forEach((macro) => {
    const card = document.createElement('div');
    card.className = 'macro-card';
    card.innerHTML = `
      <div>
        <div class="macro-name">${escapeHtml(macro.name)}</div>
        <div class="macro-desc">${escapeHtml(macro.description || `${macro.steps.length} acción(es)`)}</div>
      </div>
      <div class="macro-actions">
        <button class="macro-run-btn" type="button">Ejecutar</button>
        <button class="macro-del-btn" type="button" aria-label="Eliminar">✕</button>
      </div>
    `;
    const runBtn = card.querySelector('.macro-run-btn');
    runBtn.addEventListener('click', async () => {
      feedbackPulse(true); runBtn.disabled = true; runBtn.textContent = 'En curso…';
      await tvClient.runMacro(macro.steps, (idx, total, step) => { if (step) showToast(`${macro.name} (${idx + 1}/${total})`); });
      runBtn.disabled = false; runBtn.textContent = 'Ejecutar'; showToast(`Atajo "${macro.name}" completado`);
    });
    card.querySelector('.macro-del-btn').addEventListener('click', () => {
      appState.macros = appState.macros.filter((m) => m.id !== macro.id);
      saveState(); renderMacros(); showToast('Atajo eliminado');
    });
    macrosList.appendChild(card);
  });
}

const macroSheetBackdrop = document.getElementById('macroSheetBackdrop');
const macroStepsPreview = document.getElementById('macroStepsPreview');
function renderDraftMacroSteps() {
  if (!draftMacroSteps.length) { macroStepsPreview.innerHTML = '<span class="ios-card-sub">Agrega 1 o más pasos.</span>'; return; }
  macroStepsPreview.innerHTML = '';
  draftMacroSteps.forEach((s, i) => {
    const b = document.createElement('span'); b.className = 'step-badge'; b.textContent = `${i + 1}. ${s.label}`;
    macroStepsPreview.appendChild(b);
  });
}
document.getElementById('openMacroModalBtn').addEventListener('click', () => {
  draftMacroSteps = []; document.getElementById('newMacroForm').reset(); renderDraftMacroSteps(); macroSheetBackdrop.classList.remove('hidden');
});
document.getElementById('closeMacroSheetBtn').addEventListener('click', () => macroSheetBackdrop.classList.add('hidden'));
macroSheetBackdrop.addEventListener('click', (e) => { if (e.target === macroSheetBackdrop) macroSheetBackdrop.classList.add('hidden'); });
document.getElementById('addMacroStepBtn').addEventListener('click', () => {
  const sel = document.getElementById('macroStepSelect');
  const [type, value] = sel.value.split(':');
  draftMacroSteps.push({ type, value, label: sel.options[sel.selectedIndex].text, delay: type === 'app' ? 1400 : 350 });
  renderDraftMacroSteps(); feedbackPulse(false);
});
document.getElementById('newMacroForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('macroNameInput').value.trim();
  const description = document.getElementById('macroDescInput').value.trim();
  if (!name || !draftMacroSteps.length) { showToast('Agrega nombre y al menos 1 paso'); return; }
  appState.macros.unshift({ id: `macro-${Date.now()}`, name, description: description || `${draftMacroSteps.length} pasos`, steps: [...draftMacroSteps] });
  saveState(); renderMacros(); macroSheetBackdrop.classList.add('hidden'); showToast(`Atajo "${name}" guardado`);
});

// ── TRANSPORT MODE, PROFILES & SETTINGS ────────────────────────
const transportPills = document.querySelectorAll('.transport-pill');
const panelLocalCert = document.getElementById('panelLocalCert');
const panelSmartThings = document.getElementById('panelSmartThings');

function syncTransportUI() {
  const mode = getActiveProfile().transport || 'local';
  transportPills.forEach((p) => p.classList.toggle('active', p.dataset.transport === mode));
  panelLocalCert.classList.toggle('hidden', mode !== 'local');
  panelSmartThings.classList.toggle('hidden', mode !== 'smartthings');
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
  p.transport = 'smartthings';
  p.smartThingsPat = document.getElementById('cfgStPat').value.trim();
  p.smartThingsDeviceId = document.getElementById('cfgStDeviceId').value.trim();
  appState.prefs.demoMode = false; saveState(); syncPrefsUI(); tvClient.setDemoMode(false); applyActiveProfile(true);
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
  const p = getActiveProfile(); tvClient.setProfile(p);
  renderProfiles(); renderSettingsForm(); renderConnectionState(tvClient.state, tvClient.lastError);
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
  const p = getActiveProfile(); p.token = ''; saveState(); renderSettingsForm(); showToast('Token limpiado');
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
  const p = getActiveProfile(); p.transport = 'smartthings'; saveState(); applyActiveProfile(false); closeConnectSheet(); switchTab('settings', 4);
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
  const map = {
    ArrowUp: ['KEY_UP', 'Arriba'], ArrowDown: ['KEY_DOWN', 'Abajo'],
    ArrowLeft: ['KEY_LEFT', 'Izquierda'], ArrowRight: ['KEY_RIGHT', 'Derecha'],
    Enter: ['KEY_ENTER', 'OK'], Backspace: ['KEY_RETURN', 'Atrás'], Escape: ['KEY_EXIT', 'Salir'],
    '+': ['KEY_VOLUP', 'Volumen +', 'vol-up'], '=': ['KEY_VOLUP', 'Volumen +', 'vol-up'],
    '-': ['KEY_VOLDOWN', 'Volumen −', 'vol-down'], m: ['KEY_MUTE', 'Silenciar'], M: ['KEY_MUTE', 'Silenciar'],
    h: ['KEY_HOME', 'Inicio'], H: ['KEY_HOME', 'Inicio']
  };
  if (map[e.key]) { e.preventDefault(); triggerKey(map[e.key][0], map[e.key][1], false, map[e.key][2] || null); }
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    if (appState.prefs.wakeLock) applyWakeLock(true);
    if (!appState.prefs.demoMode && tvClient.state === 'disconnected' && (getActiveProfile().token || getActiveProfile().smartThingsPat)) {
      tvClient.connect();
    }
  }
});

function escapeHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ── INIT ───────────────────────────────────────────────────────
bindRemoteButtons();
syncPrefsUI();
applyActiveProfile(false);
renderAppsGrid();
renderTextHistory();
renderMacros();
renderLogs(tvClient.logs);
updateInstallUI();

if (appState.prefs.demoMode) {
  tvClient.setDemoMode(true);
} else if (getActiveProfile().token || (getActiveProfile().transport === 'smartthings' && getActiveProfile().smartThingsPat)) {
  tvClient.connect();
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').then((reg) => {
      reg.update().catch(() => {});
    }).catch(() => {});
  });
}
