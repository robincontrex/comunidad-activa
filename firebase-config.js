// =====================================================================
// Inicio de sesión con correo y contraseña (Firebase Authentication)
// ---------------------------------------------------------------------
// Pega aquí la configuración de tu proyecto de Firebase.
// (Firebase → Configuración del proyecto → Tus apps → Web → firebaseConfig)
//
// Estos valores NO son secretos: Firebase los diseña para ir dentro de la
// página. La seguridad la dan los "Dominios autorizados" en Firebase.
//
// Mientras esté en null, la app funciona sin cuentas (modo demostración).
// =====================================================================

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAqqUKQgor9k4pLKwALnfjwxF2JdP7--E0",
  authDomain: "comunidad-activa-40d93.firebaseapp.com",
  projectId: "comunidad-activa-40d93",
  storageBucket: "comunidad-activa-40d93.firebasestorage.app",
  messagingSenderId: "288852749318",
  appId: "1:288852749318:web:a25766f9656a648014e787",
};
/* Ejemplo:
const FIREBASE_CONFIG = {
  apiKey: "AIza...",
  authDomain: "comunidad-activa-xxxx.firebaseapp.com",
  projectId: "comunidad-activa-xxxx",
  appId: "1:123456789:web:abc123",
};
*/

// Correos de las personas administradoras (ven el Panel de administración).
// También deben estar en las reglas de Firestore (ver README) para que funcione.
const ADMIN_EMAILS = [];
