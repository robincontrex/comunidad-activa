// =====================================================================
// Lugares reales cerca de la persona — OpenStreetMap
// ---------------------------------------------------------------------
// 1) Al instante: lugares reales de Cuernavaca guardados en la app
//    (lugares-base.js): policía, C5 Morelos, hospitales, Cruz Roja,
//    bomberos, Fiscalía, Centro de Justicia para las Mujeres, DIF…
// 2) En segundo plano: intenta actualizar en vivo con Overpass API.
//    Los servidores públicos a veces están saturados; si fallan, la app
//    sigue funcionando con los datos guardados.
// =====================================================================

const LUGARES = (() => {
  const SERVIDORES = [
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
  ];
  const RADIO = 6000;

  function consulta(lat, lng) {
    const a = `(around:${RADIO},${lat},${lng})`;
    return `[out:json][timeout:25];(
      nwr["amenity"~"^(police|hospital|clinic|fire_station|courthouse)$"]${a};
      nwr["emergency"="ambulance_station"]${a};
      nwr["name"~"C5|C-5|Fiscal|Justicia para las Mujeres|Cruz Roja|Instituto de la Mujer|DIF",i]["amenity"!~"^(restaurant|cafe|bar|fast_food|school|university|parking|pharmacy)$"]${a};
    );out center tags 250;`;
  }

  function clasificar(t) {
    const n = (t.name || "").toLowerCase();
    if (/\bc5\b|c-5|centro de (coordinaci|comando)/.test(n)) return "c5";
    if (/fiscal|justicia/.test(n) || t.amenity === "courthouse") return "justicia";
    if (/\bdif\b|instituto de la mujer/.test(n)) return "social";
    if (t.amenity === "fire_station" || /bombero/.test(n)) return "fire_station";
    if (t.amenity === "police" || /polic|tr.nsito|protecci.n civil/.test(n)) return "police";
    if (t.amenity === "hospital" || /cruz roja/.test(n) || t.emergency === "ambulance_station") return "hospital";
    if (t.amenity === "clinic") return "clinic";
    return null;
  }
  const RUIDO = /^(edificio|calle|acceso|estacionam|cancha|s\/n)/i;

  function procesar(json) {
    return (json.elements || []).map(e => {
      const t = e.tags || {}, nombre = t.name;
      if (!nombre || RUIDO.test(nombre)) return null;
      const tipo = clasificar(t), lat = e.lat ?? e.center?.lat, lng = e.lon ?? e.center?.lon;
      if (!tipo || lat == null) return null;
      return {
        nombre, tipo, lat, lng,
        direccion: [t["addr:street"], t["addr:housenumber"]].filter(Boolean).join(" "),
        tel: t.phone || t["contact:phone"] || "",
        horario: t.opening_hours === "24/7" ? "24 horas" : "",
      };
    }).filter(Boolean);
  }

  function unir(...listas) {
    const vistos = new Set(), r = [];
    listas.flat().forEach(l => {
      const k = l.nombre.toLowerCase() + "|" + l.tipo;
      if (!vistos.has(k)) { vistos.add(k); r.push(l); }
    });
    return r;
  }

  async function vivo(lat, lng) {
    const clave = `ca.lugares.${lat.toFixed(2)},${lng.toFixed(2)}`;
    try {
      const c = JSON.parse(localStorage.getItem(clave) || "null");
      if (c && Date.now() - c.t < 12 * 3600e3) return c.lugares;
    } catch {}
    const q = encodeURIComponent(consulta(lat, lng));
    for (const s of SERVIDORES) {
      const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 15000);
      try {
        const r = await fetch(`${s}?data=${q}`, { signal: ctrl.signal });
        if (!r.ok) throw new Error(r.status);
        const lugares = procesar(await r.json());
        try { localStorage.setItem(clave, JSON.stringify({ t: Date.now(), lugares })); } catch {}
        return lugares;
      } catch {} finally { clearTimeout(to); }
    }
    return null;
  }

  const base = () => (typeof LUGARES_BASE !== "undefined" ? LUGARES_BASE : []);
  const enGoogleMaps = (texto, lat, lng) => `https://www.google.com/maps/search/${encodeURIComponent(texto)}/@${lat},${lng},14z`;

  return { base, vivo, unir, enGoogleMaps };
})();
