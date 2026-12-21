/**
 * Samsung Tizen Smart TV — Motor Híbrido Eterno (Local WSS + SmartThings)
 *
 * Modos de transporte:
 *  - 'auto' (Predeterminado · Híbrido Eterno):
 *      * Vinculación única en Wi-Fi (guarda token para siempre).
 *      * Reconexión silenciosa infinita: si el TV está apagado entra en estado "standby"
 *        (nunca pide certificado de nuevo) y reconecta solo en <2s apenas enciende.
 *      * Si vinculas SmartThings 1 sola vez:
 *          - Al pulsar Encender (🔴) en standby despierta físicamente a mía TV.
 *          - Los cambios directos de HDMI (HDMI 1/2/3 y TV Vivo) funcionan 100% exactos
 *            usando samsungvd.mediaInputSource / mediaInputSource.
 *          - Las aplicaciones tienen respaldo instantáneo vía custom.launchapp.
 *  - 'local': Solo Wi-Fi local WSS (:8002) con reconexión eterna en standby.
 *  - 'smartthings': Solo SmartThings Cloud (0 certificados, funciona desde cualquier red).
 *
 * Preconfigurado para: mía TV — Samsung QN75Q60DAKXZL (75" QLED Q60D 4K, Tizen 2024)
 */

export const MIA_TV_CERT_INFO = {
  subjectCN: 'Samsung SmartViewSDK Cert. G2',
  issuerCN: 'SmartViewSDK Root CA G2',
  validFrom: '2022-04-07',
  validTo: '2072-03-25',
  fingerprint256: '8F:D9:78:33:AE:AF:03:25:4E:E9:36:53:0E:32:47:B4:0B:03:46:84:B3:33:3D:AB:F9:3E:2F:D8:76:31:FA:48',
  appleProfilePath: './certs/mia-tv-apple.mobileconfig',
  rootCertPath: './certs/samsung-smartview-root-ca-g2.cer',
  leafCertPath: './certs/mia-tv-samsung.cer'
};

export const DEFAULT_MIA_TV = {
  id: 'mia-tv-default',
  name: 'mía TV',
  model: 'QN75Q60DAKXZL',
  modelLabel: 'Samsung 75" QLED Q60D 4K',
  os: 'Tizen (2024)',
  resolution: '3840×2160 (4K UHD)',
  ip: '192.168.1.13',
  mac: '20:15:DE:6A:97:BE',
  port: 8002,
  protocol: 'wss',
  transport: 'auto', // 'auto' | 'local' | 'smartthings'
  clientName: 'ControlWebMiaTV',
  token: '',
  pairedForever: false,
  smartThingsPat: '',
  smartThingsDeviceId: '',
  hdmiSources: [],
  capabilities: {
    tokenAuth: true,
    touchPad: true,
    imeSync: true,
    voiceControl: true,
    gamePad: true,
    fourDirections: true
  }
};

/**
 * Catálogo oficial para Samsung Tizen 2024 (QN75Q60DAKXZL).
 * Nota clave Tizen:
 *  - Las apps de streaming (app_type === 2) requieren actionType: 'DEEP_LINK' por WebSocket
 *    (ed.apps.launch) con metaTag: '', y también aceptan POST REST :8002 y SmartThings custom.launchapp.
 *  - Las apps nativas del sistema (app_type === 4, ej: navegador) usan 'NATIVE_LAUNCH'.
 */
export const VERIFIED_APPS = [
  {
    appId: '3201907018807',
    altIds: ['11101200001'],
    name: 'Netflix',
    shortName: 'Netflix',
    version: '80.24.16020',
    verified: true,
    pinned: true,
    actionType: 'DEEP_LINK',
    color: '#E50914',
    color2: '#8B0000',
    badge: 'N',
    category: 'streaming'
  },
  {
    appId: '111299001912',
    altIds: ['9Ur5IzDKqV.TizenYouTube'],
    name: 'YouTube',
    shortName: 'YouTube',
    version: '2.1.527',
    verified: true,
    pinned: true,
    actionType: 'DEEP_LINK',
    color: '#FF0033',
    color2: '#99001E',
    badge: '▶',
    category: 'streaming'
  },
  {
    appId: '3201910019365',
    altIds: ['3201512006785'],
    name: 'Prime Video',
    shortName: 'Prime',
    version: '5.3.22',
    verified: true,
    pinned: true,
    actionType: 'DEEP_LINK',
    color: '#00A8E1',
    color2: '#005689',
    badge: 'P',
    category: 'streaming'
  },
  {
    appId: '3201901017640',
    altIds: ['3202204027038', 'MCmYXNxgcu.DisneyPlus'],
    name: 'Disney+',
    shortName: 'Disney+',
    version: '26.4.0',
    verified: true,
    pinned: true,
    actionType: 'DEEP_LINK',
    color: '#1A5CFF',
    color2: '#0A1E66',
    badge: 'D+',
    category: 'streaming'
  },
  {
    appId: '3202301029760',
    altIds: ['3201601007230'],
    name: 'Max',
    shortName: 'Max',
    version: '22.1.0',
    verified: true,
    pinned: true,
    actionType: 'DEEP_LINK',
    color: '#7C3AED',
    color2: '#3B0764',
    badge: 'M',
    category: 'streaming'
  },
  {
    appId: '3201606009684',
    altIds: ['111299001705'],
    name: 'Spotify',
    shortName: 'Spotify',
    version: '2.1.71',
    verified: true,
    pinned: true,
    actionType: 'DEEP_LINK',
    color: '#1DB954',
    color2: '#0C5926',
    badge: '♫',
    category: 'music'
  },
  {
    appId: '3201807016597',
    altIds: [],
    name: 'Apple TV',
    shortName: 'Apple TV',
    version: '',
    verified: false,
    pinned: false,
    actionType: 'DEEP_LINK',
    color: '#3A3A3C',
    color2: '#1C1C1E',
    badge: 'tv+',
    category: 'streaming'
  },
  {
    appId: '3201909019271',
    altIds: [],
    name: 'Samsung TV Plus',
    shortName: 'TV Plus',
    version: '',
    verified: false,
    pinned: false,
    actionType: 'DEEP_LINK',
    color: '#0A84FF',
    color2: '#004099',
    badge: 'TV+',
    category: 'live'
  },
  {
    appId: '3202203026841',
    altIds: [],
    name: 'Twitch',
    shortName: 'Twitch',
    version: '',
    verified: false,
    pinned: false,
    actionType: 'DEEP_LINK',
    color: '#9146FF',
    color2: '#4C1D95',
    badge: 'TW',
    category: 'live'
  },
  {
    appId: '3201512006963',
    altIds: [],
    name: 'Plex',
    shortName: 'Plex',
    version: '',
    verified: false,
    pinned: false,
    actionType: 'DEEP_LINK',
    color: '#E5A00D',
    color2: '#7C4F00',
    badge: 'PLX',
    category: 'media'
  },
  {
    appId: '3202104023482',
    altIds: [],
    name: 'Crunchyroll',
    shortName: 'Crunchy',
    version: '',
    verified: false,
    pinned: false,
    actionType: 'DEEP_LINK',
    color: '#F47521',
    color2: '#9A3412',
    badge: 'CR',
    category: 'streaming'
  },
  {
    appId: '3202011022131',
    altIds: [],
    name: 'ViX',
    shortName: 'ViX',
    version: '',
    verified: false,
    pinned: false,
    actionType: 'DEEP_LINK',
    color: '#FF5500',
    color2: '#992A00',
    badge: 'ViX',
    category: 'streaming'
  },
  {
    appId: '3201710014981',
    altIds: [],
    name: 'Paramount+',
    shortName: 'Paramount',
    version: '',
    verified: false,
    pinned: false,
    actionType: 'DEEP_LINK',
    color: '#0064FF',
    color2: '#002E8A',
    badge: 'P+',
    category: 'streaming'
  },
  {
    appId: 'org.tizen.browser',
    altIds: [],
    name: 'Internet Samsung',
    shortName: 'Web',
    version: '',
    verified: false,
    pinned: false,
    actionType: 'NATIVE_LAUNCH',
    color: '#2563EB',
    color2: '#1D4ED8',
    badge: 'WEB',
    category: 'system'
  },
  {
    appId: '3201710015037',
    altIds: [],
    name: 'Galería',
    shortName: 'Galería',
    version: '',
    verified: false,
    pinned: false,
    actionType: 'NATIVE_LAUNCH',
    color: '#FF375F',
    color2: '#881337',
    badge: 'GAL',
    category: 'system'
  },
  {
    appId: '3201907018784',
    altIds: [],
    name: 'TikTok',
    shortName: 'TikTok',
    version: '',
    verified: false,
    pinned: false,
    actionType: 'DEEP_LINK',
    color: '#25F4EE',
    color2: '#FE2C55',
    badge: 'TT',
    category: 'social'
  }
];

