// =====================================================================
// Base de datos de reportes — Firebase Firestore (plan gratuito)
// ---------------------------------------------------------------------
// - Cada persona guarda sus reportes en la nube y solo puede ver los suyos.
// - Las cuentas administradoras (definidas en las reglas de Firestore) ven
//   el Panel de administración: todos los reportes y cambio de estado.
// - La seguridad real la ponen las REGLAS de Firestore (ver README),
//   no este archivo: aunque alguien modifique la página, no puede leer
//   reportes ajenos.
// - Si no hay sesión o no hay internet, el reporte se queda en el celular.
// =====================================================================

const DB = (() => {
  let fs = null;
  // Quién es administrador lo deciden las REGLAS de Firestore (privadas). La app
  // lo detecta intentando leer la lista general: solo un administrador puede.
  // Así los correos de administración no quedan escritos en el código público.
  let admin = { uid: null, es: false };

  function listo() {
    if (fs) return true;
    try { if (typeof firebase !== "undefined" && firebase.firestore && AUTH.user) { fs = firebase.firestore(); return true; } } catch {}
    return false;
  }
  const esAdmin = () => !!(AUTH.user && admin.uid === AUTH.user.uid && admin.es);
  async function verificarAdmin() {
    if (!listo()) return false;
    if (admin.uid === AUTH.user.uid && (admin.es || Date.now() - admin.t < 60000)) return admin.es;
    // Se renueva el "pase" de la sesión: si la cuenta verificó su correo después de
    // entrar, el pase viejo todavía dice "no verificado" y las reglas lo rechazarían.
    try { await AUTH.user.getIdToken(true); } catch {}
    try { await fs.collection("reportes").orderBy("fecha", "desc").limit(1).get(); admin = { uid: AUTH.user.uid, es: true, t: Date.now() }; }
    catch (e) { admin = { uid: AUTH.user.uid, es: false, t: Date.now(), err: e?.code || String(e?.message || e) }; }
    return admin.es;
  }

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

  const info = () => ({ ...admin });
  return { info, listo, esAdmin, verificarAdmin, guardar, mios, todos, cambiarEstado, borrar };
})();
