// =====================================================================
// Comunidad Activa — lógica de la app
// Web app sin servidor propio: los datos personales se guardan SOLO en el
// celular (localStorage). Los lugares cercanos se consultan en vivo en
// OpenStreetMap.
// =====================================================================

const $app = document.getElementById("app");

// ---------------- Almacenamiento ----------------
const store = {
  get(k, d) { try { const v = localStorage.getItem("ca." + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("ca." + k, JSON.stringify(v)); return true; } catch { return false; } },
  del(k) { try { localStorage.removeItem("ca." + k); } catch {} },
  limpiar() { try { Object.keys(localStorage).filter(k => k.startsWith("ca.")).forEach(k => localStorage.removeItem(k)); } catch {} },
};
const contactos = () => store.get("contactos", []);
const perfil = () => store.get("perfil", { nombre: "", colonia: "" });
const prefs = () => {
  const p = { discreto: false, alertas: DATA.tiposAlerta, letra: "normal", contraste: false, voz: false, idioma: "es", ...store.get("prefs", {}) };
  if (!p.alertas || p.alertas.some(a => !DATA.tiposAlerta.includes(a))) p.alertas = DATA.tiposAlerta;
  return p;
};
const foto = () => store.get("foto", null);
function avatar(tam = 40) {
  const f = foto(), n = (perfil().nombre || "?").trim().split(/\s+/).map(x => x[0]).slice(0, 2).join("").toUpperCase();
  return f ? `<img src="${f}" alt="Foto de perfil" style="width:${tam}px;height:${tam}px;border-radius:50%;object-fit:cover;display:block">`
    : `<span style="width:${tam}px;height:${tam}px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.2);font-weight:800">${esc(n)}</span>`;
}
// Campo de colonia con autocompletado (escribes y aparecen sugerencias)
// Campo de colonia con sugerencias: escribes "lo" y aparecen "Lomas de Cortés", "Lomas de la Selva"…
const sinAcentos = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function campoColonia(id, valor = "", extra = "") {
  return `<div class="ac"><input id="${id}" data-ac autocomplete="off" autocapitalize="words" value="${esc(valor)}" placeholder="Escribe tu colonia…" role="combobox" aria-autocomplete="list" aria-expanded="false" ${extra}>
    <ul class="ac-lista" role="listbox" hidden></ul></div>`;
}
function sugerirColonias(q) {
  const n = sinAcentos(q.trim());
  if (!n) return [];
  const inicio = [], palabra = [], contiene = [];
  DATA.colonias.forEach(c => {
    const k = sinAcentos(c);
    if (k.startsWith(n)) inicio.push(c);
    else if (k.split(/\s+/).some(p => p.startsWith(n))) palabra.push(c);
    else if (k.includes(n)) contiene.push(c);
  });
  return [...inicio, ...palabra, ...contiene].slice(0, 8);
}
// ---- Calles y lugares de referencia (OpenStreetMap), filtrados por colonia o por el pin ----
let CALLES = null, cargandoCalles = null;
function cargarCalles() {
  if (CALLES) return Promise.resolve(CALLES);
  return cargandoCalles ||= fetch("calles.json").then(r => r.json()).then(d => (CALLES = d)).catch(() => null);
}
function coordColonia(nombre) {
  const n = sinAcentos((nombre || "").trim()); if (!n || !CALLES) return null;
  for (const [k, v] of Object.entries(CALLES.cols)) if (sinAcentos(k) === n) return { lat: v[0], lng: v[1] };
  const z = DATA.zonasRiesgo.colonias.find(z => sinAcentos(z.nombre) === n || sinAcentos(z.nombre).startsWith(n));
  return z ? { lat: z.lat, lng: z.lng } : null;
}
const quitarTipoVia = t => t.replace(/^(calle|avenida|av\.?|boulevard|blvd\.?|privada|cerrada|andador|calzada|prolongacion|callejon|carretera|paseo|circuito|retorno)\s+(de\s+(la\s+|los\s+|las\s+)?)?/, "");
function sugerirReferencias(q, centro) {
  if (!CALLES) return [];
  const n = sinAcentos(q.trim()); if (n.length < 2) return [];
  const res = [];
  const evalua = (nombre, lat, lng, tipo) => {
    const k = sinAcentos(nombre), base = quitarTipoVia(k), tp = sinAcentos(tipo || "");
    let nivel = base.startsWith(n) ? 0
      : base.split(/\s+/).some(p => p.startsWith(n)) || (tp && tp.startsWith(n)) || (n.length >= 5 && k.startsWith(n)) ? 1
      : base.includes(n) ? 2 : -1;
    if (nivel < 0) return;
    const d = centro ? distKm(centro, { lat, lng }) * 1000 : null;
    if (centro && d > 1500) return; // solo lo que está en la colonia o cerca del pin
    res.push({ nombre, tipo, d, nivel });
  };
  CALLES.calles.forEach(([nm, la, lo]) => evalua(nm, la, lo, ""));
  CALLES.refs.forEach(([nm, t, la, lo]) => evalua(nm, la, lo, t || "Lugar"));
  res.sort((a, b) => a.nivel - b.nivel || (a.d ?? 0) - (b.d ?? 0));
  const vistos = new Set();
  return res.filter(r => { const k = r.nombre + r.tipo; if (vistos.has(k)) return false; vistos.add(k); return true; }).slice(0, 8);
}
function campoReferencia(id) {
  return `<div class="ac"><input id="${id}" data-ref autocomplete="off" placeholder="Calle o referencia (ej. Calle Morelos, frente a la primaria)" role="combobox" aria-autocomplete="list" aria-expanded="false">
    <ul class="ac-lista" role="listbox" hidden></ul></div>`;
}
document.addEventListener("input", async e => {
  const inp = e.target.closest("[data-ref]"); if (!inp) return;
  await cargarCalles();
  const centro = coordColonia(document.getElementById("rp-col")?.value) || rep.ubic || null;
  const ul = inp.parentElement.querySelector(".ac-lista"), sug = sugerirReferencias(inp.value, centro);
  ul.innerHTML = sug.map(r => `<li role="option" data-refv="${esc(r.tipo ? "Cerca de " + r.nombre : r.nombre)}">${icon(r.tipo ? "building" : "navigation", "s")}<span style="flex:1;min-width:0">${esc(r.nombre)}${r.tipo ? `<small style="display:block;color:var(--tinta-3);font-size:.75rem">${esc(r.tipo)}${r.d != null ? " · " + fmtDist(r.d / 1000) : ""}</small>` : r.d != null ? `<small style="display:block;color:var(--tinta-3);font-size:.75rem">Calle · ${fmtDist(r.d / 1000)}</small>` : ""}</span></li>`).join("");
  ul.hidden = !sug.length; inp.setAttribute("aria-expanded", !ul.hidden);
});
document.addEventListener("pointerdown", e => {
  const li = e.target.closest("[data-refv]"); if (!li) return;
  e.preventDefault(); const inp = li.closest(".ac").querySelector("[data-ref]");
  inp.value = li.dataset.refv; li.parentElement.hidden = true; inp.setAttribute("aria-expanded", "false"); inp.blur();
});
document.addEventListener("input", e => {
  const inp = e.target.closest("[data-ac]"); if (!inp) return;
  const ul = inp.parentElement.querySelector(".ac-lista"), sug = sugerirColonias(inp.value);
  const exacta = sug.length === 1 && sinAcentos(sug[0]) === sinAcentos(inp.value.trim());
  ul.innerHTML = sug.map(c => `<li role="option" data-col="${esc(c)}">${icon("mappin", "s")}${esc(c)}</li>`).join("");
  ul.hidden = !sug.length || exacta; inp.setAttribute("aria-expanded", !ul.hidden);
});
document.addEventListener("pointerdown", e => {
  const li = e.target.closest("[data-col]");
  if (li) { e.preventDefault(); const inp = li.closest(".ac").querySelector("[data-ac]"); inp.value = li.dataset.col; li.parentElement.hidden = true; inp.setAttribute("aria-expanded", "false"); inp.blur(); inp.dispatchEvent(new Event("change", { bubbles: true })); return; }
  document.querySelectorAll(".ac-lista").forEach(u => { if (!u.parentElement.contains(e.target)) u.hidden = true; });
});
function leerFoto(file, tam, cb) {
  const img = new Image();
  img.onload = () => {
    const lado = Math.min(img.width, img.height), cv = document.createElement("canvas");
    cv.width = cv.height = tam;
    cv.getContext("2d").drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, tam, tam);
    URL.revokeObjectURL(img.src); cb(cv.toDataURL("image/jpeg", .8));
  };
  img.src = URL.createObjectURL(file);
}

// ---------------- Utilidades ----------------
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function toast(m, ms = 2600) {
  const t = document.getElementById("toast");
  t.textContent = m; t.classList.add("on");
  if (typeof ACCESIBLE !== "undefined" && ACCESIBLE.activo()) ACCESIBLE.hablar(m, false);
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), ms);
}
const telLink = t => "tel:" + String(t).replace(/[^\d+]/g, "");
function waNum(t) { let d = String(t || "").replace(/\D/g, ""); if (d.length === 10) d = "52" + d; return d; }
const waLink = (t, txt) => `https://wa.me/${waNum(t)}?text=${encodeURIComponent(txt)}`;
const mapsLink = p => `https://maps.google.com/?q=${p.lat.toFixed(6)},${p.lng.toFixed(6)}`;
const rutaA = (lat, lng) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
const buscarEnMaps = q => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

function ubicacion(alta = true) {
  return new Promise(res => {
    if (!("geolocation" in navigator)) return res(null);
    navigator.geolocation.getCurrentPosition(
      p => { const u = { lat: p.coords.latitude, lng: p.coords.longitude, prec: Math.round(p.coords.accuracy) }; store.set("ultimaUbic", u); res(u); },
      () => res(null),
      { enableHighAccuracy: alta, timeout: 12000, maximumAge: 30000 }
    );
  });
}
function distKm(a, b) {
  const R = 6371, r = x => x * Math.PI / 180, dLa = r(b.lat - a.lat), dLo = r(b.lng - a.lng);
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
const fmtDist = km => km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
const fecha = ts => new Date(ts).toLocaleString("es-MX", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const hora = ts => new Date(ts).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" });
function saludo() { const h = new Date().getHours(); return h < 12 ? "Buenos días" : h < 19 ? "Buenas tardes" : "Buenas noches"; }

async function enviarUbicacion({ contacto = null, mensaje }) {
  toast("Obteniendo tu ubicación…");
  const p = await ubicacion();
  const texto = mensaje + (p ? `\n\n📍 Mi ubicación: ${mapsLink(p)}` : "");
  if (contacto) location.href = waLink(contacto.tel, texto);
  else if (navigator.share) { try { await navigator.share({ text: texto }); } catch {} }
  else location.href = "https://wa.me/?text=" + encodeURIComponent(texto);
}

// ---------------- Piezas de interfaz ----------------
function appbar(titulo, atras = "#/") {
  return `<header class="appbar">
    <a class="atras" href="${atras}" aria-label="Regresar">${icon("left")}</a>
    <div class="titulo">${titulo}</div>
    <button class="salir" data-salir>${icon("logout", "s")}Salir</button>
  </header>`;
}
function item({ href, icono, color = "p", titulo, sub = "", attrs = "", flecha = true, tag = "a" }) {
  const el = href ? "a" : (tag || "button");
  return `<${el} class="item" ${href ? `href="${href}"` : ""} ${attrs}>
    <span class="tile c-${color}">${icon(icono)}</span>
    <span class="cuerpo"><b>${titulo}</b>${sub ? `<small>${sub}</small>` : ""}</span>
    ${flecha ? `<span class="flecha">${icon("right", "s")}</span>` : ""}
  </${el}>`;
}
function aviso(tipo, ico, html) { return `<div class="aviso ${tipo}">${icon(ico, "s")}<div>${html}</div></div>`; }
function selectorContacto(id) {
  const cs = contactos();
  if (!cs.length) return aviso("nar", "users", `Aún no tienes contactos de confianza. <a href="#/perfil"><b>Agregar uno</b></a>`);
  return `<select id="${id}">${cs.map((c, i) => `<option value="${i}">${esc(c.nombre)} · ${esc(c.tel)}</option>`).join("")}</select>`;
}
function pasos(estado) {
  const n = DATA.estadosReporte.length;
  return `<div class="pasos"><div class="barra-prog" style="width:${(estado / (n - 1)) * 75}%"></div>
    ${DATA.estadosReporte.map((e, k) => `<div class="paso ${k < estado || estado === n - 1 ? "hecho" : ""} ${k === estado && estado < n - 1 ? "actual" : ""}">
      <div class="pt">${k < estado || estado === n - 1 ? icon("check") : ""}</div>${e}</div>`).join("")}
  </div>`;
}

// Botón SOS: mantener presionado 1.5 s para activar (evita activaciones accidentales)
function activarBotonSOS(btn) {
  if (!btn) return;
  const DUR = 1000; let inicio = 0, raf = 0;
  const reset = () => { cancelAnimationFrame(raf); btn.style.setProperty("--prog", 0); btn.classList.remove("activo"); inicio = 0; };
  const paso = t => {
    const p = Math.min(1, (t - inicio) / DUR);
    btn.style.setProperty("--prog", p);
    if (p >= 1) { reset(); if (navigator.vibrate) navigator.vibrate(200); reiniciarSOS(); location.hash = "#/sos"; return; }
    raf = requestAnimationFrame(paso);
  };
  btn.addEventListener("pointerdown", e => { e.preventDefault(); btn.setPointerCapture?.(e.pointerId); btn.classList.add("activo"); inicio = performance.now(); raf = requestAnimationFrame(paso); });
  const soltar = () => { if (inicio && performance.now() - inicio < DUR) toast("Mantén presionado para activar"); reset(); };
  btn.addEventListener("pointerup", soltar);
  btn.addEventListener("pointercancel", reset);
  btn.addEventListener("contextmenu", e => e.preventDefault());
  btn.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); reiniciarSOS(); location.hash = "#/sos"; } });
}

// =====================================================================
// PANTALLAS
// =====================================================================
const V = {};

