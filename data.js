// =====================================================================
// Comunidad Activa — Contenido de la app
// ---------------------------------------------------------------------
// Aquí vive TODO el texto y los datos. Para cambiar un número, un consejo
// o una pregunta, solo edita este archivo.
//
// Fuentes de los datos (consultadas en noviembre de 2026):
//  - 911, 089: números nacionales de emergencia y denuncia anónima.
//  - 079 opción 1 "Línea de las Mujeres": línea federal desde mayo de 2025.
//  - 800 911 2000 "Línea de la Vida": CONADIC / Secretaría de Salud.
//  - Direcciones de hospital, CECOSAMA y SYGUE: fichas técnicas 2025 de
//    Servicios de Salud de Morelos (ssm.gob.mx).
//  - Fiscalía e Instituto de la Mujer: "Manual de actuación para mujeres
//    libres de violencia", Ayuntamiento de Cuernavaca (2020).
// Los datos con `confirmar: true` vienen de documentos oficiales, pero
// conviene llamar o revisar el sitio oficial antes de la presentación.
//
// Los lugares "cerca de ti" del mapa NO están en este archivo: la app los
// busca en vivo en OpenStreetMap con su nombre real (policía, hospitales,
// bomberos, C5, Cruz Roja, etc.).
// =====================================================================

