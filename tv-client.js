/**
 * Samsung Tizen Smart TV Dual-Transport Remote Client
 * Soporta:
 *  1) WebSocket Local Seguro (WSS :8002 — ultra baja latencia en Wi-Fi)
 *  2) Samsung SmartThings Cloud API (HTTPS oficial — CERO avisos de certificado en cualquier móvil)
 *  3) Modo Demo interactivo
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
  transport: 'local', // 'local' | 'smartthings'
  clientName: 'ControlWebMiaTV',
  token: '',
  smartThingsPat: '',
  smartThingsDeviceId: '',
  capabilities: {
    tokenAuth: true,
    touchPad: true,
    imeSync: true,
    voiceControl: true,
    gamePad: true,
    fourDirections: true
  }
};

export const VERIFIED_APPS = [
  {
    appId: '3201907018807',
    name: 'Netflix',
    version: '80.24.16020',
    verified: true,
    actionType: 'DEEP_LINK',
    color: '#E50914',
    color2: '#8B0000',
    accent: 'rgba(229, 9, 20, 0.3)',
    badge: 'N',
    category: 'streaming'
  },
  {
    appId: '111299001912',
    name: 'YouTube',
    version: '2.1.527',
    verified: true,
    actionType: 'DEEP_LINK',
    color: '#FF0033',
    color2: '#99001E',
    accent: 'rgba(255, 0, 51, 0.28)',
    badge: '▶',
    category: 'streaming'
  },
  {
    appId: '3201910019365',
    name: 'Prime Video',
    version: '5.3.22',
    verified: true,
    actionType: 'DEEP_LINK',
    color: '#00A8E1',
    color2: '#005689',
    accent: 'rgba(0, 168, 225, 0.28)',
    badge: 'prime',
    category: 'streaming'
  },
  {
    appId: '3201901017640',
    name: 'Disney+',
    version: '26.4.0',
    verified: true,
    actionType: 'DEEP_LINK',
    color: '#1A5CFF',
    color2: '#0A1E66',
    accent: 'rgba(26, 92, 255, 0.3)',
    badge: 'D+',
    category: 'streaming'
  },
  {
    appId: '3202301029760',
    name: 'HBO Max',
    version: '22.1.0',
    verified: true,
    actionType: 'DEEP_LINK',
    color: '#8B5CF6',
    color2: '#3B0764',
    accent: 'rgba(139, 92, 246, 0.3)',
    badge: 'MAX',
    category: 'streaming'
  },
  {
    appId: '3201606009684',
    name: 'Spotify',
    version: '2.1.71',
    verified: true,
    actionType: 'DEEP_LINK',
    color: '#1DB954',
    color2: '#0C5926',
    accent: 'rgba(29, 185, 84, 0.28)',
    badge: '♫',
    category: 'music'
  },
  {
    appId: '3201807016597',
    name: 'Apple TV',
    version: '',
    verified: false,
    actionType: 'DEEP_LINK',
    color: '#3A3A3C',
    color2: '#1C1C1E',
    accent: 'rgba(255, 255, 255, 0.16)',
    badge: 'tv+',
    category: 'streaming'
  },
  {
    appId: '3201909019271',
    name: 'Samsung TV Plus',
    version: '',
    verified: false,
    actionType: 'DEEP_LINK',
    color: '#0A84FF',
    color2: '#004099',
    accent: 'rgba(10, 132, 255, 0.28)',
    badge: 'TV+',
    category: 'live'
  },
  {
    appId: '3202203026841',
    name: 'Twitch',
    version: '',
    verified: false,
    actionType: 'DEEP_LINK',
    color: '#9146FF',
    color2: '#4C1D95',
    accent: 'rgba(145, 70, 255, 0.28)',
    badge: 'TW',
    category: 'live'
  },
  {
    appId: '3201512006963',
    name: 'Plex',
    version: '',
    verified: false,
    actionType: 'DEEP_LINK',
    color: '#E5A00D',
    color2: '#7C4F00',
    accent: 'rgba(229, 160, 13, 0.28)',
    badge: 'PLX',
    category: 'media'
  },
  {
    appId: '3202104023482',
    name: 'Crunchyroll',
    version: '',
    verified: false,
    actionType: 'DEEP_LINK',
    color: '#F47521',
    color2: '#9A3412',
    accent: 'rgba(244, 117, 33, 0.28)',
    badge: 'CR',
    category: 'streaming'
  },
  {
    appId: '3202011022131',
    name: 'ViX',
    version: '',
    verified: false,
    actionType: 'DEEP_LINK',
    color: '#FF5500',
    color2: '#992A00',
    accent: 'rgba(255, 85, 0, 0.28)',
    badge: 'ViX',
    category: 'streaming'
  },
  {
    appId: '3201710015037',
    name: 'Galería',
    version: '',
    verified: false,
    actionType: 'NATIVE_LAUNCH',
    color: '#FF375F',
    color2: '#881337',
    accent: 'rgba(255, 55, 95, 0.28)',
    badge: 'GAL',
    category: 'system'
  },
  {
    appId: '3201907018784',
    name: 'TikTok',
    version: '',
    verified: false,
    actionType: 'DEEP_LINK',
    color: '#25F4EE',
    color2: '#FE2C55',
    accent: 'rgba(37, 244, 238, 0.24)',
    badge: 'TT',
    category: 'social'
  }
];

export const DEFAULT_MACROS = [
  {
    id: 'macro-netflix-night',
    name: 'Noche de Netflix',
    icon: 'film',
    description: 'Abre Netflix y baja el volumen 2 puntos',
    steps: [
      { type: 'app', value: '3201907018807', label: 'Abrir Netflix', delay: 1200 },
      { type: 'key', value: 'KEY_VOLDOWN', label: 'Volumen −', delay: 260 },
      { type: 'key', value: 'KEY_VOLDOWN', label: 'Volumen −', delay: 260 }
    ]
  },
  {
    id: 'macro-youtube-music',
    name: 'YouTube Rápido',
    icon: 'play',
    description: 'Lanza YouTube directo en 4K',
    steps: [
      { type: 'app', value: '111299001912', label: 'Abrir YouTube', delay: 1600 }
    ]
  },
  {
    id: 'macro-spotify-chill',
    name: 'Música en Spotify',
    icon: 'music',
    description: 'Abre Spotify en mía TV',
    steps: [
      { type: 'app', value: '3201606009684', label: 'Abrir Spotify', delay: 1400 }
    ]
  },
  {
    id: 'macro-mute-pause',
    name: 'Pausa y Silencio',
    icon: 'pause',
    description: 'Pausa el contenido y silencia el televisor',
    steps: [
      { type: 'key', value: 'KEY_PAUSE', label: 'Pausar', delay: 250 },
      { type: 'key', value: 'KEY_MUTE', label: 'Silenciar', delay: 200 }
    ]
  },
  {
    id: 'macro-hdmi1',
    name: 'Saltar a HDMI 1',
    icon: 'hdmi',
    description: 'Cambia instantáneamente a la entrada HDMI 1',
    steps: [
      { type: 'key', value: 'KEY_HDMI1', label: 'HDMI 1', delay: 200 }
    ]
  },
  {
    id: 'macro-hdmi2',
    name: 'Saltar a HDMI 2',
    icon: 'hdmi',
    description: 'Cambia instantáneamente a la entrada HDMI 2',
    steps: [
      { type: 'key', value: 'KEY_HDMI2', label: 'HDMI 2', delay: 200 }
    ]
  }
];

export function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Mapeo de teclas Samsung hacia comandos de la API oficial de SmartThings (HTTPS público sin certificados)
 */