// ---------------- Bienvenida (primera vez) ----------------
let onbPaso = 0;
const SLIDES = [
  { ico: "siren", t: "Pide ayuda en segundos", p: "Mantén presionado el botón rojo <b>SOS</b>: llama al 911 y avisa a tus contactos con tu ubicación." },
  { ico: "footprints", t: "No camines sola/o", p: "Con <b>Acompáñame</b> alguien de confianza sigue tu ruta, y el <b>mapa</b> te muestra las zonas de peligro." },
  { ico: "heart", t: "Apoyo cuando lo necesites", p: "En <b>Necesito apoyo</b> encuentras a dónde acudir. Tus datos se quedan en tu celular." },
];
V["bienvenida"] = () => {
  if (!store.get("intro", false)) {
    const s = SLIDES[onbPaso];
    return `<div class="onb">
      <div style="text-align:right"><button class="btn fantasma chico" id="onb-saltar">Saltar</button></div>
      <div class="ilus"><div class="circulo">${icon(s.ico)}</div><h1>${s.t}</h1><p>${s.p}</p></div>
      <div class="puntos">${SLIDES.map((_, i) => `<i class="${i === onbPaso ? "on" : ""}"></i>`).join("")}</div>
      <button class="btn bloque" id="onb-sig">${onbPaso === SLIDES.length - 1 ? "Comenzar" : "Siguiente"}</button>
    </div>`;
  }
  const p = perfil();
  return `<div class="onb"><div>
    <h1 style="margin-top:20px">Configura tu perfil</h1>
    <p class="t2">Toma 30 segundos y te permite pedir ayuda más rápido.</p>
    <div style="display:flex;justify-content:center;margin:18px 0 4px">
      <label for="ob-foto" style="position:relative;cursor:pointer;color:#fff;background:var(--grad);border-radius:50%;padding:3px">${foto() ? avatar(96) : `<span style="width:96px;height:96px;border-radius:50%;display:grid;place-items:center">${icon("camera", "l")}</span>`}
        <span style="position:absolute;right:0;bottom:0;width:32px;height:32px;border-radius:50%;background:var(--p);display:grid;place-items:center;border:3px solid var(--fondo)">${icon("plus", "s")}</span></label>
      <input id="ob-foto" type="file" accept="image/*" hidden>
    </div>
    <p class="t3" style="text-align:center;margin:0">Foto de perfil (opcional)</p>
    <label class="et" for="ob-nombre">¿Cómo te llamas? <span class="t3">(opcional)</span></label>
    <input id="ob-nombre" value="${esc(p.nombre)}" placeholder="Tu nombre" autocomplete="given-name">
    <label class="et" for="ob-col">Tu colonia</label>
    ${campoColonia("ob-col", p.colonia)}
    <label class="et">Contacto de confianza</label>
    <p class="t3" style="margin-top:-2px">Recibirá tu ubicación por WhatsApp si activas una alerta.</p>
    <input id="ob-cn" placeholder="Nombre (ej. Mamá)" style="margin-bottom:8px">
    <input id="ob-ct" type="tel" inputmode="numeric" placeholder="Celular a 10 dígitos">
  </div>
  <div style="flex:1"></div>
  <button class="btn bloque" id="onb-fin" style="margin-top:24px">Empezar</button>
  </div>`;
};
V["bienvenida"].despues = () => {
  const finIntro = () => { store.set("intro", true); onbPaso = 0; location.replace("#/"); render(); };
  const sig = document.getElementById("onb-sig");
  if (sig) { sig.onclick = () => { if (onbPaso >= SLIDES.length - 1) return finIntro(); onbPaso++; render(); }; document.getElementById("onb-saltar").onclick = finIntro; return; }
  const fin = () => { store.set("onb", true); location.replace("#/"); render(); };
  document.getElementById("ob-foto").onchange = e => { const f = e.target.files[0]; if (f) leerFoto(f, 256, d => { store.set("foto", d); const n = document.getElementById("ob-nombre").value; render(); document.getElementById("ob-nombre").value = n; }); };
  document.getElementById("onb-fin").onclick = () => {
    store.set("perfil", { nombre: document.getElementById("ob-nombre").value.trim(), colonia: document.getElementById("ob-col").value.trim() });
    const n = document.getElementById("ob-cn").value.trim(), t = document.getElementById("ob-ct").value.replace(/\D/g, "");
    if (n && t.length === 10) store.set("contactos", [...contactos(), { nombre: n, tel: t }]);
    else if (n || t) return toast("Revisa el contacto: nombre y 10 dígitos");
    fin();
  };
};

// ---------------- Cuenta (correo y contraseña) ----------------
let cuentaModo = store.get("tuvoCuenta", false) ? "entrar" : "registro";
V["cuenta"] = () => {
  if (!AUTH.activo) return `${appbar("Cuenta", "#/perfil")}<div class="cont">
    ${aviso("nar", "info", "Las cuentas con correo y contraseña aún no están configuradas. Falta pegar la configuración de Firebase en <b>firebase-config.js</b> (ver README).")}
    <a class="btn bloque" href="#/">Continuar sin cuenta</a></div>`;
  if (!AUTH.cargado) return `<div class="onb"><div class="ilus"><div class="circulo">${icon("wifi")}</div><h1>Sin conexión</h1><p>Para iniciar sesión necesitas internet.</p></div><button class="btn bloque" onclick="location.reload()">Reintentar</button></div>`;
  const u = AUTH.user;
  if (u && !u.emailVerified) return `<div class="onb"><div class="ilus">
      <div class="circulo">${icon("message")}</div>
      <h1>Revisa tu correo</h1>
      <p>Te enviamos un enlace de verificación a <b style="color:var(--tinta)">${esc(u.email)}</b>. Ábrelo y después vuelve aquí.</p>
      <p class="t3">¿No lo ves? Busca en <b>Spam</b> o <b>Promociones</b>.</p></div>
    <button class="btn bloque" id="cu-ya">${icon("check", "s")}Ya verifiqué mi correo</button>
    <div class="btns"><button class="btn sec" id="cu-re">Reenviar correo</button><button class="btn fantasma" id="cu-otro">Usar otro correo</button></div></div>`;
  const reg = cuentaModo === "registro";
  return `<div class="onb"><div>
    <div style="display:flex;justify-content:center;margin:24px 0 8px"><img src="icons/icon-192.png" alt="" width="72" height="72" style="border-radius:20px;box-shadow:var(--som-f)"></div>
    <h1 style="text-align:center">${reg ? "Crea tu cuenta" : "Inicia sesión"}</h1>
    <p class="t2" style="text-align:center">${reg ? "Te enviaremos un correo para confirmar que es tuyo." : "Bienvenida/o de nuevo a Comunidad Activa."}</p>
    <form id="f-cu">
      <label class="et" for="cu-mail">Correo electrónico</label>
      <input id="cu-mail" type="email" autocomplete="email" placeholder="tucorreo@gmail.com" required>
      <label class="et" for="cu-pass">Contraseña</label>
      <div style="position:relative"><input id="cu-pass" type="password" autocomplete="${reg ? "new-password" : "current-password"}" placeholder="${reg ? "Mínimo 6 caracteres" : "Tu contraseña"}" required minlength="6" style="padding-right:52px">
        <button type="button" id="cu-ver" class="btn fantasma" style="position:absolute;right:2px;top:2px;height:46px;padding:0 12px" aria-label="Mostrar contraseña">${icon("eyeoff", "s")}</button></div>
      ${reg ? `<label class="et" for="cu-pass2">Confirma tu contraseña</label><input id="cu-pass2" type="password" autocomplete="new-password" required minlength="6">` : `<p style="text-align:right;margin:10px 0 0"><a href="#" id="cu-olv" style="font-weight:700;font-size:.88rem">¿Olvidaste tu contraseña?</a></p>`}
      <p id="cu-err" style="color:var(--sos);font-weight:600;font-size:.88rem;min-height:1.2em;margin:12px 0 4px"></p>
      <button class="btn bloque" type="submit" id="cu-btn">${reg ? "Crear cuenta" : "Entrar"}</button>
    </form>
    <p style="text-align:center;margin-top:18px" class="t2">${reg ? "¿Ya tienes cuenta?" : "¿Aún no tienes cuenta?"} <a href="#" id="cu-modo" style="font-weight:700">${reg ? "Inicia sesión" : "Regístrate"}</a></p>
    <p class="t3" style="text-align:center">Al continuar aceptas el <a href="#/privacidad">aviso de privacidad</a>.</p>
  </div></div>`;
};
V["cuenta"].despues = () => {
  const ir = () => { location.replace("#/"); render(); };
  const ya = document.getElementById("cu-ya");
  if (ya) {
    ya.onclick = async () => { await AUTH.recargar(); if (AUTH.user?.emailVerified) { toast("¡Correo verificado!"); ir(); } else toast("Aún no aparece verificado. Abre el enlace del correo."); };
    document.getElementById("cu-re").onclick = async () => { try { await AUTH.reenviar(); toast("Correo reenviado"); } catch (e) { toast(AUTH.msg(e)); } };
    document.getElementById("cu-otro").onclick = async () => { await AUTH.salir(); cuentaModo = "registro"; render(); };
    return;
  }
  const f = document.getElementById("f-cu"); if (!f) return;
  const err = document.getElementById("cu-err");
  document.getElementById("cu-modo").onclick = e => { e.preventDefault(); cuentaModo = cuentaModo === "registro" ? "entrar" : "registro"; render(); };
  document.getElementById("cu-ver").onclick = () => { const p = document.getElementById("cu-pass"); p.type = p.type === "password" ? "text" : "password"; };
  const olv = document.getElementById("cu-olv");
  if (olv) olv.onclick = async e => {
    e.preventDefault(); const m = document.getElementById("cu-mail").value.trim();
    if (!m) { err.textContent = "Escribe tu correo y vuelve a tocar “¿Olvidaste tu contraseña?”"; return; }
    try { await AUTH.recuperar(m); err.textContent = ""; toast("Te enviamos un correo para cambiar tu contraseña", 4000); } catch (x) { err.textContent = AUTH.msg(x); }
  };
  f.onsubmit = async e => {
    e.preventDefault(); err.textContent = "";
    const m = document.getElementById("cu-mail").value.trim(), p = document.getElementById("cu-pass").value, btn = document.getElementById("cu-btn");
    if (cuentaModo === "registro" && p !== document.getElementById("cu-pass2").value) { err.textContent = "Las contraseñas no coinciden."; return; }
    btn.disabled = true; btn.innerHTML = '<span class="spinner" style="border-color:rgba(255,255,255,.3);border-top-color:#fff"></span>';
    try {
      store.set("tuvoCuenta", true);
      if (cuentaModo === "registro") { await AUTH.registrar(m, p); toast("Cuenta creada. Revisa tu correo."); render(); }
      else { await AUTH.entrar(m, p); if (AUTH.user.emailVerified) ir(); else render(); }
    } catch (x) { err.textContent = AUTH.msg(x); btn.disabled = false; btn.textContent = cuentaModo === "registro" ? "Crear cuenta" : "Entrar"; }
  };
};

// ---------------- Inicio ----------------
V[""] = () => {
  const p = perfil(), rs = store.get("reportes", []), a = store.get("acompaname", null);
  const ultimo = rs[0];
  return `
  <section class="hero">
    <div class="hero-top">
      <a class="hero-user" href="#/perfil" aria-label="Mi perfil">
        <span class="hero-avatar">${avatar(44)}</span>
        <span><b>${esc(p.nombre || "Mi perfil")}</b><small>${icon("mappin", "s")}${esc(p.colonia ? p.colonia + ", Cuernavaca" : DATA.ciudad)}</small></span>
      </a>
      <div class="hero-acciones">
        <a class="btn-hero icono" href="#/alertas" aria-label="Avisos">${icon("bell", "s")}</a>
        <button class="btn-hero" data-salir aria-label="Salida rápida">${icon("logout", "s")}Salir</button>
      </div>
    </div>
    <h1>${saludo()}${p.nombre ? ", " + esc(p.nombre.trim().split(/\s+/)[0]) : ""}</h1>
    <p>${T("queNecesitasHoy")}</p>
  </section>



  <div class="cont">
    <div class="seccion-tit"><h2>${T("queNecesitas")}</h2></div>
    <div class="grid2">
      <a class="accion p-durazno deco-estrella" href="#/riesgo"><span class="tile c-nar">${icon("alert")}</span><div><h3>${T("enRiesgo")}</h3><p>${T("enRiesgoSub")}</p></div></a>
      <a class="accion p-agua deco-flor" href="#/reportar"><span class="tile c-azu">${icon("mappin")}</span><div><h3>${T("reportar")}</h3><p>${T("reportarSub")}</p></div></a>
    </div>

    ${DB.esAdmin() ? `<div style="height:14px"></div><a class="card fila" href="#/admin"><span class="tile c-mor">${icon("shieldcheck")}</span>
        <div class="cuerpo"><h3>Panel de administración</h3><p>Ver los reportes de todos y cambiar su estado</p></div>${icon("right")}</a>` : ""}
    <div style="height:14px"></div>
    ${a ? `<a class="card grad fila deco-flor" href="#/acompaname"><span class="tile">${icon("navigation")}</span>
        <div class="cuerpo"><h3>Trayecto en curso</h3><p>Llegada estimada ${hora(a.fin)} · ${esc(a.contacto.nombre)} está al pendiente</p></div>${icon("right")}</a>`
      : `<a class="card grad fila deco-flor" href="#/acompaname"><span class="tile">${icon("footprints")}</span>
        <div class="cuerpo"><h3>Acompáñame</h3><p>¿Vas a algún lugar? Avisa tu ruta a alguien de confianza</p></div>${icon("right")}</a>`}

    <div class="seccion-tit"><h2>Mis reportes</h2><a href="#/mis-reportes">Ver todos</a></div>
    ${ultimo ? `<a class="card" href="#/mis-reportes" style="display:block;color:inherit">
        <div class="fila"><span class="tile c-azu">${icon(catDe(ultimo.cat).icono)}</span><div class="cuerpo"><h3>${esc(catDe(ultimo.cat).nombre)}</h3><p>${esc(ultimo.folio)} · ${esc(ultimo.colonia)}</p></div><span class="chip">${DATA.estadosReporte[ultimo.estado]}</span></div>
        ${pasos(ultimo.estado)}</a>`
      : `<a class="card fila" href="#/reportar"><span class="tile c-gri">${icon("file")}</span><div class="cuerpo"><h3>Aún no tienes reportes</h3><p>Reporta una calle sin luz, un espacio abandonado…</p></div><span class="t3">${icon("plus", "s")}</span></a>`}

    <p class="t3" style="text-align:center;margin-top:18px">Comunidad Activa es un medio complementario y no sustituye al 911.</p>
  </div>`;
};
async function cargarAvisos() {
  const u = store.get("ultimaUbic", null) || DATA.centroMapa, pr = prefs().alertas;
  const [c, s] = await Promise.all([AVISOS.clima(u.lat, u.lng).catch(() => null), AVISOS.sismos(u.lat, u.lng).catch(() => null)]);
  return { clima: c, sismos: s, u, alertas: AVISOS.alertasDe(c, s).filter(a => pr.includes(a.tipo)) };
}
const catDe = id => DATA.categoriasReporte.find(c => c.id === id) || { nombre: id, icono: "file" };

