# CityVille Reborn 🏙️✨

Reimaginación completa y moderna de **CityVille** fusionada con la progresión estratégica por niveles de Ayuntamiento y constructores de **Clash of Clans**, diseñada con una arquitectura universal en **TypeScript + PixiJS v8 + React** para ejecutarse en prácticamente cualquier plataforma.

## Mecánicas Incluidas
- **Bucle Económico Circular de CityVille**:
  - **Residencias**: Aportan habitantes activos y generan alquiler periódico en Monedas (`🪙`).
  - **Cultivos y Graneros**: Siembra Fresas, Trigo, Maíz, Tomates y Calabazas con ventana de **Cosecha Fresca (+25%)** para abastecer de Mercancías (`📦`) tu ciudad.
  - **Negocios**: Consumen Mercancías y convierten el tráfico de tus ciudadanos en grandes ingresos de Monedas y XP.
  - **Edificios Comunitarios y Servicios**: Comisarías, Escuelas, Hospitales, Tesorerías y Parques Eólicos que amplían el tope poblacional, bancario y energético.
  - **Red Vial Inteligente (`BFS` + Auto-Tiling)**: Los edificios requieren conexión real por carretera hasta el Ayuntamiento; incluye peatones y camiones de reparto autónomos.
  - **Bonificación Espacial de Decoraciones**: Jardines, Fuentes, Estatuas y Maravillas aumentan porcentualmente los pagos en su radio de alcance.
- **Evolución Progresiva estilo Clash of Clans**:
  - **Niveles de Ayuntamiento (`1` a `6`)** que desbloquean nuevas eras arquitectónicas, límites de edificios y cultivos.
  - **Mejoras Estructurales (`Nivel 1 → 5`)** con andamios animados, grúas, casetas de Constructor (`🔨`) y aceleración opcional con *City Cash* (`💵`).
  - **Despeje de Obstáculos y Expansión por Zonas (`📜 Permisos de Zonificación`)**.
- **Logística y Mundo Social**:
  - **Estación de Tren (Conductor Charlie)** y **Puerto Comercial (Capitán Marina)**.
  - **Misiones Narrativas** guiadas por Samantha, Charlie y Marina.
  - **Ciudades Vecinas y Franquicias**: Visita *Villa Samantha* y *Estación Central Charlie*, realiza ayudas diarias y abre sucursales de tus negocios.
  - **Persistencia Offline Real + Portabilidad JSON**: Tu ciudad avanza mientras no estás y puedes exportar/importar tu partida entre dispositivos.

---

## Ejecución Rápida (Desarrollo Local y Web / PWA)

```bash
pnpm install
pnpm run dev
```

Compilar versión optimizada de producción + PWA instalable (Offline-ready):

```bash
pnpm run build
pnpm run preview
```

---

## Despliegue Multiplataforma Nativo

### 📱 Android e iOS (vía Capacitor)
```bash
pnpm add @capacitor/android @capacitor/ios
pnpm run build
npx cap add android
npx cap add ios
npx cap sync
# Abrir en Android Studio o Xcode:
npx cap open android
npx cap open ios
```

### 🖥️ Windows, macOS y Linux (Ejecutable ligero ~8 MB vía Tauri v2)
```bash
pnpm add -D @tauri-apps/cli
npx tauri init
npx tauri build
```