function mapKeyToSmartThingsCommand(keyCode) {
  const remoteMap = {
    KEY_UP: 'UP',
    KEY_DOWN: 'DOWN',
    KEY_LEFT: 'LEFT',
    KEY_RIGHT: 'RIGHT',
    KEY_ENTER: 'OK',
    KEY_RETURN: 'BACK',
    KEY_HOME: 'HOME',
    KEY_MENU: 'MENU',
    KEY_EXIT: 'EXIT',
    KEY_INFO: 'INFO',
    KEY_GUIDE: 'GUIDE',
    KEY_SOURCE: 'SOURCE',
    KEY_MORE: 'MENU',
    KEY_PLAY_PAUSE: 'PLAY_BACK'
  };
  if (remoteMap[keyCode]) {
    return {
      component: 'main',
      capability: 'samsungvd.remoteControl',
      command: 'send',
      arguments: [remoteMap[keyCode]]
    };
  }
  switch (keyCode) {
    case 'KEY_VOLUP':
      return { component: 'main', capability: 'audioVolume', command: 'volumeUp' };
    case 'KEY_VOLDOWN':
      return { component: 'main', capability: 'audioVolume', command: 'volumeDown' };
    case 'KEY_MUTE':
      return { component: 'main', capability: 'audioMute', command: 'mute' };
    case 'KEY_CHUP':
      return { component: 'main', capability: 'tvChannel', command: 'channelUp' };
    case 'KEY_CHDOWN':
      return { component: 'main', capability: 'tvChannel', command: 'channelDown' };
    case 'KEY_PLAY':
      return { component: 'main', capability: 'mediaPlayback', command: 'play' };
    case 'KEY_PAUSE':
      return { component: 'main', capability: 'mediaPlayback', command: 'pause' };
    case 'KEY_STOP':
      return { component: 'main', capability: 'mediaPlayback', command: 'stop' };
    case 'KEY_REWIND':
      return { component: 'main', capability: 'mediaPlayback', command: 'rewind' };
    case 'KEY_FF':
      return { component: 'main', capability: 'mediaPlayback', command: 'fastForward' };
    case 'KEY_HDMI1':
      return { component: 'main', capability: 'mediaInputSource', command: 'setInputSource', arguments: ['HDMI1'] };
    case 'KEY_HDMI2':
      return { component: 'main', capability: 'mediaInputSource', command: 'setInputSource', arguments: ['HDMI2'] };
    case 'KEY_HDMI3':
      return { component: 'main', capability: 'mediaInputSource', command: 'setInputSource', arguments: ['HDMI3'] };
    case 'KEY_HDMI4':
      return { component: 'main', capability: 'mediaInputSource', command: 'setInputSource', arguments: ['HDMI4'] };
    case 'KEY_DTV':
    case 'KEY_TV':
      return { component: 'main', capability: 'mediaInputSource', command: 'setInputSource', arguments: ['digitalTv'] };
    case 'KEY_AMBIENT':
      return { component: 'main', capability: 'samsungvd.ambient', command: 'setAmbientOn' };
    default:
      return {
        component: 'main',
        capability: 'samsungvd.remoteControl',
        command: 'send',
        arguments: [keyCode.replace(/^KEY_/, '')]
      };
  }
}

