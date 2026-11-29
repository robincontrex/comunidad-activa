// =====================================================================
// Accesibilidad
//  - Letra grande y alto contraste (baja visión)
//  - Modo voz (personas ciegas o con baja visión): la app lee en voz alta
//    cada pantalla y lo que tocas. 1 toque = escuchar; 2 toques = activar.
// Usa la síntesis de voz del propio celular (Web Speech API), gratis.
// También es compatible con VoiceOver (iPhone) y TalkBack (Android).
// =====================================================================

const ACCESIBLE = (() => {
  let ultimo = null, ultimoT = 0, voz = null;
  const soportaVoz = "speechSynthesis" in window;

  function elegirVoz() {
    if (!soportaVoz) return null;
    const vs = speechSynthesis.getVoices();
    return vs.find(v => /es[-_]MX/i.test(v.lang)) || vs.find(v => /^es/i.test(v.lang)) || null;
  }
  if (soportaVoz) speechSynthesis.onvoiceschanged = () => { voz = elegirVoz(); };

  function hablar(texto, interrumpir = true) {
    if (!soportaVoz || !texto) return;
    if (interrumpir) speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(texto.replace(/\s+/g, " ").trim());
    u.lang = "es-MX"; u.rate = 1; voz = voz || elegirVoz(); if (voz) u.voice = voz;
    speechSynthesis.speak(u);
  }
  const callar = () => soportaVoz && speechSynthesis.cancel();

  function textoDe(el) {
    const aria = el.getAttribute("aria-label");
    let t = aria || el.innerText || el.value || el.placeholder || "";
    if (el.tagName === "SELECT") t = (el.labels?.[0]?.innerText || "Lista") + ": " + (el.options[el.selectedIndex]?.text || "");
    if (el.tagName === "INPUT" && el.type === "checkbox") t = (el.closest(".item, .card")?.innerText || "Opción") + (el.checked ? ", activado" : ", desactivado");
    if (el.tagName === "INPUT" && !["checkbox", "file"].includes(el.type)) t = (el.labels?.[0]?.innerText || el.placeholder || "Campo de texto") + (el.value ? ": " + el.value : "");
    return t;
  }

  // Lee el título y lo principal de la pantalla
  function leerPantalla() {
    const app = document.getElementById("app");
    const tit = app.querySelector(".appbar .titulo, h1")?.innerText || "";
    const partes = [...app.querySelectorAll(".intro p, .accion h3, .item .cuerpo > b, .card h3")].slice(0, 8).map(e => e.innerText);
    hablar(`${tit}. ${partes.join(". ")}. Toca una vez para escuchar, dos veces para activar.`);
  }

  // 1er toque: lee; 2º toque en el mismo elemento: activa
  let pasoHasta = 0;
  document.addEventListener("click", e => {
    if (!activo()) return;
    const ahora = Date.now();
    if (ahora < pasoHasta) return; // clics internos que genera el 2º toque (p. ej. label → interruptor)
    if (e.target.closest("[data-directo]")) return; // botones que siempre funcionan con un toque
    const el = e.target.closest("a, button, .item, input, select, label, summary");
    if (!el || el.closest(".sos-btn")) return;
    if (el === ultimo && ahora - ultimoT < 2500) { ultimo = null; pasoHasta = ahora + 400; return; } // dejar pasar la acción
    if (["INPUT", "SELECT"].includes(el.tagName) && el.type !== "checkbox") { hablar(textoDe(el)); return; }
    e.preventDefault(); e.stopImmediatePropagation();
    ultimo = el; ultimoT = ahora;
    hablar(textoDe(el) + ". Toca otra vez para activar.");
  }, true);

  const activo = () => { try { return !!JSON.parse(localStorage.getItem("ca.prefs") || "{}").voz; } catch { return false; } };

  function aplicar(p) {
    const r = document.documentElement;
    r.style.fontSize = { normal: "100%", grande: "118%", muygrande: "136%" }[p.letra || "normal"];
    r.toggleAttribute("data-contraste", !!p.contraste);
    if (!p.voz) callar();
    // Botón fijo para apagar la voz con un solo toque
    let pill = document.getElementById("voz-pill");
    if (p.voz && !pill) {
      pill = document.createElement("button");
      pill.id = "voz-pill"; pill.dataset.directo = "1";
      pill.setAttribute("aria-label", "Voz activa. Toca para desactivar el modo voz");
      pill.innerHTML = (typeof icon === "function" ? icon("megaphone", "s") : "") + "Voz activa · Desactivar";
      pill.onclick = () => {
        try { const pr = JSON.parse(localStorage.getItem("ca.prefs") || "{}"); pr.voz = false; localStorage.setItem("ca.prefs", JSON.stringify(pr)); } catch {}
        callar(); pill.remove();
        if (typeof render === "function") render();
      };
      document.body.appendChild(pill);
    } else if (!p.voz && pill) pill.remove();
  }

  return { hablar, callar, leerPantalla, aplicar, soportaVoz, activo };
})();
