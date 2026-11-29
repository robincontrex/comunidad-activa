// =====================================================================
// Lugares de Google (Places API New) — complementa a OpenStreetMap
// ---------------------------------------------------------------------
// - Solo se usa si hay clave en google-config.js.
// - Los resultados se guardan 12 h en el celular por zona (~1 km) para
//   gastar muy pocas consultas.
// - Por las condiciones de Google, sus lugares se muestran en LISTA con
//   atribución "Google" y enlace a Google Maps, no como pines sobre el
//   mapa de OpenStreetMap.
// - Salud: Google no indica si un lugar es público o privado; se aplica
//   el mismo filtro por nombre que en OpenStreetMap y se descartan los que
//   no se reconocen como públicos.
// =====================================================================

const GOOGLE = (() => {
  const KEY = typeof GOOGLE_PLACES_KEY !== "undefined" ? GOOGLE_PLACES_KEY : null;
  const activo = !!KEY;
  const CAMPOS = "places.id,places.displayName,places.formattedAddress,places.location,places.primaryType,places.types,places.googleMapsUri,places.nationalPhoneNumber,places.businessStatus";

  async function pedir(ruta, cuerpo) {
    const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 12000);
    try {
      const r = await fetch(`https://places.googleapis.com/v1/places:${ruta}`, {
        method: "POST", signal: ctrl.signal,
        headers: { "Content-Type": "application/json", "X-Goog-Api-Key": KEY, "X-Goog-FieldMask": CAMPOS },
        body: JSON.stringify({ languageCode: "es", regionCode: "MX", ...cuerpo }),
      });
      if (!r.ok) throw new Error("Google " + r.status);
      return (await r.json()).places || [];
    } finally { clearTimeout(to); }
  }
  const circulo = (lat, lng, radio) => ({ circle: { center: { latitude: lat, longitude: lng }, radius: radio } });
  const cercanos = (lat, lng, tipos) => pedir("searchNearby", { includedTypes: tipos, maxResultCount: 20, rankPreference: "DISTANCE", locationRestriction: circulo(lat, lng, 8000) });
  const texto = (lat, lng, q) => pedir("searchText", { textQuery: q, pageSize: 20, locationBias: circulo(lat, lng, 8000) });

  function base(p) {
    if (p.businessStatus && p.businessStatus !== "OPERATIONAL") return null;
    return {
      nombre: p.displayName?.text || "", lat: p.location.latitude, lng: p.location.longitude,
      direccion: (p.formattedAddress || "").replace(/, (Mor\.|Morelos),? ?\d*.*$/, ""), tel: p.nationalPhoneNumber || "",
      url: p.googleMapsUri, fuente: "google",
    };
  }
  function salud(p, tipo) {
    const b = base(p); if (!b) return null;
    const n = b.nombre.toLowerCase();
    if (/cruz roja/.test(n)) return { ...b, tipo: "hospital", acceso: "cruzroja", sub: "Urgencias y ambulancias" };
    if (/imss.?bienestar|centro de salud|hospital general|hospital comunitario|servicios de salud|ssm\b|capasits|uneme|cecosama|hospital del niño/.test(n)) return { ...b, tipo, acceso: "gratuito" };
    if (/imss|issste|militar|sedena|umf|unidad de medicina familiar/.test(n)) return { ...b, tipo, acceso: "derechohabientes" };
    return null; // privados o no identificados: no se muestran
  }
  function seguridad(p) {
    const b = base(p); if (!b) return null;
    const n = b.nombre.toLowerCase();
    if (/\bc5\b|c-5/.test(n)) return { ...b, tipo: "police", sub: "Centro de mando C5" };
    if (/fiscal/.test(n)) return { ...b, tipo: "justicia", sub: "Fiscalía" };
    if (/tr.nsito/.test(n)) return { ...b, tipo: "police", sub: "Tránsito" };
    if (/protecci.n civil/.test(n)) return { ...b, tipo: "police", sub: "Protección Civil" };
    if (/escuela|academia|uniforme|seguridad privada|alarmas|tienda/.test(n)) return null;
    return { ...b, tipo: "police", sub: "Policía" };
  }

  async function conCache(clave, fn) {
    try { const c = JSON.parse(localStorage.getItem(clave) || "null"); if (c && Date.now() - c.t < 12 * 3600e3) return c.v; } catch {}
    const v = await fn();
    try { localStorage.setItem(clave, JSON.stringify({ t: Date.now(), v })); } catch {}
    return v;
  }
  const zona = (lat, lng) => `${lat.toFixed(2)},${lng.toFixed(2)}`;

  // Seguridad + salud + bomberos + justicia
  async function lugares(lat, lng) {
    if (!activo) return null;
    return conCache(`ca.g.lugares.${zona(lat, lng)}`, async () => {
      const [pol, hosp, cs, bomb, fis] = await Promise.allSettled([
        cercanos(lat, lng, ["police"]),
        cercanos(lat, lng, ["hospital"]),
        texto(lat, lng, "centro de salud"),
        cercanos(lat, lng, ["fire_station"]),
        texto(lat, lng, "Fiscalía General del Estado de Morelos"),
      ]);
      const ok = r => r.status === "fulfilled" ? r.value : [];
      if ([pol, hosp, cs, bomb, fis].every(r => r.status === "rejected")) throw pol.reason;
      return [
        ...ok(pol).map(seguridad),
        ...ok(hosp).map(p => salud(p, "hospital")),
        ...ok(cs).map(p => salud(p, "clinic")),
        ...ok(bomb).map(p => { const b = base(p); return b && { ...b, tipo: "fire_station", sub: "Bomberos" }; }),
        ...ok(fis).map(p => { const b = base(p); return b && /fiscal|justicia/i.test(b.nombre) ? { ...b, tipo: "justicia", sub: /mujer/i.test(b.nombre) ? "Atención a mujeres" : "Fiscalía" } : null; }),
      ].filter(Boolean);
    });
  }

  // Espacios comunitarios públicos
  async function espacios(lat, lng) {
    if (!activo) return null;
    return conCache(`ca.g.espacios.${zona(lat, lng)}`, async () => {
      const [bib, com] = await Promise.allSettled([cercanos(lat, lng, ["library"]), cercanos(lat, lng, ["community_center", "cultural_center"])]);
      const ok = r => r.status === "fulfilled" ? r.value : [];
      const privado = /colegio|escuela particular|universidad privada|club|gym|gimnasio|librer/i;
      return [
        ...ok(bib).map(p => { const b = base(p); return b && !privado.test(b.nombre) ? { ...b, tipo: "biblioteca" } : null; }),
        ...ok(com).map(p => { const b = base(p); return b && !privado.test(b.nombre) ? { ...b, tipo: p.types?.includes("cultural_center") ? "cultura" : "comunitario" } : null; }),
      ].filter(Boolean);
    });
  }

  return { activo, lugares, espacios };
})();
