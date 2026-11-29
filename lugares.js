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
      nwr["name"~"C5|C-5|Fiscal|Justicia para las Mujeres|Cruz Roja|DIF|Protecci.n Civil|Tr.nsito|Guardia Nacional",i]["amenity"!~"^(restaurant|cafe|bar|fast_food|school|university|parking|pharmacy)$"]${a};
    );out center tags 250;`;
  }

  // Devuelve { tipo, sub, acceso } o null. Solo servicios de salud PÚBLICOS.
  function clasificar(t) {
    const n = (t.name || "").toLowerCase(), op = (t.operator || "").toLowerCase(), opt = t["operator:type"] || "";
    if (/\bc5\b|c-5|centro de (coordinaci|comando)/.test(n)) return { tipo: "police", sub: "Centro de mando C5" };
    if (/fiscal/.test(n)) return { tipo: "justicia", sub: "Fiscalía" };
    if (/justicia para las mujeres/.test(n)) return { tipo: "justicia", sub: "Atención a mujeres" };
    if (t.amenity === "courthouse") return { tipo: "justicia", sub: "Juzgados" };
    if (/\bdif\b/.test(n)) return { tipo: "social", sub: "Apoyo familiar" };
    if (t.amenity === "fire_station" || /bombero/.test(n)) return { tipo: "fire_station", sub: "Bomberos" };
    if (/protecci.n civil/.test(n)) return { tipo: "police", sub: "Protección Civil" };
    if (/tr.nsito/.test(n)) return { tipo: "police", sub: "Tránsito" };
    if (t.amenity === "police" || /polic|seguridad p.blica|comandancia|guardia nacional/.test(n)) return { tipo: "police", sub: "Policía" };
    if (/cruz roja/.test(n)) return { tipo: "hospital", acceso: "cruzroja", sub: "Urgencias y ambulancias" };
    if (["hospital", "clinic"].includes(t.amenity)) {
      const tipo = t.amenity;
      if (/imss(?!.bienestar)|issste|isste|militar|sedena|pemex/.test(n + " " + op) && !/bienestar/.test(n + " " + op)) return { tipo, acceso: "derechohabientes" };
      if (/centro de salud|hospital general|hospital comunitario|servicios de salud|secretar.a de salud|ssm|imss.bienestar|insabi|capasits|uneme|cecosama/.test(n + " " + op) || ["government", "public"].includes(opt)) return { tipo, acceso: "gratuito" };
      return null; // privados: no se muestran
    }
    return null;
  }
  const RUIDO = /^(edificio|calle|acceso|estacionam|cancha|s\/n)/i;

  function procesar(json) {
    return (json.elements || []).map(e => {
      const t = e.tags || {}, nombre = t.name;
      if (!nombre || RUIDO.test(nombre)) return null;
      const c = clasificar(t), lat = e.lat ?? e.center?.lat, lng = e.lon ?? e.center?.lon;
      if (!c || lat == null) return null;
      return {
        nombre, ...c, lat, lng, urgencias: t.emergency === "yes",
        direccion: [t["addr:street"], t["addr:housenumber"]].filter(Boolean).join(" "),
        tel: (t.phone || t["contact:phone"] || "").split(";")[0].trim(),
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

  // Une listas evitando duplicados: mismo tipo a menos de 150 m o mismo nombre
  function unirCerca(principal, extra) {
    const r = [...principal];
    const norm = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
    (extra || []).forEach(x => {
      const dup = r.some(y => y.tipo === x.tipo && (norm(y.nombre) === norm(x.nombre) || distM(y, x) < 150));
      if (!dup) r.push(x);
    });
    return r;
  }
  function distM(a, b) {
    const R = 6371000, k = Math.PI / 180, dLa = (b.lat - a.lat) * k, dLo = (b.lng - a.lng) * k;
    const h = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * k) * Math.cos(b.lat * k) * Math.sin(dLo / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  const base = () => (typeof LUGARES_BASE !== "undefined" ? LUGARES_BASE : []);
  const enGoogleMaps = (texto, lat, lng) => `https://www.google.com/maps/search/${encodeURIComponent(texto)}/@${lat},${lng},14z`;

  return { base, vivo, unir, unirCerca, enGoogleMaps };
})();