// ---------------- Emergencia ----------------
V["emergencia"] = () => `
  ${appbar("Emergencia")}
  <div class="cont">
    <div style="display:flex;flex-direction:column;align-items:center;text-align:center;padding:26px 0 10px">
      <button class="sos-btn grande" id="sos-em" aria-label="Mantén presionado para pedir ayuda"><span class="nucleo"><b>SOS</b><small>Mantén presionado</small></span></button>
      <h2 style="margin-top:34px;margin-bottom:4px">Mantén presionado para pedir ayuda</h2>
      <p class="t2" style="max-width:320px">Tendrás 3 segundos para cancelar. Se llamará al 911 y podrás avisar a tus contactos con tu ubicación.</p>
    </div>

    <h2>Llamar directamente</h2>
    <div class="lista">
      ${item({ href: "tel:911", icono: "shield", color: "azu", titulo: "Seguridad", sub: "Robo en curso, agresión, persona en peligro" })}
      ${item({ href: "tel:911", icono: "pulse", color: "sos", titulo: "Emergencia médica", sub: "Accidente, herida grave, dificultad para respirar" })}
      ${item({ href: "tel:911", icono: "flame", color: "nar", titulo: "Bomberos", sub: "Incendio, fuga de gas, inundación" })}
    </div>
    <p class="t3">En México, el 911 atiende policía, ambulancia y bomberos con una sola llamada gratuita.</p>
    <div class="lista">${item({ href: "#/boton-encendido", icono: "sparkles", color: "p", titulo: "Pide ayuda con el botón de encendido", sub: "Actívalo en tu celular aunque la pantalla esté bloqueada" })}</div>

    <h2>Avisar a alguien</h2>
    <div class="card">
      ${selectorContacto("em-c")}
      ${contactos().length ? `<button class="btn bloque" style="margin-top:10px" id="em-avisar">${icon("send", "s")}Enviar mi ubicación por WhatsApp</button>` : ""}
      <button class="btn sec bloque" style="margin-top:10px" id="em-comp">${icon("share", "s")}Compartir ubicación con otra persona</button>
    </div>

    <h2>Otras líneas de ayuda</h2>
    <div class="lista">${DATA.lineas.filter(l => l.id !== "911").map(l => item({ href: telLink(l.tel), icono: l.icono, color: { morado: "mor", azul: "azu", gris: "gri" }[l.color] || "p", titulo: `${l.nombre} · ${l.numero}`, sub: l.desc })).join("")}</div>
  </div>`;
V["emergencia"].despues = () => {
  activarBotonSOS(document.getElementById("sos-em"));
  const b = document.getElementById("em-avisar");
  if (b) b.onclick = () => { const c = contactos()[document.getElementById("em-c").value]; enviarUbicacion({ contacto: c, mensaje: `🆘 ${c.nombre}, estoy en una EMERGENCIA y necesito ayuda. Por favor llámame o llama al 911.` }); };
  document.getElementById("em-comp").onclick = () => enviarUbicacion({ mensaje: "🆘 Estoy en una emergencia y necesito ayuda." });
};

// ---------------- SOS activado ----------------
const sos = { tipo: "seguridad", n: 3, timer: 0, ubic: null, fase: "cuenta" };
const TIPOS_SOS = { seguridad: { n: "Seguridad", i: "shield" }, medica: { n: "Médica", i: "pulse" }, incendio: { n: "Incendio", i: "flame" } };
V["sos"] = () => {
  if (sos.fase === "cuenta") return `<div class="pantalla-sos">
    <span class="chip" style="background:rgba(255,255,255,.2);color:#fff">${icon("siren", "s")} ALERTA DE EMERGENCIA</span>
    <h1>${T("seLlamara")}</h1>
    <div class="cuenta" id="sos-n">${sos.n}</div>
    <p style="opacity:.9;margin-bottom:12px">¿Qué tipo de emergencia es?</p>
    <div class="tipos-sos">${Object.entries(TIPOS_SOS).map(([k, t]) => `<button class="tipo-sos ${sos.tipo === k ? "on" : ""}" data-tipo="${k}">${icon(t.i)}${t.n}</button>`).join("")}</div>
    <div class="ubic-sos" id="sos-ubic">${icon("locate", "s")}Obteniendo tu ubicación…</div>
    <div style="height:22px"></div>
    <button class="btn blanco bloque" id="sos-cancelar" style="max-width:420px;height:58px;font-size:1.1rem">${icon("x")}${T("cancelar")}</button>
    <button class="btn fantasma" id="sos-ya" style="color:#fff;margin-top:8px">Llamar ahora</button>
  </div>`;
  const c = contactos();
  return `<div class="pantalla-sos" style="justify-content:flex-start">
    <span class="tile l" style="background:rgba(255,255,255,.2);color:#fff;margin-top:20px">${icon("phone", "l")}</span>
    <h1>Alerta activada</h1>
    <p style="opacity:.9;max-width:340px">Tu teléfono abrirá la llamada al 911. Por seguridad, el celular te pide confirmar: toca <b>Llamar</b>. Si no se abrió, usa el botón de abajo.</p>
    <div class="ubic-sos">${icon("mappin", "s")}${sos.ubic ? `${sos.ubic.lat.toFixed(5)}, ${sos.ubic.lng.toFixed(5)}${sos.ubic.prec ? ` · ±${sos.ubic.prec} m` : ""}` : "Ubicación no disponible"}</div>
    <div style="width:100%;max-width:420px;margin-top:22px;display:grid;gap:10px">
      <a class="btn blanco bloque" href="tel:911" style="height:64px;font-size:1.2rem;animation:latido 1s infinite">${icon("phone")}Llamar al 911</a>
      ${c.map((x, i) => `<button class="btn bloque" style="background:rgba(255,255,255,.16);box-shadow:none;color:#fff" data-avisar="${i}">${icon("send", "s")}Avisar a ${esc(x.nombre)}</button>`).join("") || `<a class="btn bloque" href="#/perfil" style="background:rgba(255,255,255,.16);box-shadow:none;color:#fff">${icon("plus", "s")}Agregar contacto de confianza</a>`}
      <button class="btn bloque" style="background:rgba(255,255,255,.16);box-shadow:none;color:#fff" id="sos-comp">${icon("share", "s")}Compartir mi ubicación</button>
      <button class="btn fantasma bloque" style="color:#fff" id="sos-fin">${icon("check", "s")}Estoy a salvo · terminar</button>
    </div>
  </div>`;
};
V["sos"].despues = () => {
  clearInterval(sos.timer);
  if (sos.fase === "cuenta") {
    if (!sos.ubic) ubicacion().then(u => { sos.ubic = u; const el = document.getElementById("sos-ubic"); if (el) el.innerHTML = icon("mappin", "s") + (u ? `Ubicación lista${u.prec ? ` · precisión ±${u.prec} m` : ""}` : "No se pudo obtener la ubicación"); });
    if (ACCESIBLE.activo()) ACCESIBLE.hablar(`Alerta de emergencia. Se llamará al 911 en ${sos.n} segundos. Toca cancelar si fue un error.`);
    const llamar = () => { clearInterval(sos.timer); sos.fase = "activa"; if (navigator.vibrate) navigator.vibrate([400, 200, 400]); render(); location.href = "tel:911"; };
    sos.timer = setInterval(() => {
      sos.n--; const el = document.getElementById("sos-n");
      if (sos.n <= 0) return llamar();
      if (el) el.textContent = sos.n; if (navigator.vibrate) navigator.vibrate(80);
    }, 1000);
    $app.querySelectorAll("[data-tipo]").forEach(b => b.onclick = () => { sos.tipo = b.dataset.tipo; $app.querySelectorAll("[data-tipo]").forEach(x => x.classList.toggle("on", x === b)); });
    document.getElementById("sos-cancelar").onclick = () => { clearInterval(sos.timer); reiniciarSOS(); toast("Alerta cancelada"); location.replace("#/"); };
    document.getElementById("sos-ya").onclick = llamar;
    return;
  }
  const msg = n => `🆘 ${n}, tengo una emergencia (${TIPOS_SOS[sos.tipo].n.toLowerCase()}) y ya llamé al 911. Por favor llámame o ven.` + (sos.ubic ? `\n\n📍 Mi ubicación: ${mapsLink(sos.ubic)}` : "");
  $app.querySelectorAll("[data-avisar]").forEach(b => b.onclick = () => { const c = contactos()[b.dataset.avisar]; location.href = waLink(c.tel, msg(c.nombre)); });
  document.getElementById("sos-comp").onclick = () => enviarUbicacion({ mensaje: `🆘 Tengo una emergencia (${TIPOS_SOS[sos.tipo].n.toLowerCase()}).` });
  document.getElementById("sos-fin").onclick = () => { reiniciarSOS(); toast("Qué bueno que estás a salvo"); location.replace("#/"); };
};
function reiniciarSOS() { Object.assign(sos, { n: 3, fase: "cuenta", ubic: null, tipo: "seguridad" }); }

// ---------------- Estoy en riesgo ----------------
V["riesgo"] = () => `
  ${appbar("Estoy en riesgo")}
  <div class="intro"><p>“No sé si esto ya es una emergencia, pero no me siento segura/o.” <b style="color:var(--tinta)">Está bien pedir ayuda antes de que sea grave.</b></p></div>
  <div class="cont">
    <div class="lista">
      ${item({ href: "#/acompaname", icono: "footprints", color: "p", titulo: "Acompáñame", sub: "Voy a algún lugar y quiero que alguien sepa mi ruta" })}
      ${item({ icono: "send", color: "nar", titulo: "Avisar a mi contacto de confianza", sub: "Le mando mi ubicación por WhatsApp", attrs: 'id="r-avisar"' })}
      ${item({ href: "#/mapa", icono: "alert", color: "azu", titulo: "Ver zonas de peligro", sub: "Colonias con más delitos en Cuernavaca" })}
      ${item({ href: "tel:911", icono: "phone", color: "sos", titulo: "Llamar al 911", sub: "Si el riesgo aumenta, no esperes" })}
      ${item({ href: "#/apoyo", icono: "heart", color: "mor", titulo: "Opciones de apoyo", sub: "Hablar con alguien, orientación, atención por violencia" })}
    </div>
  </div>`;
V["riesgo"].despues = () => {
  document.getElementById("r-avisar").onclick = () => {
    const cs = contactos();
    if (!cs.length) { toast("Primero agrega un contacto de confianza"); location.hash = "#/perfil"; return; }
    enviarUbicacion({ contacto: cs[0], mensaje: `⚠️ ${cs[0].nombre}, no me siento segura/o. ¿Puedes estar al pendiente de mí?` });
  };
};

// ---------------- Acompáñame ----------------
let timerAc = 0;
V["acompaname"] = () => {
  const a = store.get("acompaname", null);
  if (!a) return `
    ${appbar("Acompáñame", "#/riesgo")}
    <div class="intro"><p>Tu contacto recibe tu ruta y tu ubicación. Si no confirmas que llegaste, la app te pregunta si estás bien.</p></div>
    <div class="cont"><div class="card">
      <label class="et" for="ac-c" style="margin-top:0">¿Quién te acompaña a distancia?</label>
      ${selectorContacto("ac-c")}
      <label class="et" for="ac-d">¿A dónde vas?</label>
      <input id="ac-d" placeholder="Ej. De la universidad a mi casa">
      <label class="et">¿Cuánto tardas?</label>
      <div class="chips" id="ac-min" style="padding-bottom:0">${[15, 30, 45, 60, 90].map(m => `<button class="chip-sel ${m === 30 ? "on" : ""}" data-min="${m}">${m < 60 ? m + " min" : m / 60 + " h"}</button>`).join("")}</div>
      <button class="btn bloque" style="margin-top:18px" id="ac-ini" ${contactos().length ? "" : "disabled"}>${icon("navigation", "s")}Iniciar trayecto</button>
    </div>
    ${aviso("info", "info", `Para que te vean <b>en tiempo real</b>: en el chat de WhatsApp toca <b>Adjuntar → Ubicación → Compartir ubicación en tiempo real</b>.`)}
    ${aviso("p", "lock", "La app no guarda tu recorrido; solo recuerda la hora de llegada en tu celular.")}
    </div>`;
  const resta = a.fin - Date.now();
  if (resta > 0) return `
    ${appbar("Trayecto en curso")}
    <div class="cont">
      <div class="reloj"><div class="anillo" id="ac-anillo"><div><div class="t" id="ac-t">--:--</div><div class="t3">Llegada ${hora(a.fin)}</div></div></div></div>
      <div class="card fila"><span class="tile c-p">${icon("user")}</span><div class="cuerpo"><h3>${esc(a.contacto.nombre)} está al pendiente</h3><p>${esc(a.destino || "Trayecto")}</p></div></div>
      <button class="btn ver bloque" id="ac-ok" style="height:56px">${icon("check")}Ya llegué bien</button>
      <div class="btns"><button class="btn sec" id="ac-mas">+10 minutos</button><button class="btn sos" id="ac-ayuda">Necesito ayuda</button></div>
      <p class="t3" style="text-align:center;margin-top:14px">Mantén la app abierta. Si sales, al volver verás el tiempo actualizado.</p>
    </div>`;
  return `
    ${appbar("¿Llegaste a salvo?")}
    <div class="cont" style="text-align:center;padding-top:20px">
      <span class="tile l c-nar" style="margin:0 auto">${icon("clock", "l")}</span>
      <h1 style="margin-top:16px">¿Llegaste a salvo?</h1>
      <p class="t2">El tiempo estimado de tu trayecto terminó.</p>
      <button class="btn ver bloque" id="ac-ok" style="height:58px;margin-top:12px">${icon("check")}Sí, ya llegué</button>
      <div class="btns"><button class="btn sec" id="ac-mas">Aún no, +10 min</button><button class="btn sos" id="ac-ayuda">No, necesito ayuda</button></div>
    </div>`;
};
V["acompaname"].despues = () => {
  clearInterval(timerAc);
  const a = store.get("acompaname", null);
  if (!a) {
    let min = 30;
    $app.querySelectorAll("[data-min]").forEach(b => b.onclick = () => { min = +b.dataset.min; $app.querySelectorAll("[data-min]").forEach(x => x.classList.toggle("on", x === b)); });
    const ini = document.getElementById("ac-ini");
    if (ini) ini.onclick = () => {
      const c = contactos()[document.getElementById("ac-c").value], destino = document.getElementById("ac-d").value.trim();
      const inicio = Date.now(), fin = inicio + min * 60000;
      store.set("acompaname", { contacto: c, destino, inicio, fin });
      enviarUbicacion({ contacto: c, mensaje: `🚶 Hola ${c.nombre}, voy en camino${destino ? ": " + destino : ""}. Llego aprox. a las ${hora(fin)}. Si no te escribo, márcame por favor.` });
      render();
    };
    return;
  }
  const t = document.getElementById("ac-t");
  if (t) {
    const total = a.fin - (a.inicio || a.fin - 1800000), anillo = document.getElementById("ac-anillo");
    const tick = () => {
      const r = a.fin - Date.now();
      if (r <= 0) { clearInterval(timerAc); if (navigator.vibrate) navigator.vibrate([300, 150, 300]); render(); return; }
      t.textContent = `${String(Math.floor(r / 60000)).padStart(2, "0")}:${String(Math.floor(r / 1000) % 60).padStart(2, "0")}`;
      anillo.style.setProperty("--v", Math.max(0, r / total));
    };
    tick(); timerAc = setInterval(tick, 1000);
  }
  document.getElementById("ac-ok").onclick = () => {
    store.del("acompaname");
    if (confirm(`¿Avisarle a ${a.contacto.nombre} que llegaste bien?`)) location.href = waLink(a.contacto.tel, "✅ Ya llegué bien. ¡Gracias por estar al pendiente!");
    else { toast("Trayecto terminado"); location.hash = "#/"; }
  };
  document.getElementById("ac-mas").onclick = () => { a.fin = Math.max(a.fin, Date.now()) + 600000; store.set("acompaname", a); toast("Se agregaron 10 minutos"); render(); };
  document.getElementById("ac-ayuda").onclick = () => enviarUbicacion({ contacto: a.contacto, mensaje: `🆘 ${a.contacto.nombre}, NO llegué y necesito ayuda. Por favor llámame o llama al 911.` });
};