export const HDMI_SOURCES = [
  { id: 'HDMI1', label: 'HDMI 1', localKey: 'KEY_HDMI1' },
  { id: 'HDMI2', label: 'HDMI 2', localKey: 'KEY_HDMI2' },
  { id: 'HDMI3', label: 'HDMI 3', localKey: 'KEY_HDMI3' },
  { id: 'digitalTv', label: 'TV Vivo', localKey: 'KEY_TV' }
];

export function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function mapKeyToSmartThingsCommand(keyCode) {
  const remoteMap = {
    KEY_UP: 'UP', KEY_DOWN: 'DOWN', KEY_LEFT: 'LEFT', KEY_RIGHT: 'RIGHT',
    KEY_ENTER: 'OK', KEY_RETURN: 'BACK', KEY_HOME: 'HOME', KEY_MENU: 'MENU',
    KEY_EXIT: 'EXIT', KEY_INFO: 'INFO', KEY_GUIDE: 'GUIDE', KEY_SOURCE: 'SOURCE',
    KEY_MORE: 'MENU', KEY_PLAY_PAUSE: 'PLAY_BACK'
  };
  if (remoteMap[keyCode]) {
    return { component: 'main', capability: 'samsungvd.remoteControl', command: 'send', arguments: [remoteMap[keyCode]] };
  }
  switch (keyCode) {
    case 'KEY_VOLUP': return { component: 'main', capability: 'audioVolume', command: 'volumeUp' };
    case 'KEY_VOLDOWN': return { component: 'main', capability: 'audioVolume', command: 'volumeDown' };
    case 'KEY_MUTE': return { component: 'main', capability: 'audioMute', command: 'mute' };
    case 'KEY_CHUP': return { component: 'main', capability: 'tvChannel', command: 'channelUp' };
    case 'KEY_CHDOWN': return { component: 'main', capability: 'tvChannel', command: 'channelDown' };
    case 'KEY_PLAY': return { component: 'main', capability: 'mediaPlayback', command: 'play' };
    case 'KEY_PAUSE': return { component: 'main', capability: 'mediaPlayback', command: 'pause' };
    case 'KEY_STOP': return { component: 'main', capability: 'mediaPlayback', command: 'stop' };
    case 'KEY_REWIND': return { component: 'main', capability: 'mediaPlayback', command: 'rewind' };
    case 'KEY_FF': return { component: 'main', capability: 'mediaPlayback', command: 'fastForward' };
    case 'KEY_HDMI1': return { component: 'main', capability: 'samsungvd.mediaInputSource', command: 'setInputSource', arguments: ['HDMI1'] };
    case 'KEY_HDMI2': return { component: 'main', capability: 'samsungvd.mediaInputSource', command: 'setInputSource', arguments: ['HDMI2'] };
    case 'KEY_HDMI3': return { component: 'main', capability: 'samsungvd.mediaInputSource', command: 'setInputSource', arguments: ['HDMI3'] };
    case 'KEY_HDMI4': return { component: 'main', capability: 'samsungvd.mediaInputSource', command: 'setInputSource', arguments: ['HDMI4'] };
    case 'KEY_DTV':
    case 'KEY_TV': return { component: 'main', capability: 'samsungvd.mediaInputSource', command: 'setInputSource', arguments: ['digitalTv'] };
    case 'KEY_AMBIENT': return { component: 'main', capability: 'samsungvd.ambient', command: 'setAmbientOn' };
    default: return { component: 'main', capability: 'samsungvd.remoteControl', command: 'send', arguments: [keyCode.replace(/^KEY_/, '')] };
  }
}

