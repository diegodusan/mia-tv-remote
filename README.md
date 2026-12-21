# mía TV — Control Remoto Apple OS (Samsung Smart TV)

Control remoto web móvil (PWA) con estética **Apple OS / Liquid Glass**, **Modo Día y Modo Noche (OLED)**, **logos SVG oficiales** para tus aplicaciones instaladas, Dynamic Island con actividad en vivo, Clickwheel de precisión + Touchpad, lanzamiento de aplicaciones vinculado a Tizen 2024 (**WSS `ed.apps.launch` `DEEP_LINK` + REST `:8002` + SmartThings**) y selector inteligente de entradas **HDMI** con nombres reales.

Preconfigurado para **mía TV** (*Samsung 75" QLED Q60D 4K — `QN75Q60DAKXZL` · `192.168.1.13`*).

## Acceso directo en GitHub Pages

👉 **https://diegodusan.github.io/mia-tv-remote/**

## Certificados y conexión sin fricción

El repositorio incluye empaquetados los certificados públicos extraídos directamente de `mía TV`:
- `certs/mia-tv-apple.mobileconfig` — Perfil instalable para iPhone / iPad / macOS.
- `certs/samsung-smartview-root-ca-g2.cer` — Certificado raíz `SmartViewSDK Root CA G2`.
- `certs/mia-tv-samsung.cer` / `.pem` — Certificado TLS de `mía TV`.

### Dos modos de conexión integrados
1. **Wi-Fi Local (`WSS :8002`) — Ultra baja latencia (~15ms):**
   - Cada dispositivo nuevo confirma el certificado autofirmado del televisor una sola vez (`Confiar en certificado local`) y acepta **“Permitir”** en `mía TV`.
2. **SmartThings Cloud (`https://api.smartthings.com/v1`) — Encendido desde Standby y salto directo HDMI:**
   - Usa la API HTTPS oficial de Samsung (`samsungvd.mediaInputSource`, `custom.launchapp`, `switch`) para encender el TV apagado, leer y cambiar directamente entre tus entradas HDMI reales y respaldar el lanzamiento de aplicaciones.