// ---------------- Reportar ----------------
const rep = { cat: null, ubic: null, foto: null, mini: null, marcador: null };
V["reportar"] = () => {
  Object.assign(rep, { cat: null, ubic: null, foto: null });
  const p = perfil();
  return `
  ${appbar("Nuevo reporte")}
  <div class="cont">
    <form id="f-rep">
      <label class="et">1. ¿Dónde?</label>
      <div id="mini" class="mini-mapa"></div>
      <p class="t3" id="rp-ubtxt" style="margin-top:6px">${icon("locate", "s")} Buscando tu ubicación… puedes mover el pin.</p>
      ${campoColonia("rp-col", p.colonia)}
      <div style="margin-top:8px">${campoReferencia("rp-ref")}</div>

      <label class="et" for="rp-desc">2. Describe la situación</label>
      <textarea id="rp-desc" required placeholder="Ej. La calle permanece sin iluminación durante la noche."></textarea>
      <p class="t3">No escribas nombres ni datos personales de otras personas.</p>

      <label class="et">3. Fotografía <span class="t3">(opcional)</span></label>
      <label class="foto-drop" for="rp-foto">${icon("camera")}<span id="rp-ftxt">Agregar foto</span></label>
      <input id="rp-foto" type="file" accept="image/*" capture="environment" hidden>
      <img id="rp-prev" alt="" style="display:none;width:100%;border-radius:14px;margin-top:8px">

      <div class="card fila" style="margin-top:16px"><div class="cuerpo"><h3>Enviar de forma anónima</h3><p>Tu nombre no se incluye en el reporte</p></div><label class="switch"><input type="checkbox" id="rp-anon" ${prefs().anonimo !== false ? "checked" : ""}><span></span></label></div>
      <button class="btn bloque" type="submit" style="margin-top:6px">${icon("send", "s")}Enviar reporte</button>
    </form>
    <p class="t3" style="margin-top:12px">Un <b>reporte ciudadano</b> no es un <b>delito confirmado</b>. Así evitamos difundir información incorrecta o estigmatizar zonas.</p>
  </div>`;
};
V["reportar"].despues = async () => {
  cargarCalles();
  document.getElementById("rp-col").addEventListener("change", async e => {
    await cargarCalles();
    const c = coordColonia(e.target.value);
    if (c && rep.mini) { rep.mini.setView([c.lat, c.lng], 16); rep.marcador.setLatLng([c.lat, c.lng]); rep.ubic = { lat: c.lat, lng: c.lng }; const t = document.getElementById("rp-ubtxt"); if (t) t.innerHTML = `${icon("mappin", "s")} Centro de ${esc(e.target.value)} · mueve el pin al lugar exacto`; }
  });
  $app.querySelectorAll("[data-cat]").forEach(b => b.onclick = () => { rep.cat = b.dataset.cat; $app.querySelectorAll("[data-cat]").forEach(x => x.classList.toggle("on", x === b)); });
  const txt = document.getElementById("rp-ubtxt");
  const ponerTxt = () => { if (rep.ubic) txt.innerHTML = `${icon("mappin", "s")} ${rep.ubic.lat.toFixed(5)}, ${rep.ubic.lng.toFixed(5)} · mueve el pin si hace falta`; };
  if (typeof L !== "undefined") {
    const c = DATA.centroMapa;
    rep.mini = L.map("mini", { zoomControl: false, attributionControl: false }).setView([c.lat, c.lng], 15);
    capaBase().addTo(rep.mini);
    rep.marcador = L.marker([c.lat, c.lng], { draggable: true, icon: pinIcon("#2f5bff", "mappin") }).addTo(rep.mini);
    rep.marcador.on("dragend", () => { const ll = rep.marcador.getLatLng(); rep.ubic = { lat: ll.lat, lng: ll.lng }; ponerTxt(); });
    rep.mini.on("click", e => { rep.marcador.setLatLng(e.latlng); rep.ubic = { lat: e.latlng.lat, lng: e.latlng.lng }; ponerTxt(); });
    setTimeout(() => rep.mini && rep.mini.invalidateSize(), 120);
  } else document.getElementById("mini").style.display = "none";
  ubicacion().then(u => {
    if (!document.getElementById("rp-ubtxt")) return;
    if (u) { rep.ubic = u; if (rep.mini) { rep.mini.setView([u.lat, u.lng], 17); rep.marcador.setLatLng([u.lat, u.lng]); } ponerTxt(); }
    else txt.textContent = "No se pudo obtener tu ubicación. Toca el mapa para marcar el lugar.";
  });
  document.getElementById("rp-foto").onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 640 / Math.max(img.width, img.height)), cv = document.createElement("canvas");
      cv.width = img.width * k; cv.height = img.height * k; cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      rep.foto = cv.toDataURL("image/jpeg", .65);
      const pv = document.getElementById("rp-prev"); pv.src = rep.foto; pv.style.display = "block";
      document.getElementById("rp-ftxt").textContent = "Cambiar foto"; URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(f);
  };
  document.getElementById("f-rep").onsubmit = async e => {
    e.preventDefault();
    const btnEnv = e.target.querySelector('button[type="submit"]'); if (btnEnv) { btnEnv.disabled = true; btnEnv.textContent = "Enviando…"; }
    rep.cat = rep.cat || "ciudadano";
    const rs = store.get("reportes", []);
    const folio = `CA-${new Date().getFullYear()}-${String(Math.floor(10000 + Math.random() * 90000))}`;
    const r = { folio, fecha: Date.now(), cat: rep.cat, colonia: document.getElementById("rp-col").value.trim(), referencia: document.getElementById("rp-ref").value.trim(),
      descripcion: document.getElementById("rp-desc").value.trim(), ubic: rep.ubic, foto: rep.foto, anonimo: document.getElementById("rp-anon").checked, estado: 0, historial: [Date.now()] };
    let nube = false;
    try { const id = await Promise.race([DB.guardar(r, perfil()), new Promise((_, no) => setTimeout(() => no(new Error("tiempo")), 12000))]); if (id) { r.id = id; nube = true; } } catch (err) { console.warn("Reporte solo local", err); }
    rs.unshift(r);
    if (!store.set("reportes", rs)) { r.foto = null; store.set("reportes", rs); }
    limpiarMini();
    $app.innerHTML = `${appbar("Reporte enviado")}
      <div class="cont" style="text-align:center;padding-top:24px">
        <span class="tile l c-ver" style="margin:0 auto;width:84px;height:84px;border-radius:50%">${icon("check", "l")}</span>
        <h1 style="margin-top:18px">¡Reporte recibido!</h1>
        <p class="t2">Gracias por cuidar tu comunidad. ${nube ? "Podrás ver aquí cuando cambie su estado." : "Se guardó en tu celular; no se pudo enviar ahora (revisa tu internet o tu sesión)."}</p>
        <div class="card" style="text-align:left;margin-top:18px">
          <div class="fila"><span class="tile c-azu">${icon(catDe(r.cat).icono)}</span><div class="cuerpo"><h3>${esc(catDe(r.cat).nombre)}</h3><p>Folio <b>${folio}</b> · ${esc(r.colonia)}</p></div></div>
          ${pasos(0)}
          <div class="sep"></div><p class="t3" style="margin:0">Se canalizará a: <b>${DATA.areasCanalizacion[r.cat]}</b></p>
        </div>
        <div class="btns"><a class="btn" href="#/mis-reportes">Ver mis reportes</a><a class="btn sec" href="#/">Inicio</a></div>
      </div>`;
    $app.querySelector("[data-salir]").onclick = salidaRapida;
  };
};
function limpiarMini() { if (rep.mini) { rep.mini.remove(); rep.mini = null; } }

// ---------------- Mis reportes ----------------
V["mis-reportes"] = () => {
  const rs = store.get("reportes", []);
  return `${appbar("Mis reportes")}
  <div class="cont">
    ${!rs.length ? `<div class="vacio"><span class="tile l c-gri">${icon("file", "l")}</span><h3>Aún no tienes reportes</h3><p>Cuando reportes algo, aquí verás su avance.</p><a class="btn" href="#/reportar">${icon("plus", "s")}Nuevo reporte</a></div>`
      : `<a class="btn bloque" href="#/reportar" style="margin-bottom:14px">${icon("plus", "s")}Nuevo reporte</a>`}
    ${rs.map((r, i) => `<div class="card">
      <div class="fila"><span class="tile c-azu">${icon(catDe(r.cat).icono)}</span>
        <div class="cuerpo"><h3>${esc(catDe(r.cat).nombre)}</h3><p>${esc(r.folio)} · ${fecha(r.fecha)}</p></div>
        <span class="chip ${r.estado === 3 ? "ver" : ""}">${DATA.estadosReporte[r.estado]}</span></div>
      ${pasos(r.estado)}
      <p class="t2" style="font-size:.88rem;margin-top:10px">${icon("mappin", "s")} ${esc(r.colonia)}${r.referencia ? " · " + esc(r.referencia) : ""}</p>
      <p style="font-size:.92rem">${esc(r.descripcion)}</p>
      ${r.foto ? `<img src="${r.foto}" alt="Foto del reporte" style="width:100%;border-radius:14px;margin-bottom:10px">` : ""}
      ${r.estado >= 2 ? aviso(r.estado === 3 ? "ver" : "info", r.estado === 3 ? "check" : "send", r.estado === 3 ? `<b>Tu reporte fue atendido.</b> ¡Gracias por participar!` : `Canalizado a <b>${DATA.areasCanalizacion[r.cat]}</b>`) : ""}
      <div class="btns" style="margin-top:4px">
        <button class="btn fantasma chico" data-del="${i}">${icon("trash", "s")}Eliminar</button>
      </div></div>`).join("")}
  </div>`;
};
let sincronizado = 0;
V["mis-reportes"].despues = async () => {
  $app.querySelectorAll("[data-del]").forEach(b => b.onclick = async () => {
    if (!confirm("¿Eliminar este reporte?")) return;
    const rs = store.get("reportes", []), [r] = rs.splice(b.dataset.del, 1);
    store.set("reportes", rs);
    if (r?.id) { try { await DB.borrar(r.id); } catch {} }
    render();
  });
  if (Date.now() - sincronizado < 3000) return; // evita volver a pedir al re-dibujar
  try {
    const nube = await DB.mios(); if (!nube) return;
    sincronizado = Date.now();
    const locales = store.get("reportes", []).filter(r => !r.id); // los que no se pudieron enviar
    const juntos = [...nube.map(n => ({ ...n, foto: n.foto || null })), ...locales].sort((a, b) => b.fecha - a.fecha);
    const antes = JSON.stringify(store.get("reportes", []).map(r => [r.id, r.estado]));
    if (!store.set("reportes", juntos)) store.set("reportes", juntos.map(r => ({ ...r, foto: null })));
    if (antes !== JSON.stringify(juntos.map(r => [r.id, r.estado])) && location.hash.startsWith("#/mis-reportes")) render();
  } catch (err) { console.warn("No se pudo sincronizar", err); }
};