export class SamsungTVClient {
  constructor(callbacks = {}) {
    this.ws = null;
    this.profile = { ...DEFAULT_MIA_TV };
    // disconnected | connecting | pairing | connected | standby | waking | demo | error
    this.state = 'disconnected';
    this.activeChannel = 'none'; // 'local' | 'cloud' | 'none'
    this.demoMode = false;
    this.lastError = null;
    this.connectStartedAt = 0;
    this.manualDisconnect = false;
    this.reconnectTimer = null;
    this.reconnectAttempts = 0;
    this.standbyPollTimer = null;
    this.lastSmartThingsSyncAt = 0;
    this.wakingUntil = 0;
    this.pendingQueue = [];
    this.logs = [];
    this.maxLogs = 120;
    this.installedApps = [];
    this.inputSourcesMap = [];
    this.activeInputSource = '';
    this.lastLaunchContext = null;
    this.callbacks = callbacks;
    this.lastPowerState = 'on';
  }

  setProfile(profile) {
    this.profile = { ...DEFAULT_MIA_TV, ...profile };
  }

  hasSmartThings() {
    return Boolean((this.profile.smartThingsPat || '').trim());
  }

  isPairedForever() {
    return Boolean(this.profile.pairedForever || (this.profile.token || '').trim());
  }

  isCloudOnly() {
    return this.profile.transport === 'smartthings';
  }

  isHybridAuto() {
    return !this.profile.transport || this.profile.transport === 'auto';
  }

  setDemoMode(enabled) {
    this.demoMode = Boolean(enabled);
    if (this.demoMode) {
      this.disconnect(true);
      this.activeChannel = 'none';
      this._setState('demo', null);
      this._log('SYS', 'Modo Demo activado — comandos simulados localmente.');
    } else {
      this._setState('disconnected', null);
      this._log('SYS', 'Modo Demo desactivado.');
    }
  }

  getCertUrl() {
    const ip = (this.profile.ip || '192.168.1.13').trim();
    const port = Number(this.profile.port) || 8002;
    return `https://${ip}:${port}/api/v2/`;
  }

  buildWsUrl(forcePlainWs = false) {
    const ip = (this.profile.ip || '192.168.1.13').trim();
    const isHttpsPage = typeof window !== 'undefined' && window.location.protocol === 'https:';
    const protocol = forcePlainWs ? 'ws' : (isHttpsPage ? 'wss' : (this.profile.protocol || 'wss'));
    const port = protocol === 'wss' ? (Number(this.profile.port) || 8002) : 8001;
    const encodedName = encodeURIComponent(utf8ToBase64(this.profile.clientName || 'ControlWebMiaTV'));
    let url = `${protocol}://${ip}:${port}/api/v2/channels/samsung.remote.control?name=${encodedName}`;
    if (protocol === 'wss' && this.profile.token) {
      url += `&token=${encodeURIComponent(this.profile.token)}`;
    }
    return url;
  }

  async connect(silent = false) {
    if (this.demoMode) {
      this._setState('demo', null);
      return;
    }

    this._clearTimers();
    this.manualDisconnect = false;

    if (this.isCloudOnly()) {
      await this._connectSmartThings();
      return;
    }

    this._connectLocalWss(silent);
    if (this.hasSmartThings() && Date.now() - this.lastSmartThingsSyncAt > 45000) {
      this.lastSmartThingsSyncAt = Date.now();
      this.refreshSmartThingsMetadata().catch(() => {});
    }
  }

  // ── SMARTTHINGS CLOUD API (DESPERTAR TV + HDMI DIRECTO + APPS) ──
  async discoverSmartThingsDevices(pat) {
    const cleanPat = String(pat || '').trim();
    if (!cleanPat) throw new Error('Ingresa tu Personal Access Token de SmartThings.');
    const res = await fetch('https://api.smartthings.com/v1/devices', {
      headers: { Authorization: `Bearer ${cleanPat}`, Accept: 'application/json' }
    });
    if (!res.ok) throw new Error(`SmartThings respondió HTTP ${res.status}. Verifica tu token.`);
    const data = await res.json();
    const items = Array.isArray(data.items) ? data.items : [];
    const tvs = items.filter((d) => {
      const label = `${d.label || ''} ${d.name || ''} ${d.ocf?.modelNumber || ''}`.toLowerCase();
      return label.includes('tv') || label.includes('qn75') || label.includes('samsung') ||
        (d.components || []).some((c) => (c.capabilities || []).some((cap) => cap.id === 'tvChannel' || cap.id === 'samsungvd.remoteControl'));
    });
    return tvs.length ? tvs : items;
  }

  async _ensureSmartThingsDeviceId() {
    const pat = (this.profile.smartThingsPat || '').trim();
    if (!pat) return '';
    let deviceId = (this.profile.smartThingsDeviceId || '').trim();
    if (deviceId) return deviceId;

    const devices = await this.discoverSmartThingsDevices(pat);
    const mia = devices.find((d) => /m[ií]a|qn75/i.test(`${d.label || ''} ${d.name || ''} ${d.ocf?.modelNumber || ''}`)) || devices[0];
    if (!mia) throw new Error('No se encontró ningún televisor en tu cuenta SmartThings.');
    deviceId = mia.deviceId;
    this.profile.smartThingsDeviceId = deviceId;
    if (this.callbacks.onSmartThingsDevice) {
      this.callbacks.onSmartThingsDevice(deviceId, mia.label || mia.name);
    }
    return deviceId;
  }

  async refreshSmartThingsMetadata() {
    const pat = (this.profile.smartThingsPat || '').trim();
    if (!pat) return null;
    try {
      const deviceId = await this._ensureSmartThingsDeviceId();
      if (!deviceId) return null;
      const res = await fetch(`https://api.smartthings.com/v1/devices/${encodeURIComponent(deviceId)}/status`, {
        headers: { Authorization: `Bearer ${pat}` }
      });
      if (!res.ok) return null;
      const st = await res.json();
      const main = st?.components?.main || {};
      const sw = main?.switch?.switch?.value;
      if (sw) this.lastPowerState = sw;

      // Detectar nombres reales de entradas HDMI configurados en mía TV + entrada activa actual
      const vdInput = main?.['samsungvd.mediaInputSource'] || {};
      const stdInput = main?.mediaInputSource || {};
      const activeSource = vdInput?.inputSource?.value || stdInput?.inputSource?.value || '';
      if (activeSource) this.activeInputSource = activeSource;

      let sourcesList = [];
      const mapVal = vdInput?.supportedInputSourcesMap?.value;
      if (Array.isArray(mapVal) && mapVal.length) {
        sourcesList = mapVal
          .filter((item) => item && item.id)
          .map((item) => ({
            id: String(item.id),
            name: String(item.name || item.id).trim()
          }));
      } else {
        const rawSupported = vdInput?.supportedInputSources?.value || stdInput?.supportedInputSources?.value;
        if (Array.isArray(rawSupported) && rawSupported.length) {
          sourcesList = rawSupported.map((id) => ({
            id: String(id),
            name: id === 'digitalTv' ? 'TV Vivo' : String(id).replace(/^HDMI(\d+)$/i, 'HDMI $1')
          }));
        }
      }

      if (sourcesList.length) {
        this.inputSourcesMap = sourcesList;
        this.profile.hdmiSources = sourcesList;
        if (this.callbacks.onInputSources) {
          this.callbacks.onInputSources(sourcesList, this.activeInputSource);
        }
      } else if (activeSource && this.callbacks.onInputSources) {
        this.callbacks.onInputSources(this.inputSourcesMap, activeSource);
      }
      return st;
    } catch (_) {
      return null;
    }
  }

