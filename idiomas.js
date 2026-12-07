// =====================================================================
// Idiomas de la app
// ---------------------------------------------------------------------
// Español + las lenguas indígenas más habladas en Morelos.
// IMPORTANTE: las traducciones deben hacerlas o revisarlas personas
// hablantes de cada lengua (por ejemplo, con apoyo de la UAEM o del INPI).
// En una app de emergencias una mala traducción puede poner en riesgo a
// alguien, por eso NO usamos traducción automática.
// Mientras una frase no esté traducida, la app la muestra en español.
// Para agregar una traducción, escribe el texto en la lengua correspondiente:
//   inicio: { es: "Inicio", nah: "…", mix: "…", tcf: "…" }
// =====================================================================

const IDIOMAS = [
  { id: "es", nombre: "Español", nativo: "Español" },
  { id: "nah", nombre: "Náhuatl", nativo: "Nāhuatl" },
  { id: "mix", nombre: "Mixteco", nativo: "Tu'un savi" },
  { id: "tcf", nombre: "Tlapaneco", nativo: "Me'phaa" },
];

const TEXTOS = {
  inicio: { es: "Inicio" },
  mapa: { es: "Mapa" },
  comunidad: { es: "Comunidad" },
  perfil: { es: "Perfil" },
  reportes: { es: "Reportes" },
  apoyoTab: { es: "Necesito apoyo" },
  queNecesitas: { es: "¿Qué necesitas?" },
  queNecesitasHoy: { es: "¿Qué necesitas hoy?" },
  botonEmergencia: { es: "Botón de emergencia" },
  botonEmergenciaSub: { es: "Llama al 911 y envía tu ubicación a tus contactos de confianza." },
  mantenPresionado: { es: "Mantén presionado" },
  enRiesgo: { es: "Estoy en riesgo" },
  enRiesgoSub: { es: "No es emergencia, pero no me siento segura/o" },
  reportar: { es: "Reportar" },
  reportarSub: { es: "Un riesgo en mi comunidad" },
  apoyo: { es: "Necesito apoyo" },
  apoyoSub: { es: "Hablar con alguien u orientación" },
  prevenir: { es: "Prevenir" },
  prevenirSub: { es: "Consejos y \"¿Qué harías si…?\"" },
  llamar911: { es: "Llamar al 911" },
  cancelar: { es: "Cancelar" },
  seLlamara: { es: "Se llamará al 911 en…" },
};

function T(clave) {
  const lang = (typeof prefs === "function" ? prefs().idioma : "es") || "es";
  const t = TEXTOS[clave];
  if (!t) return clave;
  return t[lang] || t.es;
}
function traduccionCompleta(lang) {
  return lang === "es" || Object.values(TEXTOS).every(t => t[lang]);
}
