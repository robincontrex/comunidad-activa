// =====================================================================
// Lugares reales cerca de la persona — OpenStreetMap (Overpass API)
// ---------------------------------------------------------------------
// Busca en vivo policía, C5, hospitales, clínicas, bomberos, Cruz Roja,
// Fiscalía, DIF, etc., con su NOMBRE REAL tal como aparece en el mapa
// abierto OpenStreetMap. Es gratis y no necesita clave.
// Los resultados se guardan 12 h en el celular para no repetir la búsqueda.
// =====================================================================

const LUGARES = (() => {
  const SERVIDORES = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
  ];
  const RADIO = 6000; // metros
  const NOMBRES_CLAVE = "C5|C-5|C4|Fiscal|Justicia para las Mujeres|Cruz Roja|Instituto de la Mujer|DIF|Integraci.n Juvenil|Protecci.n Civil|Seguridad P.blica|Polic.a";

  function consulta(lat, lng) {
    const a = `(around:${RADIO},${lat},${lng})`;
    return `[out:json][timeout:25];(
      nwr["amenity"~"^(police|hospital|clinic|fire_station|social_facility|courthouse)$"]${a};
      nwr["emergency"="ambulance_station"]${a};
      nwr["name"~"${NOMBRES_CLAVE}",i]["amenity"!~"^(restaurant|cafe|bar|fast_food|school|pharmacy)$"]${a};
    );out center tags 250;`;
  }

  function clasificar(t) {
    const n = (t.name || "").toLowerCase();
    if (/\bc5\b|c-5|\bc4\b|centro de (coordinaci|comando|control)/.test(n)) return "c5";
    if (/fiscal|justicia|ministerio p/.test(n) || t.amenity === "courthouse") return "justicia";
    if (/dif\b|instituto de la mujer|integraci.n juvenil|refugio|mujeres/.test(n) || t.amenity === "social_facility") return "social";
    if (t.amenity === "fire_station" || /bombero/.test(n)) return "fire_station";
    if (t.amenity === "police" || /polic|seguridad p.blica|protecci.n civil/.test(n)) return "police";
    if (t.amenity === "hospital" || /hospital|cruz roja/.test(n) || t.emergency === "ambulance_station") return "hospital";
    if (t.amenity === "clinic" || /cl.nica|centro de salud|imss|issste/.test(n)) return "clinic";
    return null;
  }

  function direccion(t) {
    const calle = [t["addr:street"], t["addr:housenumber"]].filter(Boolean).join(" ");
    return [calle, t["addr:suburb"] || t["addr:neighbourhood"]].filter(Boolean).join(", ");
  }

  function procesar(json) {
    const vistos = new Set();
    return (json.elements || []).map(e => {
      const t = e.tags || {};
      const tipo = clasificar(t);
      const lat = e.lat ?? e.center?.lat, lng = e.lon ?? e.center?.lon;
      if (!tipo || lat == null) return null;
      const nombre = t.name || t["name:es"] || t.official_name;
      if (!nombre) return null; // solo lugares con nombre real
      const clave = nombre.toLowerCase() + tipo;
      if (vistos.has(clave)) return null;
      vistos.add(clave);
      return {
        id: e.type + e.id, nombre, tipo, lat, lng,
        direccion: direccion(t),
        tel: t.phone || t["contact:phone"] || "",
        horario: t.opening_hours === "24/7" ? "24 horas" : (t.opening_hours || ""),
      };
    }).filter(Boolean);
  }

  async function pedir(url, q) {
    const ctrl = new AbortController();
    const to = setTimeout(() => ctrl.abort(), 20000);
    try {
      const r = await fetch(url, { method: "POST", body: "data=" + encodeURIComponent(q), headers: { "Content-Type": "application/x-www-form-urlencoded" }, signal: ctrl.signal });
      if (!r.ok) throw new Error("HTTP " + r.status);
      return await r.json();
    } finally { clearTimeout(to); }
  }

  async function buscar(lat, lng) {
    const clave = `ca.lugares.${lat.toFixed(2)},${lng.toFixed(2)}`;
    try {
      const c = JSON.parse(localStorage.getItem(clave) || "null");
      if (c && Date.now() - c.t < 12 * 3600e3) return { lugares: c.lugares, origen: "cache" };
    } catch {}
    const q = consulta(lat, lng);
    let ultimoError;
    for (const s of SERVIDORES) {
      try {
        const lugares = procesar(await pedir(s, q));
        try { localStorage.setItem(clave, JSON.stringify({ t: Date.now(), lugares })); } catch {}
        return { lugares, origen: "osm" };
      } catch (e) { ultimoError = e; }
    }
    throw ultimoError || new Error("Sin conexión");
  }

  // Si OpenStreetMap no responde, Google Maps busca los lugares reales cercanos.
  function enGoogleMaps(texto, lat, lng) {
    return `https://www.google.com/maps/search/${encodeURIComponent(texto)}/@${lat},${lng},14z`;
  }

  return { buscar, enGoogleMaps };
})();
