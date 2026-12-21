/**
 * Logos vectoriales oficiales (SVG nítidos, 100% offline) para las apps de mía TV.
 * Usados tanto en la WebApp PWA como en la Extensión de Google Chrome.
 */

export const APP_BRAND_STYLES = {
  // Netflix — cinta icónica roja N sobre negro cinematográfico
  '3201907018807': {
    bg: 'linear-gradient(155deg, #18181b 0%, #09090b 100%)',
    pillBg: '#141414',
    glow: 'rgba(229, 9, 20, 0.34)',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M14.5 9h6.2v30l-6.2 1.2V9Z" fill="#B20710"/>
      <path d="M27.3 9h6.2v31.2l-6.2-1.2V9Z" fill="#B20710"/>
      <path d="M14.5 9h6.3l12.7 31.2-6.3-1.1L14.5 9Z" fill="#E50914"/>
    </svg>`
  },

  // YouTube — botón oficial rojo con triángulo blanco
  '111299001912': {
    bg: 'linear-gradient(155deg, #FF0033 0%, #CC0022 100%)',
    pillBg: '#FF0033',
    glow: 'rgba(255, 0, 51, 0.32)',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <rect x="6" y="12.5" width="36" height="23" rx="7.2" fill="#FFFFFF" fill-opacity="0.16"/>
      <path d="M40.8 17.4a4.6 4.6 0 0 0-3.2-3.3C34.8 13.3 24 13.3 24 13.3s-10.8 0-13.6.8a4.6 4.6 0 0 0-3.2 3.3C6.4 20.2 6.4 24 6.4 24s0 3.8.8 6.6a4.6 4.6 0 0 0 3.2 3.3c2.8.8 13.6.8 13.6.8s10.8 0 13.6-.8a4.6 4.6 0 0 0 3.2-3.3c.8-2.8.8-6.6.8-6.6s0-3.8-.8-6.6Z" fill="#FF0033" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="1"/>
      <path d="M20.5 18.8 30.2 24l-9.7 5.2V18.8Z" fill="#FFFFFF"/>
    </svg>`
  },

  // Prime Video — wordmark prime + flecha sonrisa cyan oficial sobre azul marino
  '3201910019365': {
    bg: 'linear-gradient(155deg, #00A8E1 0%, #00588A 100%)',
    pillBg: '#0073A8',
    glow: 'rgba(0, 168, 225, 0.34)',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <text x="24" y="23.5" text-anchor="middle" fill="#FFFFFF" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif" font-weight="800" font-size="11.5" letter-spacing="-0.3">prime</text>
      <path d="M11 29.5c6.8 4.4 18.2 4.6 25.2.5" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M33.2 28.4 37.8 29.3 35.8 33.7" stroke="#FFFFFF" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`
  },

  // Disney+ — arco luminoso + marca Disney+ sobre azul real profundo
  '3201901017640': {
    bg: 'linear-gradient(155deg, #0A2E8A 0%, #050F38 100%)',
    pillBg: '#0B2C82',
    glow: 'rgba(26, 92, 255, 0.36)',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M8.5 22.5C13.5 12.2 28.8 9.2 37.5 18.5" stroke="#5CC8FF" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="38.2" cy="19.3" r="1.5" fill="#9EE5FF"/>
      <text x="21.5" y="31.5" text-anchor="middle" fill="#FFFFFF" font-family="Georgia,Times New Roman,serif" font-style="italic" font-weight="700" font-size="13.5" letter-spacing="-0.3">Disney</text>
      <path d="M38.5 25v7M35 28.5h7" stroke="#5CC8FF" stroke-width="2.3" stroke-linecap="round"/>
    </svg>`
  },

  // Max — azul eléctrico oficial con marca geométrica max y punto interior en la 'a'
  '3202301029760': {
    bg: 'linear-gradient(155deg, #0038FF 0%, #001489 100%)',
    pillBg: '#002BE7',
    glow: 'rgba(0, 56, 255, 0.36)',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <text x="24" y="29.5" text-anchor="middle" fill="#FFFFFF" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif" font-weight="900" font-size="15.5" letter-spacing="-0.6">max</text>
      <circle cx="25.2" cy="25.2" r="1.45" fill="#002BE7"/>
    </svg>`
  },

  // Spotify — círculo verde oficial con 3 ondas acústicas curvas
  '3201606009684': {
    bg: 'linear-gradient(155deg, #1ED760 0%, #159944 100%)',
    pillBg: '#1DB954',
    glow: 'rgba(29, 185, 84, 0.34)',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="17" fill="#1DB954"/>
      <path d="M14.2 19.3c6.3-1.8 14.3-1.5 20.1 1.4" stroke="#0B140E" stroke-width="3" stroke-linecap="round"/>
      <path d="M15.8 24.7c5.2-1.4 11.7-1.1 16.5 1.3" stroke="#0B140E" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M17.3 29.8c4.1-1 9.2-.8 13.1 1.1" stroke="#0B140E" stroke-width="2.3" stroke-linecap="round"/>
    </svg>`
  },

  // Apple TV+ — negro satinado con silueta Apple + tv+
  '3201807016597': {
    bg: 'linear-gradient(155deg, #2C2C2E 0%, #0D0D0F 100%)',
    pillBg: '#1C1C1E',
    glow: 'rgba(255, 255, 255, 0.18)',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M16.9 18.2c.6-.7 1-1.7.9-2.7-.9.1-1.9.6-2.5 1.3-.5.6-1 1.6-.9 2.6 1 .1 2-.5 2.5-1.2Zm1.4 1.5c-1.4-.1-2.6.8-3.3.8-.7 0-1.7-.8-2.9-.8-1.5 0-2.9.9-3.6 2.2-1.6 2.7-.4 6.7 1.1 8.9.7 1.1 1.6 2.3 2.8 2.2 1.1 0 1.5-.7 2.9-.7 1.3 0 1.7.7 2.9.7 1.2 0 1.9-1.1 2.7-2.2.8-1.2 1.2-2.4 1.2-2.5 0-.1-2.3-.9-2.3-3.5 0-2.2 1.8-3.2 1.9-3.3-1-1.5-2.7-1.7-3.4-1.8Z" fill="#FFFFFF"/>
      <text x="31.5" y="30.5" text-anchor="middle" fill="#FFFFFF" font-family="-apple-system,BlinkMacSystemFont,sans-serif" font-weight="700" font-size="13.5" letter-spacing="-0.4">tv+</text>
    </svg>`
  },

  // Samsung TV Plus — degradado azul-violeta con insignia TV+
  '3201909019271': {
    bg: 'linear-gradient(155deg, #2563EB 0%, #6D28D9 100%)',
    pillBg: '#2563EB',
    glow: 'rgba(37, 99, 235, 0.34)',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <rect x="8" y="13" width="32" height="22" rx="6" fill="#FFFFFF" fill-opacity="0.16" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="1.3"/>
      <text x="20.5" y="28.5" text-anchor="middle" fill="#FFFFFF" font-family="-apple-system,sans-serif" font-weight="900" font-size="12.5">TV</text>
      <path d="M33 20.5v7M29.5 24h7" stroke="#38BDF8" stroke-width="2.6" stroke-linecap="round"/>
    </svg>`
  },

  // Twitch — Glitch oficial morado con burbuja blanca y dos ojos
  '3202203026841': {
    bg: 'linear-gradient(155deg, #9146FF 0%, #5B21B6 100%)',
    pillBg: '#9146FF',
    glow: 'rgba(145, 70, 255, 0.34)',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M13 10h24v17.5l-6.2 6.2h-5.3L21 38v-4.3h-6.5V15.5L13 10Z" fill="#FFFFFF"/>
      <path d="M16.5 13h17.5v13l-4.2 4.2h-5.3L21 33.4v-3.2h-4.5V13Z" fill="#9146FF"/>
      <rect x="22" y="17.2" width="2.6" height="6.8" rx="1.2" fill="#FFFFFF"/>
      <rect x="28.4" y="17.2" width="2.6" height="6.8" rx="1.2" fill="#FFFFFF"/>
    </svg>`
  },

  // Plex — chevrón dorado sobre carbón profundo
  '3201512006963': {
    bg: 'linear-gradient(155deg, #272B30 0%, #14171A 100%)',
    pillBg: '#22262A',
    glow: 'rgba(229, 160, 13, 0.34)',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M16 11h8.8L34 24 24.8 37H16l9.2-13L16 11Z" fill="#E5A00D"/>
    </svg>`
  },

  // Crunchyroll — ojo concéntrico oficial naranja
  '3202104023482': {
    bg: 'linear-gradient(155deg, #FF7A1A 0%, #D84E00 100%)',
    pillBg: '#F47521',
    glow: 'rgba(244, 117, 33, 0.34)',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="14" stroke="#FFFFFF" stroke-width="3.4"/>
      <circle cx="26.2" cy="24.5" r="8.5" fill="#FFFFFF"/>
      <circle cx="29.6" cy="21.2" r="3.4" fill="#F47521"/>
    </svg>`
  },

  // ViX — marca geométrica naranja vibrante
  '3202011022131': {
    bg: 'linear-gradient(155deg, #FF6600 0%, #CC3D00 100%)',
    pillBg: '#FF5500',
    glow: 'rgba(255, 85, 0, 0.34)',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <text x="24" y="30" text-anchor="middle" fill="#FFFFFF" font-family="-apple-system,BlinkMacSystemFont,sans-serif" font-weight="900" font-size="16" letter-spacing="-0.5">ViX</text>
    </svg>`
  },

  // Paramount+ — montaña + arco de estrellas + símbolo +
  '3201710014981': {
    bg: 'linear-gradient(155deg, #0066FF 0%, #002F99 100%)',
    pillBg: '#005AE0',
    glow: 'rgba(0, 100, 255, 0.36)',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M12 33 21.5 17.5 27 26.2l3-4.2L36 33H12Z" fill="#FFFFFF" fill-opacity="0.92"/>
      <path d="M12.5 23.5a12.5 12.5 0 0 1 22.8-1.5" stroke="#93C5FD" stroke-width="1.8" stroke-dasharray="1.8 3.2" stroke-linecap="round"/>
      <path d="M36 14v5M33.5 16.5h5" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
    </svg>`
  },

  // Internet Samsung — planeta con anillo orbital estilo Samsung Internet
  'org.tizen.browser': {
    bg: 'linear-gradient(155deg, #7C3AED 0%, #4338CA 100%)',
    pillBg: '#6366F1',
    glow: 'rgba(99, 102, 241, 0.34)',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="10.5" fill="#FFFFFF" fill-opacity="0.92"/>
      <ellipse cx="24" cy="24" rx="17.5" ry="6.2" transform="rotate(-22 24 24)" stroke="#C4B5FD" stroke-width="2.6"/>
    </svg>`
  },

  // Galería Samsung — flor geométrica roja/coral de 6 pétalos
  '3201710015037': {
    bg: 'linear-gradient(155deg, #FF3B6B 0%, #C81E4C 100%)',
    pillBg: '#E11D48',
    glow: 'rgba(255, 55, 95, 0.32)',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="14.5" r="4.5" fill="#FFFFFF" fill-opacity="0.95"/>
      <circle cx="32.2" cy="19.3" r="4.5" fill="#FFFFFF" fill-opacity="0.88"/>
      <circle cx="32.2" cy="28.7" r="4.5" fill="#FFFFFF" fill-opacity="0.82"/>
      <circle cx="24" cy="33.5" r="4.5" fill="#FFFFFF" fill-opacity="0.9"/>
      <circle cx="15.8" cy="28.7" r="4.5" fill="#FFFFFF" fill-opacity="0.82"/>
      <circle cx="15.8" cy="19.3" r="4.5" fill="#FFFFFF" fill-opacity="0.88"/>
      <circle cx="24" cy="24" r="3" fill="#FF3B6B"/>
    </svg>`
  },

  // TikTok — nota musical icónica con efecto glitch cyan + fucsia + blanco
  '3201907018784': {
    bg: 'linear-gradient(155deg, #16161D 0%, #050507 100%)',
    pillBg: '#0E0E13',
    glow: 'rgba(254, 44, 85, 0.32)',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M26.5 11.5v16.7a5.4 5.4 0 1 1-4.3-5.3v3.8a1.9 1.9 0 1 0 1.3 1.8V11.5h3.2c.6 3 2.9 5.3 6 5.8v3.4c-2.5-.2-4.7-1.1-6.2-2.6Z" fill="#25F4EE" transform="translate(-1.3,-1.1)"/>
      <path d="M26.5 11.5v16.7a5.4 5.4 0 1 1-4.3-5.3v3.8a1.9 1.9 0 1 0 1.3 1.8V11.5h3.2c.6 3 2.9 5.3 6 5.8v3.4c-2.5-.2-4.7-1.1-6.2-2.6Z" fill="#FE2C55" transform="translate(1.3,1.1)"/>
      <path d="M26.5 11.5v16.7a5.4 5.4 0 1 1-4.3-5.3v3.8a1.9 1.9 0 1 0 1.3 1.8V11.5h3.2c.6 3 2.9 5.3 6 5.8v3.4c-2.5-.2-4.7-1.1-6.2-2.6Z" fill="#FFFFFF"/>
    </svg>`
  }
};

// Mapeo por nombre normalizado por si mía TV sincroniza un App ID regional diferente
const NAME_TO_BRAND_ID = {
  netflix: '3201907018807',
  youtube: '111299001912',
  primevideo: '3201910019365',
  amazonprimevideo: '3201910019365',
  disney: '3201901017640',
  disneyplus: '3201901017640',
  max: '3202301029760',
  hbomax: '3202301029760',
  spotify: '3201606009684',
  appletv: '3201807016597',
  samsungtvplus: '3201909019271',
  twitch: '3202203026841',
  plex: '3201512006963',
  crunchyroll: '3202104023482',
  vix: '3202011022131',
  paramount: '3201710014981',
  paramountplus: '3201710014981',
  internetsamsung: 'org.tizen.browser',
  internet: 'org.tizen.browser',
  galeria: '3201710015037',
  gallery: '3201710015037',
  tiktok: '3201907018784'
};

export function getAppBrand(app) {
  if (!app) return null;
  if (APP_BRAND_STYLES[app.appId]) return APP_BRAND_STYLES[app.appId];
  if (Array.isArray(app.altIds)) {
    for (const alt of app.altIds) {
      if (APP_BRAND_STYLES[alt]) return APP_BRAND_STYLES[alt];
    }
  }
  const norm = String(app.name || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
  const mappedId = NAME_TO_BRAND_ID[norm];
  if (mappedId && APP_BRAND_STYLES[mappedId]) return APP_BRAND_STYLES[mappedId];

  return {
    bg: `linear-gradient(145deg, ${app.color || '#007AFF'}, ${app.color2 || '#5856D6'})`,
    pillBg: app.color || '#007AFF',
    glow: 'rgba(0, 122, 255, 0.28)',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <text x="24" y="29" text-anchor="middle" fill="#FFFFFF" font-family="-apple-system,sans-serif" font-weight="800" font-size="14">${String(app.badge || app.name || 'APP').slice(0, 3).toUpperCase().replace(/[<>&"']/g, '')}</text>
    </svg>`
  };
}
