// =====================================================================
// Base de datos de reportes — Firebase Firestore (plan gratuito)
// ---------------------------------------------------------------------
// - Cada persona guarda sus reportes en la nube y solo puede ver los suyos.
// - Las cuentas de ADMIN_EMAILS (firebase-config.js) ven el Panel de
//   administración: todos los reportes y cambio de estado.
// - La seguridad real la ponen las REGLAS de Firestore (ver README),
//   no este archivo: aunque alguien modifique la página, no puede leer
//   reportes ajenos.
// - Si no hay sesión o no hay internet, el reporte se queda en el celular.
// =====================================================================

const DB = (() => {
  let fs = null;
  const admins = (typeof ADMIN_EMAILS !== "undefined" ? ADMIN_EMAILS : []).map(e => e.trim().toLowerCase());

  function listo() {
    if (fs) return true;
    try { if (typeof firebase !== "undefined" && firebase.firestore && AUTH.user) { fs = firebase.firestore(); return true; } } catch {}
    return false;
  }
  const esAdmin = () => !!(AUTH.user && AUTH.user.emailVerified && admins.includes((AUTH.user.email || "").toLowerCase()));

  // Guarda un reporte nuevo; devuelve el id de la nube o null si quedó solo en el celular
  async function guardar(r, perfil) {
    if (!listo()) return null;
    const doc = {
      uid: AUTH.user.uid,
      folio: r.folio, cat: r.cat, colonia: r.colonia || "", referencia: r.referencia || "",
      descripcion: (r.descripcion || "").slice(0, 1900),
      ubic: r.ubic ? { lat: r.ubic.lat, lng: r.ubic.lng } : null,
      foto: r.foto || null, anonimo: !!r.anonimo,
      autor: r.anonimo ? null : { nombre: perfil.nombre || "", correo: AUTH.user.email || "" },
      estado: 0, historial: [Date.now()], fecha: Date.now(),
    };
    const ref = await fs.collection("reportes").add(doc);
    return ref.id;
  }

  // Reportes de la persona que inició sesión (sin índice compuesto: se ordena aquí)
  async function mios() {
    if (!listo()) return null;
    const q = await fs.collection("reportes").where("uid", "==", AUTH.user.uid).get();
    return q.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => b.fecha - a.fecha);
  }

  // Administración
  async function todos(limite = 300) {
    if (!listo() || !esAdmin()) return null;
    const q = await fs.collection("reportes").orderBy("fecha", "desc").limit(limite).get();
    return q.docs.map(d => ({ id: d.id, ...d.data() }));
  }
  async function cambiarEstado(id, estado, historialPrevio = []) {
    if (!listo() || !esAdmin()) throw new Error("Sin permiso");
    await fs.collection("reportes").doc(id).update({ estado, historial: [...historialPrevio, Date.now()].slice(-10), actualizado: Date.now() });
  }
  async function borrar(id) {
    if (!listo()) return;
    await fs.collection("reportes").doc(id).delete();
  }

  return { listo, esAdmin, guardar, mios, todos, cambiarEstado, borrar };
})();
