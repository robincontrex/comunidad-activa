# 📱 Comunidad Activa

**Plataforma digital para la prevención y atención de situaciones de riesgo en Cuernavaca.**

Prototipo (MVP) escolar. Es una **web app instalable (PWA)**: funciona en Android y iPhone desde el navegador, se puede agregar a la pantalla de inicio como si fuera una app y **no cuesta nada** publicarla.

> ⚠️ Esta app es un medio complementario y **no sustituye al 911**.

## ¿Qué incluye?

| Pilar | Pantallas |
|---|---|
| 🛡️ **Prevenir** | Prevención · Aprende ("¿Qué harías si…?") · Alertas |
| 🆘 **Proteger** | Emergencia · Estoy en riesgo · Acompáñame |
| 🤝 **Participar** | Reportar · Comunidad (Mi colonia, encuesta, propuestas) · Mapa |
| 💜 **Apoyar** | Necesito apoyo (flujo guiado + directorio) · Mis reportes |

Además: **Salir rápido** (botón arriba a la derecha) y **Modo discreto** (en Perfil), pensados para personas que viven violencia y cuyo celular podría ser revisado.

## ¿Qué funciona de verdad y qué es demostración?

| Nivel | Funciones |
|---|---|
| ✅ **Funciona** | Llamar al 911, compartir ubicación por WhatsApp, contactos de confianza, Acompáñame con temporizador, Prevención, quiz, Necesito apoyo, mapa (OpenStreetMap), servicios cerca de mí, salir rápido, modo discreto |
| 🎬 **Demo** | Reportes y su seguimiento (el botón "Demo: avanzar estado" simula al municipio), encuesta, propuestas, alertas |
| 🔮 **Fase futura** | Integración con 911/C5 Morelos, panel real para el municipio, alertas oficiales en vivo — requieren convenio institucional |

## Privacidad

No hay servidor: **todo se guarda solo en el celular** de cada persona (localStorage). La ubicación solo se usa cuando la persona toca un botón. Lo que se consulta en "Necesito apoyo" no se guarda.

## Cómo editar el contenido

Casi todo el texto está en **`data.js`**: números de ayuda, directorio, consejos de prevención, preguntas del quiz, colonias, alertas y actividades. No hace falta saber programar para cambiarlo, solo respetar las comillas y comas.

⚠️ Los elementos marcados como **"Dato de ejemplo"** (instituciones locales y ubicaciones del mapa) **deben verificarse** con fuentes oficiales antes de presentar.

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
- `sw.js` + `manifest.webmanifest` — lo que la hace instalable y usable sin internet
