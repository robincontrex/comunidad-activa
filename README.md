# 📱 Comunidad Activa

**Plataforma digital para la prevención y atención de situaciones de riesgo en Cuernavaca.**

Prototipo (MVP) escolar. Es una **web app instalable (PWA)**: funciona en Android y iPhone desde el navegador, se puede agregar a la pantalla de inicio como si fuera una app y **no cuesta nada** publicarla.

> ⚠️ Esta app es un medio complementario y **no sustituye al 911**.

## ¿Qué incluye?

| Pilar | Pantallas |
|---|---|
| 🛡️ **Prevenir** | Prevenir · "¿Qué harías si…?" · Alertas |
| 🆘 **Proteger** | Botón SOS (mantener presionado + 5 s para cancelar) · Emergencia · Estoy en riesgo · Acompáñame |
| 🤝 **Participar** | Reportar (con mapa y pin movible) · Mis reportes · Comunidad · Mapa "Cerca de ti" |
| 💜 **Apoyar** | Necesito apoyo (flujo guiado) · Líneas 24 h · Directorio de instituciones de Cuernavaca |

Además: **bienvenida** la primera vez, botón **Salir** (salida rápida a una página neutral) y **modo discreto**, pensados para personas que viven violencia.

## Datos reales

- **Mapa "Cerca de ti":** lugares reales de Cuernavaca descargados de OpenStreetMap (`lugares-base.js`): **C5 Morelos**, Centro de Justicia para las Mujeres, Fiscalía, DIF Cuernavaca, Cruz Roja, Hospital Parres, IMSS, ISSSTE, bomberos y policía, con su nombre real y distancia. Funcionan al instante y sin internet; si hay conexión, la app intenta actualizarlos en vivo.
- **Zonas de peligro:** el mapa marca las 10 colonias con más delitos según la SEPRAC Cuernavaca (Consejo Municipal de Seguridad Pública, bimestre agosto–septiembre 2026, publicado el 5 de noviembre de 2026) y avisa si la persona está dentro de una. Se actualizan en `data.js` → `zonasRiesgo`.
- **Salud solo pública:** primero lo gratuito para toda la población (Servicios de Salud / IMSS-Bienestar), luego Cruz Roja y al final IMSS/ISSSTE/SEDENA (derechohabientes). Los privados no se muestran.
- **Comunidad:** espacios públicos reales cerca de la persona (bibliotecas, centros culturales y comunitarios, deportivos), ordenados por distancia.
- **Avisos en vivo:** clima y probabilidad de lluvia por hora (Open-Meteo), sismos recientes en 400 km (USGS) y enlaces al tráfico en vivo de Google Maps y Waze. Las alertas de lluvia, tormenta, calor o sismo se generan solas a partir de esos datos.
- **Líneas nacionales:** 911, 089, Línea de las Mujeres (079 opción 1) y Línea de la Vida (800 911 2000).
- **Instituciones de Cuernavaca:** nombres y direcciones de documentos oficiales. Las marcadas **"Confirmar datos"** deben verificarse antes de presentar.

## Lugares de Google (opcional)

Con una clave de **Places API (New)** en `google-config.js`, las listas "Cerca de ti" y los espacios de "Comunidad" se completan con los lugares de Google. Sin clave se usa solo OpenStreetMap.

1. <https://console.cloud.google.com> → crea un proyecto y activa la facturación (Google pide tarjeta aunque el uso escolar queda dentro del nivel gratuito).
2. **APIs y servicios → Biblioteca →** activa **Places API (New)**.
3. **Credenciales → Crear credenciales → Clave de API.** Restríngela: *Sitios web* `https://robincontrex.github.io/*` y *API* solo "Places API (New)".
4. **Places API (New) → Cuotas:** pon un límite diario bajo (p. ej. 150 solicitudes) para que nunca haya cobro.
5. Pega la clave en `google-config.js`.

Por las condiciones de Google, sus lugares aparecen en la lista con la etiqueta "Google" y el botón "Ver en Google Maps"; los pines del mapa son de OpenStreetMap.

## Reportes en la nube y Panel de administración (Firestore, gratis)

Los reportes se guardan en **Firebase Firestore**. Cada persona solo ve los suyos; las cuentas administradoras ven **Perfil → Panel de administración** con todos los reportes, filtros y cambio de estado.

