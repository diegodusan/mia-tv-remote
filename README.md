# mía TV — Control Remoto Apple OS & Extensión Chrome (Samsung Smart TV)

Control remoto web móvil (PWA) y **Extensión oficial para Google Chrome (Manifest V3)** con estética **Apple OS / Liquid Glass**, **Modo Día y Modo Noche (OLED)**, **logos SVG oficiales** para todas las aplicaciones, Dynamic Island con actividad en vivo, Clickwheel de precisión + Touchpad, lanzamiento de aplicaciones vinculado a Tizen 2024 (**WSS `ed.apps.launch` `DEEP_LINK` + REST `:8002` + SmartThings**) y selector inteligente de entradas **HDMI**.

Preconfigurado para **mía TV** (*Samsung 75" QLED Q60D 4K — `QN75Q60DAKXZL` · `192.168.1.13`*).

## Acceso directo en GitHub Pages

👉 **https://diegodusan.github.io/mia-tv-remote/**

## Extensión para Google Chrome (PC)

Al abrir la página desde un computador verás el panel para descargar **`downloads/mia-tv-chrome-extension.zip`** con el mismo diseño Apple OS (Modo Día/Noche), apps oficiales, HDMI, teclado PC → TV y atajo global **`Alt + Shift + M`**.

1. Descomprime `mia-tv-chrome-extension.zip`.
2. Abre `chrome://extensions` y activa **Modo de desarrollador**.
3. Pulsa **Cargar descomprimida** y selecciona la carpeta `mia-tv-chrome-extension`.

## Certificados y conexión sin fricción

El repositorio ya incluye empaquetados los certificados públicos extraídos directamente de `mía TV`:
- `certs/mia-tv-apple.mobileconfig` — Perfil instalable para iPhone / iPad / macOS.
- `certs/samsung-smartview-root-ca-g2.cer` — Certificado raíz `SmartViewSDK Root CA G2`.
- `certs/mia-tv-samsung.cer` / `.pem` — Certificado TLS de `mía TV`.

### Dos modos de conexión integrados
1. **Wi-Fi Local (`WSS :8002`) — Ultra baja latencia (~15ms):**
   - Cada dispositivo nuevo confirma el certificado autofirmado del televisor una sola vez (`Confiar en certificado local`) y acepta **“Permitir”** en `mía TV`.
2. **SmartThings Cloud (`https://api.smartthings.com/v1`) — Encendido desde Standby y salto directo HDMI:**
   - Usa la API HTTPS oficial de Samsung (`samsungvd.mediaInputSource`, `custom.launchapp`, `switch`) para encender el TV apagado, cambiar directamente entre `HDMI 1 / 2 / 3 / TV Vivo` y respaldar el lanzamiento de aplicaciones.