  async _connectSmartThings() {
    const pat = (this.profile.smartThingsPat || '').trim();
    if (!pat) {
      this._setState('error', {
        code: 'st_missing_pat',
        message: 'Agrega tu Token de SmartThings en Ajustes para encender y controlar mía TV desde cualquier estado.'
      });
      return;
    }

    this._setState('connecting', null);
    this._log('SYS', 'Conectando vía Samsung SmartThings Cloud...');

    try {
      const st = await this.refreshSmartThingsMetadata();
      if (!st) throw new Error('No se pudo leer el estado de mía TV en SmartThings. Verifica tu token.');
      const sw = st?.components?.main?.switch?.switch?.value;
      this.activeChannel = 'cloud';
      this._log('RX', `SmartThings listo · Estado TV: ${sw || 'disponible'}`);
      this._setState(sw === 'off' ? 'standby' : 'connected', null);
    } catch (err) {
      this._log('ERR', `SmartThings: ${err.message}`);
      this._setState('error', { code: 'st_error', message: err.message });
    }
  }

  async _sendSmartThingsCommands(commands, label = '') {
    const pat = (this.profile.smartThingsPat || '').trim();
    if (!pat) return false;
    try {
      const deviceId = await this._ensureSmartThingsDeviceId();
      if (!deviceId) return false;
      this._log('TX', `[SmartThings] ${label}`, commands);
      const res = await fetch(`https://api.smartthings.com/v1/devices/${encodeURIComponent(deviceId)}/commands`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${pat}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ commands })
      });
      if (!res.ok) {
        const bodyTxt = await res.text().catch(() => '');
        this._log('ERR', `SmartThings HTTP ${res.status}${bodyTxt ? `: ${bodyTxt.slice(0, 90)}` : ''}`);
        return false;
      }
      this._log('RX', `[SmartThings OK] ${label}`);
      return true;
    } catch (err) {
      this._log('ERR', `SmartThings red: ${err.message}`);
      return false;
    }
  }

  /**
   * Despierta físicamente a mía TV cuando está apagado (puertos 8001/8002 cerrados).
   */
  async wakeUpTV() {
    if (this.demoMode) {
      this._log('TX', '[DEMO] Despertando mía TV desde Standby...');
      this._setState('demo', null);
      return { ok: true, method: 'demo' };
    }

    if (!this.hasSmartThings()) {
      this._log('SYS', 'mía TV está apagado (puertos locales cerrados). Vincula SmartThings 1 vez para encenderlo desde Standby.');
      return { ok: false, reason: 'needs_smartthings_wake' };
    }

    this.wakingUntil = Date.now() + 25000;
    this._setState('waking', null);
    this._log('SYS', 'Enviando señal de encendido SmartThings a mía TV...');
    const ok = await this._sendSmartThingsCommands(
      [{ component: 'main', capability: 'switch', command: 'on' }],
      'ENCENDER TV (WAKE)'
    );

    if (!ok) {
      this._setState('standby', null);
      return { ok: false, reason: 'smartthings_failed' };
    }

    this.lastPowerState = 'on';
    if (this.isCloudOnly()) {
      this.activeChannel = 'cloud';
      this._setState('connected', null);
      return { ok: true, method: 'cloud' };
    }

    this._scheduleEternalReconnect(2200);
    return { ok: true, method: 'hybrid_wake' };
  }

  // ── LOCAL WEBSOCKET (WSS :8002) CON RECONEXIÓN ETERNA ────────
  _connectLocalWss(silent = false, forcePlainWs = false) {
    if (this.ws) {
      try {
        this.ws.onopen = null;
        this.ws.onmessage = null;
        this.ws.onerror = null;
        this.ws.onclose = null;
        this.ws.close();
      } catch (_) {}
      this.ws = null;
    }

    const url = this.buildWsUrl(forcePlainWs);
    this.connectStartedAt = Date.now();

    const isWaking = Date.now() < this.wakingUntil;
    if (!silent && this.state !== 'standby' && !isWaking) {
      this._setState('connecting', null);
    }
    if (!silent) {
      this._log('SYS', `Conectando vía ${forcePlainWs ? 'WS :8001' : `WSS :${this.profile.port}`} a ${this.profile.ip}...`);
    }

    try {
      this.ws = new WebSocket(url);
    } catch (err) {
      this._log('ERR', `WebSocket init: ${err.message}`);
      this._setState('error', { code: 'ws_init_error', message: err.message });
      return;
    }

    const timeoutMs = this.isPairedForever() ? 4500 : 12000;
    const openTimeout = setTimeout(() => {
      if (this.ws && this.ws.readyState === WebSocket.CONNECTING) {
        try { this.ws.close(); } catch (_) {}
      }
    }, timeoutMs);

    this.ws.onopen = () => {
      clearTimeout(openTimeout);
      if (!this.profile.token) {
        this._setState('pairing', null);
        this._log('SYS', 'Canal abierto. Acepta "Permitir" en la pantalla de mía TV (solo esta vez).');
      }
    };

    this.ws.onmessage = (event) => {
      let msg;
      try { msg = JSON.parse(event.data); } catch (_) { return; }
      const evt = msg.event || 'unknown';
      this._log('RX', evt, msg);

      if (evt === 'ms.channel.connect') {
        const newToken = msg?.data?.token;
        let changed = false;
        if (newToken && newToken !== this.profile.token) {
          this.profile.token = String(newToken);
          changed = true;
        }
        if (!this.profile.pairedForever) {
          this.profile.pairedForever = true;
          changed = true;
        }
        if (changed && this.callbacks.onToken) {
          this.callbacks.onToken(this.profile.token || 'PAIRED');
        }
        this.activeChannel = 'local';
        this.lastPowerState = 'on';
        this.wakingUntil = 0;
        this.reconnectAttempts = 0;
        this._setState('connected', null);
        // Solo despacha comandos recién pulsados (<2s); nunca envía nada automático al TV al reconectar
        // (evita que ed.installedApp.get saque al TV de HDMI o de la app que estás viendo).
        this._flushQueue();
      } else if (evt === 'ms.channel.unauthorized') {
        this.profile.pairedForever = false;
        this._setState('error', {
          code: 'unauthorized',
          message: 'Permiso rechazado en el TV. Pulsa "Permitir" en mía TV o limpia el token.'
        });
      } else if (evt === 'ms.channel.timeOut') {
        this._setState('error', {
          code: 'pairing_timeout',
          message: 'Se agotó el tiempo para aceptar el permiso en la pantalla de mía TV.'
        });
      } else if (evt === 'ed.installedApp.get') {
        const list = msg?.data?.data || [];
        if (Array.isArray(list)) {
          this.installedApps = list;
          if (this.callbacks.onInstalledApps) this.callbacks.onInstalledApps(list);
        }
      } else if (evt === 'ms.error' && this.lastLaunchContext && Date.now() - this.lastLaunchContext.at < 4000) {
        // Si Tizen rechazó el action_type (ej. DEEP_LINK vs NATIVE_LAUNCH), reintentamos automáticamente con el alterno
        const ctx = this.lastLaunchContext;
        if (!ctx.retriedAction) {
          ctx.retriedAction = true;
          const altAction = ctx.actionType === 'DEEP_LINK' ? 'NATIVE_LAUNCH' : 'DEEP_LINK';
          this._log('SYS', `Reintentando App ${ctx.appId} con ${altAction}...`);
          this._sendWsAppLaunch(ctx.appId, altAction, ctx.metaTag);
        } else if (ctx.altIds && ctx.altIds.length > 0) {
          const nextId = ctx.altIds.shift();
          ctx.appId = nextId;
          ctx.retriedAction = false;
          this._log('SYS', `Probando ID alternativo de app: ${nextId}...`);
          this._sendWsAppLaunch(nextId, 'DEEP_LINK', ctx.metaTag);
        } else if (!ctx.triedCloud && this.hasSmartThings() && !ctx.metaTag) {
          ctx.triedCloud = true;
          this._log('SYS', `Respaldo SmartThings para App ${ctx.originalAppId}...`);
          this._sendSmartThingsCommands(
            [{ component: 'main', capability: 'custom.launchapp', command: 'launchApp', arguments: [ctx.originalAppId] }],
            `APP CLOUD FALLBACK: ${ctx.originalAppId}`
          );
        }
      }
    };

    this.ws.onerror = () => {};

    this.ws.onclose = (ev) => {
      clearTimeout(openTimeout);
      const elapsed = Date.now() - this.connectStartedAt;
      if (this.manualDisconnect || this.demoMode) return;

      const wasConnected = this.state === 'connected';
      const isWss = url.startsWith('wss://');

      if (this.isPairedForever() || wasConnected) {
        this.activeChannel = this.hasSmartThings() ? 'cloud' : 'none';
        if (Date.now() < this.wakingUntil) {
          this._setState('waking', null);
          this._scheduleEternalReconnect(2200);
        } else {
          if (this.state !== 'standby') {
            this._log('SYS', 'mía TV está apagado (Standby). Reconexión automática en espera...');
          }
          this._setState('standby', null);
          const backoffMs = Math.min(30000, 10000 + this.reconnectAttempts * 6000);
          this.reconnectAttempts++;
          this._scheduleEternalReconnect(backoffMs);
        }
        return;
      }

      if (this.isHybridAuto() && this.hasSmartThings()) {
        this._log('SYS', 'Wi-Fi local en reposo. Usando SmartThings Cloud automáticamente.');
        this._connectSmartThings();
        return;
      }

      // En extensión de Chrome (chrome-extension://) podemos probar WS :8001 si WSS :8002 falla por certificado autofirmado
      const isChromeExt = typeof window !== 'undefined' && window.location.protocol === 'chrome-extension:';
      if (isChromeExt && !forcePlainWs && isWss && ev.code === 1006 && elapsed < 3500) {
        this._log('SYS', 'WSS :8002 bloqueado por certificado local. Probando WS :8001...');
        this._connectLocalWss(false, true);
        return;
      }

      if (ev.code === 1006 && (isWss || forcePlainWs) && elapsed < 3500) {
        this._setState('error', {
          code: 'cert_or_standby',
          message: isChromeExt
            ? 'Abre "1. Confiar :8002" en Chrome, acepta el certificado del TV y pulsa "Vincular (ventana fija)" para aceptar Permitir en mía TV.'
            : 'Enciende mía TV para la vinculación única (y confía 1 vez en :8002), o vincula SmartThings para encenderlo incluso apagado.'
        });
        return;
      }

      this._setState('standby', null);
      this._scheduleEternalReconnect(6000);
    };
  }

  _scheduleEternalReconnect(delayMs = 5500) {
    this._clearTimers();
    if (this.manualDisconnect || this.demoMode || this.isCloudOnly()) return;
    this.reconnectTimer = setTimeout(() => {
      if (this.manualDisconnect || this.demoMode || this.state === 'connected') return;
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        this._scheduleEternalReconnect(8000);
        return;
      }
      this._connectLocalWss(true);
    }, delayMs);
  }

  _clearTimers() {
    if (this.reconnectTimer) { clearTimeout(this.reconnectTimer); this.reconnectTimer = null; }
    if (this.standbyPollTimer) { clearTimeout(this.standbyPollTimer); this.standbyPollTimer = null; }
  }

  disconnect(silent = false) {
    this.manualDisconnect = true;
    this._clearTimers();
    if (this.ws) {
      try { this.ws.close(1000, 'User disconnect'); } catch (_) {}
      this.ws = null;
    }
    this.activeChannel = 'none';
    if (!silent) {
      this._setState(this.demoMode ? 'demo' : 'disconnected', null);
      this._log('SYS', 'Desconectado manualmente.');
    }
  }

  _sendRaw(payload, label = '') {
    if (this.demoMode) {
      this._log('TX', `[DEMO] ${label || payload.method}`, payload);
      return true;
    }

    if (this.ws && this.ws.readyState === WebSocket.OPEN && this.state === 'connected') {
      try {
        this.ws.send(JSON.stringify(payload));
        this._log('TX', label || payload.method, payload);
        return true;
      } catch (err) {
        this._log('ERR', `Error enviando comando: ${err.message}`);
        return false;
      }
    }

    // Solo encolar durante 2 segundos si el usuario acaba de pulsar una tecla mientras reconecta
    if (this.pendingQueue.length < 2) {
      this.pendingQueue.push({ payload, label, at: Date.now() });
    }
    if (this.state === 'disconnected' || this.state === 'standby' || this.state === 'error') {
      this.connect(true);
    }
    return false;
  }

  _flushQueue() {
    const now = Date.now();
    while (this.pendingQueue.length > 0 && this.state === 'connected') {
      const item = this.pendingQueue.shift();
      if (now - (item.at || 0) <= 2200) {
        this._sendRaw(item.payload, item.label);
      }
    }
    this.pendingQueue = [];
  }

  /**
   * Cambio de entrada HDMI / TV Vivo reparado para Samsung Tizen 2024 (QN75Q60D):
   * - Tizen 2024 ignora KEY_HDMI1..3 por WebSocket local.
   * - Si SmartThings está configurado (incluso en modo Híbrido Wi-Fi!), ejecuta
   *   samsungvd.mediaInputSource -> setInputSource (con fallback a mediaInputSource).
   * - En modo 'cycle' envía KEY_HDMI (ciclo nativo HDMI por Wi-Fi local).
   * - Sin SmartThings, para 'digitalTv' envía KEY_TV + KEY_DTV; para HDMI 1/2/3 abre
   *   el selector de Fuentes (KEY_SOURCE) tras intentar el código local para que
   *   nunca quede "muerto" el botón.
   */
  async switchInput(sourceId) {
    const target = String(sourceId || '').trim();
    if (!target) return { ok: false, method: 'invalid' };

    if (this.demoMode) {
      this._log('TX', `[DEMO] CAMBIAR ENTRADA -> ${target}`);
      return { ok: true, method: 'demo' };
    }

    // Ciclo HDMI nativo (KEY_HDMI)
    if (target === 'cycle') {
      const res = await this.sendKey('KEY_HDMI', 'Click');
      return { ok: res.ok, method: 'cycle' };
    }

    // Menú de Fuentes (KEY_SOURCE — 100% soportado en Tizen 2024)
    if (target === 'source_menu') {
      const res = await this.sendKey('KEY_SOURCE', 'Click');
      return { ok: res.ok, method: 'source_menu' };
    }

    // 1) Ruta directa oficial para Tizen 2024: SmartThings Input Source (funciona incluso con Wi-Fi local activo!)
    if (this.hasSmartThings()) {
      let ok = await this._sendSmartThingsCommands(
        [{ component: 'main', capability: 'samsungvd.mediaInputSource', command: 'setInputSource', arguments: [target] }],
        `INPUT ${target} (samsungvd)`
      );
      if (!ok) {
        ok = await this._sendSmartThingsCommands(
          [{ component: 'main', capability: 'mediaInputSource', command: 'setInputSource', arguments: [target] }],
          `INPUT ${target} (mediaInputSource)`
        );
      }
      if (ok) {
        this.activeInputSource = target;
        if (this.callbacks.onInputSources) {
          this.callbacks.onInputSources(this.inputSourcesMap, target);
        }
        setTimeout(() => this.refreshSmartThingsMetadata().catch(() => {}), 1400);
        return { ok: true, method: 'smartthings' };
      }
    }

    // 2) Fallback Wi-Fi Local sin SmartThings
    const isLocalReady = this.ws && this.ws.readyState === WebSocket.OPEN && this.state === 'connected';
    if (!isLocalReady) {
      this.connect(true);
      return { ok: false, method: 'offline' };
    }

    if (target === 'digitalTv') {
      this._sendRaw({
        method: 'ms.remote.control',
        params: { Cmd: 'Click', DataOfCmd: 'KEY_TV', Option: 'false', TypeOfRemote: 'SendRemoteKey' }
      }, 'TV VIVO (KEY_TV)');
      setTimeout(() => {
        this._sendRaw({
          method: 'ms.remote.control',
          params: { Cmd: 'Click', DataOfCmd: 'KEY_DTV', Option: 'false', TypeOfRemote: 'SendRemoteKey' }
        }, 'TV VIVO (KEY_DTV)');
      }, 180);
      return { ok: true, method: 'local_tv' };
    }

    // Para HDMI1 / HDMI2 / HDMI3 sin SmartThings:
    // Enviamos el código discreto por si el firmware lo acepta y, tras 220ms, KEY_SOURCE
    // para mostrar inmediatamente el selector de entradas en pantalla y no dejar el botón sin respuesta.
    const discreteKey = `KEY_${target.toUpperCase()}`;
    this._sendRaw({
      method: 'ms.remote.control',
      params: { Cmd: 'Click', DataOfCmd: discreteKey, Option: 'false', TypeOfRemote: 'SendRemoteKey' }
    }, `INTENTO DISCRETO: ${discreteKey}`);
    setTimeout(() => {
      this._sendRaw({
        method: 'ms.remote.control',
        params: { Cmd: 'Click', DataOfCmd: 'KEY_SOURCE', Option: 'false', TypeOfRemote: 'SendRemoteKey' }
      }, `SELECTOR FUENTES (KEY_SOURCE para ${target})`);
    }, 240);

    return { ok: true, method: 'local_source_picker' };
  }

  async sendKey(keyCode, cmd = 'Click') {
    if (this.demoMode) {
      this._log('TX', `[DEMO] ${cmd}: ${keyCode}`);
      return { ok: true, via: 'demo' };
    }

    // Interceptar teclas HDMI directas para enrutarlas por el motor inteligente de entradas
    if (keyCode === 'KEY_HDMI1') return this.switchInput('HDMI1');
    if (keyCode === 'KEY_HDMI2') return this.switchInput('HDMI2');
    if (keyCode === 'KEY_HDMI3') return this.switchInput('HDMI3');
    if (keyCode === 'KEY_HDMI4') return this.switchInput('HDMI4');
    if (keyCode === 'KEY_DTV') return this.switchInput('digitalTv');

    const isLocalReady = this.ws && this.ws.readyState === WebSocket.OPEN && this.state === 'connected';

    // CASO ESPECIAL: BOTÓN DE ENCENDIDO (KEY_POWER)
    if (keyCode === 'KEY_POWER') {
      if (isLocalReady) {
        this.lastPowerState = 'off';
        this._sendRaw({
          method: 'ms.remote.control',
          params: { Cmd: cmd, DataOfCmd: 'KEY_POWER', Option: 'false', TypeOfRemote: 'SendRemoteKey' }
        }, 'APAGAR TV (KEY_POWER)');
        return { ok: true, via: 'local' };
      }
      return await this.wakeUpTV();
    }

    if (isLocalReady) {
      this._sendRaw({
        method: 'ms.remote.control',
        params: { Cmd: cmd, DataOfCmd: keyCode, Option: 'false', TypeOfRemote: 'SendRemoteKey' }
      }, `${cmd}: ${keyCode}`);
      return { ok: true, via: 'local' };
    }

    if (this.hasSmartThings() && (this.isCloudOnly() || this.isHybridAuto())) {
      const ok = await this._sendSmartThingsCommands([mapKeyToSmartThingsCommand(keyCode)], keyCode);
      return { ok, via: 'cloud' };
    }

    this._sendRaw({
      method: 'ms.remote.control',
      params: { Cmd: cmd, DataOfCmd: keyCode, Option: 'false', TypeOfRemote: 'SendRemoteKey' }
    }, `${cmd}: ${keyCode}`);
    return { ok: false, via: 'queued' };
  }

  sendText(text, submit = false) {
    if (!text) return false;
    const payload = {
      method: 'ms.remote.control',
      params: { Cmd: utf8ToBase64(text), DataOfCmd: 'base64', TypeOfRemote: 'SendInputString' }
    };
    const ok = this._sendRaw(payload, `TEXTO: "${text}"`);
    if (submit) {
      setTimeout(() => {
        this._sendRaw({ method: 'ms.remote.control', params: { TypeOfRemote: 'SendInputEnd' } }, 'SendInputEnd');
      }, 140);
    }
    return ok;
  }

  moveCursor(dx, dy) {
    return this._sendRaw({
      method: 'ms.remote.control',
      params: { Cmd: 'Move', Position: { x: Math.round(dx), y: Math.round(dy), Time: String(Date.now()) }, TypeOfRemote: 'ProcessMouseDevice' }
    }, `MOUSE (${Math.round(dx)}, ${Math.round(dy)})`);
  }

  mouseClick(button = 'LeftClick') {
    return this._sendRaw({
      method: 'ms.remote.control',
      params: { Cmd: button, TypeOfRemote: 'ProcessMouseDevice' }
    }, `MOUSE ${button}`);
  }

  async probeInstalledAppsViaRest(silent = true) {
    if (this.demoMode || this.isCloudOnly()) return [];
    const ip = (this.profile.ip || '192.168.1.13').trim();
    const port = Number(this.profile.port) || 8002;
    const found = [];

    await Promise.all(
      VERIFIED_APPS.map(async (app) => {
        const candidateIds = [app.appId, ...(app.altIds || [])];
        for (const cid of candidateIds) {
          try {
            const ctrl = new AbortController();
            const t = setTimeout(() => ctrl.abort(), 1600);
            const res = await fetch(`https://${ip}:${port}/api/v2/applications/${encodeURIComponent(cid)}`, {
              method: 'GET',
              cache: 'no-store',
              signal: ctrl.signal
            });
            clearTimeout(t);
            if (res.ok) {
              const info = await res.json().catch(() => null);
              if (info && (info.id || info.name || info.version)) {
                found.push({
                  appId: String(info.id || cid),
                  name: info.name || app.name,
                  version: info.version || app.version || '',
                  app_type: app.actionType === 'NATIVE_LAUNCH' ? 4 : 2
                });
                return;
              }
            }
          } catch (_) {}
        }
      })
    );

    if (found.length) {
      this.installedApps = found;
      this._log('RX', `Apps instaladas verificadas por REST (${found.length})`);
      if (this.callbacks.onInstalledApps) this.callbacks.onInstalledApps(found, silent);
    }
    return found;
  }

  requestInstalledApps(silent = false) {
    if (this.demoMode || this.isCloudOnly()) {
      const simulated = VERIFIED_APPS.filter((a) => a.verified).map((a) => ({
        appId: a.appId,
        name: a.name,
        version: a.version || '',
        app_type: a.actionType === 'NATIVE_LAUNCH' ? 4 : 2
      }));
      setTimeout(() => {
        this.installedApps = simulated;
        if (this.callbacks.onInstalledApps) this.callbacks.onInstalledApps(simulated, silent);
      }, 240);
      return true;
    }
    // En la extensión de Chrome usamos solo lectura REST :8002 (no interrumpe lo que estás viendo)
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id) {
      this.probeInstalledAppsViaRest(silent).catch(() => {});
      return true;
    }
    // En Web solo se ejecuta si el usuario pulsa manualmente "Sincronizar"
    return this._sendRaw(
      { method: 'ms.channel.emit', params: { event: 'ed.installedApp.get', to: 'host' } },
      'Sincronizar apps instaladas (ed.installedApp.get)'
    );
  }

  _sendWsAppLaunch(appId, actionType = 'DEEP_LINK', metaTag = null) {
    const data = {
      appId: String(appId),
      action_type: actionType || 'DEEP_LINK',
      metaTag: metaTag ? String(metaTag) : ''
    };
    return this._sendRaw(
      { method: 'ms.channel.emit', params: { event: 'ed.apps.launch', to: 'host', data } },
      `WS APP (${data.action_type}): ${appId}${metaTag ? ` [${metaTag}]` : ''}`
    );
  }

  /**
   * Lanza una app en mía TV combinando correctamente los canales de Samsung Tizen 2024:
   *  1) Resuelve automáticamente el appId real y actionType (DEEP_LINK para apps de streaming,
   *     NATIVE_LAUNCH para apps nativas/navegador) cruzando catálogo + apps sincronizadas del TV.
   *  2) Si está en modo Cloud o fuera de Wi-Fi con SmartThings -> custom.launchapp.
   *  3) En Wi-Fi local (:8002):
   *       - Envía ed.apps.launch por WebSocket autenticado (con DEEP_LINK + metaTag: '').
   *       - En paralelo despacha POST REST :8002/api/v2/applications/{id} como refuerzo
   *         (sin bloquear ni cancelar el WebSocket!).
   *       - Si el TV responde ms.error, reintenta automáticamente con el action_type alterno y altIds.
   *       - Si SmartThings también está vinculado en modo Híbrido, envía respaldo custom.launchapp
   *         cuando no hay metaTag para garantizar apertura en 1 toque.
   */
  async launchApp(appId, actionType = null, metaTag = null, options = {}) {
    const cleanId = String(appId || '').trim();
    if (!cleanId) return false;

    if (this.demoMode) {
      this._log('TX', `[DEMO] APP LAUNCH: ${cleanId}${metaTag ? ` (${metaTag})` : ''}`);
      return true;
    }

    // Buscar definición sincronizada del TV o del catálogo verificado para asegurar actionType correcto
    const syncedMatch = this.installedApps.find((a) => String(a.appId) === cleanId);
    const catalogMatch = VERIFIED_APPS.find(
      (a) => a.appId === cleanId || (Array.isArray(a.altIds) && a.altIds.includes(cleanId))
    );

    const resolvedAction = metaTag
      ? (actionType || (cleanId === 'org.tizen.browser' ? 'NATIVE_LAUNCH' : 'DEEP_LINK'))
      : (syncedMatch
          ? (syncedMatch.app_type === 4 ? 'NATIVE_LAUNCH' : 'DEEP_LINK')
          : (actionType || catalogMatch?.actionType || 'DEEP_LINK'));

    const altIds = Array.isArray(options.altIds)
      ? [...options.altIds]
      : (catalogMatch?.altIds ? [...catalogMatch.altIds] : []);

    const isLocalReady = this.ws && this.ws.readyState === WebSocket.OPEN && this.state === 'connected';

    // Solo Cloud o TV fuera de Wi-Fi local con SmartThings
    if (this.isCloudOnly() || (!isLocalReady && this.hasSmartThings())) {
      return this._sendSmartThingsCommands(
        [{ component: 'main', capability: 'custom.launchapp', command: 'launchApp', arguments: [cleanId] }],
        `APP: ${catalogMatch?.name || cleanId}`
      );
    }

    // Guardar contexto para auto-reintento inteligente si el TV devuelve ms.error
    this.lastLaunchContext = {
      originalAppId: cleanId,
      appId: cleanId,
      actionType: resolvedAction,
      metaTag,
      altIds,
      retriedAction: false,
      triedCloud: false,
      at: Date.now()
    };

    // 1) WebSocket autenticado (canal principal Tizen 2024)
    const wsSent = this._sendWsAppLaunch(cleanId, resolvedAction, metaTag);

    // 2) Refuerzo REST :8002 (no bloquea ni suprime el WebSocket)
    if (!metaTag) {
      const ip = (this.profile.ip || '192.168.1.13').trim();
      const isHttpsPage = typeof window !== 'undefined' && window.location.protocol === 'https:';
      const httpProto = isHttpsPage || (this.profile.protocol || 'wss') === 'wss' ? 'https' : 'http';
      const port = httpProto === 'https' ? (Number(this.profile.port) || 8002) : 8001;
      const restUrl = `${httpProto}://${ip}:${port}/api/v2/applications/${encodeURIComponent(cleanId)}`;

      fetch(restUrl, { method: 'POST', mode: 'no-cors', cache: 'no-store' })
        .then(() => this._log('RX', `Refuerzo REST :${port} enviado (${cleanId})`))
        .catch(() => {});

      // 3) Si el usuario además tiene SmartThings vinculado en Híbrido, usar custom.launchapp como garantía
      if (this.hasSmartThings() && !wsSent) {
        await this._sendSmartThingsCommands(
          [{ component: 'main', capability: 'custom.launchapp', command: 'launchApp', arguments: [cleanId] }],
          `APP FALLBACK: ${catalogMatch?.name || cleanId}`
        );
      }
    }

    return wsSent;
  }

  async sendKeyBurst(keyCode, count = 4, intervalMs = 135) {
    for (let i = 0; i < count; i++) {
      this.sendKey(keyCode, 'Click');
      if (i < count - 1) await new Promise((r) => setTimeout(r, intervalMs));
    }
  }

  async sendHoldKey(keyCode, holdMs = 1500) {
    if (this.demoMode) {
      this._log('TX', `[DEMO] HOLD ${holdMs}ms: ${keyCode}`);
      return true;
    }
    this.sendKey(keyCode, 'Press');
    await new Promise((r) => setTimeout(r, holdMs));
    this.sendKey(keyCode, 'Release');
    return true;
  }

  async dialChannel(channelStr) {
    const digits = String(channelStr || '').replace(/[^0-9-]/g, '');
    if (!digits) return false;
    for (const ch of digits) {
      this.sendKey(ch === '-' ? 'KEY_MINUS' : `KEY_${ch}`, 'Click');
      await new Promise((r) => setTimeout(r, 170));
    }
    await new Promise((r) => setTimeout(r, 150));
    this.sendKey('KEY_ENTER', 'Click');
    return true;
  }

  openUrl(url) {
    let cleanUrl = String(url || '').trim();
    if (!cleanUrl) return false;
    if (!/^https?:\/\//i.test(cleanUrl)) cleanUrl = `https://${cleanUrl}`;
    const foundBrowser = this.installedApps.find((a) =>
      /internet|browser/i.test(a.name || '') || /browser|internet/i.test(a.appId || '')
    );
    return this.launchApp(foundBrowser ? foundBrowser.appId : 'org.tizen.browser', 'NATIVE_LAUNCH', cleanUrl);
  }

  _setState(state, error) {
    this.state = state;
    this.lastError = error || null;
    if (this.callbacks.onStateChange) this.callbacks.onStateChange(state, this.lastError);
  }

  _log(type, text, detail = null) {
    const entry = { time: new Date().toLocaleTimeString('es-CO', { hour12: false }), type, text, detail };
    this.logs.unshift(entry);
    if (this.logs.length > this.maxLogs) this.logs.pop();
    if (this.callbacks.onLog) this.callbacks.onLog(entry, this.logs);
  }

  clearLogs() {
    this.logs = [];
    if (this.callbacks.onLog) this.callbacks.onLog(null, this.logs);
  }
}
