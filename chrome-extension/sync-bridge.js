/**
 * Puente automático Web App -> Extensión de Chrome.
 * Si ya vinculaste mía TV en https://diegodusan.github.io/mia-tv-remote/,
 * sincroniza automáticamente el Token, IP, SmartThings PAT, HDMI reales,
 * apps instaladas y Modo Noche hacia la extensión sin volver a emparejar.
 */
(() => {
  // Señalizar a la página web que la extensión mía TV ya está instalada y activa
  try {
    const version = (typeof chrome !== 'undefined' && chrome.runtime?.getManifest)
      ? chrome.runtime.getManifest().version
      : '2.2.1';
    document.documentElement.dataset.miaExtInstalled = 'true';
    document.documentElement.dataset.miaExtVersion = version;
    document.documentElement.classList.add('has-mia-ext');
    window.dispatchEvent(new CustomEvent('mia-ext-detected', { detail: { version } }));
  } catch (_) {}

  const EXT_KEY = 'mia_tv_chrome_ext_v2';
  const WEB_KEYS = [
    'mia_tv_remote_v6',
    'mia_tv_remote_daylight_v5',
    'mia_tv_remote_daylight_v4',
    'mia_tv_remote_apple_v2'
  ];

  function readWebState() {
    for (const k of WEB_KEYS) {
      try {
        const raw = localStorage.getItem(k);
        if (raw) return JSON.parse(raw);
      } catch (_) {}
    }
    return null;
  }

  async function pushToExtension() {
    if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) return;
    const web = readWebState();
    if (!web || !Array.isArray(web.profiles) || !web.profiles.length) return;
    const active = web.profiles.find((p) => p.id === web.activeProfileId) || web.profiles[0];
    if (!active) return;

    try {
      const existingWrap = await chrome.storage.local.get(EXT_KEY);
      const existing = existingWrap[EXT_KEY] || { profile: {}, theme: 'dark', demoMode: false };
      const prevProfile = existing.profile || {};

      // Combinar sin perder token ni PAT si la extensión ya tiene uno más reciente
      const mergedProfile = {
        ...prevProfile,
        name: active.name || prevProfile.name || 'mía TV',
        ip: active.ip || prevProfile.ip || '192.168.1.13',
        port: active.port || prevProfile.port || 8002,
        protocol: active.protocol || prevProfile.protocol || 'wss',
        transport: active.transport || prevProfile.transport || 'auto',
        clientName: active.clientName || prevProfile.clientName || 'ControlWebMiaTV',
        token: active.token || prevProfile.token || '',
        pairedForever: Boolean(active.pairedForever || active.token || prevProfile.pairedForever || prevProfile.token),
        smartThingsPat: active.smartThingsPat || prevProfile.smartThingsPat || '',
        smartThingsDeviceId: active.smartThingsDeviceId || prevProfile.smartThingsDeviceId || '',
        hdmiSources: Array.isArray(active.hdmiSources) && active.hdmiSources.length ? active.hdmiSources : (prevProfile.hdmiSources || []),
        installedApps: Array.isArray(active.installedApps) && active.installedApps.length ? active.installedApps : (prevProfile.installedApps || []),
        hiddenAppIds: Array.isArray(active.hiddenAppIds) ? active.hiddenAppIds : (prevProfile.hiddenAppIds || [])
      };

      const nextState = {
        ...existing,
        profile: mergedProfile,
        theme: web.prefs?.theme || existing.theme || 'dark',
        syncedFromWebAt: Date.now()
      };

      await chrome.storage.local.set({ [EXT_KEY]: nextState });
    } catch (_) {}
  }

  pushToExtension();
  window.addEventListener('storage', pushToExtension);
  setInterval(pushToExtension, 4000);
})();
