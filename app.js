// =====================================================================
// Comunidad Activa — lógica del prototipo
// Web app sin servidor: todo se guarda SOLO en el celular de la persona
// (localStorage). No se envía ningún dato a ningún servidor.
// =====================================================================

// ---------------- Utilidades ----------------
const $app = document.getElementById("app");

const store = {
  get(key, def) {
    try { const v = localStorage.getItem("ca." + key); return v === null ? def : JSON.parse(v); }
    catch { return def; }
  },
  set(key, val) {
    try { localStorage.setItem("ca." + key, JSON.stringify(val)); return true; }
    catch { return false; }
  },
  del(key) { try { localStorage.removeItem("ca." + key); } catch {} },
  clearAll() {
    try { Object.keys(localStorage).filter(k => k.startsWith("ca.")).forEach(k => localStorage.removeItem(k)); } catch {}
  },
};

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function toast(msg, ms = 2800) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("visible");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove("visible"), ms);
}

function telLink(tel) { return "tel:" + String(tel).replace(/\D/g, ""); }

// Números de México: si son 10 dígitos se les antepone 52 para WhatsApp.
function waNumero(tel) {
  let d = String(tel || "").replace(/\D/g, "");
  if (d.length === 10) d = "52" + d;
  return d;
}
function waLink(tel, texto) {
  const n = waNumero(tel);
  return "https://wa.me/" + n + "?text=" + encodeURIComponent(texto);
}
function mapsLink(p) { return `https://maps.google.com/?q=${p.lat.toFixed(5)},${p.lng.toFixed(5)}`; }

function obtenerUbicacion() {
  return new Promise(resolve => {
    if (!("geolocation" in navigator)) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      pos => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  });
}

