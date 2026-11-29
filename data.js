// =====================================================================
// Comunidad Activa — Contenido del prototipo
// ---------------------------------------------------------------------
// Aquí vive TODO el texto y los datos de la app. Para cambiar un número,
// un consejo o una pregunta, solo edita este archivo.
//
// ⚠️ IMPORTANTE: los números marcados con verificado:false y las
// ubicaciones del mapa son DE EJEMPLO. Antes de presentar, confirmen
// cada número y dirección con la fuente oficial.
// =====================================================================

const DATA = {
  // ---------------- Números de ayuda ----------------
  numeros: [
    { id: "911", nombre: "Emergencias 911", tel: "911", desc: "Policía, ambulancia y bomberos. Gratis, las 24 horas.", verificado: true },
    { id: "089", nombre: "Denuncia anónima 089", tel: "089", desc: "Para denunciar sin dar tu nombre.", verificado: true },
    { id: "vida", nombre: "Línea de la Vida", tel: "8009112000", desc: "Orientación sobre consumo de sustancias, crisis emocional y prevención del suicidio. 24 horas.", verificado: true },
  ],

  // ---------------- Directorio de apoyo ----------------
  // tipo: psicologico | juridico | violencia | mujeres | familia | jovenes | consumo | salud
  servicios: [
    { nombre: "Línea de la Vida", tipos: ["psicologico", "consumo", "jovenes"], tel: "8009112000", horario: "24 horas", modalidad: "Teléfono", verificado: true },
    { nombre: "Emergencias 911", tipos: ["violencia", "mujeres", "salud"], tel: "911", horario: "24 horas", modalidad: "Teléfono", verificado: true },
    { nombre: "Centro de atención a mujeres (ejemplo)", tipos: ["violencia", "mujeres", "juridico"], tel: "", horario: "Lun–Vie 9:00–17:00", modalidad: "Presencial", verificado: false, lat: 18.9220, lng: -99.2340 },
    { nombre: "DIF Municipal — apoyo familiar (ejemplo)", tipos: ["familia", "jovenes", "psicologico"], tel: "", horario: "Lun–Vie 8:00–15:00", modalidad: "Presencial", verificado: false, lat: 18.9150, lng: -99.2290 },
    { nombre: "Asesoría jurídica gratuita (ejemplo)", tipos: ["juridico", "violencia"], tel: "", horario: "Lun–Vie 9:00–14:00", modalidad: "Presencial", verificado: false, lat: 18.9195, lng: -99.2385 },
    { nombre: "Centro de atención a adicciones (ejemplo)", tipos: ["consumo", "jovenes"], tel: "", horario: "Lun–Vie 8:00–16:00", modalidad: "Presencial", verificado: false, lat: 18.9260, lng: -99.2250 },
    { nombre: "Centro de salud (ejemplo)", tipos: ["salud", "psicologico"], tel: "", horario: "Lun–Dom", modalidad: "Presencial", verificado: false, lat: 18.9120, lng: -99.2400 },
  ],

  tiposApoyo: [
    { id: "psicologico", icono: "🧠", nombre: "Apoyo psicológico" },
    { id: "juridico", icono: "⚖️", nombre: "Orientación jurídica" },
    { id: "violencia", icono: "💜", nombre: "Atención ante violencia" },
    { id: "mujeres", icono: "👩", nombre: "Atención para mujeres" },
    { id: "familia", icono: "👨‍👩‍👧", nombre: "Apoyo familiar" },
    { id: "jovenes", icono: "🧑‍🎓", nombre: "Atención para jóvenes" },
    { id: "consumo", icono: "🧩", nombre: "Consumo problemático" },
    { id: "salud", icono: "🏥", nombre: "Servicios de salud" },
  ],

  // Flujo guiado de "Necesito apoyo": la persona dice qué vive y qué necesita,
  // y la app le sugiere a dónde acudir (sin obligarla a conocer la institución).
  situaciones: [
    { id: "violencia", texto: "Estoy viviendo violencia", tipos: ["violencia", "mujeres", "juridico", "psicologico"] },
    { id: "emocional", texto: "Me siento muy mal emocionalmente", tipos: ["psicologico", "jovenes"] },
    { id: "consumo", texto: "Tengo un problema con el alcohol u otras sustancias", tipos: ["consumo", "psicologico"] },
    { id: "familia", texto: "Hay conflictos fuertes en mi familia", tipos: ["familia", "psicologico", "juridico"] },
    { id: "otra", texto: "Quiero ayudar a otra persona", tipos: ["violencia", "psicologico", "consumo"] },
  ],
  necesidades: [
    { id: "hablar", texto: "Hablar con alguien ahora", prefiere: "Teléfono" },
    { id: "inmediata", texto: "Atención inmediata (estoy en peligro)", urgente: true },
    { id: "juridica", texto: "Orientación jurídica", tipo: "juridico" },
    { id: "lugares", texto: "Saber a qué lugar puedo ir", prefiere: "Presencial" },
  ],

  // ---------------- Reportes ----------------
  // Nota de diseño: se quitó "situación sospechosa" a propósito, porque suele
  // terminar en reportes sobre PERSONAS por su apariencia y eso estigmatiza.
  categoriasReporte: [
    { grupo: "🏙️ Riesgos comunitarios", items: ["Falta de iluminación", "Espacio abandonado", "Calle deteriorada", "Seguridad vial", "Riesgo cerca de una escuela", "Zona que requiere atención"] },
    { grupo: "🚨 Seguridad", items: ["Robo (ya ocurrió)", "Daño a propiedad", "Violencia en un espacio público"] },
  ],
  estadosReporte: [
    { id: "recibido", nombre: "Recibido", icono: "🟢" },
    { id: "revision", nombre: "En revisión", icono: "🟡" },
    { id: "canalizado", nombre: "Canalizado", icono: "🔵" },
    { id: "atendido", nombre: "Atendido", icono: "✅" },
  ],

  // ---------------- Mapa ----------------
  centroMapa: { lat: 18.9186, lng: -99.2342, zoom: 14 }, // Centro de Cuernavaca
  puntosServicio: [
    { nombre: "Hospital (ejemplo)", tipo: "Hospital", lat: 18.9300, lng: -99.2330 },
    { nombre: "Policía (ejemplo)", tipo: "Policía", lat: 18.9180, lng: -99.2310 },
    { nombre: "Bomberos (ejemplo)", tipo: "Bomberos", lat: 18.9100, lng: -99.2350 },
  ],
  riesgosEjemplo: [
    { categoria: "Falta de iluminación", lat: 18.9240, lng: -99.2420, total: 7 },
    { categoria: "Calle deteriorada", lat: 18.9140, lng: -99.2260, total: 4 },
    { categoria: "Seguridad vial", lat: 18.9210, lng: -99.2280, total: 5 },
  ],

  // ---------------- Prevención ----------------
  prevencion: [
    { titulo: "🚶 Seguridad personal", puntos: [
      "Comparte tu ruta y hora de llegada con alguien de confianza.",
      "Prefiere calles iluminadas y con gente, aunque el camino sea un poco más largo.",
      "Ten tu celular con batería y a la mano, pero no lo exhibas en la calle.",
      "Si sientes que alguien te sigue, entra a un negocio abierto y pide ayuda.",
      "Si te asaltan, no te resistas: tu vida vale más que cualquier objeto.",
    ]},
    { titulo: "💜 Violencia", puntos: [
      "La violencia no es solo golpes: también son gritos, humillaciones, amenazas, control del dinero o del celular.",
      "Violencia familiar y de pareja: si alguien te controla, te aísla o te da miedo, es una señal de alerta.",
      "Violencia de género: ningún tipo de acoso o agresión es tu culpa.",
      "Violencia comunitaria: las peleas, amenazas o vandalismo en tu colonia también se pueden reportar.",
      "Pedir ayuda no es exagerar. No tienes que esperar a que \"sea grave\".",
    ]},
    { titulo: "🧑‍🎓 Jóvenes", puntos: [
      "Nadie tiene derecho a presionarte para hacer algo que no quieres, ni en persona ni en redes.",
      "No compartas fotos íntimas ni tu ubicación con personas que no conoces bien.",
      "Si alguien te amenaza en internet, guarda capturas y cuéntale a un adulto de confianza.",
      "Sentirte triste, ansioso o con enojo constante merece atención; hablarlo ayuda.",
    ]},
    { titulo: "🤝 Comunidad", puntos: [
      "Conocer a tus vecinos crea redes de apoyo: saben a quién avisar si algo pasa.",
      "Reportar fallas de iluminación o espacios abandonados ayuda a prevenir riesgos.",
      "Participar en actividades de tu colonia fortalece la convivencia.",
      "Antes de compartir una alerta en redes, verifica que venga de una fuente oficial.",
    ]},
    { titulo: "🧩 Consumo problemático", puntos: [
      "Señales de alerta: necesitar cada vez más, dejar actividades, problemas en casa o la escuela por consumir.",
      "Usar alcohol o sustancias para aguantar el estrés o la tristeza es una señal de que necesitas apoyo.",
      "Pedir ayuda es confidencial. La Línea de la Vida atiende las 24 horas.",
    ]},
  ],

  // ---------------- Aprende: "¿Qué harías si...?" ----------------
  quiz: [
    { situacion: "Ves una situación de violencia en la calle.",
      opciones: ["Intervenir físicamente", "Grabar y subirlo a redes", "Buscar un lugar seguro, llamar al 911 y dar la ubicación"],
      correcta: 2,
      explicacion: "Intervenir físicamente puede ponerte en riesgo a ti y a la víctima. Lo más útil es ponerte a salvo, pedir ayuda y dar datos claros: dónde, qué pasa y cuántas personas hay." },
    { situacion: "Vas caminando de noche y sientes que alguien te sigue.",
      opciones: ["Seguir igual y no voltear", "Entrar a un negocio abierto o lugar con gente y avisar a alguien", "Echarte a correr por una calle sola"],
      correcta: 1,
      explicacion: "Los lugares con gente te protegen. Entra, pide ayuda y avisa a tu contacto de confianza. Si el riesgo es inmediato, llama al 911." },
    { situacion: "Una amiga te cuenta que su pareja revisa su celular y le prohíbe ver a sus amigas.",
      opciones: ["Decirle que así son las relaciones", "Escucharla sin juzgar y contarle que existen lugares de apoyo", "Publicarlo para que todos sepan"],
      correcta: 1,
      explicacion: "El control y el aislamiento son formas de violencia. Escuchar sin juzgar y ofrecer opciones de apoyo es lo que más ayuda; ella decide sus tiempos." },
    { situacion: "En tu colonia hay una calle sin luz desde hace semanas.",
      opciones: ["Esperar a que alguien más lo reporte", "Hacer un reporte ciudadano con la ubicación", "Evitar salir de noche para siempre"],
      correcta: 1,
      explicacion: "Los reportes ciudadanos ayudan a que las autoridades identifiquen problemas. Con la ubicación exacta es más fácil atenderlo." },
    { situacion: "Te llega por WhatsApp una alerta de que \"van a robar en toda la colonia esta noche\".",
      opciones: ["Reenviarla a todos tus grupos", "Verificar si viene de una fuente oficial antes de compartirla", "Ignorar cualquier alerta"],
      correcta: 1,
      explicacion: "Las alertas falsas generan miedo y desconfianza. Comparte solo avisos de fuentes oficiales o verificadas." },
    { situacion: "Un amigo bebe hasta perder el control casi cada fin de semana para \"olvidar sus problemas\".",
      opciones: ["Burlarte para que reaccione", "Hablar con él en un momento tranquilo y sugerirle pedir apoyo", "No decir nada, no es tu asunto"],
      correcta: 1,
      explicacion: "Usar sustancias para escapar del malestar es una señal de alerta. Hablarlo con respeto y compartirle opciones como la Línea de la Vida puede marcar la diferencia." },
  ],

  // ---------------- Comunidad ----------------
  colonias: ["Centro", "Chapultepec", "Lomas de Cortés", "Ocotepec", "Antonio Barona", "Flores Magón", "Satélite", "Otra"],
  encuesta: {
    pregunta: "¿Cuál consideras que es el principal problema de seguridad de tu colonia?",
    opciones: ["Falta de iluminación", "Robos", "Violencia en espacios públicos", "Consumo de sustancias", "Calles en mal estado"],
    baseVotos: [14, 22, 9, 11, 7], // votos de ejemplo para que la gráfica no salga vacía
  },
  actividades: [
    { titulo: "Taller: cómo pedir ayuda ante la violencia (ejemplo)", fecha: "Próximamente", lugar: "Centro comunitario" },
    { titulo: "Jornada de recuperación de espacios públicos (ejemplo)", fecha: "Próximamente", lugar: "Parque de la colonia" },
    { titulo: "Campaña: Ilumina tu calle (ejemplo)", fecha: "Todo el mes", lugar: "Cuernavaca" },
  ],

  // ---------------- Alertas (solo fuentes oficiales) ----------------
  alertas: [
    { icono: "🌧️", tipo: "Fenómeno natural", titulo: "Lluvias fuertes por la tarde", texto: "Evita cruzar barrancas y calles inundadas.", fuente: "Protección Civil (ejemplo)" },
    { icono: "🚧", tipo: "Cierre vial", titulo: "Cierre parcial por obras", texto: "Usa rutas alternas en la zona centro.", fuente: "Ayuntamiento (ejemplo)" },
    { icono: "📢", tipo: "Aviso institucional", titulo: "Jornada de atención ciudadana", texto: "Módulos de orientación en la plaza principal.", fuente: "Ayuntamiento (ejemplo)" },
  ],
};