1. Firebase → **Compilación → Firestore Database → Crear base de datos** → modo de producción.
2. Los correos de administración van **solo en las reglas** (no en el código, que es público). La app detecta sola quién es administrador.
3. Pega estas reglas en **Firestore → Reglas** y publica (cambia el correo):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function esAdmin() {
      return request.auth != null && request.auth.token.email_verified == true
        && request.auth.token.email in ['correo-admin@gmail.com'];
    }
    match /reportes/{id} {
      allow create: if request.auth != null
        && request.resource.data.uid == request.auth.uid
        && request.resource.data.estado == 0
        && request.resource.data.descripcion is string && request.resource.data.descripcion.size() < 2000
        && (request.resource.data.foto == null || request.resource.data.foto.size() < 400000);
      allow read: if request.auth != null && (resource.data.uid == request.auth.uid || esAdmin());
      allow update: if esAdmin()
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['estado', 'historial', 'actualizado']);
      allow delete: if request.auth != null && (resource.data.uid == request.auth.uid || esAdmin());
    }
  }
}
```

Los reportes anónimos no guardan nombre ni correo (solo un identificador interno para que la persona vea el estado de su reporte).

## Cuentas con correo y contraseña (Firebase, gratis)

La app puede pedir correo y contraseña y **enviar correos reales** (verificación de cuenta y recuperar contraseña). Para activarlo:

1. Entra a <https://console.firebase.google.com> con una cuenta de Google y crea un proyecto (sin Google Analytics).
2. **Authentication → Comenzar → Método de acceso →** activa **Correo electrónico/contraseña**.
3. **Authentication → Configuración → Dominios autorizados →** agrega `robincontrex.github.io`.
4. **Configuración del proyecto (engrane) → Tus apps →** ícono `</>` (Web), registra la app y copia el bloque `firebaseConfig`.
5. Pega esos valores en **`firebase-config.js`** en lugar de `null`.

Opcional: en **Authentication → Plantillas** puedes cambiar el idioma y el texto del correo.

Mientras `FIREBASE_CONFIG` sea `null`, la app funciona sin cuentas (modo demostración).

## Accesibilidad e idiomas

- **Letra grande / muy grande** y **alto contraste** para baja visión (Perfil → Accesibilidad).
- **Modo voz** para personas ciegas: la app lee cada pantalla en voz alta (voz del propio celular). Un toque = escuchar, dos toques = activar. También funciona con VoiceOver y TalkBack.
- **Idiomas (fase futura):** la app ya está preparada para traducirse a náhuatl, mixteco y tlapaneco (`idiomas.js`), pero el selector está oculto hasta tener traducciones hechas por personas hablantes.

## Botón SOS y llamada

- El SOS se activa **manteniendo presionado** el botón 1.5 s; luego hay 5 s para cancelar y se abre la llamada al **911**. Por seguridad, iPhone y Android piden tocar **Llamar** para confirmar: ninguna página web puede marcar sola.
- **Botón de encendido:** ninguna página web puede leerlo. La app enseña a activar la función oficial del teléfono (iPhone: 5 pulsaciones del botón lateral; Android/Samsung: 5 pulsaciones del botón de encendido), que llama directo al 911 aunque la pantalla esté bloqueada.

## ¿Qué funciona de verdad y qué es demostración?

| Nivel | Funciones |
|---|---|
| ✅ **Funciona** | SOS → llamada al 911, avisos de clima y sismos en vivo, foto de perfil, ubicación por WhatsApp, contactos de confianza, Acompáñame, lugares reales cercanos, directorio, quiz, salir rápido, modo discreto |
| 🎬 **Demo** | Seguimiento de reportes, encuesta, propuestas, actividades |
| 🔮 **Fase futura** | Integración con 911/C5 Morelos, panel real del municipio, alertas oficiales en vivo — requieren convenio institucional |

## Privacidad

No hay servidor propio: **los datos personales se guardan solo en el celular** (localStorage). La ubicación solo se usa cuando la persona toca un botón; para buscar lugares cercanos se envía la ubicación aproximada a OpenStreetMap, sin nombre ni otros datos.

## Cómo editar el contenido

Casi todo el texto está en **`data.js`**: líneas de ayuda, instituciones, consejos, preguntas del quiz, colonias, alertas y actividades.

## Cómo publicarla gratis (GitHub Pages)

1. En el repositorio: **Settings → Pages**.
2. En *Source* elige **Deploy from a branch**, rama **main**, carpeta **/ (root)** y guarda.
3. En 1–2 minutos queda en: `https://robincontrex.github.io/comunidad-activa/`

Para instalarla en el celular: abrir el link → en Android "Instalar app" / en iPhone (Safari) **Compartir → Agregar a inicio**.

## Cómo probarla en tu computadora

```bash
python3 -m http.server 8000
```

Y abrir `http://localhost:8000`.

## Archivos

- `index.html` — estructura de la página
- `styles.css` — diseño (colores, modo oscuro)
- `app.js` — lógica de todas las pantallas
- `data.js` — contenido editable
- `icons.js` — íconos (estilo Lucide)
- `lugares-base.js` — lugares reales de Cuernavaca (OpenStreetMap)
- `lugares.js` — actualización en vivo de lugares
- `google.js` + `google-config.js` — lugares de Google (opcional)
- `avisos.js` — clima, lluvia y sismos en vivo
- `idiomas.js` — textos por idioma
- `accesibilidad.js` — letra grande, contraste y modo voz
- `auth.js` + `firebase-config.js` — cuentas con correo y contraseña
- `db.js` — reportes en la nube y panel de administración (Firestore)
- `sw.js` + `manifest.webmanifest` — lo que la hace instalable y usable sin internet
