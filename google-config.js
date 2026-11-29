// =====================================================================
// Clave de Google Places API (New) — opcional
// ---------------------------------------------------------------------
// Con la clave, las listas "Cerca de ti" y los espacios de "Comunidad" se
// completan con los lugares de Google (más completos que OpenStreetMap).
// Sin la clave (null), la app usa solo OpenStreetMap.
//
// IMPORTANTE para que nunca haya cobros:
//  1. En Google Cloud → Credenciales, restringe la clave a:
//       - Sitios web: https://robincontrex.github.io/*
//       - API: solo "Places API (New)"
//  2. En Google Cloud → APIs → Places API (New) → Cuotas, pon un límite
//     diario bajo (por ejemplo 150 solicitudes por día).
// =====================================================================

const GOOGLE_PLACES_KEY = null;
