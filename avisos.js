// =====================================================================
// Avisos en vivo — datos reales, gratuitos y sin clave
// ---------------------------------------------------------------------
//  - Clima y lluvia: Open-Meteo (pronóstico por hora para tu ubicación)
//  - Sismos: USGS (sismos recientes en un radio de 400 km)
//  - Tráfico: enlaces al tráfico en vivo de Google Maps y Waze
// Se guardan 15 minutos en el celular para no repetir consultas.
// =====================================================================

const AVISOS = (() => {
  const CLIMA_COD = {
    0: "Despejado", 1: "Mayormente despejado", 2: "Parcialmente nublado", 3: "Nublado",
    45: "Niebla", 48: "Niebla", 51: "Llovizna ligera", 53: "Llovizna", 55: "Llovizna intensa",
    61: "Lluvia ligera", 63: "Lluvia", 65: "Lluvia fuerte", 66: "Lluvia helada", 67: "Lluvia helada",
    80: "Chubascos", 81: "Chubascos fuertes", 82: "Chubascos muy fuertes", 95: "Tormenta eléctrica",
    96: "Tormenta con granizo", 99: "Tormenta con granizo",
  };

  async function json(url, ms = 12000) {
    const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), ms);
    try { const r = await fetch(url, { signal: ctrl.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); }
    finally { clearTimeout(to); }
  }
  function cache(clave, min, fn) {
    return async (...a) => {
      try { const c = JSON.parse(localStorage.getItem(clave) || "null"); if (c && Date.now() - c.t < min * 60000) return c.v; } catch {}
      const v = await fn(...a);
      try { localStorage.setItem(clave, JSON.stringify({ t: Date.now(), v })); } catch {}
      return v;
    };
  }

  const clima = cache("ca.clima", 15, async (lat, lng) => {
    const d = await json(`https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lng.toFixed(3)}&current=temperature_2m,apparent_temperature,precipitation,weather_code&hourly=precipitation_probability,precipitation,weather_code,temperature_2m&forecast_hours=12&timezone=America%2FMexico_City`);
    const h = d.hourly;
    const horas = h.time.map((t, i) => ({ t, prob: h.precipitation_probability[i] ?? 0, mm: h.precipitation[i] ?? 0, cod: h.weather_code[i], temp: h.temperature_2m[i] }));
    return {
      temp: Math.round(d.current.temperature_2m), sens: Math.round(d.current.apparent_temperature),
      cod: d.current.weather_code, desc: CLIMA_COD[d.current.weather_code] || "—", lluviaAhora: d.current.precipitation, horas,
    };
  });

  const sismos = cache("ca.sismos", 15, async (lat, lng) => {
    const hace = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10);
    const d = await json(`https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&latitude=${lat.toFixed(2)}&longitude=${lng.toFixed(2)}&maxradiuskm=400&minmagnitude=4&starttime=${hace}&orderby=time&limit=5`);
    return d.features.map(f => ({ mag: f.properties.mag, lugar: f.properties.place, t: f.properties.time, url: f.properties.url,
      lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0] }));
  });

  // Convierte los datos en alertas entendibles
  function alertasDe(c, ss) {
    const r = [];
    if (c) {
      const tormenta = c.horas.find(h => h.cod >= 95);
      const fuerte = c.horas.find(h => h.mm >= 7.6 || h.cod === 65 || h.cod === 82);
      const prob = c.horas.reduce((m, h) => h.prob > m.prob ? h : m, { prob: 0 });
      const hr = t => new Date(t).toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit" });
      if (tormenta) r.push({ nivel: "alto", icono: "rain", tipo: "Lluvia", titulo: "Posible tormenta eléctrica", texto: `Hacia las ${hr(tormenta.t)}: evita barrancas y no te refugies bajo árboles.` });
      else if (fuerte) r.push({ nivel: "alto", icono: "rain", tipo: "Lluvia", titulo: "Lluvia fuerte en las próximas horas", texto: `Hacia las ${hr(fuerte.t)}: evita cruzar calles inundadas y barrancas.` });
      else if (prob.prob >= 50) r.push({ nivel: "medio", icono: "rain", tipo: "Lluvia", titulo: `${prob.prob}% de probabilidad de lluvia`, texto: `Mayor probabilidad hacia las ${hr(prob.t)}: lleva paraguas y planea tu regreso.` });
      if (c.temp >= 33 || c.horas.some(h => h.temp >= 34)) r.push({ nivel: "medio", icono: "alert", tipo: "Calor", titulo: "Temperatura alta", texto: "Hidrátate, evita el sol entre 12:00 y 16:00 y cuida a personas mayores." });
    }
    (ss || []).filter(s => Date.now() - s.t < 48 * 3600e3 && s.mag >= 4.5).slice(0, 1).forEach(s =>
      r.push({ nivel: s.mag >= 5.5 ? "alto" : "medio", icono: "pulse", tipo: "Sismos", titulo: `Sismo de magnitud ${s.mag.toFixed(1)}`, texto: `${s.lugar}. Revisa tu casa y ten a la mano tu mochila de emergencia.` }));
    return r;
  }

  const trafico = (lat, lng) => ({
    google: `https://www.google.com/maps/@${lat},${lng},14z/data=!5m1!1e1`,
    waze: `https://www.waze.com/live-map/directions?latlng=${lat}%2C${lng}`,
  });

  return { clima, sismos, alertasDe, trafico };
})();
