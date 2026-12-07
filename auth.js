// =====================================================================
// Cuentas con correo y contraseña — Firebase Authentication (gratis)
// Envía correos reales: verificación de cuenta y recuperar contraseña.
// =====================================================================

const AUTH = (() => {
  const VER = "10.14.1";
  const activo = typeof FIREBASE_CONFIG !== "undefined" && !!FIREBASE_CONFIG;
  let auth = null;
  const st = { user: null };

  function cargar(src) {
    return new Promise((ok, mal) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = mal; document.head.appendChild(s); });
  }

  async function init() {
    if (!activo) return;
    try {
      await cargar(`https://www.gstatic.com/firebasejs/${VER}/firebase-app-compat.js`);
      await cargar(`https://www.gstatic.com/firebasejs/${VER}/firebase-auth-compat.js`);
      try { await cargar(`https://www.gstatic.com/firebasejs/${VER}/firebase-firestore-compat.js`); } catch { console.warn("Firestore no disponible"); }
      firebase.initializeApp(FIREBASE_CONFIG);
      auth = firebase.auth();
      auth.languageCode = "es";
      // La sesión se mantiene iniciada (aunque cierres la app) hasta que toques "Salir" o "Cerrar sesión".
      try { await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL); } catch {}
      await new Promise(res => { let p = true; auth.onAuthStateChanged(u => { st.user = u; if (p) { p = false; res(); } }); });
    } catch (e) { console.error("No se pudo cargar Firebase", e); }
  }

  const MENSAJES = {
    "auth/email-already-in-use": "Ese correo ya tiene una cuenta. Inicia sesión.",
    "auth/invalid-email": "El correo no es válido.",
    "auth/weak-password": "La contraseña debe tener al menos 6 caracteres.",
    "auth/missing-password": "Escribe tu contraseña.",
    "auth/invalid-credential": "Correo o contraseña incorrectos.",
    "auth/wrong-password": "Correo o contraseña incorrectos.",
    "auth/user-not-found": "No existe una cuenta con ese correo.",
    "auth/too-many-requests": "Demasiados intentos. Espera unos minutos.",
    "auth/network-request-failed": "Sin conexión. Revisa tu internet.",
    "auth/unauthorized-domain": "Este sitio no está autorizado en Firebase (Authentication → Configuración → Dominios autorizados).",
    "auth/operation-not-allowed": "Activa “Correo electrónico/contraseña” en Firebase → Authentication → Método de acceso.",
  };
  const msg = e => MENSAJES[e?.code] || "Ocurrió un error. Intenta de nuevo.";

  async function registrar(email, pass) {
    const c = await auth.createUserWithEmailAndPassword(email, pass);
    await c.user.sendEmailVerification();
    st.user = c.user; return c.user;
  }
  async function entrar(email, pass) { const c = await auth.signInWithEmailAndPassword(email, pass); st.user = c.user; return c.user; }
  async function reenviar() { if (auth?.currentUser) await auth.currentUser.sendEmailVerification(); }
  async function recargar() { if (auth?.currentUser) { await auth.currentUser.reload(); if (auth.currentUser.emailVerified) { try { await auth.currentUser.getIdToken(true); } catch {} } st.user = auth.currentUser; } return st.user; }
  async function recuperar(email) { await auth.sendPasswordResetEmail(email); }
  async function salir() { if (auth) await auth.signOut(); st.user = null; }

  return {
    activo, init, registrar, entrar, reenviar, recargar, recuperar, salir, msg,
    get user() { return st.user; },
    get listo() { return !activo || !!(st.user && st.user.emailVerified); },
    get cargado() { return !!auth; },
  };
})();
