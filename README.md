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

- **Lugares cerca de ti:** la app consulta en vivo **OpenStreetMap** y muestra policía, C5, hospitales, clínicas, bomberos, Cruz Roja, Fiscalía, DIF, etc. **con su nombre real** y la distancia. Si OpenStreetMap no responde, ofrece buscarlos en Google Maps.
- **Líneas nacionales:** 911, 089, Línea de las Mujeres (079 opción 1) y Línea de la Vida (800 911 2000).
- **Instituciones de Cuernavaca:** nombres y direcciones de documentos oficiales (Servicios de Salud de Morelos 2025, Ayuntamiento de Cuernavaca). Las marcadas como **"Confirmar datos"** deben verificarse antes de presentar.
- **Demostración:** los avisos de Alertas, las actividades y los votos base de la encuesta son de muestra; el avance de los reportes se simula con el botón "Simular respuesta".

## ¿Qué funciona de verdad y qué es demostración?

| Nivel | Funciones |
|---|---|
| ✅ **Funciona** | SOS → llamada al 911, ubicación por WhatsApp, contactos de confianza, Acompáñame, lugares reales cercanos, directorio, quiz, salir rápido, modo discreto |
| 🎬 **Demo** | Seguimiento de reportes, encuesta, propuestas, alertas |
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
- `lugares.js` — búsqueda en vivo de lugares reales (OpenStreetMap)
- `sw.js` + `manifest.webmanifest` — lo que la hace instalable y usable sin internet