function distanciaKm(a, b) {
  const R = 6371, r = x => x * Math.PI / 180;
  const dLat = r(b.lat - a.lat), dLng = r(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function fecha(ts) {
  return new Date(ts).toLocaleString("es-MX", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

const contactos = () => store.get("contactos", []);
const perfil = () => store.get("perfil", { nombre: "", colonia: "" });
const prefs = () => store.get("prefs", { discreto: false, alertas: ["Fenómeno natural", "Cierre vial", "Aviso institucional", "Aviso de seguridad"] });

function volver(href = "#/", texto = "← Inicio") { return `<a class="volver" href="${href}">${texto}</a>`; }

function avisoEjemplo() {
  return `<span class="etiqueta ejemplo">Dato de ejemplo</span>`;
}

// ---------------- Compartir ubicación ----------------
async function enviarUbicacion({ contacto = null, mensaje }) {
  toast("Obteniendo tu ubicación…");
  const p = await obtenerUbicacion();
  const texto = mensaje + (p ? `\n📍 Mi ubicación: ${mapsLink(p)}` : "\n(No se pudo obtener la ubicación)");
  if (contacto) {
    location.href = waLink(contacto.tel, texto);
  } else if (navigator.share) {
    try { await navigator.share({ text: texto }); } catch {}
  } else {
    location.href = "https://wa.me/?text=" + encodeURIComponent(texto);
  }
}

function selectorContacto(id) {
  const cs = contactos();
  if (!cs.length) {
    return `<div class="aviso alerta">Aún no tienes contactos de confianza. <a href="#/perfil">Agrega uno en tu perfil</a>.</div>`;
  }
  return `<select id="${id}">${cs.map((c, i) => `<option value="${i}">${esc(c.nombre)} — ${esc(c.tel)}</option>`).join("")}</select>`;
}

// =====================================================================
// PANTALLAS
// =====================================================================
const vistas = {};

// ---------------- 1. Inicio ----------------
vistas[""] = () => {
  const p = perfil();
  const sinContactos = !contactos().length;
  return `
    <div class="saludo">
      <h1>${p.nombre ? "Hola, " + esc(p.nombre) + ". " : ""}¿Qué necesitas?</h1>
      <p class="suave">Elige una opción. Si estás en peligro inmediato, toca <b>Emergencia</b>.</p>
    </div>
    <div class="grid-principal">
      <a class="btn-grande c-rojo" href="#/emergencia"><span class="ico">🆘</span><span>EMERGENCIA<small>Llamar al 911 y avisar a alguien</small></span></a>
      <a class="btn-grande c-naranja" href="#/riesgo"><span class="ico">⚠️</span><span>ESTOY EN RIESGO<small>No es emergencia, pero no me siento segura/o</small></span></a>
      <a class="btn-grande c-azul" href="#/reportar"><span class="ico">📍</span><span>REPORTAR<small>Un riesgo en mi comunidad</small></span></a>
      <a class="btn-grande c-verde" href="#/prevenir"><span class="ico">🛡️</span><span>PREVENIR<small>Consejos y "¿Qué harías si…?"</small></span></a>
      <a class="btn-grande c-morado" href="#/apoyo"><span class="ico">💜</span><span>NECESITO APOYO<small>Hablar con alguien, orientación</small></span></a>
    </div>
    ${sinContactos ? `<div class="aviso info">💡 Agrega un <b>contacto de confianza</b> para poder avisarle rápido. <a href="#/perfil">Ir a mi perfil</a></div>` : ""}
    <p class="suave" style="margin-top:16px">Esta app es un medio complementario y <b>no sustituye al 911</b>.</p>
  `;
};

// ---------------- 2. Emergencia ----------------
vistas["emergencia"] = () => `
  ${volver()}
  <h1>🆘 Emergencia</h1>
  <a class="btn peligro bloque" style="font-size:1.25rem;padding:18px" href="tel:911">📞 Llamar al 911</a>
  <p class="suave">En México, el 911 atiende policía, ambulancia y bomberos con una sola llamada.</p>

  <div class="lista-opciones">
    <a class="opcion" href="tel:911"><span class="ico">🚓</span><span><b>Seguridad</b><small>Robo en curso, agresión, persona en peligro, situación violenta</small></span></a>
    <a class="opcion" href="tel:911"><span class="ico">🚑</span><span><b>Emergencia médica</b><small>Accidente, desmayo, herida grave, dificultad para respirar</small></span></a>
    <a class="opcion" href="tel:911"><span class="ico">🚒</span><span><b>Bomberos</b><small>Incendio, fuga de gas, inundación, árbol caído</small></span></a>
  </div>

  <h2>Avisar a alguien</h2>
  <div class="tarjeta">
    <h3>👥 Contacto de confianza</h3>
    <p class="suave">Le llega un WhatsApp con tu ubicación.</p>
    ${selectorContacto("em-contacto")}
    ${contactos().length ? `<button class="btn bloque" style="margin-top:10px" id="em-avisar">Avisar con mi ubicación</button>` : ""}
  </div>
  <button class="btn secundario bloque" id="em-compartir">📍 Compartir mi ubicación con otra persona</button>

  <h2>¿Qué pasa después?</h2>
  <div class="tarjeta">
    <p>En este prototipo, la app <b>abre la llamada al 911</b> y <b>envía tu ubicación</b> por WhatsApp.</p>
    <p class="suave"><span class="etiqueta">Fase futura</span> Con un convenio con el C5 de Morelos, la persona podría ver el estado de su solicitud:</p>
    <div class="linea-estado">
      <div class="paso hecho"><span class="punto"></span>Enviada</div>
      <div class="paso"><span class="punto"></span>Recibida</div>
      <div class="paso"><span class="punto"></span>En atención</div>
    </div>
  </div>
`;
vistas["emergencia"].despues = () => {
  const btn = document.getElementById("em-avisar");
  if (btn) btn.onclick = () => {
    const c = contactos()[document.getElementById("em-contacto").value];
    enviarUbicacion({ contacto: c, mensaje: `🆘 ${c.nombre}, estoy en una EMERGENCIA y necesito ayuda. Por favor llámame o llama al 911.` });
  };
  document.getElementById("em-compartir").onclick = () =>
    enviarUbicacion({ mensaje: "🆘 Estoy en una emergencia y necesito ayuda." });
};

// ---------------- 3. Estoy en riesgo ----------------
vistas["riesgo"] = () => `
  ${volver()}
  <h1>⚠️ Estoy en riesgo</h1>
  <p>“No sé si esto ya es una emergencia, pero no me siento segura/o.” <b>Está bien pedir ayuda antes de que sea grave.</b></p>

  <div class="lista-opciones">
    <a class="opcion" href="#/acompaname"><span class="ico">🚶</span><span><b>Acompáñame</b><small>Voy a algún lugar y quiero que alguien sepa por dónde voy</small></span></a>
    <button class="opcion" id="r-avisar"><span class="ico">👥</span><span><b>Avisar a mi contacto de confianza</b><small>Le mando mi ubicación por WhatsApp</small></span></button>
    <a class="opcion" href="tel:911"><span class="ico">📞</span><span><b>Llamar al 911</b><small>Si el riesgo aumenta, no esperes</small></span></a>
    <a class="opcion" href="#/apoyo"><span class="ico">💜</span><span><b>Opciones de apoyo</b><small>Hablar con alguien, orientación, atención por violencia</small></span></a>
  </div>

  <h2>🛡️ Mientras tanto</h2>
  <div class="tarjeta">
    <ul style="margin:0;padding-left:20px">
      <li><b>Si alguien te sigue:</b> entra a un negocio abierto o a un lugar con gente.</li>
      <li><b>Si estás sola/o en una zona insegura:</b> camina por calles iluminadas y llama a alguien.</li>
      <li><b>Si hay un conflicto que puede escalar:</b> aléjate, no respondas a provocaciones.</li>
      <li><b>Si vives violencia en casa:</b> identifica una salida y a una persona a quien avisar con una palabra clave.</li>
    </ul>
  </div>
`;
vistas["riesgo"].despues = () => {
  document.getElementById("r-avisar").onclick = () => {
    const cs = contactos();
    if (!cs.length) { toast("Primero agrega un contacto de confianza"); location.hash = "#/perfil"; return; }
    enviarUbicacion({ contacto: cs[0], mensaje: `⚠️ ${cs[0].nombre}, no me siento segura/o. ¿Puedes estar al pendiente de mí?` });
  };
};

// ---------------- 3b. Acompáñame ----------------
let timerAcomp = null;
vistas["acompaname"] = () => {
  const a = store.get("acompaname", null);
  if (!a) {
    return `
      ${volver("#/riesgo", "← Estoy en riesgo")}
      <h1>🚶 Acompáñame</h1>
      <p>Tu contacto recibe tu ruta y tu ubicación. Si no confirmas que llegaste, la app te pregunta si estás bien.</p>
      <div class="tarjeta">
        <label for="ac-contacto">¿A quién le aviso?</label>
        ${selectorContacto("ac-contacto")}
        <label for="ac-destino">¿A dónde vas?</label>
        <input id="ac-destino" placeholder="Ej. De la universidad a mi casa">
        <label for="ac-min">¿Cuánto tardas aproximadamente?</label>
        <select id="ac-min">
          <option value="15">15 minutos</option><option value="30" selected>30 minutos</option>
          <option value="45">45 minutos</option><option value="60">1 hora</option><option value="90">1 hora 30 min</option>
        </select>
        <button class="btn bloque" style="margin-top:14px" id="ac-iniciar" ${contactos().length ? "" : "disabled"}>Iniciar trayecto</button>
      </div>
      <div class="aviso info">💡 Para que tu contacto te vea <b>en tiempo real</b>, en el chat de WhatsApp toca 📎 → Ubicación → <b>Compartir ubicación en tiempo real</b>.</div>
      <p class="suave">🔐 La app no guarda tu recorrido. Solo recuerda la hora de llegada esperada en tu celular.</p>
    `;
  }
  const resta = a.fin - Date.now();
  if (resta > 0) {
    return `
      <h1>🚶 Trayecto en curso</h1>
      <div class="tarjeta temporizador">
        <p class="suave">${esc(a.destino || "Trayecto")} · Avisado: ${esc(a.contacto.nombre)}</p>
        <div class="tiempo" id="ac-tiempo">--:--</div>
        <p class="suave">Tiempo restante estimado</p>
      </div>
      <button class="btn bloque" id="ac-llegue" style="background:var(--verde)">✅ Ya llegué bien</button>
      <div class="fila-btns">
        <button class="btn secundario" id="ac-extender">+10 minutos</button>
        <button class="btn peligro" id="ac-ayuda">Necesito ayuda</button>
      </div>
      <p class="suave" style="margin-top:12px">Mantén la app abierta. Si sales, al volver verás el tiempo actualizado.</p>
    `;
  }
  return `
    <h1>¿Llegaste a salvo?</h1>
    <p>El tiempo estimado de tu trayecto (${esc(a.destino || "trayecto")}) terminó.</p>
    <button class="btn bloque" id="ac-llegue" style="background:var(--verde);font-size:1.2rem;padding:18px">✅ Sí, ya llegué</button>
    <div class="fila-btns">
      <button class="btn secundario" id="ac-extender">Aún no, +10 minutos</button>
      <button class="btn peligro" id="ac-ayuda">No, necesito ayuda</button>
    </div>
  `;
};
vistas["acompaname"].despues = () => {
  clearInterval(timerAcomp);
  const a = store.get("acompaname", null);
  if (!a) {
    const btn = document.getElementById("ac-iniciar");
    if (btn) btn.onclick = () => {
      const c = contactos()[document.getElementById("ac-contacto").value];
      const min = +document.getElementById("ac-min").value;
      const destino = document.getElementById("ac-destino").value.trim();
      const fin = Date.now() + min * 60000;
      store.set("acompaname", { contacto: c, destino, fin });
      const hora = new Date(fin).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" });
      enviarUbicacion({ contacto: c, mensaje: `🚶 Hola ${c.nombre}, voy en camino${destino ? ": " + destino : ""}. Llego aprox. a las ${hora}. Si no te escribo, márcame por favor.` });
      render();
    };
    return;
  }
  const el = document.getElementById("ac-tiempo");
  if (el) {
    const tick = () => {
      const r = a.fin - Date.now();
      if (r <= 0) { clearInterval(timerAcomp); if (navigator.vibrate) navigator.vibrate([300, 150, 300]); render(); return; }
      const m = Math.floor(r / 60000), s = Math.floor(r / 1000) % 60;
      el.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    };
    tick(); timerAcomp = setInterval(tick, 1000);
  }
  document.getElementById("ac-llegue").onclick = () => {
    store.del("acompaname");
    if (confirm(`¿Avisarle a ${a.contacto.nombre} que llegaste bien?`)) {
      location.href = waLink(a.contacto.tel, "✅ Ya llegué bien. ¡Gracias por estar al pendiente!");
    } else { toast("Trayecto terminado. ¡Qué bueno que llegaste!"); location.hash = "#/"; }
  };
  document.getElementById("ac-extender").onclick = () => {
    a.fin = Math.max(a.fin, Date.now()) + 10 * 60000;
    store.set("acompaname", a); toast("Se agregaron 10 minutos"); render();
  };
  document.getElementById("ac-ayuda").onclick = () => {
    enviarUbicacion({ contacto: a.contacto, mensaje: `🆘 ${a.contacto.nombre}, NO llegué y necesito ayuda. Por favor llámame o llama al 911.` });
  };
};

// ---------------- 4. Reportar ----------------
let reporteUbic = null, reporteFoto = null;
vistas["reportar"] = () => {
  reporteUbic = null; reporteFoto = null;
  const p = perfil();
  return `
    ${volver()}
    <h1>📍 Reportar un riesgo</h1>
    <div class="aviso alerta">¿Está pasando algo <b>ahora</b> y hay alguien en peligro? <a href="tel:911">Llama al 911</a>.</div>
    <form id="f-reporte" class="tarjeta">
      <label for="rp-cat">1. Categoría</label>
      <select id="rp-cat" required>
        <option value="">Elige una opción…</option>
        ${DATA.categoriasReporte.map(g => `<optgroup label="${g.grupo}">${g.items.map(i => `<option>${i}</option>`).join("")}</optgroup>`).join("")}
      </select>

      <label for="rp-colonia">2. Ubicación</label>
      <select id="rp-colonia" required>
        <option value="">Colonia…</option>
        ${DATA.colonias.map(c => `<option ${c === p.colonia ? "selected" : ""}>${c}</option>`).join("")}
      </select>
      <input id="rp-ref" style="margin-top:8px" placeholder="Calle o referencia (ej. frente a la primaria)">
      <button type="button" class="btn secundario" style="margin-top:8px" id="rp-gps">📍 Usar mi ubicación actual</button>
      <span id="rp-gps-ok" class="suave"></span>

      <label for="rp-desc">3. Descripción</label>
      <textarea id="rp-desc" required placeholder="Ej. La calle permanece sin iluminación durante la noche."></textarea>
      <p class="suave">No escribas nombres ni datos de otras personas.</p>

      <label for="rp-foto">4. Fotografía (opcional)</label>
      <input id="rp-foto" type="file" accept="image/*">
      <img id="rp-prev" alt="" style="display:none;max-width:100%;border-radius:10px;margin-top:8px">

      <button class="btn bloque" style="margin-top:16px" type="submit">5. Enviar reporte</button>
    </form>
    <p class="suave">ℹ️ Un <b>reporte ciudadano</b> no es un <b>delito confirmado</b>. Así evitamos difundir información incorrecta o estigmatizar zonas.</p>
  `;
};
vistas["reportar"].despues = () => {
  document.getElementById("rp-gps").onclick = async () => {
    const ok = document.getElementById("rp-gps-ok");
    ok.textContent = " Buscando…";
    reporteUbic = await obtenerUbicacion();
    ok.textContent = reporteUbic ? " ✅ Ubicación agregada" : " No se pudo obtener (revisa los permisos)";
  };
  document.getElementById("rp-foto").onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const img = new Image();
    img.onload = () => {
      const max = 480, k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = img.width * k; c.height = img.height * k;
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      reporteFoto = c.toDataURL("image/jpeg", 0.6);
      const prev = document.getElementById("rp-prev");
      prev.src = reporteFoto; prev.style.display = "block";
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(f);
  };
  document.getElementById("f-reporte").onsubmit = e => {
    e.preventDefault();
    const reportes = store.get("reportes", []);
    const folio = String(Math.floor(10000 + Math.random() * 90000));
    const r = {
      folio, fecha: Date.now(),
      categoria: document.getElementById("rp-cat").value,
      colonia: document.getElementById("rp-colonia").value,
      referencia: document.getElementById("rp-ref").value.trim(),
      descripcion: document.getElementById("rp-desc").value.trim(),
      ubic: reporteUbic, foto: reporteFoto, estado: 0,
    };
    reportes.unshift(r);
    if (!store.set("reportes", reportes)) { r.foto = null; store.set("reportes", reportes); }
    $app.innerHTML = `
      <h1>✅ Tu reporte fue recibido</h1>
      <div class="tarjeta">
        <p><b>Reporte #${folio}</b></p>
        <p>📍 ${esc(r.categoria)} · ${esc(r.colonia)}</p>
        <p class="suave">Puedes consultar su avance en <b>Mis reportes</b>.</p>
      </div>
      <div class="fila-btns"><a class="btn" href="#/mis-reportes">Ver mis reportes</a><a class="btn secundario" href="#/">Inicio</a></div>`;
  };
};

// ---------------- 11. Mis reportes ----------------
vistas["mis-reportes"] = () => {
  const reportes = store.get("reportes", []);
  return `
    <h1>🔄 Mis reportes</h1>
    ${!reportes.length ? `<div class="tarjeta"><p>Aún no has hecho reportes.</p><a class="btn" href="#/reportar">Hacer un reporte</a></div>` : ""}
    ${reportes.map((r, i) => `
      <div class="tarjeta">
        <div style="display:flex;justify-content:space-between;gap:8px"><b>Reporte #${esc(r.folio)}</b><span class="suave">${fecha(r.fecha)}</span></div>
        <p style="margin:4px 0">📍 ${esc(r.categoria)} · ${esc(r.colonia)}${r.referencia ? " · " + esc(r.referencia) : ""}</p>
        <p class="suave">${esc(r.descripcion)}</p>
        ${r.foto ? `<img src="${r.foto}" alt="Foto del reporte" style="max-width:100%;border-radius:10px">` : ""}
        <div class="linea-estado">
          ${DATA.estadosReporte.map((e, k) => `<div class="paso ${k < r.estado ? "hecho" : ""} ${k === r.estado ? "actual" : ""}"><span class="punto"></span>${e.nombre}</div>`).join("")}
        </div>
        ${r.estado === 3 ? `<div class="aviso ok" style="margin-bottom:0">✅ Tu reporte fue atendido. ¡Gracias por participar!</div>` : ""}
        <div class="fila-btns">
          ${r.estado < 3 ? `<button class="btn secundario" data-avanzar="${i}" title="En la versión real, este cambio lo hace el municipio">🎬 Demo: avanzar estado</button>` : ""}
          <button class="btn secundario" data-borrar="${i}">Eliminar</button>
        </div>
      </div>`).join("")}
    ${reportes.length ? `<p class="suave">🎬 El botón “Demo” simula lo que haría la institución desde su panel. En la versión real, el municipio actualiza el estado.</p>` : ""}
  `;
};
vistas["mis-reportes"].despues = () => {
  $app.querySelectorAll("[data-avanzar]").forEach(b => b.onclick = () => {
    const rs = store.get("reportes", []); const r = rs[b.dataset.avanzar];
    r.estado = Math.min(3, r.estado + 1); store.set("reportes", rs);
    toast("Estado: " + DATA.estadosReporte[r.estado].nombre); render();
  });
  $app.querySelectorAll("[data-borrar]").forEach(b => b.onclick = () => {
    if (!confirm("¿Eliminar este reporte?")) return;
    const rs = store.get("reportes", []); rs.splice(b.dataset.borrar, 1); store.set("reportes", rs); render();
  });
};

// ---------------- 5. Mapa ----------------
let mapa = null;
vistas["mapa"] = () => `
  <h1>🗺️ Mapa de Cuernavaca</h1>
  <div class="leyenda">
    <span><i style="background:#12805c"></i>Servicios</span>
    <span><i style="background:#e0a800"></i>Riesgos comunitarios</span>
    <span><i style="background:#2563eb"></i>Tú</span>
  </div>
  <div id="mapa"></div>
  <button class="btn bloque" style="margin-top:12px" id="mp-cerca">🔎 Servicios cerca de mí</button>
  <div id="mp-lista"></div>
  <p class="suave">${avisoEjemplo()} Las ubicaciones de este prototipo son ilustrativas. Los riesgos se muestran <b>agregados por zona</b> y nunca con información que identifique a una víctima.</p>
`;
vistas["mapa"].despues = () => {
  const c = DATA.centroMapa;
  const servicios = [
    ...DATA.puntosServicio,
    ...DATA.servicios.filter(s => s.lat).map(s => ({ nombre: s.nombre, tipo: "Apoyo", lat: s.lat, lng: s.lng })),
  ];
  const hayMapa = typeof L !== "undefined";

  if (!hayMapa) {
    document.getElementById("mapa").innerHTML = `<div class="aviso alerta" style="margin:12px">El mapa necesita internet para cargar. Aún puedes ver la lista de servicios cercanos.</div>`;
  } else {
    mapa = L.map("mapa").setView([c.lat, c.lng], c.zoom);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(mapa);

    servicios.forEach(s => L.circleMarker([s.lat, s.lng], { radius: 9, color: "#fff", weight: 2, fillColor: "#12805c", fillOpacity: 1 })
      .addTo(mapa).bindPopup(`<b>${esc(s.nombre)}</b><br>${esc(s.tipo)}`));

    // Riesgos: ejemplo + los reportes propios con ubicación (solo categorías comunitarias)
    const comunitarias = DATA.categoriasReporte[0].items;
    const propios = store.get("reportes", []).filter(r => r.ubic && comunitarias.includes(r.categoria))
      .map(r => ({ categoria: r.categoria, lat: r.ubic.lat, lng: r.ubic.lng, total: 1 }));
    [...DATA.riesgosEjemplo, ...propios].forEach(r => L.circle([r.lat, r.lng], { radius: 120 + r.total * 25, color: "#e0a800", fillColor: "#e0a800", fillOpacity: .35, weight: 1 })
      .addTo(mapa).bindPopup(`<b>${esc(r.categoria)}</b><br>${r.total} reporte(s) ciudadano(s) en la zona`));

    setTimeout(() => mapa && mapa.invalidateSize(), 100);
  }

  document.getElementById("mp-cerca").onclick = async () => {
    const lista = document.getElementById("mp-lista");
    lista.innerHTML = `<p class="suave">Buscando tu ubicación…</p>`;
    let yo = await obtenerUbicacion();
    let nota = "";
    if (!yo) { yo = { lat: c.lat, lng: c.lng }; nota = `<p class="suave">No se pudo obtener tu ubicación; se usa el centro de Cuernavaca.</p>`; }
    if (mapa) {
      L.circleMarker([yo.lat, yo.lng], { radius: 10, color: "#fff", weight: 3, fillColor: "#2563eb", fillOpacity: 1 }).addTo(mapa).bindPopup("Tú");
      mapa.setView([yo.lat, yo.lng], 14);
    }
    const orden = servicios.map(s => ({ ...s, d: distanciaKm(yo, s) })).sort((a, b) => a.d - b.d).slice(0, 5);
    lista.innerHTML = nota + `<h2>Estos servicios están cerca de ti</h2>` + orden.map(s => `
      <div class="tarjeta" style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <span><b>${esc(s.nombre)}</b><br><span class="suave">${esc(s.tipo)} · ${s.d.toFixed(1)} km</span></span>
        <a class="btn secundario" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}">Cómo llegar</a>
      </div>`).join("");
  };
};

// ---------------- 6. Prevenir ----------------
vistas["prevenir"] = () => `
  ${volver()}
  <h1>🛡️ Prevenir</h1>
  <p>Información breve para evitar que una situación se convierta en emergencia.</p>
  <a class="btn-grande c-morado" href="#/aprende"><span class="ico">📚</span><span>¿Qué harías si…?<small>Pon a prueba lo que sabes en ${DATA.quiz.length} situaciones</small></span></a>
  ${DATA.prevencion.map((s, i) => `
    <details class="tarjeta" ${i === 0 ? "open" : ""}>
      <summary>${s.titulo}</summary>
      <ul>${s.puntos.map(p => `<li>${p}</li>`).join("")}</ul>
    </details>`).join("")}
  <div class="aviso info">¿Te identificas con algo de esto? <a href="#/apoyo">Busca apoyo aquí</a>, es confidencial.</div>
`;

// ---------------- 10. Aprende (quiz) ----------------
const quiz = { i: 0, aciertos: 0, respondida: false };
vistas["aprende"] = () => {
  const total = DATA.quiz.length;
  if (quiz.i >= total) {
    return `
      ${volver("#/prevenir", "← Prevenir")}
      <h1>🎉 ¡Terminaste!</h1>
      <div class="tarjeta temporizador"><div class="tiempo">${quiz.aciertos}/${total}</div><p>respuestas acertadas</p></div>
      <p>Lo más importante: <b>tu seguridad primero</b>, pide ayuda y comparte solo información verificada.</p>
      <div class="fila-btns"><button class="btn" id="qz-repetir">Repetir</button><a class="btn secundario" href="#/prevenir">Ver consejos</a></div>`;
  }
  const q = DATA.quiz[quiz.i];
  return `
    ${volver("#/prevenir", "← Prevenir")}
    <p class="suave">Situación ${quiz.i + 1} de ${total}</p>
    <div class="progreso"><div style="width:${(quiz.i / total) * 100}%"></div></div>
    <h1>¿Qué harías si…</h1>
    <p style="font-size:1.1rem"><b>${q.situacion}</b></p>
    <div class="lista-opciones">
      ${q.opciones.map((o, k) => `<button class="opcion" data-op="${k}"><span class="ico">${"ABC"[k]}</span><span>${o}</span></button>`).join("")}
    </div>
    <div id="qz-exp"></div>`;
};
vistas["aprende"].despues = () => {
  const rep = document.getElementById("qz-repetir");
  if (rep) { rep.onclick = () => { quiz.i = 0; quiz.aciertos = 0; render(); }; return; }
  quiz.respondida = false;
  const q = DATA.quiz[quiz.i];
  $app.querySelectorAll("[data-op]").forEach(b => b.onclick = () => {
    if (quiz.respondida) return;
    quiz.respondida = true;
    const k = +b.dataset.op, bien = k === q.correcta;
    if (bien) quiz.aciertos++;
    $app.querySelectorAll("[data-op]").forEach(x => {
      if (+x.dataset.op === q.correcta) x.classList.add("correcta");
      else if (x === b) x.classList.add("incorrecta");
    });
    document.getElementById("qz-exp").innerHTML = `
      <div class="aviso ${bien ? "ok" : "alerta"}"><b>${bien ? "¡Correcto!" : "Mejor no."}</b> ${q.explicacion}</div>
      <button class="btn bloque" id="qz-sig">${quiz.i + 1 < DATA.quiz.length ? "Siguiente" : "Ver resultado"}</button>`;
    document.getElementById("qz-sig").onclick = () => { quiz.i++; render(); window.scrollTo(0, 0); };
  });
};

// ---------------- 7. Necesito apoyo ----------------
function tarjetaServicio(s) {
  return `
    <div class="tarjeta">
      <h3>${esc(s.nombre)} ${s.verificado ? "" : avisoEjemplo()}</h3>
      <p class="suave">${esc(s.modalidad)} · ${esc(s.horario)}</p>
      <div class="fila-btns">
        ${s.tel ? `<a class="btn" href="${telLink(s.tel)}">📞 Llamar</a>` : ""}
        ${s.lat ? `<a class="btn secundario" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}">Cómo llegar</a>` : ""}
      </div>
    </div>`;
}
vistas["apoyo"] = (params) => {
  const [sitId, necId] = params;
  const nota = `<p class="suave">🔐 La app <b>no guarda</b> lo que consultas en esta sección.</p>`;

  if (sitId === "directorio") {
    return `
      ${volver("#/apoyo", "← Necesito apoyo")}
      <h1>📒 Directorio de apoyo</h1>
      ${DATA.tiposApoyo.map(t => {
        const ss = DATA.servicios.filter(s => s.tipos.includes(t.id));
        return `<h2>${t.icono} ${t.nombre}</h2>` + (ss.length ? ss.map(tarjetaServicio).join("") : `<p class="suave">Sin servicios registrados aún.</p>`);
      }).join("")}
      ${nota}`;
  }

  if (!sitId) {
    return `
      ${volver()}
      <h1>💜 Necesito apoyo</h1>
      <p>No necesitas saber a qué institución acudir. Cuéntanos qué estás viviendo:</p>
      <div class="lista-opciones">
        ${DATA.situaciones.map(s => `<a class="opcion" href="#/apoyo/${s.id}"><span>${s.texto}</span></a>`).join("")}
      </div>
      <h2>O busca por tipo de apoyo</h2>
      <a class="opcion" href="#/apoyo/directorio"><span class="ico">📒</span><span><b>Ver directorio completo</b><small>${DATA.tiposApoyo.map(t => t.nombre).join(" · ")}</small></span></a>
      ${nota}`;
  }

  const sit = DATA.situaciones.find(s => s.id === sitId);
  if (!sit) return vistas["apoyo"]([]);

  if (!necId) {
    return `
      ${volver("#/apoyo", "← Necesito apoyo")}
      <h1>${sit.texto}</h1>
      <p>Lo que sientes es válido. ¿Qué necesitas ahora?</p>
      <div class="lista-opciones">
        ${DATA.necesidades.map(n => `<a class="opcion" href="#/apoyo/${sit.id}/${n.id}"><span>${n.texto}</span></a>`).join("")}
      </div>
      ${nota}`;
  }

  const nec = DATA.necesidades.find(n => n.id === necId) || {};
  if (nec.urgente) {
    return `
      ${volver("#/apoyo/" + sit.id, "← Atrás")}
      <h1>Atención inmediata</h1>
      <a class="btn peligro bloque" style="font-size:1.25rem;padding:18px" href="tel:911">📞 Llamar al 911</a>
      <div class="lista-opciones" style="margin-top:12px">
        <a class="opcion" href="#/emergencia"><span class="ico">👥</span><span><b>Avisar a mi contacto de confianza</b><small>Con mi ubicación</small></span></a>
      </div>
      <div class="aviso info">Si puedes, ve a un lugar seguro: con vecinos, un negocio abierto o con alguien de confianza.</div>
      ${nota}`;
  }

  let ss = DATA.servicios.filter(s => s.tipos.some(t => sit.tipos.includes(t)));
  if (nec.tipo) ss = ss.filter(s => s.tipos.includes(nec.tipo));
  if (nec.prefiere) ss = [...ss.filter(s => s.modalidad === nec.prefiere), ...ss.filter(s => s.modalidad !== nec.prefiere)];
  if (sit.id === "otra") {
    ss.unshift(null);
  }
  return `
    ${volver("#/apoyo/" + sit.id, "← Atrás")}
    <h1>Esto te puede ayudar</h1>
    ${ss.map(s => s === null
      ? `<div class="aviso info"><b>Para ayudar a otra persona:</b> escúchala sin juzgar, no la presiones y compártele estas opciones. Si está en peligro inmediato, llama al 911.</div>`
      : tarjetaServicio(s)).join("") || `<p>No encontramos un servicio específico. <a href="#/apoyo/directorio">Ver directorio completo</a>.</p>`}
    ${nota}`;
};

// ---------------- 8. Comunidad ----------------
vistas["comunidad"] = () => {
  const p = perfil();
  const voto = store.get("voto", null);
  const e = DATA.encuesta;
  const votos = e.baseVotos.map((v, i) => v + (voto === i ? 1 : 0));
  const total = votos.reduce((a, b) => a + b, 0);
  const reportesColonia = store.get("reportes", []).filter(r => r.colonia === p.colonia);
  const propuestas = store.get("propuestas", []);
  return `
    <h1>🤝 Comunidad</h1>
    <div class="tarjeta">
      <h3>🏘️ Mi colonia</h3>
      <select id="cm-colonia">
        <option value="">Elige tu colonia…</option>
        ${DATA.colonias.map(c => `<option ${c === p.colonia ? "selected" : ""}>${c}</option>`).join("")}
      </select>
      ${p.colonia ? `
        <ul style="padding-left:20px;margin-bottom:0">
          <li>📍 Reportes tuyos en ${esc(p.colonia)}: <b>${reportesColonia.length}</b> <a href="#/mis-reportes">ver</a></li>
          <li>🚨 Avisos vigentes: <b>${DATA.alertas.length}</b> <a href="#/alertas">ver</a></li>
          <li>🗺️ Servicios cercanos: <a href="#/mapa">ver en el mapa</a></li>
          <li>🛡️ Recomendaciones: <a href="#/prevenir">ver</a></li>
        </ul>` : `<p class="suave" style="margin-top:8px">Elige tu colonia para ver información de tu zona.</p>`}
    </div>

    <div class="tarjeta">
      <h3>📊 Encuesta</h3>
      <p>${e.pregunta}</p>
      ${voto === null
        ? `<div class="lista-opciones">${e.opciones.map((o, i) => `<button class="opcion" data-voto="${i}">${o}</button>`).join("")}</div>`
        : e.opciones.map((o, i) => `
          <div class="barra"><div class="fila"><span>${o}${voto === i ? " ✔️" : ""}</span><span>${Math.round(votos[i] / total * 100)}%</span></div>
          <div class="pista"><div style="width:${votos[i] / total * 100}%"></div></div></div>`).join("") + `<p class="suave">${total} participantes ${avisoEjemplo()}</p>`}
    </div>

    <div class="tarjeta">
      <h3>🗣️ Tu propuesta</h3>
      <p class="suave">¿Qué se podría hacer para prevenir la violencia en tu colonia?</p>
      <textarea id="cm-prop" placeholder="Ej. Talleres para jóvenes en el parque los sábados"></textarea>
      <button class="btn" style="margin-top:8px" id="cm-enviar">Enviar propuesta</button>
      ${propuestas.length ? `<p class="suave" style="margin-top:10px">Tus propuestas enviadas: ${propuestas.length}</p>` : ""}
    </div>

    <h2>📢 Campañas y actividades</h2>
    ${DATA.actividades.map(a => `<div class="tarjeta"><h3>${a.titulo}</h3><p class="suave">${a.fecha} · ${a.lugar}</p></div>`).join("")}
  `;
};
vistas["comunidad"].despues = () => {
  document.getElementById("cm-colonia").onchange = e => { store.set("perfil", { ...perfil(), colonia: e.target.value }); render(); };
  $app.querySelectorAll("[data-voto]").forEach(b => b.onclick = () => { store.set("voto", +b.dataset.voto); toast("¡Gracias por participar!"); render(); });
  document.getElementById("cm-enviar").onclick = () => {
    const t = document.getElementById("cm-prop").value.trim();
    if (!t) return toast("Escribe tu propuesta primero");
    const ps = store.get("propuestas", []); ps.push({ texto: t, fecha: Date.now(), colonia: perfil().colonia });
    store.set("propuestas", ps); toast("¡Propuesta enviada! Gracias por participar"); render();
  };
};

// ---------------- 9. Alertas ----------------
vistas["alertas"] = () => {
  const tipos = prefs().alertas;
  const visibles = DATA.alertas.filter(a => tipos.includes(a.tipo));
  return `
    <h1>🚨 Alertas</h1>
    <div class="aviso info">✔️ Solo se publican alertas de <b>fuentes oficiales o verificadas</b>. Los usuarios no pueden publicar alertas generales, para evitar rumores y miedo.</div>
    ${visibles.map(a => `
      <div class="tarjeta">
        <span class="etiqueta">${a.icono} ${a.tipo}</span>
        <h3 style="margin-top:8px">${a.titulo}</h3>
        <p>${a.texto}</p>
        <p class="suave">Fuente: ${a.fuente}</p>
      </div>`).join("") || `<p>No hay alertas de los tipos que elegiste.</p>`}
    <p class="suave">Elige qué alertas ver en <a href="#/perfil">tu perfil</a>.</p>
  `;
};

// ---------------- 12. Perfil ----------------
vistas["perfil"] = () => {
  const p = perfil(), cs = contactos(), pr = prefs();
  const tiposAlerta = ["Aviso de seguridad", "Cierre vial", "Fenómeno natural", "Aviso institucional"];
  return `
    <h1>👤 Mi perfil</h1>
    <div class="tarjeta">
      <h3>Información personal</h3>
      <label for="pf-nombre">Nombre (opcional)</label>
      <input id="pf-nombre" value="${esc(p.nombre)}" placeholder="¿Cómo te llamamos?">
      <label for="pf-colonia">Colonia</label>
      <select id="pf-colonia"><option value="">—</option>${DATA.colonias.map(c => `<option ${c === p.colonia ? "selected" : ""}>${c}</option>`).join("")}</select>
      <button class="btn" style="margin-top:12px" id="pf-guardar">Guardar</button>
    </div>

    <div class="tarjeta">
      <h3>👥 Contactos de confianza</h3>
      <p class="suave">Les puedes avisar rápido desde Emergencia, Estoy en riesgo y Acompáñame.</p>
      ${cs.map((c, i) => `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--borde)">
          <span><b>${esc(c.nombre)}</b><br><span class="suave">${esc(c.tel)}</span></span>
          <button class="btn secundario" data-quitar="${i}">Quitar</button>
        </div>`).join("")}
      ${cs.length < 5 ? `
        <label for="ct-nombre">Nombre</label><input id="ct-nombre" placeholder="Ej. Mamá">
        <label for="ct-tel">Celular (10 dígitos)</label><input id="ct-tel" type="tel" inputmode="numeric" placeholder="777 123 4567">
        <button class="btn" style="margin-top:12px" id="ct-agregar">Agregar contacto</button>` : ""}
    </div>

    <div class="tarjeta">
      <h3>🔔 Alertas que quiero ver</h3>
      ${tiposAlerta.map(t => `<label style="font-weight:400;display:flex;gap:8px;align-items:center"><input type="checkbox" style="width:auto" data-alerta="${t}" ${pr.alertas.includes(t) ? "checked" : ""}>${t}</label>`).join("")}
    </div>

    <div class="tarjeta">
      <h3>🔐 Privacidad</h3>
      <label style="font-weight:400;display:flex;gap:8px;align-items:flex-start">
        <input type="checkbox" style="width:auto;margin-top:4px" id="pf-discreto" ${pr.discreto ? "checked" : ""}>
        <span><b>Modo discreto</b><br><span class="suave">Las pantallas que visitas no quedan en el historial del botón “atrás”. Útil si otra persona revisa tu celular.</span></span>
      </label>
      <p style="margin-top:10px">Tu ubicación <b>solo se usa cuando tú tocas un botón</b> para compartirla. <a href="#/privacidad">¿Qué datos usa la app?</a></p>
      <button class="btn peligro" id="pf-borrar">Borrar todos mis datos</button>
    </div>
  `;
};
vistas["perfil"].despues = () => {
  document.getElementById("pf-guardar").onclick = () => {
    store.set("perfil", { nombre: document.getElementById("pf-nombre").value.trim(), colonia: document.getElementById("pf-colonia").value });
    toast("Perfil guardado");
  };
  const ag = document.getElementById("ct-agregar");
  if (ag) ag.onclick = () => {
    const nombre = document.getElementById("ct-nombre").value.trim();
    const tel = document.getElementById("ct-tel").value.replace(/\D/g, "");
    if (!nombre || tel.length < 10) return toast("Escribe un nombre y un celular de 10 dígitos");
    store.set("contactos", [...contactos(), { nombre, tel }]); toast("Contacto agregado"); render();
  };
  $app.querySelectorAll("[data-quitar]").forEach(b => b.onclick = () => {
    const cs = contactos(); cs.splice(b.dataset.quitar, 1); store.set("contactos", cs); render();
  });
  $app.querySelectorAll("[data-alerta]").forEach(c => c.onchange = () => {
    const pr = prefs();
    pr.alertas = [...$app.querySelectorAll("[data-alerta]:checked")].map(x => x.dataset.alerta);
    store.set("prefs", pr);
  });
  document.getElementById("pf-discreto").onchange = e => { store.set("prefs", { ...prefs(), discreto: e.target.checked }); toast(e.target.checked ? "Modo discreto activado" : "Modo discreto desactivado"); };
  document.getElementById("pf-borrar").onclick = () => {
    if (!confirm("Se borrarán tu perfil, contactos y reportes de este celular. ¿Continuar?")) return;
    store.clearAll(); toast("Datos borrados"); location.hash = "#/";
  };
};

// ---------------- 13. Privacidad ----------------
vistas["privacidad"] = () => `
  ${volver("#/perfil", "← Mi perfil")}
  <h1>🔐 Privacidad y datos</h1>
  <div class="tarjeta"><h3>¿Qué datos recopilamos?</h3>
    <p>En este prototipo: tu nombre (opcional), tu colonia, tus contactos de confianza y tus reportes. <b>Todo se guarda solo en tu celular.</b> No hay servidor y nadie más puede verlos.</p></div>
  <div class="tarjeta"><h3>¿Para qué los utilizamos?</h3>
    <p>Para que puedas avisar rápido a tus contactos, dar seguimiento a tus reportes y ver información de tu colonia.</p></div>
  <div class="tarjeta"><h3>¿Con quién se comparten?</h3>
    <p>Con nadie, salvo cuando <b>tú</b> eliges enviar un mensaje por WhatsApp a un contacto.</p></div>
  <div class="tarjeta"><h3>¿Cuándo se usa tu ubicación?</h3>
    <p>Solo cuando tocas un botón para compartirla, reportar o buscar servicios cercanos. La app <b>no te rastrea</b> en segundo plano.</p></div>
  <div class="tarjeta"><h3>¿Qué no guardamos?</h3>
    <p>Lo que consultas en <b>Necesito apoyo</b>. Tampoco pedimos datos de otras personas en los reportes.</p></div>
  <div class="aviso info">En la versión real, la app tendría un <b>aviso de privacidad</b> conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares. La información sobre violencia o salud se considera <b>dato personal sensible</b> y requiere protección especial.</div>
`;

// =====================================================================
// ROUTER
// =====================================================================
function render() {
  clearInterval(timerAcomp);
  if (mapa) { mapa.remove(); mapa = null; }
  const partes = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  const ruta = partes[0] || "";
  const vista = vistas[ruta] || vistas[""];
  $app.innerHTML = vista(partes.slice(1));
  if (vista.despues) vista.despues(partes.slice(1));
  document.querySelectorAll(".bottomnav a").forEach(a => a.classList.toggle("activo", a.getAttribute("href") === "#/" + ruta));
  $app.focus({ preventScroll: true });
}

window.addEventListener("hashchange", () => { render(); window.scrollTo(0, 0); });

// Modo discreto: navegar sin dejar rastro en el historial
document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="#"]');
  if (a && prefs().discreto) { e.preventDefault(); location.replace(a.getAttribute("href")); }
});

// Salida rápida: abandona la app hacia una página neutral
document.getElementById("salida-rapida").onclick = () => {
  if (prefs().discreto) history.replaceState(null, "", location.pathname);
  location.replace("https://www.google.com/search?q=clima+en+cuernavaca");
};

// Si había un trayecto de Acompáñame que ya venció, preguntarlo al abrir
(() => {
  const a = store.get("acompaname", null);
  if (a && a.fin < Date.now() && !location.hash.startsWith("#/acompaname")) location.hash = "#/acompaname";
})();

render();

// PWA: permite instalar la app y abrirla sin internet
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