// ---------------- Panel de administración ----------------
const adm = { filtro: "todos", colonia: "", lista: null };
V["admin"] = () => {
  if (!DB.esAdmin()) return `${appbar("Administración", "#/perfil")}<div class="cont">${aviso("sos", "lock", "Esta sección es solo para administradores.")}</div>`;
  return `${appbar("Panel de administración", "#/perfil")}
  <div class="cont">
    <div id="adm-res" class="grid2" style="margin-bottom:12px"></div>
    <div class="chips">${[["todos", "Todos"], ...DATA.estadosReporte.map((e, i) => [String(i), e])].map(([k, n]) => `<button class="chip-sel ${adm.filtro === k ? "on" : ""}" data-af="${k}">${n}</button>`).join("")}</div>
    <input id="adm-col" placeholder="Filtrar por colonia…" value="${esc(adm.colonia)}" style="margin-bottom:12px">
    <div id="adm-lista"><div class="cargando"><span class="spinner"></span>Cargando reportes…</div></div>
  </div>`;
};
function pintarAdmin() {
  const el = document.getElementById("adm-lista"); if (!el || !adm.lista) return;
  const L = adm.lista, col = sinAcentos(adm.colonia.trim());
  document.getElementById("adm-res").innerHTML = [["Reportes", L.length, "file", "c-azu"], ["Sin atender", L.filter(r => r.estado < 3).length, "clock", "c-nar"], ["Atendidos", L.filter(r => r.estado === 3).length, "check", "c-ver"],
    ["Colonia con más", (() => { const c = {}; L.forEach(r => { if (r.colonia) c[r.colonia] = (c[r.colonia] || 0) + 1; }); const t = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; return t ? `${esc(t[0])} (${t[1]})` : "—"; })(), "mappin", "c-mor"]]
    .map(([t, v, i, c]) => `<div class="accion" style="min-height:0;gap:8px"><span class="tile ${c}">${icon(i)}</span><div><h3 style="font-size:1.05rem">${v}</h3><p>${t}</p></div></div>`).join("");
  const ls = L.filter(r => (adm.filtro === "todos" || String(r.estado) === adm.filtro) && (!col || sinAcentos(r.colonia || "").includes(col)));
  el.innerHTML = ls.map(r => `<div class="card">
    <div class="fila"><span class="tile c-azu">${icon(catDe(r.cat).icono)}</span><div class="cuerpo"><h3>${esc(r.folio || "Sin folio")}</h3><p>${fecha(r.fecha)} · ${r.anonimo ? "Anónimo" : esc([r.autor?.nombre, r.autor?.correo].filter(Boolean).join(" · ") || "Sin nombre")}</p></div>
      <span class="chip ${r.estado === 3 ? "ver" : ""}">${DATA.estadosReporte[r.estado]}</span></div>
    <p class="t2" style="font-size:.88rem;margin-top:10px">${icon("mappin", "s")} ${esc(r.colonia || "Sin colonia")}${r.referencia ? " · " + esc(r.referencia) : ""}</p>
    <p style="font-size:.95rem">${esc(r.descripcion)}</p>
    ${r.foto ? `<img src="${r.foto}" alt="Foto del reporte" style="width:100%;border-radius:14px;margin-bottom:10px">` : ""}
    ${r.ubic ? `<a class="btn sec chico" target="_blank" rel="noopener" href="${mapsLink(r.ubic)}" style="margin-bottom:10px">${icon("map", "s")}Ver en el mapa</a>` : ""}
    <p class="t3" style="margin:6px 0">Cambiar estado:</p>
    <div class="chips" style="padding-bottom:0">${DATA.estadosReporte.map((e, i) => `<button class="chip-sel ${r.estado === i ? "on" : ""}" data-est="${i}" data-id="${r.id}">${e}</button>`).join("")}</div>
  </div>`).join("") || `<div class="vacio">No hay reportes con ese filtro.</div>`;
  el.querySelectorAll("[data-est]").forEach(b => b.onclick = async () => {
    const r = adm.lista.find(x => x.id === b.dataset.id), est = +b.dataset.est; if (!r || r.estado === est) return;
    b.disabled = true;
    try { await DB.cambiarEstado(r.id, est, r.historial || []); r.estado = est; toast("Estado actualizado: " + DATA.estadosReporte[est]); pintarAdmin(); }
    catch (err) { toast("No se pudo actualizar. Revisa las reglas de Firestore."); b.disabled = false; }
  });
}
V["admin"].despues = async () => {
  if (!DB.esAdmin()) { if (await DB.verificarAdmin()) render(); return; }
  $app.querySelectorAll("[data-af]").forEach(b => b.onclick = () => { adm.filtro = b.dataset.af; $app.querySelectorAll("[data-af]").forEach(x => x.classList.toggle("on", x === b)); pintarAdmin(); });
  document.getElementById("adm-col").oninput = e => { adm.colonia = e.target.value; pintarAdmin(); };
  try { adm.lista = await DB.todos(); pintarAdmin(); }
  catch (err) { const el = document.getElementById("adm-lista"); if (el) el.innerHTML = aviso("sos", "alert", "No se pudieron cargar los reportes. Revisa que Firestore esté creado y que las reglas permitan tu correo de administrador."); }
};

// ---------------- Mapa (lugares reales) ----------------
let mapa = null, capaLugares = null;
const mapaEstado = { filtro: "todos", lugares: [], yo: null };
const Z = () => DATA.zonasRiesgo;
const nivelZona = n => n >= 20 ? { t: "Muy alta", c: "#dc2626" } : n >= 12 ? { t: "Alta", c: "#ea580c" } : { t: "Media", c: "#d97706" };
const radioZona = n => 350 + n * 12; // metros
function zonaDe(p) {
  return Z().colonias.map(z => ({ ...z, d: distKm(p, z) * 1000 })).filter(z => z.d <= radioZona(z.delitos)).sort((a, b) => b.delitos - a.delitos)[0];
}
function pintarZonas() {
  if (!mapa) return;
  Z().colonias.forEach(z => {
    const n = nivelZona(z.delitos);
    L.circle([z.lat, z.lng], { radius: radioZona(z.delitos), color: n.c, weight: 2, fillColor: n.c, fillOpacity: .22 }).addTo(mapa)
      .bindPopup(`<b>⚠ Zona de peligro: ${esc(z.nombre)}</b><br>${z.delitos} delitos en ${Z().periodo}<br>Incidencia: ${n.t}<br><a href="#" data-ver-zona="${Z().colonias.indexOf(z)}">Ver tipos de delito</a>`);
  });
}
const CONSEJOS_DELITO = [
  ["motocicleta", "Usa candado o cadena y estaciona tu moto en lugares vigilados e iluminados."],
  ["negocio", "Si tienes un negocio: evita acumular efectivo y ten a la mano el número de la policía de tu colonia."],
  ["transeúnte", "No camines viendo el celular ni lo exhibas; prefiere calles con gente y luz."],
  ["vehículo", "No dejes objetos a la vista dentro del auto y estaciónate en lugares iluminados."],
  ["casa habitación", "Cierra con llave aunque salgas poco tiempo y conoce a tus vecinos."],
];
function detalleZona(z) {
  const T2 = Z().tipos, max = T2.lista[0][1];
  return `<div class="zona-det">
    <p style="margin:2px 0 10px"><b>${z.delitos} delitos</b> en ${Z().periodo} · Incidencia ${nivelZona(z.delitos).t.toLowerCase()}${z.aprox ? " · ubicación aproximada" : ""}</p>
    ${z.tambien?.length ? `<p class="t2" style="font-size:.88rem">${icon("alert", "s")} También estuvo entre las colonias con más delitos en <b>${z.tambien.join("</b> y <b>")}</b>.</p>` : ""}
    ${z.nota ? `<p class="t2" style="font-size:.88rem">${icon("info", "s")} ${esc(z.nota)}.</p>` : ""}
    <p style="margin:12px 0 4px"><b>Delitos más comunes en Cuernavaca</b> <span class="t3">(${T2.periodo})</span></p>
    ${T2.lista.map(([t, n]) => `<div class="barra" style="margin:8px 0"><div class="f" style="font-size:.82rem;font-weight:500"><span>${t}</span><span>${n}</span></div><div class="pista" style="height:7px"><div style="width:${n / max * 100}%;background:var(--tinta-2)"></div></div></div>`).join("")}
    <p class="t3" style="margin:8px 0">${T2.nota} El informe por colonia no separa el tipo de delito; estos son los del municipio.</p>
    <p style="margin:12px 0 4px"><b>Cómo prevenirlos</b></p>
    <ul style="margin:0;padding-left:20px;font-size:.88rem">${CONSEJOS_DELITO.map(([, c]) => `<li style="margin:4px 0">${c}</li>`).join("")}</ul>
  </div>`;
}
function listaZonas() {
  const max = Z().colonias[0].delitos;
  return `<div class="card" id="zonas-lista">
    <div class="fila"><span class="tile c-sos">${icon("alert")}</span><div class="cuerpo"><h3>Colonias con más delitos</h3><p>Cuernavaca · ${Z().periodo} · toca una colonia para ver más</p></div></div>
    ${Z().colonias.map((z, i) => { const n = nivelZona(z.delitos); return `<button class="zona-fila" data-zona="${i}" aria-expanded="false"><div class="barra"><div class="f"><span>${i + 1}. ${esc(z.nombre)}</span><span>${z.delitos} <span class="zona-flecha">${icon("right", "s")}</span></span></div><div class="pista"><div style="width:${z.delitos / max * 100}%;background:${n.c}"></div></div></div></button><div class="zona-cont" id="zona-${i}" hidden></div>`; }).join("")}
  </div>
  ${aviso("info", "info", "Una zona marcada no significa que todas sus calles sean peligrosas: indica dónde se registraron más delitos. Toma precauciones y usa <b>Acompáñame</b> si vas por ahí.")}`;
}
// Enlace "Ver tipos de delito" dentro de las ventanitas del mapa (un solo listener global)
document.addEventListener("click", e => { const a = e.target.closest("[data-ver-zona]"); if (!a) return; e.preventDefault(); mapa && mapa.closePopup(); const i = +a.dataset.verZona; const c = document.getElementById("zona-" + i); if (c && c.hidden) abrirZona(i, true); else document.querySelector(`[data-zona="${i}"]`)?.scrollIntoView({ behavior: "smooth" }); });
function abrirZona(i, desplazar) {
  const c = document.getElementById("zona-" + i), b = document.querySelector(`[data-zona="${i}"]`);
  if (!c || !b) return;
  const abrir = c.hidden;
  if (abrir && !c.innerHTML) c.innerHTML = detalleZona(Z().colonias[i]);
  c.hidden = !abrir; b.setAttribute("aria-expanded", abrir); b.classList.toggle("abierta", abrir);
  if (abrir && desplazar) b.scrollIntoView({ behavior: "smooth", block: "start" });
}
function capaBase() {
  return L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  });
}
function pinIcon(color, ico) {
  return L.divIcon({ className: "", html: `<div class="pin" style="background:${color}">${icon(ico)}</div>`, iconSize: [34, 34], iconAnchor: [17, 34], popupAnchor: [0, -32] });
}
V["mapa"] = () => `
  <header class="appbar"><div class="titulo" style="padding-left:6px">Zonas de peligro</div><button class="salir" data-salir>${icon("logout", "s")}Salir</button></header>
  <div class="cont" style="margin-bottom:8px"><div class="leyenda" style="display:flex;flex-wrap:wrap;gap:12px;font-size:.8rem;color:var(--tinta-2)">
    <span><i style="display:inline-block;width:11px;height:11px;border-radius:50%;background:#dc2626;margin-right:4px"></i>Muy alta</span>
    <span><i style="display:inline-block;width:11px;height:11px;border-radius:50%;background:#ea580c;margin-right:4px"></i>Alta</span>
    <span><i style="display:inline-block;width:11px;height:11px;border-radius:50%;background:#d97706;margin-right:4px"></i>Media</span></div></div>
  <div class="mapa-wrap"><div id="mapa"></div><button class="mapa-btn" id="mp-yo" aria-label="Centrar en mi ubicación">${icon("locate")}</button></div>
  <div class="cont"><div id="mp-estado" style="margin-top:12px"></div>${listaZonas()}</div>`;
V["mapa"].despues = async () => {
  const c = DATA.centroMapa;
  if (typeof L !== "undefined") {
    mapa = L.map("mapa", { zoomControl: false }).setView([c.lat, c.lng], 13);
    capaBase().addTo(mapa);
    pintarZonas();
    setTimeout(() => mapa && mapa.invalidateSize(), 120);
  } else document.getElementById("mapa").innerHTML = `<div style="padding:16px">${aviso("nar", "wifi", "El mapa necesita internet para cargar. Abajo está la lista de zonas.")}</div>`;
  let pinYo = null;
  const ubicar = async () => {
    const u = await ubicacion();
    const est = document.getElementById("mp-estado"); if (!est) return;
    if (!u) { est.innerHTML = ""; return; }
    if (mapa) {
      if (pinYo) pinYo.remove();
      pinYo = L.marker([u.lat, u.lng], { icon: L.divIcon({ className: "", html: '<div class="pin-yo"></div>', iconSize: [20, 20], iconAnchor: [10, 10] }) }).addTo(mapa).bindPopup("Estás aquí");
      mapa.setView([u.lat, u.lng], 14);
    }
    const z = zonaDe(u);
    est.innerHTML = z ? aviso("sos", "alert", `<b>Estás en o cerca de una zona de peligro: ${esc(z.nombre)}</b> (${z.delitos} delitos en ${Z().periodo}). Mantente alerta y considera activar <a href="#/acompaname"><b>Acompáñame</b></a>.`)
      : aviso("ver", "shieldcheck", "No estás dentro de ninguna de las zonas con más delitos.");
  };
  document.getElementById("mp-yo").onclick = ubicar;
  $app.querySelectorAll("[data-zona]").forEach(b => b.onclick = () => abrirZona(+b.dataset.zona));
  ubicar();
};

// ---------------- Prevenir ----------------
V["prevenir"] = () => `
  ${appbar("Prevenir")}
  <div class="intro"><p>Información breve para evitar que una situación se convierta en emergencia.</p></div>
  <div class="cont">
    <a class="card grad fila" href="#/aprende"><span class="tile" style="background:rgba(255,255,255,.18);color:#fff">${icon("sparkles")}</span>
      <div class="cuerpo"><h3>¿Qué harías si…?</h3><p>Pon a prueba lo que sabes en ${DATA.quiz.length} situaciones</p></div>${icon("right")}</a>
    ${DATA.prevencion.map((s, i) => `<details class="card" ${i === 0 ? "open" : ""}>
      <summary><span class="tile c-${{ azul: "azu", morado: "mor", verde: "ver", naranja: "nar", rosa: "ros" }[s.color]}">${icon(s.icono)}</span>${s.titulo}<span class="flecha">${icon("right", "s")}</span></summary>
      <ul>${s.puntos.map(p => `<li>${p}</li>`).join("")}</ul></details>`).join("")}
    ${aviso("p", "heart", `¿Te identificas con algo de esto? <a href="#/apoyo"><b>Busca apoyo aquí</b></a>, es confidencial.`)}
  </div>`;

