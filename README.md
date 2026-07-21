# FaneGastos

Gestor de gastos personales **mobile-first** (Quasar + Vue 3 + Capacitor). Un solo dispositivo, moneda ARS.

## Navegación

Bottom bar: **Resumen** · **Gasto** · **Categorías**

## Qué incluye

- Paleta teal + arena, tipografía DM Sans, modo claro/oscuro
- Dashboard con dona (categoría), barras (mes), comparativa vs mes anterior
- Salario mensual → disponible = salario − gastado
- Filtros (mes, categoría, rango), búsqueda y orden
- Editar / eliminar con confirmación
- Exportar CSV y Excel
- Persistencia local vía capa `src/utils/storage.js` (hoy `localStorage`)

## Desarrollo

```bash
npm install
npm run dev
```

## Android (APK)

Capacitor 8 necesita **JDK 21**. En esta máquina quedó en:
`C:\Users\Mauricio\.jdks\jdk-21.0.11+10`

```bash
# Opción rápida
build-apk.bat
```

O manual:

```bash
set JAVA_HOME=C:\Users\Mauricio\.jdks\jdk-21.0.11+10
npm run build:android
```

APKs generadas:

| Archivo | Uso |
|---------|-----|
| `dist\apk\FaneGastos-debug.apk` | Instalar en el teléfono (recomendada) |
| `dist\apk\FaneGastos.apk` | Release sin firmar (hay que firmarla en Android Studio) |

Para firmar release: `npm run cap:open` → Android Studio → Generate Signed Bundle / APK.

## Persistencia (recomendación)

| Opción | Uso |
|--------|-----|
| **localStorage** (actual) | OK para MVP y un solo celular |
| **Capacitor Preferences / SQLite** | Mejor a mediano plazo en Android (más robusto) |
| **Supabase/Firebase** | Solo si más adelante querés sync entre dispositivos |

La UI habla con el store; el store habla con `storage`. Cambiar el motor no debería romper pantallas.