export class SamsungTVClient {
  constructor(callbacks = {}) {
    this.ws = null;
    this.profile = { ...DEFAULT_MIA_TV };
    this.state = 'disconnected'; // disconnected | connecting | pairing | connected | demo | error
    this.demoMode = false;
    this.lastError = null;
    this.connectStartedAt = 0;
    this.manualDisconnect = false;
    this.reconnectTimer = null;
    this.reconnectAttempts = 0;
    this.pendingQueue = [];
    this.logs = [];
    this.maxLogs = 120;
    this.installedApps = [];
    this.callbacks = callbacks;
    this.lastPowerState = 'on';
  }

  setProfile(profile) {
    this.profile = { ...DEFAULT_MIA_TV, ...profile };
  }

  isSmartThingsMode() {
    return this.profile.transport === 'smartthings';
  }

  setDemoMode(enabled) {
    this.demoMode = Boolean(enabled);
    if (this.demoMode) {
      this.disconnect(true);
      this._setState('demo', null);
      this._log('SYS', 'Modo Demo activado — todos los comandos se simulan localmente.');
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

  buildWsUrl() {
    const ip = (this.profile.ip || '192.168.1.13').trim();
    const isHttpsPage = typeof window !== 'undefined' && window.location.protocol === 'https:';
    const protocol = isHttpsPage ? 'wss' : (this.profile.protocol || 'wss');
    const port = protocol === 'wss' ? (Number(this.profile.port) || 8002) : 8001;
    const encodedName = encodeURIComponent(utf8ToBase64(this.profile.clientName || 'ControlWebMiaTV'));
    let url = `${protocol}://${ip}:${port}/api/v2/channels/samsung.remote.control?name=${encodedName}`;
    if (protocol === 'wss' && this.profile.token) {
      url += `&token=${encodeURIComponent(this.profile.token)}`;
    }
    return url;
  }

  async connect() {
    if (this.demoMode) {
      this._setState('demo', null);
      return;
    }

    if (this.isSmartThingsMode()) {
      await this._connectSmartThings();
      return;
    }

    this._connectLocalWss();
  }

  // ── SMARTTHINGS CLOUD API (ZERO-CERT HTTPS) ──────────────────
  async discoverSmartThingsDevices(pat) {
    const cleanPat = String(pat || '').trim();
    if (!cleanPat) throw new Error('Ingresa un Personal Access Token de SmartThings.');
    const res = await fetch('https://api.smartthings.com/v1/devices', {
      headers: {
        Authorization: `Bearer ${cleanPat}`,
        Accept: 'application/json'
      }
    });
    if (!res.ok) {
      throw new Error(`SmartThings respondió HTTP ${res.status}. Verifica tu token.`);
    }
    const data = await res.json();
    const items = Array.isArray(data.items) ? data.items : [];
    const tvs = items.filter((d) => {
      const label = `${d.label || ''} ${d.name || ''} ${d.ocf?.modelNumber || ''}`.toLowerCase();
      return label.includes('tv') || label.includes('qn75') || label.includes('samsung') ||
        (d.components || []).some((c) => (c.capabilities || []).some((cap) => cap.id === 'tvChannel' || cap.id === 'samsungvd.remoteControl'));
    });
    return tvs.length ? tvs : items;
  }

  async _connectSmartThings() {
    const pat = (this.profile.smartThingsPat || '').trim();
    if (!pat) {
      this._setState('error', {
        code: 'st_missing_pat',
        message: 'Agrega tu Token de SmartThings en la pestaña Red para usar el modo sin certificados.'
      });
      return;
    }

    this._setState('connecting', null);
    this._log('SYS', 'Conectando vía Samsung SmartThings Cloud (HTTPS sin certificados)...');

    try {
      let deviceId = (this.profile.smartThingsDeviceId || '').trim();
      if (!deviceId) {
        const devices = await this.discoverSmartThingsDevices(pat);
        const mia = devices.find((d) => /m[ií]a|qn75/i.test(`${d.label || ''} ${d.name || ''} ${d.ocf?.modelNumber || ''}`)) || devices[0];
        if (!mia) {
          throw new Error('No se encontró ningún televisor en tu cuenta SmartThings.');
        }
        deviceId = mia.deviceId;
        this.profile.smartThingsDeviceId = deviceId;
        if (this.callbacks.onSmartThingsDevice) {
          this.callbacks.onSmartThingsDevice(deviceId, mia.label || mia.name);
        }
      }

      const statusRes = await fetch(`https://api.smartthings.com/v1/devices/${encodeURIComponent(deviceId)}/status`, {
        headers: { Authorization: `Bearer ${pat}` }
      });
      if (!statusRes.ok) {
        throw new Error(`Error al leer estado del TV (HTTP ${statusRes.status}).`);
      }
      const st = await statusRes.json();
      const sw = st?.components?.main?.switch?.switch?.value;
      if (sw) this.lastPowerState = sw;
      this._log('RX', `SmartThings conectado · Estado TV: ${sw || 'disponible'}`);
      this._setState('connected', null);
    } catch (err) {
      this._log('ERR', `SmartThings: ${err.message}`);
      this._setState('error', {
        code: 'st_error',
        message: err.message
      });
    }
  }

  async _sendSmartThingsCommands(commands, label = '') {
    const pat = (this.profile.smartThingsPat || '').trim();
    const deviceId = (this.profile.smartThingsDeviceId || '').trim();
    if (!pat || !deviceId) {
      this._log('ERR', 'Falta Token o Device ID de SmartThings.');
      this.connect();
      return false;
    }
    this._log('TX', `[Cloud] ${label}`, commands);
    try {
      const res = await fetch(`https://api.smartthings.com/v1/devices/${encodeURIComponent(deviceId)}/commands`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${pat}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ commands })
      });
      if (!res.ok) {
        this._log('ERR', `SmartThings HTTP ${res.status}`);
        return false;
      }
      this._log('RX', `[Cloud OK] ${label}`);
      return true;
    } catch (err) {
      this._log('ERR', `SmartThings error de red: ${err.message}`);
      return false;
    }
  }

  // ── LOCAL WEBSOCKET (WSS :8002) ──────────────────────────────
  _connectLocalWss() {
    this._clearReconnect();
    this.manualDisconnect = false;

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

    const url = this.buildWsUrl();
    this.connectStartedAt = Date.now();
    this._setState('connecting', null);
    this._log('SYS', `Conectando localmente a ${url}`);

    try {
      this.ws = new WebSocket(url);
    } catch (err) {
      this._log('ERR', `No se pudo crear WebSocket: ${err.message}`);
      this._setState('error', { code: 'ws_init_error', message: err.message });
      return;
    }

    const openTimeout = setTimeout(() => {
      if (this.state === 'connecting') {
        this._log('ERR', 'Tiempo de espera agotado al conectar con el TV.');
        this._setState('error', {
          code: 'timeout',
          message: 'El televisor no respondió. Verifica que mía TV esté encendido y en el mismo Wi-Fi.'
        });
        try { this.ws && this.ws.close(); } catch (_) {}
      }
    }, 14000);

    this.ws.onopen = () => {
      clearTimeout(openTimeout);
      this.reconnectAttempts = 0;
      if (!this.profile.token) {
        this._setState('pairing', null);
        this._log('SYS', 'Canal abierto. Acepta "Permitir" en la pantalla de mía TV...');
      } else {
        this._log('SYS', 'Canal abierto con token guardado. Esperando confirmación del TV...');
      }
    };

    this.ws.onmessage = (event) => {
      let msg;
      try {
        msg = JSON.parse(event.data);
      } catch (_) {
        this._log('RX', String(event.data));
        return;
      }

      const evt = msg.event || 'unknown';
      this._log('RX', evt, msg);

      if (evt === 'ms.channel.connect') {
        const newToken = msg?.data?.token;
        if (newToken && newToken !== this.profile.token) {
          this.profile.token = String(newToken);
          this._log('SYS', `Token guardado automáticamente: ${newToken}`);
          if (this.callbacks.onToken) this.callbacks.onToken(String(newToken));
        }
        this._setState('connected', null);
        this._flushQueue();
      } else if (evt === 'ms.channel.unauthorized') {
        this._setState('error', {
          code: 'unauthorized',
          message: 'Permiso rechazado en el TV. Pulsa "Permitir" en mía TV o limpia el token e intenta de nuevo.'
        });
      } else if (evt === 'ms.channel.timeOut') {
        this._setState('error', {
          code: 'pairing_timeout',
          message: 'Se agotó el tiempo para pulsar "Permitir" en la pantalla de mía TV.'
        });
      } else if (evt === 'ed.installedApp.get') {
        const list = msg?.data?.data || [];
        if (Array.isArray(list)) {
          this.installedApps = list;
          this._log('SYS', `Sincronizadas ${list.length} aplicaciones instaladas desde mía TV.`);
          if (this.callbacks.onInstalledApps) this.callbacks.onInstalledApps(list);
        }
      } else if (evt === 'ms.error') {
        this._log('ERR', `Error del TV: ${msg?.data?.message || JSON.stringify(msg)}`);
      }
    };

    this.ws.onerror = () => {
      this._log('ERR', 'Error de transporte WSS (certificado local aún no confiado en este navegador o TV inalcanzable).');
    };

    this.ws.onclose = (ev) => {
      clearTimeout(openTimeout);
      const elapsed = Date.now() - this.connectStartedAt;
      this._log('SYS', `Conexión cerrada (code=${ev.code}, ${elapsed}ms)`);

      if (this.manualDisconnect || this.demoMode) return;

      const wasNeverConnected = this.state === 'connecting' || this.state === 'pairing';
      const isWss = url.startsWith('wss://');

      if (wasNeverConnected && ev.code === 1006 && isWss && elapsed < 3500) {
        this._setState('error', {
          code: 'cert_required',
          message: 'Este navegador aún requiere aceptar el certificado local de mía TV (:8002) una sola vez, o usar Modo SmartThings (0 certificados).'
        });
        return;
      }

      if (this.state === 'connected') {
        this._setState('disconnected', null);
        this._scheduleReconnect();
      } else if (this.state !== 'error') {
        this._setState('disconnected', null);
      }
    };
  }

  disconnect(silent = false) {
    this.manualDisconnect = true;
    this._clearReconnect();
    if (this.ws) {
      try { this.ws.close(1000, 'User disconnect'); } catch (_) {}
      this.ws = null;
    }
    if (!silent) {
      this._setState(this.demoMode ? 'demo' : 'disconnected', null);
      this._log('SYS', 'Desconectado manualmente.');
    }
  }

  _scheduleReconnect() {
    if (this.manualDisconnect || this.demoMode || this.isSmartThingsMode() || this.reconnectAttempts >= 4) return;
    const delay = Math.min(1500 * Math.pow(2, this.reconnectAttempts), 10000);
    this.reconnectAttempts++;
    this._log('SYS', `Reintentando conexión en ${Math.round(delay / 1000)}s...`);
    this.reconnectTimer = setTimeout(() => {
      if (!this.manualDisconnect && !this.demoMode && this.state !== 'connected') {
        this.connect();
      }
    }, delay);
  }

  _clearReconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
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

    if (this.pendingQueue.length < 4) {
      this.pendingQueue.push({ payload, label });
    }
    if (this.state === 'disconnected' || this.state === 'error') {
      this.connect();
    }
    this._log('SYS', `En cola esperando conexión: ${label}`);
    return false;
  }

  _flushQueue() {
    while (this.pendingQueue.length > 0 && this.state === 'connected') {
      const item = this.pendingQueue.shift();
      this._sendRaw(item.payload, item.label);
    }
  }

  sendKey(keyCode, cmd = 'Click') {
    if (this.demoMode) {
      this._log('TX', `[DEMO] ${cmd}: ${keyCode}`);
      return true;
    }
    if (this.isSmartThingsMode()) {
      if (keyCode === 'KEY_POWER') {
        const nextCmd = this.lastPowerState === 'on' ? 'off' : 'on';
        this.lastPowerState = nextCmd;
        return this._sendSmartThingsCommands(
          [{ component: 'main', capability: 'switch', command: nextCmd }],
          `POWER (${nextCmd.toUpperCase()})`
        );
      }
      return this._sendSmartThingsCommands([mapKeyToSmartThingsCommand(keyCode)], keyCode);
    }
    const payload = {
      method: 'ms.remote.control',
      params: {
        Cmd: cmd,
        DataOfCmd: keyCode,
        Option: 'false',
        TypeOfRemote: 'SendRemoteKey'
      }
    };
    return this._sendRaw(payload, `${cmd}: ${keyCode}`);
  }

  sendText(text, submit = false) {
    if (!text) return false;
    if (this.isSmartThingsMode() && !this.demoMode) {
      this._log('SYS', 'Nota: el envío de texto IME Sync funciona en Modo Wi-Fi Local (:8002).');
      return false;
    }
    const payload = {
      method: 'ms.remote.control',
      params: {
        Cmd: utf8ToBase64(text),
        DataOfCmd: 'base64',
        TypeOfRemote: 'SendInputString'
      }
    };
    const ok = this._sendRaw(payload, `TEXTO: "${text}"`);
    if (submit) {
      setTimeout(() => {
        this._sendRaw({
          method: 'ms.remote.control',
          params: { TypeOfRemote: 'SendInputEnd' }
        }, 'SendInputEnd');
      }, 140);
    }
    return ok;
  }

  moveCursor(dx, dy) {
    const payload = {
      method: 'ms.remote.control',
      params: {
        Cmd: 'Move',
        Position: { x: Math.round(dx), y: Math.round(dy), Time: String(Date.now()) },
        TypeOfRemote: 'ProcessMouseDevice'
      }
    };
    return this._sendRaw(payload, `MOUSE (${Math.round(dx)}, ${Math.round(dy)})`);
  }

  mouseClick(button = 'LeftClick') {
    const payload = {
      method: 'ms.remote.control',
      params: { Cmd: button, TypeOfRemote: 'ProcessMouseDevice' }
    };
    return this._sendRaw(payload, `MOUSE ${button}`);
  }

  requestInstalledApps() {
    if (this.demoMode || this.isSmartThingsMode()) {
      this._log('TX', '[SYNC] ed.installedApp.get');
      const simulated = VERIFIED_APPS.filter((a) => a.verified).map((a) => ({
        appId: a.appId,
        name: a.name,
        app_type: 2
      }));
      setTimeout(() => {
        this.installedApps = simulated;
        this._log('RX', 'Apps verificadas cargadas', { count: simulated.length });
        if (this.callbacks.onInstalledApps) this.callbacks.onInstalledApps(simulated);
      }, 280);
      return true;
    }

    const payload = {
      method: 'ms.channel.emit',
      params: { event: 'ed.installedApp.get', to: 'host' }
    };
    return this._sendRaw(payload, 'Solicitar apps instaladas');
  }

  /**
   * Lanza una app en mía TV con doble estrategia real para Tizen 2024:
   *  1) REST v2 POST https://<ip>:8002/api/v2/applications/<appId> (mode: 'no-cors' sin preflight)
   *     — método oficial soportado por QN75Q60DAKXZL donde ed.apps.launch suele ser ignorado.
   *  2) Respaldo/Deep-Link por WebSocket ed.apps.launch (NATIVE_LAUNCH / DEEP_LINK).
   */
  async launchApp(appId, actionType = 'NATIVE_LAUNCH', metaTag = null) {
    const cleanId = String(appId || '').trim();
    if (!cleanId) return false;

    if (this.demoMode) {
      this._log('TX', `[DEMO] APP LAUNCH: ${cleanId}${metaTag ? ` (${metaTag})` : ''}`);
      return true;
    }

    if (this.isSmartThingsMode()) {
      return this._sendSmartThingsCommands(
        [{ component: 'main', capability: 'custom.launchapp', command: 'launchApp', arguments: [cleanId] }],
        `APP: ${cleanId}`
      );
    }

    const ip = (this.profile.ip || '192.168.1.13').trim();
    const isHttpsPage = typeof window !== 'undefined' && window.location.protocol === 'https:';
    const httpProto = isHttpsPage || (this.profile.protocol || 'wss') === 'wss' ? 'https' : 'http';
    const port = httpProto === 'https' ? (Number(this.profile.port) || 8002) : 8001;
    const restUrl = `${httpProto}://${ip}:${port}/api/v2/applications/${encodeURIComponent(cleanId)}`;

    let restDispatched = false;
    if (!metaTag) {
      try {
        this._log('TX', `POST REST :${port} -> App ${cleanId}`);
        await fetch(restUrl, {
          method: 'POST',
          mode: 'no-cors',
          cache: 'no-store'
        });
        restDispatched = true;
        this._log('RX', `POST enviado a mía TV (App ${cleanId})`);
      } catch (err) {
        this._log('ERR', `REST App Launch falló (${err.message}). Probando WebSocket...`);
      }
    }

    // Si hay metaTag (URL) o si REST falló, o si el socket ya está abierto como refuerzo NATIVE_LAUNCH
    if (metaTag || !restDispatched) {
      const data = {
        appId: cleanId,
        action_type: metaTag ? 'DEEP_LINK' : (actionType || 'NATIVE_LAUNCH')
      };
      if (metaTag) data.metaTag = String(metaTag);
      this._sendRaw({
        method: 'ms.channel.emit',
        params: { event: 'ed.apps.launch', to: 'host', data }
      }, `WS APP: ${cleanId}${metaTag ? ` (${metaTag})` : ''}`);
    }
    return restDispatched;
  }

  /**
   * Envía ráfaga rápida de teclas (ej: Volumen +5 / -5 o Saltar adelante)
   */
  async sendKeyBurst(keyCode, count = 4, intervalMs = 135) {
    for (let i = 0; i < count; i++) {
      this.sendKey(keyCode, 'Click');
      if (i < count - 1) {
        await new Promise((r) => setTimeout(r, intervalMs));
      }
    }
  }

  /**
   * Mantiene pulsada una tecla (Press -> espera -> Release)
   * Ideal para cerrar app trabada (Atrás 1.5s) o reinicio frío del TV (Power 3s)
   */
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

  /**
   * Marca un canal de varios dígitos (ej: "104" -> KEY_1, KEY_0, KEY_4, KEY_ENTER)
   */
  async dialChannel(channelStr) {
    const digits = String(channelStr || '').replace(/[^0-9-]/g, '');
    if (!digits) return false;
    for (const ch of digits) {
      const key = ch === '-' ? 'KEY_MINUS' : `KEY_${ch}`;
      this.sendKey(key, 'Click');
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
    const browserId = foundBrowser ? foundBrowser.appId : 'org.tizen.browser';
    return this.launchApp(browserId, 'NATIVE_LAUNCH', cleanUrl);
  }

  async runMacro(steps, onProgress) {
    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      if (onProgress) onProgress(i, steps.length, step);
      if (step.type === 'key') {
        this.sendKey(step.value, 'Click');
      } else if (step.type === 'app') {
        this.launchApp(step.value, step.actionType || 'DEEP_LINK');
      } else if (step.type === 'text') {
        this.sendText(step.value, true);
      }
      const waitMs = Math.max(120, Number(step.delay) || 350);
      await new Promise((resolve) => setTimeout(resolve, waitMs));
    }
    if (onProgress) onProgress(steps.length, steps.length, null);
  }

  _setState(state, error) {
    this.state = state;
    this.lastError = error || null;
    if (this.callbacks.onStateChange) {
      this.callbacks.onStateChange(state, this.lastError);
    }
  }

  _log(type, text, detail = null) {
    const entry = {
      time: new Date().toLocaleTimeString('es-CO', { hour12: false }),
      type,
      text,
      detail
    };
    this.logs.unshift(entry);
    if (this.logs.length > this.maxLogs) this.logs.pop();
    if (this.callbacks.onLog) this.callbacks.onLog(entry, this.logs);
  }

  clearLogs() {
    this.logs = [];
    if (this.callbacks.onLog) this.callbacks.onLog(null, this.logs);
  }
}