// ---------------- Aprende ----------------
const quiz = { i: 0, ok: 0, resp: false };
V["aprende"] = () => {
  const n = DATA.quiz.length;
  if (quiz.i >= n) return `${appbar("¿Qué harías si…?", "#/prevenir")}
    <div class="cont" style="text-align:center;padding-top:20px">
      <div class="anillo" style="--v:${quiz.ok / n}"><div><div class="reloj" style="padding:0"><div class="t">${quiz.ok}/${n}</div><div class="t3">correctas</div></div></div></div>
      <h1 style="margin-top:20px">${quiz.ok >= n - 1 ? "¡Excelente!" : quiz.ok >= n / 2 ? "¡Bien hecho!" : "Sigue aprendiendo"}</h1>
      <p class="t2">Lo más importante: tu seguridad primero, pide ayuda y comparte solo información verificada.</p>
      <div class="btns"><button class="btn" id="qz-rep">Repetir</button><a class="btn sec" href="#/prevenir">Ver consejos</a></div></div>`;
  const q = DATA.quiz[quiz.i];
  return `${appbar("¿Qué harías si…?", "#/prevenir")}
    <div class="cont">
      <p class="t3" style="margin:4px 0 0">Situación ${quiz.i + 1} de ${n}</p>
      <div class="progreso"><div style="width:${(quiz.i / n) * 100}%"></div></div>
      <div class="card" style="padding:22px"><span class="chip">${icon("sparkles", "s")}Situación</span><h2 style="margin:12px 0 0;font-size:1.25rem">${q.situacion}</h2></div>
      ${q.opciones.map((o, k) => `<button class="op" data-op="${k}"><span class="letra">${"ABC"[k]}</span>${o}</button>`).join("")}
      <div id="qz-exp"></div>
    </div>`;
};
V["aprende"].despues = () => {
  const rep = document.getElementById("qz-rep");
  if (rep) { rep.onclick = () => { quiz.i = 0; quiz.ok = 0; render(); }; return; }
  quiz.resp = false; const q = DATA.quiz[quiz.i];
  $app.querySelectorAll("[data-op]").forEach(b => b.onclick = () => {
    if (quiz.resp) return; quiz.resp = true;
    const bien = +b.dataset.op === q.correcta; if (bien) quiz.ok++;
    $app.querySelectorAll("[data-op]").forEach(x => { if (+x.dataset.op === q.correcta) x.classList.add("bien"); else if (x === b) x.classList.add("mal"); });
    document.getElementById("qz-exp").innerHTML = aviso(bien ? "ver" : "nar", bien ? "check" : "info", `<b>${bien ? "¡Correcto!" : "Mejor no."}</b> ${q.explicacion}`) +
      `<button class="btn bloque" id="qz-sig">${quiz.i + 1 < DATA.quiz.length ? "Siguiente" : "Ver resultado"}</button>`;
    document.getElementById("qz-sig").onclick = () => { quiz.i++; render(); scrollTo(0, 0); };
  });
};

// ---------------- Necesito apoyo ----------------
function tarjetaInst(s) {
  return `<div class="card">
    <div class="fila" style="align-items:flex-start"><span class="tile c-mor">${icon(s.modalidad === "Teléfono" ? "phone" : "building")}</span>
      <div class="cuerpo"><h3>${esc(s.nombre)}</h3>
        <p>${s.telTexto ? `<b>${s.telTexto}</b> · ` : ""}${esc(s.horario)}</p>
        ${s.direccion ? `<p>${icon("mappin", "s")} ${esc(s.direccion)}</p>` : ""}
        <p style="margin-top:6px">${s.confirmar ? `<span class="chip nar">Confirmar datos</span>` : `<span class="chip ver">${icon("check", "s")}Línea oficial</span>`} <span class="t3">Fuente: ${esc(s.fuente)}</span></p>
      </div></div>
    <div class="btns">${s.tel ? `<a class="btn chico" href="${telLink(s.tel)}">${icon("phone", "s")}Llamar</a>` : ""}
      ${s.lat ? `<a class="btn sec chico" target="_blank" rel="noopener" href="${rutaA(s.lat, s.lng)}">${icon("navigation", "s")}Cómo llegar</a>` : s.direccion ? `<a class="btn sec chico" target="_blank" rel="noopener" href="${buscarEnMaps(s.nombre + ", " + s.direccion)}">${icon("navigation", "s")}Cómo llegar</a>` : ""}</div>
  </div>`;
}
const notaApoyo = () => aviso("p", "lock", "La app <b>no guarda</b> lo que consultas en esta sección.");
V["apoyo"] = ([sitId, necId] = []) => {
  if (sitId === "directorio") return `${appbar("Directorio de apoyo", "#/apoyo")}<div class="cont">
    ${DATA.tiposApoyo.map(t => { const ss = DATA.instituciones.filter(s => s.tipos.includes(t.id)); return ss.length ? `<h2>${t.nombre}</h2>` + ss.map(tarjetaInst).join("") : ""; }).join("")}
    ${notaApoyo()}</div>`;
  if (!sitId) return `${appbar("Necesito apoyo")}
    <div class="intro"><p>No necesitas saber a qué institución acudir. Cuéntanos qué estás viviendo:</p></div>
    <div class="cont">
      <div class="lista">${DATA.situaciones.filter(s => s.id !== "otra").map(s => item({ href: "#/apoyo/" + s.id, icono: s.icono, color: "mor", titulo: s.texto, sub: s.sub })).join("")}</div>
      <div class="lista">${item({ href: "#/apoyo/directorio", icono: "book", color: "p", titulo: "Directorio completo", sub: "Instituciones en Cuernavaca por tipo de apoyo" })}</div>
      ${notaApoyo()}
    </div>`;
  const sit = DATA.situaciones.find(s => s.id === sitId);
  if (!sit) return V["apoyo"]([]);
  if (!necId) return `${appbar("Necesito apoyo", "#/apoyo")}
    <div class="intro"><h1>${sit.texto}</h1><p>Lo que sientes es válido. ¿Qué necesitas ahora?</p></div>
    <div class="cont"><div class="lista">${DATA.necesidades.map(n => item({ href: `#/apoyo/${sit.id}/${n.id}`, icono: n.icono, color: n.urgente ? "sos" : "mor", titulo: n.texto, sub: n.sub })).join("")}</div>${notaApoyo()}</div>`;
  const nec = DATA.necesidades.find(n => n.id === necId) || {};
  if (nec.urgente) return `${appbar("Atención inmediata", "#/apoyo/" + sit.id)}
    <div class="cont" style="padding-top:12px">
      <a class="btn sos bloque" href="tel:911" style="height:60px;font-size:1.15rem">${icon("phone")}Llamar al 911</a>
      <div class="lista" style="margin-top:12px">${item({ href: "#/emergencia", icono: "send", color: "nar", titulo: "Avisar a mi contacto de confianza", sub: "Con mi ubicación por WhatsApp" })}
      ${item({ href: "#/mapa", icono: "alert", color: "azu", titulo: "Ver zonas de peligro", sub: "Colonias con más delitos en Cuernavaca" })}</div>
      ${aviso("info", "info", "Si puedes, ve a un lugar seguro: con vecinos, un negocio abierto o alguien de confianza.")}
      ${sit.id === "violencia" ? aviso("p", "heart", `También puedes llamar a la <b>Línea de las Mujeres: 079, opción 1</b>. En emergencias transfieren tu llamada al 911.`) : ""}
      ${notaApoyo()}</div>`;
  let ss = DATA.instituciones.filter(s => s.tipos.some(t => sit.tipos.includes(t)));
  if (nec.tipo) ss = ss.filter(s => s.tipos.includes(nec.tipo));
  if (nec.prefiere) ss = [...ss.filter(s => s.modalidad === nec.prefiere), ...ss.filter(s => s.modalidad !== nec.prefiere)];
  return `${appbar("Esto te puede ayudar", "#/apoyo/" + sit.id)}<div class="cont">
    ${sit.id === "otra" ? aviso("info", "users", "<b>Para ayudar a otra persona:</b> escúchala sin juzgar, no la presiones y compártele estas opciones. Si está en peligro inmediato, llama al 911.") : ""}
    ${ss.map(tarjetaInst).join("") || `<div class="vacio"><a class="btn sec" href="#/apoyo/directorio">Ver directorio completo</a></div>`}
    ${notaApoyo()}</div>`;
};

// ---------------- Asistente de apoyo ----------------
// Asistente guiado: hace preguntas cortas y, según las respuestas, recomienda
// la institución con apoyo jurídico más adecuada y prepara un resumen para
// agilizar el trámite. Funciona sin internet y NO guarda las respuestas.
const ASIS_PASOS = [
  { id: "quien", q: "Hola, soy tu asistente de apoyo 💜 Te haré preguntas cortas para conectarte con la institución adecuada. No guardo tus respuestas. ¿Quién vive la situación?",
    ops: [["yo", "Yo"], ["otra", "Otra persona (amiga, familiar…)"]] },
  { id: "peligro", q: "¿Hay peligro en este momento?", ops: [["si", "Sí, ahora mismo"], ["no", "No en este momento"]] },
  { id: "mujer", q: "¿La persona afectada es mujer?", ops: [["si", "Sí"], ["no", "No"], ["nd", "Prefiero no decir"]] },
  { id: "tipos", multi: true, q: "¿Qué tipos de violencia está viviendo? Puedes elegir varios.",
    ops: [["fisica", "Física (golpes, empujones)"], ["psicologica", "Psicológica (insultos, amenazas, control)"], ["sexual", "Sexual"],
          ["economica", "Económica (le quitan o controlan el dinero)"], ["patrimonial", "Patrimonial (rompen o quitan sus cosas o documentos)"], ["digital", "Digital (acoso en redes, difusión de fotos)"]] },
  { id: "agresor", q: "¿Quién la ejerce?", ops: [["pareja", "Pareja o expareja"], ["familia", "Alguien de la familia"], ["conocido", "Un conocido (escuela, trabajo, vecino)"], ["desconocido", "Una persona desconocida"]] },
  { id: "menores", q: "¿Hay niñas, niños o adolescentes involucrados o en riesgo?", ops: [["si", "Sí"], ["no", "No"]] },
  { id: "meta", q: "¿Qué te gustaría hacer primero?", ops: [["juridica", "Orientación jurídica (conocer mis derechos)"], ["denunciar", "Presentar una denuncia"], ["psico", "Atención psicológica"], ["refugio", "Un lugar seguro donde quedarme"], ["nose", "Todavía no lo sé"]] },
];
const asis = { paso: 0, r: {}, sel: [], emergencia: false };
const etiqueta = (pasoId, val) => (ASIS_PASOS.find(p => p.id === pasoId).ops.find(o => o[0] === val) || [, val])[1];
const inst = nombre => DATA.instituciones.find(i => i.nombre.startsWith(nombre));

