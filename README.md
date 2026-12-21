# mía TV — Control Remoto Apple OS (Samsung Smart TV)

Control remoto web móvil (PWA) con estética **Apple OS / Liquid Glass**, **Modo Día y Modo Noche (OLED)**, animaciones de física elástica (*spring*), Dynamic Island reactiva, Clickwheel + Touchpad con estela luminosa en Canvas, lanzamiento de aplicaciones vinculado a Tizen 2024 (**WSS `ed.apps.launch` `DEEP_LINK` + REST `:8002` + SmartThings**), selector inteligente de entradas **HDMI** y soporte dual (**Wi-Fi Local WSS :8002** + **SmartThings Cloud**).

Preconfigurado para **mía TV** (*Samsung 75" QLED Q60D 4K — `QN75Q60DAKXZL` · `192.168.1.13`*).

## Acceso directo en GitHub Pages

👉 **https://diegodusan.github.io/mia-tv-remote/**

## Certificados y conexión sin fricción

El repositorio ya incluye empaquetados los certificados públicos extraídos directamente de `mía TV`:
- `certs/mia-tv-apple.mobileconfig` — Perfil instalable para iPhone / iPad / macOS.
- `certs/samsung-smartview-root-ca-g2.cer` — Certificado raíz `SmartViewSDK Root CA G2`.
- `certs/mia-tv-samsung.cer` / `.pem` — Certificado TLS de `mía TV` (`SHA-256: 8F:D9:78:33:AE:AF:03:25:4E:E9:36:53:0E:32:47:B4:0B:03:46:84:B3:33:3D:AB:F9:3E:2F:D8:76:31:FA:48`).

### Dos modos de conexión integrados
1. **Wi-Fi Local (`WSS :8002`) — Ultra baja latencia (~15ms):**
   - Por política de seguridad de Chrome y Safari en páginas HTTPS, cada celular nuevo debe confirmar el certificado autofirmado del televisor una sola vez (botón **Confiar en certificado local** o instalando `mia-tv-apple.mobileconfig`) y aceptar **“Permitir”** en `mía TV`.
2. **SmartThings Cloud (`https://api.smartthings.com/v1`) — Encendido desde Standby y salto directo HDMI:**
   - Usa la API HTTPS oficial de Samsung (`samsungvd.mediaInputSource`, `custom.launchapp`, `switch`) para encender el TV apagado, cambiar directamente entre `HDMI 1 / 2 / 3 / TV Vivo` y respaldar el lanzamiento de aplicaciones.
   - Solo pega tu Personal Access Token una sola vez en **Ajustes → Vinculación Única, HDMI Directo y Encendido**.