const DATA = {
  ciudad: "Cuernavaca, Morelos",
  centroMapa: { lat: 18.9186, lng: -99.2342, zoom: 14 },

  // ---------------- Líneas de ayuda (nacionales, gratuitas) ----------------
  lineas: [
    { id: "911", nombre: "Emergencias", numero: "911", tel: "911", desc: "Policía, ambulancia y bomberos", horario: "24 h", icono: "siren", color: "rojo" },
    { id: "mujeres", nombre: "Línea de las Mujeres", numero: "079 · opción 1", tel: "079", desc: "Orientación legal y psicológica ante violencia", horario: "24 h", icono: "heart", color: "morado" },
    { id: "vida", nombre: "Línea de la Vida", numero: "800 911 2000", tel: "8009112000", desc: "Crisis emocional, adicciones, prevención del suicidio", horario: "24 h", icono: "lifebuoy", color: "azul" },
    { id: "089", nombre: "Denuncia anónima", numero: "089", tel: "089", desc: "Denuncia sin dar tu nombre", horario: "24 h", icono: "eyeoff", color: "gris" },
  ],

  // ---------------- Instituciones en Cuernavaca ----------------
  // tipos: psicologico | juridico | violencia | mujeres | familia | jovenes | consumo | salud
  instituciones: [
    { nombre: "Línea de las Mujeres (079)", tipos: ["violencia", "mujeres", "juridico", "psicologico"], tel: "079", telTexto: "079 · opción 1", horario: "24 horas", modalidad: "Teléfono", fuente: "Gobierno de México, 2025" },
    { nombre: "Línea de la Vida", tipos: ["psicologico", "consumo", "jovenes"], tel: "8009112000", telTexto: "800 911 2000", horario: "24 horas", modalidad: "Teléfono", fuente: "CONADIC" },
    { nombre: "Instituto de la Mujer para el Estado de Morelos", tipos: ["mujeres", "violencia", "juridico", "psicologico"], tel: "7771730066", telTexto: "777 173 0066", direccion: "Mariano Abasolo 6, Centro, Cuernavaca", horario: "Lun–Vie", modalidad: "Presencial", fuente: "Ayuntamiento de Cuernavaca, 2020", confirmar: true },
    { nombre: "Centro de Justicia para las Mujeres — Fiscalía de Morelos", tipos: ["violencia", "mujeres", "juridico"], direccion: "Cuernavaca, Morelos", lat: 18.900503, lng: -99.231091, horario: "Consultar", modalidad: "Presencial", fuente: "Fiscalía General del Estado de Morelos · ubicación: OpenStreetMap", confirmar: true },
    { nombre: "Fiscalía General del Estado de Morelos", tipos: ["juridico", "violencia"], direccion: "Av. Emiliano Zapata 803, Col. Buenavista, Cuernavaca", lat: 18.954831, lng: -99.245946, horario: "24 horas", modalidad: "Presencial", fuente: "Ayuntamiento de Cuernavaca, 2020", confirmar: true },
    { nombre: "CECOSAMA Cuernavaca — Centro Comunitario de Salud Mental y Adicciones", tipos: ["consumo", "psicologico", "jovenes"], direccion: "Calzada de Leandro Valle s/n, Col. Lomas de la Selva, Cuernavaca", horario: "Lun–Vie", modalidad: "Presencial", fuente: "Servicios de Salud de Morelos, 2025", confirmar: true },
    { nombre: "SYGUE Cuernavaca — Unidad Especializada en Salud y Género", tipos: ["violencia", "mujeres", "salud", "psicologico"], direccion: "Av. Emiliano Zapata 400, Col. Tlaltenango, Cuernavaca", horario: "Lun–Vie", modalidad: "Presencial", fuente: "Servicios de Salud de Morelos, 2025", confirmar: true },
    { nombre: "Hospital General de Cuernavaca \"Dr. José G. Parres\"", tipos: ["salud"], direccion: "Av. Domingo Diez esq. Gómez Azcárate, Col. Lomas de la Selva, Cuernavaca", lat: 18.935901, lng: -99.233074, horario: "24 horas · Urgencias", modalidad: "Presencial", fuente: "Servicios de Salud de Morelos, 2025", confirmar: true },
    { nombre: "DIF Cuernavaca", tipos: ["familia", "jovenes", "psicologico"], direccion: "Cuernavaca, Morelos", lat: 18.953733, lng: -99.243571, horario: "Lun–Vie", modalidad: "Presencial", fuente: "Ayuntamiento de Cuernavaca", confirmar: true },
  ],

  tiposApoyo: [
    { id: "psicologico", icono: "brain", nombre: "Apoyo psicológico" },
    { id: "juridico", icono: "scale", nombre: "Orientación jurídica" },
    { id: "violencia", icono: "shield", nombre: "Atención ante violencia" },
    { id: "mujeres", icono: "heart", nombre: "Atención para mujeres" },
    { id: "familia", icono: "home", nombre: "Apoyo familiar" },
    { id: "jovenes", icono: "cap", nombre: "Atención para jóvenes" },
    { id: "consumo", icono: "pill", nombre: "Consumo problemático" },
    { id: "salud", icono: "hospital", nombre: "Servicios de salud" },
  ],

  // Flujo guiado de "Necesito apoyo"
  situaciones: [
    { id: "violencia", texto: "Estoy viviendo violencia", sub: "En casa, en la familia, en pareja, en la calle o en línea", icono: "shield", tipos: ["violencia", "mujeres", "juridico", "psicologico", "familia"] },
    { id: "emocional", texto: "Me siento muy mal emocionalmente", sub: "Tristeza, ansiedad, crisis", icono: "brain", tipos: ["psicologico", "jovenes"] },
    { id: "consumo", texto: "Tengo un problema con alcohol u otras sustancias", sub: "Para mí o alguien cercano", icono: "pill", tipos: ["consumo", "psicologico"] },
    { id: "otra", texto: "Quiero ayudar a otra persona", sub: "Sé de alguien que lo necesita", icono: "users", tipos: ["violencia", "psicologico", "consumo"] },
  ],
  necesidades: [
    { id: "hablar", texto: "Hablar con alguien ahora", sub: "Líneas telefónicas gratuitas 24 h", icono: "phone", prefiere: "Teléfono" },
    { id: "inmediata", texto: "Atención inmediata", sub: "Estoy en peligro", icono: "siren", urgente: true },
    { id: "juridica", texto: "Orientación jurídica", sub: "Conocer mis derechos y cómo denunciar", icono: "scale", tipo: "juridico" },
    { id: "lugares", texto: "Saber a dónde puedo ir", sub: "Instituciones en Cuernavaca", icono: "mappin", prefiere: "Presencial" },
  ],

  // ---------------- Reportes ----------------
  // Se quitó "situación sospechosa" a propósito: suele terminar en reportes
  // sobre PERSONAS por su apariencia y eso estigmatiza.
  categoriasReporte: [
    { id: "iluminacion", nombre: "Falta de iluminación", icono: "bulb", grupo: "comunitario" },
    { id: "abandonado", nombre: "Espacio abandonado", icono: "building", grupo: "comunitario" },
    { id: "calle", nombre: "Calle deteriorada", icono: "cone", grupo: "comunitario" },
    { id: "vial", nombre: "Seguridad vial", icono: "car", grupo: "comunitario" },
    { id: "escuela", nombre: "Riesgo cerca de escuela", icono: "cap", grupo: "comunitario" },
    { id: "robo", nombre: "Robo (ya ocurrió)", icono: "bag", grupo: "seguridad" },
    { id: "danio", nombre: "Daño a propiedad", icono: "hammer", grupo: "seguridad" },
    { id: "violencia", nombre: "Violencia en espacio público", icono: "alert", grupo: "seguridad" },
    { id: "ciudadano", nombre: "Reporte ciudadano", icono: "file", grupo: "comunitario" },
  ],
  estadosReporte: ["Recibido", "En revisión", "Canalizado", "Atendido"],
  areasCanalizacion: {
    iluminacion: "Alumbrado Público · Ayuntamiento de Cuernavaca",
    abandonado: "Desarrollo Urbano · Ayuntamiento de Cuernavaca",
    calle: "Obras Públicas · Ayuntamiento de Cuernavaca",
    vial: "Tránsito y Vialidad · Cuernavaca",
    escuela: "Seguridad Pública · Ayuntamiento de Cuernavaca",
    robo: "Seguridad Pública · Ayuntamiento de Cuernavaca",
    danio: "Seguridad Pública · Ayuntamiento de Cuernavaca",
    violencia: "Seguridad Pública · Ayuntamiento de Cuernavaca",
    ciudadano: "Atención Ciudadana · Ayuntamiento de Cuernavaca",
  },

  // Tipos de lugares que se buscan en vivo en OpenStreetMap
  tiposLugar: {
    police: { nombre: "Seguridad", icono: "shield", color: "#2563eb" },
    hospital: { nombre: "Hospitales", icono: "hospital", color: "#dc2626" },
    clinic: { nombre: "Centros de salud", icono: "pulse", color: "#e11d48" },
    fire_station: { nombre: "Bomberos", icono: "flame", color: "#ea580c" },
    justicia: { nombre: "Fiscalía y justicia", icono: "scale", color: "#0f766e" },
    social: { nombre: "Apoyo social", icono: "heart", color: "#7c3aed" },
  },
  // Quién puede atenderse en cada servicio de salud (se muestran en este orden)
  accesoSalud: {
    gratuito: { texto: "Gratuito · toda la población", color: "ver", orden: 0 },
    cruzroja: { texto: "Urgencias para todos · Cruz Roja", color: "nar", orden: 1 },
    derechohabientes: { texto: "Derechohabientes", color: "gri", orden: 2 },
  },
  tiposEspacio: {
    biblioteca: { nombre: "Biblioteca pública", icono: "book" },
    cultura: { nombre: "Centro cultural", icono: "sparkles" },
    comunitario: { nombre: "Centro comunitario", icono: "users" },
    deporte: { nombre: "Espacio deportivo", icono: "footprints" },
  },


  // ---------------- Zonas con más delitos (mapa) ----------------
  // Fuente oficial: Secretaría de Protección y Auxilio Ciudadano (SEPRAC) de
  // Cuernavaca, presentado en el Consejo Municipal de Seguridad Pública y
  // publicado el 2026-11-05. Bimestre agosto–septiembre 2026.
  // Ubicaciones: centro de la colonia en OpenStreetMap; las marcadas con
  // aprox: true se ubicaron por calles y lugares de la colonia.
  // Para actualizar: cambiar periodo, fecha y números con el siguiente informe.
  zonasRiesgo: {
    fuente: "SEPRAC Cuernavaca · Consejo Municipal de Seguridad Pública",
    periodo: "agosto–septiembre 2026",
    publicado: "5 de noviembre de 2026",
    totalMunicipio: 2531,
    enlace: "https://arturortiz.com.mx/centro-vista-hermosa-y-acapantzingo-las-colonias-con-mas-delitos-en-cuernavaca/",
    // La SEPRAC no publica el tipo de delito por colonia. Estos son los más
    // frecuentes en todo el municipio (SEPRAC, informe de abril–mayo 2026).
    tipos: {
      periodo: "abril–mayo 2026",
      lista: [
        ["Robo de motocicleta sin violencia", 108], ["Robo a negocio con violencia", 73], ["Robo de motocicleta con violencia", 60],
        ["Robo a transeúnte", 57], ["Robo de vehículo sin violencia", 50], ["Robo de vehículo con violencia", 39],
        ["Robo a casa habitación sin violencia", 24], ["Homicidio doloso", 23],
      ],
      nota: "La violencia familiar aumentó 25% en agosto–septiembre de 2026 respecto al mismo periodo de 2025.",
    },
    // "tambien": otros informes de la SEPRAC (diciembre 2025–enero 2026 y abril–mayo 2026) donde la colonia también estuvo entre las de más delitos.
    colonias: [
      { nombre: "Centro", delitos: 40, tambien: ["diciembre 2025–enero 2026", "abril–mayo 2026"], lat: 18.92176, lng: -99.2347 },
      { nombre: "Vista Hermosa", delitos: 20, tambien: ["diciembre 2025–enero 2026"], lat: 18.9320, lng: -99.2235, aprox: true },
      { nombre: "Acapantzingo", delitos: 19, lat: 18.90794, lng: -99.22173, nota: "Los Ejidos de Acapantzingo son considerados \"foco rojo\" por falta de cámaras" },
      { nombre: "Tulipanes", delitos: 16, tambien: ["diciembre 2025–enero 2026", "abril–mayo 2026"], lat: 18.93351, lng: -99.19074 },
      { nombre: "La Pradera", delitos: 14, lat: 18.93995, lng: -99.24327 },
      { nombre: "Ricardo Flores Magón", delitos: 12, tambien: ["diciembre 2025–enero 2026", "abril–mayo 2026"], lat: 18.9285, lng: -99.19649 },
      { nombre: "Chapultepec", delitos: 12, tambien: ["diciembre 2025–enero 2026"], lat: 18.92394, lng: -99.1857, aprox: true },
      { nombre: "Santa María Ahuacatitlán", delitos: 11, tambien: ["diciembre 2025–enero 2026"], lat: 18.9700, lng: -99.2560, aprox: true },
      { nombre: "Antonio Barona 1ª Sección", delitos: 10, lat: 18.9600, lng: -99.2120, aprox: true },
      { nombre: "Las Delicias", delitos: 9, tambien: ["abril–mayo 2026"], lat: 18.9400, lng: -99.2000, aprox: true },
    ],
  },

  // ---------------- Prevención ----------------
  prevencion: [
    { id: "personal", titulo: "Seguridad personal", icono: "footprints", color: "azul", puntos: [
      "Comparte tu ruta y hora de llegada con alguien de confianza.",
      "Prefiere calles iluminadas y con gente, aunque el camino sea un poco más largo.",
      "Ten tu celular con batería y a la mano, pero no lo exhibas en la calle.",
      "Si sientes que alguien te sigue, entra a un negocio abierto y pide ayuda.",
      "Si te asaltan, no te resistas: tu vida vale más que cualquier objeto.",
    ]},
    { id: "violencia", titulo: "Violencia", icono: "shield", color: "morado", puntos: [
      "La violencia no es solo golpes: también gritos, humillaciones, amenazas, control del dinero o del celular.",
      "Si alguien te controla, te aísla o te da miedo, es una señal de alerta.",
      "Ningún tipo de acoso o agresión es tu culpa.",
      "Las peleas, amenazas o vandalismo en tu colonia también se pueden reportar.",
      "Pedir ayuda no es exagerar. No tienes que esperar a que \"sea grave\".",
    ]},
    { id: "jovenes", titulo: "Jóvenes", icono: "cap", color: "verde", puntos: [
      "Nadie tiene derecho a presionarte para hacer algo que no quieres, ni en persona ni en redes.",
      "No compartas fotos íntimas ni tu ubicación con personas que no conoces bien.",
      "Si alguien te amenaza en internet, guarda capturas y cuéntale a un adulto de confianza.",
      "Sentirte triste, con ansiedad o enojo constante merece atención: hablarlo ayuda.",
    ]},
    { id: "comunidad", titulo: "Comunidad", icono: "users", color: "naranja", puntos: [
      "Conocer a tus vecinos crea redes de apoyo: saben a quién avisar si algo pasa.",
      "Reportar fallas de iluminación o espacios abandonados ayuda a prevenir riesgos.",
      "Participar en actividades de tu colonia fortalece la convivencia.",
      "Antes de compartir una alerta en redes, verifica que venga de una fuente oficial.",
    ]},
    { id: "consumo", titulo: "Consumo problemático", icono: "pill", color: "rosa", puntos: [
      "Señales de alerta: necesitar cada vez más, dejar actividades, problemas en casa o la escuela por consumir.",
      "Usar alcohol o sustancias para aguantar el estrés o la tristeza es señal de que necesitas apoyo.",
      "Pedir ayuda es confidencial. La Línea de la Vida (800 911 2000) atiende las 24 horas.",
    ]},
  ],

  // ---------------- Aprende: "¿Qué harías si...?" ----------------
  quiz: [
    { situacion: "Ves una situación de violencia en la calle.",
      opciones: ["Intervenir físicamente", "Grabar y subirlo a redes", "Ponerte a salvo, llamar al 911 y dar la ubicación"],
      correcta: 2,
      explicacion: "Intervenir físicamente puede ponerte en riesgo a ti y a la víctima. Lo más útil es ponerte a salvo, pedir ayuda y dar datos claros: dónde, qué pasa y cuántas personas hay." },
    { situacion: "Vas caminando de noche y sientes que alguien te sigue.",
      opciones: ["Seguir igual y no voltear", "Entrar a un negocio abierto y avisar a alguien", "Correr por una calle sola"],
      correcta: 1,
      explicacion: "Los lugares con gente te protegen. Entra, pide ayuda y avisa a tu contacto de confianza. Si el riesgo es inmediato, llama al 911." },
    { situacion: "Una amiga te cuenta que su pareja revisa su celular y le prohíbe ver a sus amigas.",
      opciones: ["Decirle que así son las relaciones", "Escucharla sin juzgar y contarle que existen lugares de apoyo", "Publicarlo para que todos sepan"],
      correcta: 1,
      explicacion: "El control y el aislamiento son formas de violencia. Escuchar sin juzgar y ofrecer opciones (como la Línea de las Mujeres, 079 opción 1) es lo que más ayuda; ella decide sus tiempos." },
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
  // Colonias de Cuernavaca (OpenStreetMap + colonias del informe de la SEPRAC) para el autocompletado
  colonias: ["5° Fraccionamiento", "Acapantzingo", "Ahuatepec", "Alta Vista", "Altavista", "Ampliación Maravillas", "Antonio Barona", "Antonio Barona 1ª Sección", "Base Tranquilidad", "Bellavista", "Bosques del Miraval", "Buena Vista", "Buenavista", "Bugambilias", "Calera Poniente", "Carolina", "Centro", "Cerritos de Garcia", "Chamilpa", "Chapultepec", "Chipitlán", "Ciudad Chapultepec", "Club de Golf de Cuernavaca", "Colonia Los Pinos", "Condominio Acali", "Condominio El Tarian", "Condominio Guacamayas", "Conjunto Urbano Campo Verde", "Constitución", "Delicias", "El Castillo", "El Empleado", "El Vergel", "Electricistas", "Fracc. Junto Al Río", "Fraccionamiento Alegría", "Fraccionamiento Burgos", "Fraccionamiento Limoneros", "Fraccionamiento Los Soles", "Fraccionamiento Sumiya", "Gualupita", "Hacienda de los Casillas", "INFONAVIT Lomas de Cortés", "Jacarandas", "Jardín Tetela", "Jardines de la Hacienda 1ra Sección", "Jardines de la Hacienda 2da Sección", "Jardines de Reforma", "Jardines de Tlaltenango", "Jiquilpan", "José G. Parres", "Joya de los Jilgueros", "Klosters Sumiya", "La Huizachera", "La Laja", "La Parota", "La Pradera", "La Unión", "Las Canteras", "Las Delicias", "Las Fincas", "Las Granjas", "Las Palmas", "Lázaro Cárdenas", "Lienzo del Charro", "Lomas de Ahuatlán", "Lomas de Cortés", "Lomas de la Selva", "Lomas de la Selva Oriente", "Lomas de Mejía", "Lomas de Santa Clara", "Lomas de Tzompantle", "Lomas Tetela", "Los Faroles", "Los Lirios", "Los Pilares", "Los Presidentes", "Maravillas", "Margaritas", "Miraval", "Morelos", "Nogales", "Ocotepec", "Palmira", "Paraíso", "Potrero Verde", "Prados de Cuernavaca", "Primavera", "Pueblo Viejo", "Puente Blanco", "Puerta del Sol", "Punta Verde", "Quintana Roo", "Ramón Hernández Navarro", "Real Hacienda San José", "Real Los Colorines", "Recursos Hidráulicos", "Reforma", "Revolución", "Ricardo Flores Magón", "Rincón del Valle", "Rinconada Del Artista", "Rinconada del Carmen", "San Cristóbal", "San Jerónimo", "San Miguel Acapantzingo", "Santa María Ahuacatitlán", "Santa Úrsula", "Satélite", "Teopanzolco", "Tetela Del Monte", "Tezontepec", "Tlaltenango", "Tlatepexco", "Tres de Mayo", "Tulipanes", "Unidad Habitacional Tlahuá", "Vicente Estrada Cajigal", "Villa Real", "Villa Santiago", "Villas del Lago", "Vista Hermosa", "Xicapan", "Zodíaco"],
  encuesta: {
    pregunta: "¿Cuál consideras que es el principal problema de seguridad de tu colonia?",
    opciones: ["Falta de iluminación", "Robos", "Violencia en espacios públicos", "Consumo de sustancias", "Calles en mal estado"],
    baseVotos: [14, 22, 9, 11, 7], // votos de muestra para la demostración
  },

  // ---------------- Alertas ----------------
  // Los avisos de clima, lluvia y sismos se obtienen EN VIVO (ver avisos.js).
  tiposAlerta: ["Lluvia", "Calor", "Sismos"],
};