function recomendar(r) {
  const out = [], add = (i, porque) => { if (i && !out.some(o => o.i === i)) out.push({ i, porque }); };
  const tipos = r.tipos || [], mujer = r.mujer !== "no", varios = tipos.length >= 2;
  if (tipos.includes("sexual")) add(inst("Hospital General de Cuernavaca"), "Atención médica gratuita. Acude lo antes posible, de preferencia en las primeras 72 horas.");
  if (mujer) {
    add(inst("Centro de Justicia para las Mujeres"), varios ? "Atiende varios tipos de violencia en un solo lugar: asesoría jurídica, atención psicológica y médica, y ahí mismo puedes denunciar." : "Asesoría jurídica, atención psicológica y médica en un solo lugar; ahí mismo puedes denunciar.");
    add(inst("Línea de las Mujeres"), "Orientación legal y psicológica por teléfono, gratis y las 24 horas. Si hay emergencia, transfieren tu llamada al 911.");
  }
  if (r.meta === "denunciar" || tipos.includes("fisica") || tipos.includes("sexual") || !mujer) add(inst("Fiscalía General del Estado de Morelos"), "Para presentar la denuncia y solicitar medidas de protección.");
  if (mujer && (r.meta === "juridica" || r.meta === "nose" || varios)) add(inst("Instituto de la Mujer"), "Asesoría jurídica gratuita para mujeres.");
  if (r.menores === "si" || r.agresor === "familia") add(inst("DIF Cuernavaca"), "Protección de niñas, niños y adolescentes y apoyo familiar.");
  if (r.meta === "psico" || tipos.includes("psicologica")) { add(inst("SYGUE Cuernavaca"), "Atención en salud y género, incluida atención psicológica."); add(inst("Línea de la Vida"), "Apoyo emocional por teléfono, 24 horas."); }
  return out.slice(0, 4);
}
function resumenCaso(r) {
  const tipos = (r.tipos || []).map(t => etiqueta("tipos", t).split(" (")[0].toLowerCase());
  return `Solicito orientación por violencia ${tipos.join(", ") || "no especificada"}` +
    `${r.agresor ? `, ejercida por ${etiqueta("agresor", r.agresor).toLowerCase()}` : ""}.` +
    `${r.quien === "otra" ? " Pido apoyo para otra persona." : ""}` +
    `${r.menores === "si" ? " Hay niñas, niños o adolescentes involucrados." : ""}` +
    ` Me interesa: ${etiqueta("meta", r.meta || "nose").toLowerCase()}.`;
}
V["asistente"] = () => {
  const burbujas = [];
  ASIS_PASOS.forEach((p, k) => {
    if (k > asis.paso || (asis.emergencia && k > 1)) return;
    burbujas.push(`<div class="msg bot">${p.q}</div>`);
    const v = asis.r[p.id];
    if (v !== undefined) burbujas.push(`<div class="msg yo">${Array.isArray(v) ? v.map(x => etiqueta(p.id, x)).join(", ") : etiqueta(p.id, v)}</div>`);
  });
  let pie = "";
  if (asis.emergencia) {
    pie = `<div class="msg bot">Tu seguridad es primero. Llama al 911 o usa el botón SOS. Si puedes, ve a un lugar seguro.</div>
      <a class="btn sos bloque" href="tel:911" style="height:58px;margin-top:6px">${icon("phone")}Llamar al 911</a>
      <div class="btns"><a class="btn sec" href="#/emergencia">Avisar a mi contacto</a><button class="btn sec" id="as-seguir">Ya estoy a salvo, continuar</button></div>`;
  } else if (asis.paso < ASIS_PASOS.length) {
    const p = ASIS_PASOS[asis.paso];
    pie = `<div class="resp">${p.ops.map(([v, t]) => `<button class="chip-sel ${p.multi && asis.sel.includes(v) ? "on" : ""}" data-v="${v}">${t}</button>`).join("")}</div>
      ${p.multi ? `<button class="btn bloque" id="as-listo" ${asis.sel.length ? "" : "disabled"}>Continuar</button>` : ""}`;
  } else {
    const r = asis.r, recs = recomendar(r), varios = (r.tipos || []).length >= 2;
    pie = `<div class="msg bot">${varios ? "Gracias por contarme. Como hay <b>varios tipos de violencia</b>, lo mejor es atención integral: apoyo jurídico y psicológico al mismo tiempo." : "Gracias por contarme. Esto es lo que te recomiendo:"}</div>
      ${recs.map((x, n) => `<div class="card"><div class="fila" style="align-items:flex-start"><span class="tile c-mor" style="font-weight:800">${n + 1}</span>
        <div class="cuerpo"><h3>${esc(x.i.nombre)}</h3><p>${x.porque}</p>${x.i.telTexto ? `<p><b>${x.i.telTexto}</b> · ${esc(x.i.horario)}</p>` : `<p>${esc(x.i.horario)}${x.i.direccion ? " · " + esc(x.i.direccion) : ""}</p>`}</div></div>
        <div class="btns">${x.i.tel ? `<a class="btn chico" href="${telLink(x.i.tel)}">${icon("phone", "s")}Llamar</a>` : ""}${x.i.lat ? `<a class="btn sec chico" target="_blank" rel="noopener" href="${rutaA(x.i.lat, x.i.lng)}">${icon("navigation", "s")}Cómo llegar</a>` : x.i.direccion ? `<a class="btn sec chico" target="_blank" rel="noopener" href="${buscarEnMaps(x.i.nombre + ", " + x.i.direccion)}">${icon("navigation", "s")}Cómo llegar</a>` : ""}</div></div>`).join("")}
      <h2>Para agilizar tu trámite</h2>
      <div class="card"><p style="margin-bottom:6px"><b>Lleva, si puedes:</b></p><ul style="margin:0;padding-left:20px">
        <li>Identificación oficial (INE) y CURP.</li><li>Comprobante de domicilio.</li>
        <li>Evidencias: capturas de mensajes, fotos, audios o certificados médicos.</li><li>Nombre y contacto de testigos, si los hay.</li>
        ${r.menores === "si" ? "<li>Actas de nacimiento de las niñas y niños.</li>" : ""}${(r.tipos || []).includes("economica") || (r.tipos || []).includes("patrimonial") ? "<li>Documentos de bienes, cuentas o pagos que te hayan quitado.</li>" : ""}</ul></div>
      <div class="card"><p style="margin-bottom:6px"><b>Resumen para la institución</b> <span class="t3">(sin nombres)</span></p><p id="as-res" style="font-size:.92rem">${esc(resumenCaso(r))}</p>
        <div class="btns"><button class="btn sec chico" id="as-copiar">${icon("file", "s")}Copiar</button><button class="btn sec chico" id="as-comp">${icon("share", "s")}Compartir</button></div></div>
      ${aviso("info", "info", "Este asistente te orienta; no sustituye la asesoría de una abogada o abogado ni a las autoridades. Si estás en peligro, llama al 911.")}
      <button class="btn fantasma bloque" id="as-reset">${icon("trash", "s")}Borrar y empezar de nuevo</button>`;
  }
  return `${appbar("Asistente de apoyo", "#/apoyo")}<div class="cont chat">${burbujas.join("")}${pie}${notaApoyo()}</div>`;
};
V["asistente"].despues = () => {
  const p = ASIS_PASOS[asis.paso];
  const avanzar = () => { asis.paso++; asis.sel = []; render(); setTimeout(() => scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }), 60); };
  $app.querySelectorAll("[data-v]").forEach(b => b.onclick = () => {
    const v = b.dataset.v;
    if (p.multi) { asis.sel = asis.sel.includes(v) ? asis.sel.filter(x => x !== v) : [...asis.sel, v]; b.classList.toggle("on"); document.getElementById("as-listo").disabled = !asis.sel.length; return; }
    asis.r[p.id] = v;
    if (p.id === "peligro" && v === "si") { asis.emergencia = true; render(); return; }
    avanzar();
  });
  const listo = document.getElementById("as-listo"); if (listo) listo.onclick = () => { asis.r[p.id] = [...asis.sel]; avanzar(); };
  const seguir = document.getElementById("as-seguir"); if (seguir) seguir.onclick = () => { asis.emergencia = false; asis.r.peligro = "no"; avanzar(); };
  const res = () => document.getElementById("as-res").textContent;
  const cp = document.getElementById("as-copiar"); if (cp) cp.onclick = async () => { try { await navigator.clipboard.writeText(res()); toast("Resumen copiado"); } catch { toast("No se pudo copiar"); } };
  const cm = document.getElementById("as-comp"); if (cm) cm.onclick = async () => { if (navigator.share) { try { await navigator.share({ text: res() }); } catch {} } else location.href = "https://wa.me/?text=" + encodeURIComponent(res()); };
  const rs = document.getElementById("as-reset"); if (rs) rs.onclick = () => { Object.assign(asis, { paso: 0, r: {}, sel: [], emergencia: false }); render(); scrollTo(0, 0); };
};

// ---------------- Avisos en vivo ----------------
V["alertas"] = () => `${appbar("Avisos")}
  <div class="cont"><div id="av-cont"><div class="cargando"><span class="spinner"></span>Consultando clima, lluvia y sismos en tiempo real…</div></div></div>`;
V["alertas"].despues = async () => {
  const d = await cargarAvisos();
  const el = document.getElementById("av-cont"); if (!el) return;
  const c = d.clima, tr = AVISOS.trafico(d.u.lat, d.u.lng);
  const hr = t => new Date(t).toLocaleTimeString("es-MX", { hour: "numeric" });
  el.innerHTML = `
    ${d.alertas.length ? d.alertas.map(a => `<div class="card fila" style="align-items:flex-start;border-color:${a.nivel === "alto" ? "var(--sos)" : "var(--nar)"}">
        <span class="tile ${a.nivel === "alto" ? "c-sos" : "c-nar"}">${icon(a.icono)}</span>
        <div class="cuerpo"><span class="chip ${a.nivel === "alto" ? "" : "nar"}" style="${a.nivel === "alto" ? "background:var(--sos-suave);color:var(--sos)" : ""}">${a.tipo} · ${a.nivel === "alto" ? "Precaución alta" : "Precaución"}</span>
        <h3 style="margin:8px 0 4px">${a.titulo}</h3><p style="color:var(--tinta)">${a.texto}</p></div></div>`).join("")
      : aviso("ver", "shieldcheck", "<b>Sin alertas por ahora</b> en tu zona según los datos en vivo.")}

    <h2>Clima ahora</h2>
    ${c ? `<div class="card grad"><div class="fila"><div class="cuerpo"><p style="margin:0">${DATA.ciudad}</p><h1 style="color:#fff;font-size:2.6rem;margin:4px 0">${c.temp}°</h1><p style="margin:0">${c.desc} · sensación ${c.sens}°</p></div><span style="opacity:.9">${icon(c.cod >= 51 ? "rain" : "sparkles", "l")}</span></div>
        <div style="display:flex;gap:14px;overflow-x:auto;margin-top:16px;padding-bottom:4px">${c.horas.slice(0, 12).map(h => `<div style="text-align:center;flex:none;font-size:.78rem"><div style="opacity:.8">${hr(h.t)}</div><div style="font-weight:800;font-size:.95rem;margin:2px 0">${Math.round(h.temp)}°</div><div style="opacity:.9">${icon("rain", "s")}<br>${h.prob}%</div></div>`).join("")}</div></div>
        <p class="t3">Fuente: Open-Meteo · se actualiza cada 15 min</p>`
      : aviso("nar", "wifi", "No se pudo consultar el clima. Revisa tu conexión.")}

    <h2>Tráfico en vivo</h2>
    <div class="lista">
      ${item({ href: tr.google + '" target="_blank" rel="noopener', icono: "car", color: "azu", titulo: "Ver tráfico en Google Maps", sub: "Calles en rojo = tráfico pesado, en tiempo real" })}
      ${item({ href: tr.waze + '" target="_blank" rel="noopener', icono: "navigation", color: "azu", titulo: "Ver tráfico y accidentes en Waze", sub: "Reportes de conductores en tiempo real" })}
    </div>

    <h2>Sismos recientes</h2>
    ${d.sismos ? (d.sismos.length ? `<div class="lista">${d.sismos.map(x => item({ href: x.url + '" target="_blank" rel="noopener', icono: "pulse", color: x.mag >= 5.5 ? "sos" : "nar", titulo: `Magnitud ${x.mag.toFixed(1)}`, sub: `${x.lugar} · ${fecha(x.t)} · ${fmtDist(distKm(d.u, x))}` })).join("")}</div>`
        : aviso("ver", "check", "Sin sismos de magnitud 4 o más en 400 km durante los últimos 7 días."))
      : aviso("nar", "wifi", "No se pudo consultar la información de sismos.")}
    <p class="t3">Fuente: Servicio Geológico de EE. UU. (USGS). Para la alerta sísmica oficial de México, sigue al SASMEX y al SSN.</p>
    <a class="btn sec bloque" href="#/perfil" style="margin-top:8px">${icon("settings", "s")}Elegir qué avisos recibir</a>`;
};

// ---------------- Botón de encendido ----------------
V["boton-encendido"] = () => `${appbar("Botón de encendido", "#/emergencia")}
  <div class="intro"><p>Tu celular ya trae una función para pedir ayuda <b style="color:var(--tinta)">con el botón de encendido</b>, incluso con la pantalla bloqueada y sin abrir ninguna app. Actívala una vez y queda lista.</p></div>
  <div class="cont">
    ${aviso("info", "info", "Ninguna página web puede leer el botón de encendido; por eso usamos la función oficial de tu teléfono, que llama directamente al 911.")}
    <div class="chips" style="padding-bottom:12px"><button class="chip-sel on" data-so="ios">iPhone</button><button class="chip-sel" data-so="android">Android</button><button class="chip-sel" data-so="samsung">Samsung</button></div>
    <div id="so-pasos"></div>
  </div>`;
const PASOS_SO = {
  ios: { t: "iPhone", p: ["Abre <b>Configuración</b>.", "Entra a <b>Emergencia SOS</b>.", "Activa <b>Llamar con 5 pulsaciones</b> (y si quieres, <b>Llamar al mantener presionado</b>).", "Agrega tus contactos de emergencia en la app <b>Salud → Ficha médica</b>.", "En una emergencia: presiona <b>5 veces rápido el botón lateral</b>. Se llama al 911 y se avisa a tus contactos con tu ubicación."] },
  android: { t: "Android (Pixel, Motorola, Xiaomi y otros)", p: ["Abre <b>Ajustes</b>.", "Entra a <b>Seguridad y emergencia</b> (o busca “Emergencia SOS”).", "Toca <b>Emergencia SOS</b> y actívalo.", "Revisa que el número sea <b>911</b> y agrega contactos de emergencia.", "En una emergencia: presiona <b>5 veces rápido el botón de encendido</b>."] },
  samsung: { t: "Samsung Galaxy", p: ["Abre <b>Ajustes</b>.", "Entra a <b>Seguridad y emergencia</b>.", "Toca <b>SOS de emergencia</b> y actívalo.", "Elige <b>Presionar la tecla lateral 5 veces</b> y verifica que llame al <b>911</b>.", "Agrega tus <b>contactos de emergencia</b> para que reciban tu ubicación."] },
};
V["boton-encendido"].despues = () => {
  const pintar = so => { const x = PASOS_SO[so]; document.getElementById("so-pasos").innerHTML = `<div class="lista">${x.p.map((p, i) => `<div class="item"><span class="tile c-p" style="font-weight:800">${i + 1}</span><span class="cuerpo"><small style="color:var(--tinta);font-size:.95rem">${p}</small></span></div>`).join("")}</div>
    <p class="t3">Los nombres exactos del menú pueden variar según el modelo y la versión del sistema.</p>`; };
  $app.querySelectorAll("[data-so]").forEach(b => b.onclick = () => { $app.querySelectorAll("[data-so]").forEach(x => x.classList.toggle("on", x === b)); pintar(b.dataset.so); });
  const so = /iphone|ipad/i.test(navigator.userAgent) ? "ios" : /samsung|sm-/i.test(navigator.userAgent) ? "samsung" : /android/i.test(navigator.userAgent) ? "android" : "ios";
  $app.querySelector(`[data-so="${so}"]`).click();
};

// ---------------- Perfil ----------------
V["perfil"] = () => {
  const p = perfil(), cs = contactos(), pr = prefs();
  return `<header class="appbar"><div class="titulo" style="padding-left:6px">Mi perfil</div><button class="salir" data-salir>${icon("logout", "s")}Salir</button></header>
  <div class="cont">
    <div class="card fila">
      <label for="pf-foto" style="position:relative;cursor:pointer;color:#fff;background:var(--grad);border-radius:50%;padding:2px;flex:none">${avatar(64)}
        <span style="position:absolute;right:-2px;bottom:-2px;width:26px;height:26px;border-radius:50%;background:var(--p);display:grid;place-items:center;border:2px solid var(--sup)">${icon("camera", "s")}</span></label>
      <input id="pf-foto" type="file" accept="image/*" hidden>
      <div class="cuerpo"><h3>${esc(p.nombre || "Sin nombre")}</h3><p>${AUTH.user ? esc(AUTH.user.email) + " · " : ""}${esc(p.colonia || "Sin colonia")}</p>
        ${foto() ? `<button class="btn fantasma chico" id="pf-qfoto" style="padding:0;height:auto;margin-top:4px">Quitar foto</button>` : ""}</div></div>

    <h2>Información personal</h2>
    <div class="card">
      <label class="et" for="pf-n" style="margin-top:0">Nombre <span class="t3">(opcional)</span></label><input id="pf-n" value="${esc(p.nombre)}" placeholder="¿Cómo te llamamos?">
      <label class="et" for="pf-c">Colonia</label>${campoColonia("pf-c", p.colonia)}
      <button class="btn bloque" style="margin-top:14px" id="pf-g">Guardar</button>
    </div>

    <h2>Contactos de confianza</h2>
    <div class="lista">
      ${cs.map((c, i) => `<div class="item"><span class="tile c-p">${icon("user")}</span><span class="cuerpo"><b>${esc(c.nombre)}</b><small>${esc(c.tel)}</small></span><button class="btn fantasma chico" data-q="${i}" aria-label="Quitar">${icon("trash", "s")}</button></div>`).join("")}
      ${!cs.length ? `<div class="item"><span class="tile c-gri">${icon("users")}</span><span class="cuerpo"><b>Sin contactos</b><small>Agrega al menos uno para avisar rápido</small></span></div>` : ""}
    </div>
    ${cs.length < 5 ? `<div class="card"><label class="et" for="ct-n" style="margin-top:0">Nombre</label><input id="ct-n" placeholder="Ej. Mamá">
      <label class="et" for="ct-t">Celular (10 dígitos)</label><input id="ct-t" type="tel" inputmode="numeric" placeholder="777 123 4567">
      <button class="btn sec bloque" style="margin-top:14px" id="ct-a">${icon("plus", "s")}Agregar contacto</button></div>` : ""}

    ${DB.esAdmin() ? `<h2>Administración</h2><div class="lista">${item({ href: "#/admin", icono: "shieldcheck", color: "p", titulo: "Panel de administración", sub: "Ver todos los reportes y cambiar su estado" })}</div>` : ""}

    <h2>Reportes</h2>
    <div class="lista">
      <div class="item"><span class="tile c-azu">${icon("eyeoff")}</span><span class="cuerpo"><b>Reportar de forma anónima</b><small>Tu nombre no se incluye en tus reportes</small></span><label class="switch"><input type="checkbox" id="pf-anon" ${pr.anonimo !== false ? "checked" : ""} aria-label="Reportar de forma anónima"><span></span></label></div>
      ${item({ href: "#/mis-reportes", icono: "file", color: "azu", titulo: "Mis reportes", sub: "Consulta el avance de tus reportes" })}
    </div>

    ${/android/i.test(navigator.userAgent) && !matchMedia("(display-mode: standalone)").matches && !document.referrer.startsWith("android-app://") ? `<h2>App para Android</h2><div class="lista">${item({ href: "descargas/comunidad-activa.apk", icono: "download", color: "ver", titulo: "Descargar la app (APK)", sub: "Instálala en tu celular Android · 2.8 MB", attrs: "download" })}</div>` : ""}

    ${/iphone|ipad|ipod/i.test(navigator.userAgent) && !navigator.standalone ? `<h2>App para iPhone</h2><div class="card">
      <div class="fila"><span class="tile c-ver">${icon("download")}</span><div class="cuerpo"><h3>Instala la app en tu iPhone</h3><p>Gratis, sin App Store</p></div></div>
      <ol class="t2" style="margin:12px 0 0;padding-left:22px;line-height:1.7">
        <li>Abre esta página en <b>Safari</b>.</li>
        <li>Toca el botón <b>Compartir</b> (el cuadro con la flecha hacia arriba).</li>
        <li>Elige <b>“Agregar a pantalla de inicio”</b> y luego <b>Agregar</b>.</li>
      </ol></div>` : ""}

    <h2>Accesibilidad</h2>
    <div class="card">
      <h3 style="margin-bottom:10px">Tamaño de letra</h3>
      <div class="chips" style="padding-bottom:0">${[["normal", "Normal"], ["grande", "Grande"], ["muygrande", "Muy grande"]].map(([k, n]) => `<button class="chip-sel ${pr.letra === k ? "on" : ""}" data-letra="${k}" style="font-size:${{ normal: ".85rem", grande: "1rem", muygrande: "1.15rem" }[k]}">${n}</button>`).join("")}</div>
    </div>
    <div class="lista">
      <div class="item"><span class="tile c-p">${icon("sparkles")}</span><span class="cuerpo"><b>Alto contraste</b><small>Textos más oscuros y bordes más marcados</small></span><label class="switch"><input type="checkbox" id="pf-con" ${pr.contraste ? "checked" : ""} aria-label="Alto contraste"><span></span></label></div>
      <div class="item"><span class="tile c-p">${icon("megaphone")}</span><span class="cuerpo"><b>Modo voz</b><small>La app lee en voz alta. Un toque para escuchar, dos toques para activar</small></span><label class="switch" data-directo><input type="checkbox" id="pf-voz" ${pr.voz ? "checked" : ""} ${ACCESIBLE.soportaVoz ? "" : "disabled"} aria-label="Modo voz"><span></span></label></div>
    </div>
    ${ACCESIBLE.soportaVoz ? `<button class="btn sec bloque" id="pf-probar" style="margin-bottom:12px">${icon("megaphone", "s")}Probar voz / leer esta pantalla</button>` : aviso("nar", "info", "Tu navegador no tiene voz. Usa el lector de pantalla de tu celular.")}
    ${aviso("info", "info", "Si usas <b>VoiceOver</b> (iPhone) o <b>TalkBack</b> (Android), la app también funciona con ellos. Actívalos en Configuración → Accesibilidad.")}

    <h2>Privacidad y seguridad</h2>
    <div class="lista">
      <div class="item"><span class="tile c-mor">${icon("eyeoff")}</span><span class="cuerpo"><b>Modo discreto</b><small>Las pantallas no quedan en el historial del botón “atrás”</small></span><label class="switch"><input type="checkbox" id="pf-d" ${pr.discreto ? "checked" : ""}><span></span></label></div>
      ${item({ href: "#/boton-encendido", icono: "sparkles", color: "sos", titulo: "SOS con el botón de encendido", sub: "Configúralo en tu celular" })}
      ${item({ href: "#/privacidad", icono: "lock", color: "p", titulo: "¿Qué datos usa la app?", sub: "Aviso de privacidad" })}
      ${item({ icono: "trash", color: "sos", titulo: "Borrar todos mis datos", sub: "Perfil, contactos y reportes de este celular", attrs: 'id="pf-b"' })}
      ${AUTH.user ? item({ icono: "logout", color: "gri", titulo: "Cerrar sesión", sub: AUTH.user.email, attrs: 'id="pf-salir"' }) : ""}
    </div>
    ${AUTH.user ? `<p class="t3" id="pf-tipo" style="text-align:center;margin-top:10px">Tipo de cuenta: ${DB.esAdmin() ? "Administración" : "Usuario"} · ${esc(AUTH.user.email)} · correo ${AUTH.user.emailVerified ? "verificado" : "sin verificar"}${!DB.esAdmin() && DB.info().err && DB.info().err !== "permission-denied" ? " · " + esc(DB.info().err) : ""}</p>` : ""}
    <p class="t3" style="text-align:center">Comunidad Activa · prototipo escolar · Cuernavaca, Morelos</p>
  </div>`;
};
V["perfil"].despues = () => {
  document.getElementById("pf-g").onclick = () => { store.set("perfil", { nombre: document.getElementById("pf-n").value.trim(), colonia: document.getElementById("pf-c").value.trim() }); toast("Perfil guardado"); render(); };
  const a = document.getElementById("ct-a");
  if (a) a.onclick = () => {
    const n = document.getElementById("ct-n").value.trim(), t = document.getElementById("ct-t").value.replace(/\D/g, "");
    if (!n || t.length !== 10) return toast("Escribe un nombre y un celular de 10 dígitos");
    store.set("contactos", [...contactos(), { nombre: n, tel: t }]); toast("Contacto agregado"); render();
  };
  $app.querySelectorAll("[data-q]").forEach(b => b.onclick = () => { const cs = contactos(); cs.splice(b.dataset.q, 1); store.set("contactos", cs); render(); });
  if (!DB.esAdmin()) DB.verificarAdmin().then(es => { if (!location.hash.startsWith("#/perfil")) return; if (es) render(); else { const t = document.getElementById("pf-tipo"), e = DB.info().err; if (t && e && e !== "permission-denied") t.textContent += " · " + e; } });
  document.getElementById("pf-anon").onchange = e => { store.set("prefs", { ...prefs(), anonimo: e.target.checked }); toast(e.target.checked ? "Tus reportes serán anónimos" : "Tus reportes incluirán tu nombre"); };
  $app.querySelectorAll("[data-letra]").forEach(b => b.onclick = () => { store.set("prefs", { ...prefs(), letra: b.dataset.letra }); render(); });
  document.getElementById("pf-con").onchange = e => { store.set("prefs", { ...prefs(), contraste: e.target.checked }); render(); };
  const pv = document.getElementById("pf-voz");
  pv.onchange = e => { store.set("prefs", { ...prefs(), voz: e.target.checked }); ACCESIBLE.aplicar(prefs()); if (e.target.checked) ACCESIBLE.hablar("Modo voz activado. Toca una vez cualquier botón para escuchar qué es, y dos veces para activarlo."); };
  const pp = document.getElementById("pf-probar"); if (pp) pp.onclick = () => ACCESIBLE.leerPantalla();
  document.getElementById("pf-d").onchange = e => { store.set("prefs", { ...prefs(), discreto: e.target.checked }); toast(e.target.checked ? "Modo discreto activado" : "Modo discreto desactivado"); };
  document.getElementById("pf-foto").onchange = e => { const f = e.target.files[0]; if (f) leerFoto(f, 256, d => { store.set("foto", d) ? toast("Foto actualizada") : toast("No se pudo guardar la foto"); render(); }); };
  const qf = document.getElementById("pf-qfoto"); if (qf) qf.onclick = () => { store.del("foto"); render(); };
  const so = document.getElementById("pf-salir"); if (so) so.onclick = async () => { await AUTH.salir(); toast("Sesión cerrada"); location.hash = "#/cuenta"; };
  document.getElementById("pf-b").onclick = () => { if (!confirm("Se borrarán tu perfil, contactos y reportes de este celular. ¿Continuar?")) return; store.limpiar(); toast("Datos borrados"); location.hash = "#/bienvenida"; render(); };
};

// ---------------- Privacidad ----------------
V["privacidad"] = () => `${appbar("Privacidad", "#/perfil")}
  <div class="cont">
    <div class="lista">
      ${[["file", "¿Qué datos recopilamos?", "Tu nombre (opcional), tu colonia, tus contactos de confianza y tus reportes. Todo se guarda solo en tu celular."],
         ["send", "¿Para qué los usamos?", "Para avisar rápido a tus contactos, dar seguimiento a tus reportes y mostrarte información de tu colonia."],
         ["users", "¿Con quién se comparten?", "Con nadie, salvo cuando tú eliges enviar un mensaje por WhatsApp a un contacto."],
         ["locate", "¿Cuándo se usa tu ubicación?", "Solo cuando tocas un botón para pedir ayuda, reportar o ver lugares cercanos. La app no te rastrea en segundo plano."],
         ["eyeoff", "¿Qué no guardamos?", "Lo que consultas en “Necesito apoyo”, ni datos de otras personas en los reportes."],
         ["map", "Lugares y avisos", "Para buscar lugares cercanos, clima y sismos se envía tu ubicación aproximada a OpenStreetMap, Open-Meteo y USGS, sin tu nombre ni otros datos."],
         ["user", "Tu cuenta", "Tu correo y contraseña los administra Firebase (Google) de forma cifrada. Nunca vemos tu contraseña."]]
        .map(([i, t, s]) => item({ icono: i, color: "p", titulo: t, sub: s, flecha: false, tag: "div" })).join("")}
    </div>
    ${aviso("info", "scale", "En la versión final, la app tendría un aviso de privacidad conforme a la <b>Ley Federal de Protección de Datos Personales en Posesión de los Particulares</b>. La información sobre violencia o salud es <b>dato personal sensible</b> y requiere protección especial.")}
  </div>`;

// =====================================================================
// NAVEGACIÓN
// =====================================================================
const SIN_NAV = ["bienvenida", "sos", "cuenta"];
function render() {
  clearInterval(timerAc);
  if (mapa) { mapa.remove(); mapa = null; capaLugares = null; }
  limpiarMini();
  const partes = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  let ruta = partes[0] || "";
  if (!["bienvenida", "cuenta", "privacidad"].includes(ruta)) {
    if (!store.get("intro", false) && !store.get("onb", false)) { location.replace("#/bienvenida"); return; }
    if (AUTH.activo && !AUTH.listo) { location.replace("#/cuenta"); return; }
    if (!store.get("onb", false)) { location.replace("#/bienvenida"); return; }
  }
  if (ruta === "bienvenida" && store.get("intro", false) && AUTH.activo && !AUTH.listo) { location.replace("#/cuenta"); return; }
  if (ruta !== "sos" && sos.timer) { clearInterval(sos.timer); reiniciarSOS(); }
  const vista = V[ruta] || V[""];
  document.body.classList.toggle("sin-nav", SIN_NAV.includes(ruta));
  $app.innerHTML = vista(partes.slice(1));
  vista.despues?.(partes.slice(1));
  $app.querySelectorAll("[data-salir]").forEach(b => b.onclick = salidaRapida);
  document.querySelectorAll(".tabbar [data-tab]").forEach(a => {
    a.classList.toggle("on", a.dataset.tab === ruta || (a.dataset.tab === "apoyo" && ruta === "asistente"));
    const k = { "": "inicio", mapa: "mapa", apoyo: "apoyoTab", perfil: "perfil" }[a.dataset.tab];
    a.innerHTML = `<span class="ti">${icon(a.dataset.icono)}</span><span class="tl">${T(k)}</span>`;
    a.setAttribute("aria-label", T(k));
  });
  ACCESIBLE.aplicar(prefs());
  document.getElementById("fab-asistente").hidden = ruta !== "apoyo";
  if (ruta === "" && AUTH.listo && !DB.esAdmin()) DB.verificarAdmin().then(es => { if (es && /^#?\/?$/.test(location.hash)) render(); });
  if (ACCESIBLE.activo() && ruta !== "sos") setTimeout(() => ACCESIBLE.leerPantalla(), 350);
}
// Salir: cierra la sesión y sale de la app hacia una página neutral
async function salidaRapida() {
  if (prefs().discreto) history.replaceState(null, "", location.pathname);
  try { await Promise.race([AUTH.salir(), new Promise(r => setTimeout(r, 1500))]); } catch {}
  location.replace("https://www.google.com/search?q=clima+en+cuernavaca");
}

document.querySelectorAll(".tabbar [data-icon]").forEach(s => { s.parentElement.dataset.icono = s.dataset.icon; s.innerHTML = icon(s.dataset.icon); });
addEventListener("hashchange", () => { render(); scrollTo(0, 0); });
document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="#"]');
  if (a && prefs().discreto) { e.preventDefault(); location.replace(a.getAttribute("href")); }
});
(() => {
  const a = store.get("acompaname", null);
  if (a && a.fin < Date.now() && store.get("onb", false) && !location.hash.startsWith("#/acompaname")) location.hash = "#/acompaname";
})();
AUTH.init().finally(() => {
  render();
  setTimeout(() => document.getElementById("splash").classList.add("fuera"), 400);
});

if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
