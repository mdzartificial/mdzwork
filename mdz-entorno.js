// =====================================================================
// MDZ_V106 · ENTORNO "MATRIZ" (todo se basa en la matriz de referencia)
// - Fondo: la persona del video detrás de una matriz de mosaicos.
// - Resumen: tus datos en paneles de liquid glass dentro de la matriz,
//   alrededor del rostro, sin taparlo.
// - Barra flotante abajo. Tocar "MDZ" abre colores, estilo, bloquear, salir.
// - Solo dos estilos: Menta y Liquid glass.
// Se carga después del script principal. No toca el login ni la bóveda.
// =====================================================================
(function () {
  "use strict";
  var PALABRA = "MDZCORP";       // letras de la matriz en computadora (7 columnas)
  var PALABRA_CORTA = "MDZ";     // letras en el teléfono (5 columnas, centradas)
  var KEY = "mdz_hk_color";
  var PALETAS = [
    { id: "menta",   nombre: "Menta",   a: "#5eff88", b: "#daf4eb" },
    { id: "cian",    nombre: "Cian",    a: "#4fe8ff", b: "#def3f6" },
    { id: "lavanda", nombre: "Lavanda", a: "#b9a0ff", b: "#ece8fb" },
    { id: "rosa",    nombre: "Rosa",    a: "#ff7eb6", b: "#fbe8f0" },
    { id: "ambar",   nombre: "Ámbar",   a: "#ffc35a", b: "#fbf2df" },
    { id: "noche",   nombre: "Noche",   a: "#5eff88", b: "#0b1b1e" },
    // cyberpunk: fondos oscuros con neón (usan la base "noche" y cambian el acento)
    { id: "cyber",   nombre: "Cyber",     a: "#fcee0a", b: "#0b0b12", base: "noche" },
    { id: "neon",    nombre: "Neón",      a: "#00f0ff", b: "#070b1a", base: "noche" },
    { id: "magenta", nombre: "Magenta",   a: "#ff2a6d", b: "#0d0221", base: "noche" },
    { id: "synth",   nombre: "Synthwave", a: "#b967ff", b: "#120428", base: "noche" },
    { id: "acido",   nombre: "Ácido",     a: "#b6ff00", b: "#060a02", base: "noche" }
  ];
  var root = document.documentElement, body = document.body;
  var $id = function (x) { return document.getElementById(x); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  function safe(fn, fb) { try { return fn(); } catch (e) { console.warn("MDZ entorno:", e); return fb; } }

  // ---------------- MEDIDAS DE LA MATRIZ ----------------
  function ancho() { return root.clientWidth || innerWidth; }
  // la altura se fija por ancho: en el iPhone la barra de Safari cambia innerHeight al desplazarse y no debe mover la matriz
  // altura "grande" de la pantalla (100lvh): no cambia cuando Safari muestra u oculta su barra,
  // así la matriz llena la pantalla exacta y nunca asoma una franja de la fila siguiente
  var sonda = document.createElement("div");
  sonda.style.cssText = "position:fixed;left:0;top:0;width:1px;height:100vh;height:100lvh;visibility:hidden;pointer-events:none;z-index:-1";
  document.documentElement.appendChild(sonda);
  // en el login (no se desplaza) se usa la altura visible (100svh) para que el botón Entrar nunca quede bajo la barra de Safari
  // en el login: la misma caja que ocupa el fondo fijo (top 0 · bottom 0), así las filas llenan la pantalla exacta
  var sondaS = sonda.cloneNode(); sondaS.style.height = "auto"; sondaS.style.bottom = "0";
  document.documentElement.appendChild(sondaS);
  // app instalada en la pantalla de inicio: la barra de estado (hora, batería) ocupa la franja superior; la matriz empieza debajo
  var sondaSafe = sonda.cloneNode(); sondaSafe.style.height = "var(--hk-safe, 0px)";
  document.documentElement.appendChild(sondaSafe);
  function instalada() { return !!(navigator.standalone || (window.matchMedia && matchMedia("(display-mode: standalone)").matches)); }
  function seguro() {
    var env = sondaSafe.offsetHeight || 0;
    if (env > 0 || !instalada()) return env;
    // algunos iPad/iPhone instalados dibujan la página bajo la barra de estado sin informar el margen: si la app ocupa la pantalla completa, se reserva igual
    var sw = screen.width || 0, sh = screen.height || 0, altoPantalla = innerWidth > innerHeight ? Math.min(sw, sh) : Math.max(sw, sh);
    if (altoPantalla && Math.abs(innerHeight - altoPantalla) < 4) return ancho() >= 600 ? 24 : 47;
    return 0;
  }
  function altoVisible() { return Math.max(sondaS.offsetHeight || 0, innerHeight || 0, instalada() ? (document.documentElement.clientHeight || 0) : 0); }
  var altoFijo = 0, anchoFijo = 0, enAppFijo = null;
  function alto() {
    var fijo = Number(root.dataset.hkAlto); if (fijo > 0) return fijo - seguro();
    var enApp = body.classList.contains("in-app");
    // login, iPad y computadora: la altura visible real de la ventana (en Safari en ventana del iPad 100lvh es más alto que lo visible)
    if (!enApp || ancho() >= 600) return Math.max(320, altoVisible() - seguro());
    // teléfono: 100lvh, estable aunque Safari esconda su barra al desplazarse
    if (!altoFijo || ancho() !== anchoFijo || enApp !== enAppFijo || Math.max(320, (sonda.offsetHeight || innerHeight) - seguro()) !== altoFijo) { anchoFijo = ancho(); enAppFijo = enApp; altoFijo = Math.max(320, (sonda.offsetHeight || innerHeight) - seguro()); }
    return altoFijo;
  }
  // matriz de 7 × 5: 7 cuadros en el lado largo y 5 en el corto (horizontal 7 col × 5 filas; vertical 5 col × 7 filas)
  function cols() { return ancho() > alto() ? 7 : 5; }
  function medidas() {
    var C = cols(), R = C === 7 ? 5 : 7, w = ancho() / C, h = alto() / R;
    var tablet = C === 5 && w >= 130; // iPad en vertical: cuadros grandes, los datos rodean el rostro como en horizontal
    root.classList.toggle("hk-port", C === 5);
    root.classList.toggle("hk-tab", tablet);
    root.classList.toggle("hk-cel", C === 5 && !tablet);
    root.style.setProperty("--hk-cols", C);
    root.style.setProperty("--hk-w", w + "px");
    root.style.setProperty("--hk-h", h + "px");
    root.style.setProperty("--hk-alto", alto() + "px");
    root.style.setProperty("--hk-top", seguro() + "px"); // franja de la barra de estado (0 en el navegador)
    // la persona: en horizontal filas 0 a 4 (toda la pantalla); en vertical filas 1 a 6 (hasta abajo, con hombros)
    root.style.setProperty("--hk-vtop", (C === 7 ? 0 : h) + "px");
    root.style.setProperty("--hk-vh", (C === 7 ? 5 : 6) * h + "px");
    return { C: C, w: w, h: h, tablet: tablet };
  }

  // ---------------- 1. ESTILOS: SOLO MENTA Y LIQUID GLASS ----------------
  function estilo() { return safe(function () { return prefs.th10 === "glass" ? "glass" : "mint"; }, "mint"); }
  safe(function () { if (prefs.th10 !== "glass" && prefs.th10 !== "mint") { prefs.th10 = "mint"; savePrefs(); } });
  function aplicarEstilo() {
    root.classList.add("th-dash", "th-mint");
    root.classList.toggle("hk-glass", estilo() === "glass");
    document.querySelectorAll("[data-hk-style]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.hkStyle === estilo())); });
  }
  safe(function () { if (typeof applyTh10 === "function") applyTh10 = aplicarEstilo; });
  aplicarEstilo();

  // ---------------- 2. COLORES ----------------
  function leerColor() { try { return localStorage.getItem(KEY) || "menta"; } catch (e) { return "menta"; } }
  function aplicarColor(id) {
    var pal = PALETAS.filter(function (p) { return p.id === id; })[0];
    if (!pal) { id = "menta"; pal = PALETAS[0]; }
    root.setAttribute("data-hk", pal.base || id);
    if (pal.base) root.setAttribute("data-hkc", id); else root.removeAttribute("data-hkc");
    try { localStorage.setItem(KEY, id); } catch (e) {}
    document.querySelectorAll("button[data-hk]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.hk === id)); });
  }
  function swatches() {
    return PALETAS.map(function (p) { return '<button type="button" data-hk="' + p.id + '" style="--a:' + p.a + ";--b:" + p.b + '"><b></b>' + p.nombre + "</button>"; }).join("");
  }

  // ---------------- 3. FONDO: VIDEO + MATRIZ ----------------
  var stage = document.createElement("div");
  stage.id = "hkStage"; stage.setAttribute("aria-hidden", "true");
  stage.innerHTML = '<video src="mdz-fondo.mp4" autoplay loop muted playsinline preload="auto"></video><div class="hk-grid"></div><div class="hk-veil"></div>';
  body.insertBefore(stage, body.firstChild);
  var grid = stage.querySelector(".hk-grid"), video = stage.querySelector("video");

  function estrellas(C, R, cardDe) {
    var s = "";
    for (var j = 1; j < R; j++) for (var i = 1; i < C; i++) if (!enTarjeta(cardDe, j, i)) s += '<i class="hk-star" style="left:calc(' + i + ' * 100% / ' + C + ");top:calc(" + j + ' * var(--hk-h))"></i>';
    return s;
  }
  // no dibujar estrellas dentro de una tarjeta grande
  function enTarjeta(cardDe, j, i) {
    if (!cardDe) return false;
    var a = cardDe[(j - 1) + "," + (i - 1)];
    return !!a && a === cardDe[(j - 1) + "," + i] && a === cardDe[j + "," + (i - 1)] && a === cardDe[j + "," + i];
  }
  function construirFondo() {
    var m = medidas(), C = m.C, R = body.classList.contains("in-app") ? Math.ceil(innerHeight / m.h) + 1 : (C === 7 ? 5 : 7);
    grid.style.setProperty("--hk-rows", R);
    var word = C === 7 ? PALABRA : PALABRA_CORTA, html = "";
    var codigo = '<div class="hk-c hk-code"><em>def acceso_seguro()</em><pre>for(cada_ingreso) {\n  verificar\n    .usuario()\n    .contrasena()\n    .codigo_2fa()\n  descifrar\n    .boveda()\n}\nwe_are {\n  .mdzcorp()\n}</pre></div>';
    for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
      if (r === 0 && c === 0) html += '<div class="hk-c hk-hi"' + (C === 7 ? "" : ' style="grid-column:span 5"') + '><span>Hola,<br>soy MDZ.</span><span>Tu bóveda<br>personal</span></div>';
      else if (r === 0 && C !== 7) continue;
      else if (C === 7 && r === 3 && c === 1) html += codigo;
      else if (C === 7 && r === 2 && word.charAt(c)) html += '<div class="hk-c"><span class="hk-l">' + word.charAt(c) + (c === word.length - 1 ? '<sup class="hk-tm">™</sup>' : "") + "</span></div>";
      else if (C !== 7 && r === 3 && c >= 1 && c <= 3) html += '<div class="hk-c"><span class="hk-l">' + word.charAt(c - 1) + (c === 3 ? '<sup class="hk-tm">™</sup>' : "") + "</span></div>";
      else html += '<div class="hk-c"></div>';
    }
    grid.innerHTML = html + estrellas(C, R);
  }
  construirFondo();

  var quieto = matchMedia("(prefers-reduced-motion: reduce)");
  function videoOn() {
    var on = !document.hidden && !quieto.matches && !body.classList.contains("lite");
    if (on) { var p = video.play(); if (p && p.catch) p.catch(function () {}); } else video.pause();
  }
  document.addEventListener("visibilitychange", videoOn);
  // la persona gira hacia ambos lados: al final de cada vuelta se desvanece suave, se refleja y vuelve a aparecer
  var ultimoT = 0, espejo = false, saliendo = false;
  video.addEventListener("timeupdate", function () {
    var t = video.currentTime, d = video.duration || 0;
    if (!quieto.matches && d && !saliendo && d - t < 0.9 && t > ultimoT) { saliendo = true; stage.classList.add("hk-fundido"); }
    if (t + 0.2 < ultimoT) {
      if (!quieto.matches) { espejo = !espejo; stage.classList.toggle("hk-espejo", espejo); }
      requestAnimationFrame(function () { stage.classList.remove("hk-fundido"); saliendo = false; });
    }
    ultimoT = t;
  });

  // ---------------- 4. RESUMEN EN LA MATRIZ ----------------
  function nodo(html) { var t = document.createElement("div"); t.innerHTML = html; return t; }
  function area(r, c, rs, cs) { return (r + 1) + " / " + (c + 1) + " / span " + (rs || 1) + " / span " + (cs || 1); }

  // ---- datos para los widgets (funciones globales de la app) ----
  function tieneMod(id) { return safe(function () { return enabledModules().some(function (m) { return m.id === id; }); }, false); }
  function navAttr(route) { return route ? ' data-act="nav" data-route="' + esc(route) + '" role="button" tabindex="0"' : ""; }
  function dinero(v) { return safe(function () { return money(v); }, "S/ " + (Number(v) || 0).toFixed(2)); }
  function widgets() {
    var W = { cubre: [] };
    var hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    var DIAS = 864e5;
    function rel(d) {
      var n = Math.round((new Date(d).setHours(0, 0, 0, 0) - hoy) / DIAS);
      return n <= 0 ? "Hoy" : n === 1 ? "Mañana" : "En " + n + " días";
    }
    // Finanzas
    safe(function () {
      if (!tieneMod("finanzas")) return;
      var t = finTotals(S.finMonth), max = Math.max(t.inc, t.out, 1);
      var etiqueta = safe(function () { return monthLabel(S.finMonth); }, "");
      W.balance = '<div class="hk-card hk-w hk-bal' + (t.bal < 0 ? " neg" : "") + '" style="grid-area:__AREA__"' + navAttr("finanzas") + '>' +
        '<header><span>Balance</span><small>' + esc(etiqueta) + '</small></header>' +
        '<b class="hk-big">' + esc(dinero(t.bal)) + '</b>' +
        '<ul class="hk-leg hk-col"><li>Ingresos <b>' + esc(dinero(t.inc)) + '</b></li><li>Gastos <b>' + esc(dinero(t.out)) + '</b></li></ul></div>';
      W.cubre.push("Balance");
      // gastos por categoría: solo texto
      var cats = Object.keys(t.cats).map(function (k) { return [k, t.cats[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
      var filas = cats.slice(0, 4).map(function (c) {
        var pc = t.out ? Math.round(c[1] / t.out * 100) : 0;
        return '<li><span>' + esc(c[0]) + '</span><i></i><b>' + esc(dinero(c[1])) + '</b><s>' + pc + '%</s></li>';
      }).join("");
      W.gastosN = Math.min(cats.length, 5);
      W.gastos = '<div class="hk-card hk-w hk-gastos" style="grid-area:__AREA__"' + navAttr("finanzas") + '>' +
        '<header><span>Gastos por categoría</span><small>' + esc(etiqueta) + '</small></header>' +
        (filas ? '<ul>' + filas + '</ul><footer><span>Total gastado</span><b>' + esc(dinero(t.out)) + '</b></footer>' : '<p class="hk-empty">Sin gastos en este periodo.</p>') + '</div>';
    });
    // Agenda: calendario del mes en un solo cuadro + próximos
    safe(function () {
      var ev = dueEntries(45), rutaAg = tieneMod("agenda") ? "agenda" : null;
      var y = hoy.getFullYear(), mo = hoy.getMonth(), conEv = {};
      ev.forEach(function (e) { if (e.d.getFullYear() === y && e.d.getMonth() === mo) conEv[e.d.getDate()] = (conEv[e.d.getDate()] || 0) + 1; });
      var primero = (new Date(y, mo, 1).getDay() + 6) % 7, total = new Date(y, mo + 1, 0).getDate();
      var celdas = "";
      ["L", "M", "M", "J", "V", "S", "D"].forEach(function (d) { celdas += "<i>" + d + "</i>"; });
      for (var k = 0; k < primero; k++) celdas += "<span></span>";
      for (var d = 1; d <= total; d++) {
        var cls = (d === hoy.getDate() ? "hoy " : "") + (conEv[d] ? "ev" : "") + (d < hoy.getDate() ? " pas" : "");
        celdas += '<span class="' + cls.trim() + '"' + (conEv[d] ? ' title="' + conEv[d] + ' evento(s)"' : "") + ">" + d + "</span>";
      }
      var mes = hoy.toLocaleDateString("es-PE", { month: "long" });
      var sig = ev[0];
      W.cal = '<div class="hk-card hk-w hk-cal" style="grid-area:__AREA__"' + navAttr(rutaAg) + '>' +
        '<header><span>' + esc(mes) + ' <small>' + y + '</small></span><small>' + ev.length + ' en 45 d</small></header>' +
        '<div class="hk-cal-g">' + celdas + '</div>' +
        (sig ? '<footer><b>' + sig.d.getDate() + '</b><span>' + esc(titleOf(sig.m, sig.it)) + '</span><s>' + esc(rel(sig.d)) + '</s></footer>' : '<footer><span>Sin eventos próximos</span></footer>') +
        '</div>';
      var filas = ev.slice(0, 4).map(function (e) {
        var mesc = e.d.toLocaleDateString("es-PE", { month: "short" }).replace(".", "");
        return '<li' + navAttr(e.m.id) + '><b>' + e.d.getDate() + '<small>' + esc(mesc) + '</small></b><span><strong>' + esc(titleOf(e.m, e.it)) + '</strong><s>' + esc(e.m.name || "") + ' · ' + esc(rel(e.d)) + '</s></span></li>';
      }).join("");
      var semana = ev.filter(function (e) { return e.d - hoy < 8 * DIAS; }).length;
      W.prox = '<div class="hk-card hk-w hk-prox" style="grid-area:__AREA__">' +
        '<header><span>Próximos</span><small>' + semana + ' esta semana</small></header>' +
        (filas ? "<ul>" + filas + "</ul>" : '<p class="hk-empty">Nada urgente.</p>') +
        (ev.length > 4 ? '<footer' + navAttr(rutaAg) + '>+' + (ev.length - 4) + ' más</footer>' : "") + '</div>';
      W.cubre.push("Próximos");
    });
    // Bóveda: salud de contraseñas
    safe(function () {
      if (!tieneMod("vault")) return;
      var v = vaultStats(), tot = Math.max(v.total, 1);
      var malas = Math.min(v.total, Math.max(v.weak, v.reused)), sanas = Math.max(0, v.total - malas);
      var salud = v.total ? Math.round(sanas / tot * 100) : 100;
      W.vault = '<div class="hk-card hk-w hk-vault" style="grid-area:__AREA__"' + navAttr("vault") + '>' +
        '<header><span>Bóveda</span><small>' + salud + '% sana</small></header>' +
        '<b class="hk-big">' + v.total + ' <small>accesos</small></b>' +
        '<ul class="hk-leg"><li><b>' + sanas + '</b> fuertes</li><li><b>' + v.weak + '</b> débiles</li><li><b>' + v.reused + '</b> repetidas</li></ul></div>';
      W.cubre.push("Bóveda");
    });
    // Pendientes
    safe(function () {
      if (!tieneMod("pendientes")) return;
      var m = modById("pendientes"), abiertos = itemsOf("pendientes").filter(function (i) { return !isDone(m, i); });
      var lista = abiertos.slice(0, 3).map(function (i) { return "<li><i></i><span>" + esc(titleOf(m, i)) + "</span></li>"; }).join("");
      W.pend = '<div class="hk-card hk-w hk-pend" style="grid-area:__AREA__"' + navAttr("pendientes") + '>' +
        '<header><span>Pendientes</span><small>' + abiertos.length + ' abiertas</small></header>' +
        (lista ? "<ul>" + lista + "</ul>" : '<p class="hk-empty">Todo al día ✓</p>') +
        (abiertos.length > 3 ? "<footer>+" + (abiertos.length - 3) + " más</footer>" : "") + '</div>';
      W.cubre.push("Pendientes");
    });
    // cuadro de "programación" con tus datos reales
    safe(function () {
      var l = ["for(hoy) {"];
      var v = safe(function () { return tieneMod("vault") ? vaultStats() : null; }, null);
      if (v) l.push("  boveda", "    .accesos(" + v.total + ")", "    .debiles(" + v.weak + ")");
      var ev = safe(function () { return dueEntries(45).length; }, null);
      if (ev !== null) l.push("  agenda", "    .proximos(" + ev + ")");
      var t = safe(function () { return tieneMod("finanzas") ? finTotals(S.finMonth) : null; }, null);
      if (t) l.push("  finanzas", "    .balance(" + Math.round(t.bal) + ")");
      l.push("}", "we_are {", "  .mdzcorp()", "}");
      W.codigo = '<div class="hk-card hk-w hk-code" style="grid-area:__AREA__"><em>def mdz_resumen()</em><pre>' + esc(l.join("\n")) + '</pre></div>';
    });
    W.marca = '<div class="hk-card hk-w hk-marca" style="grid-area:__AREA__"><header><span class="hk-mk"><i class="hk-logo"></i>MDZ</span></header><p>Privada.<br>Cifrada.<br>Tuya.</p></div>';
    return W;
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-hk-new]"); if (!b) return;
    e.preventDefault();
    safe(function () { if (!S.editOn) setEditMode(true); openItemForm(b.getAttribute("data-hk-new")); });
  });
  // V131: en la computadora la rueda del mouse desplaza la barra de lado
  document.addEventListener("wheel", function (e) {
    var d = e.target.closest && e.target.closest(".dock"); if (!d || d.scrollWidth <= d.clientWidth + 2 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    d.scrollLeft += e.deltaY; e.preventDefault();
  }, { passive: false });
  document.addEventListener("keydown", function (e) {
    var t = e.target;
    if ((e.key === "Enter" || e.key === " ") && t && t.getAttribute && t.getAttribute("role") === "button" && t.closest(".hk-home")) { e.preventDefault(); t.click(); }
  });

  function resumenMatriz(orig) {
    var t = nodo(orig);
    var kpis = Array.prototype.slice.call(t.querySelectorAll(".kpis .kpi"));
    var panels = Array.prototype.slice.call(t.querySelectorAll("section.panel"));
    var panelPor = function (txt) { return panels.filter(function (p) { var h = p.querySelector("h3"); return h && h.textContent.trim().indexOf(txt) === 0; })[0]; };
    var viene = panelPor("Lo que viene"), gastos = panelPor("Gastos"), rapido = panelPor("Registro");
    // V127: Registro rápido siempre visible (fuera del modo edición la app no lo pinta); al tocar abre edición y el formulario
    if (!rapido) rapido = safe(function () {
      if (!canEdit()) return null;
      var sec = document.createElement("section"); sec.className = "panel lg";
      sec.innerHTML = '<div class="panel-head"><h3>Registro rápido</h3></div><div class="quick">' + enabledModules().map(function (mo) { return '<button type="button" data-hk-new="' + esc(mo.id) + '">' + esc(mo.name) + "</button>"; }).join("") + "</div>";
      return sec;
    }, null);
    var pills = Array.prototype.slice.call(t.querySelectorAll(".hero .pill")).map(function (p) { return '<span class="' + (p.classList.contains("warn") ? "w" : "") + '">' + esc(p.textContent.trim()) + "</span>"; }).join("");
    var hora = new Date().getHours(), saludo = hora < 12 ? "Buenos días" : hora < 19 ? "Buenas tardes" : "Buenas noches";
    var nombre = safe(function () { return S.username; }, "") || "";
    var fecha = new Date().toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long", timeZone: "America/Lima" });
    var reloj = new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "America/Lima" });

    var m = medidas(), C = m.C, ocupado = {}, cardDe = {}, cards = [], maxR = 0;
    function poner(html, r, c, rs, cs) {
      rs = rs || 1; cs = cs || 1;
      for (var y = r; y < r + rs; y++) for (var x = c; x < c + cs; x++) { ocupado[y + "," + x] = true; cardDe[y + "," + x] = cards.length + 1; }
      maxR = Math.max(maxR, r + rs - 1);
      cards.push(html.split("__AREA__").join(area(r, c, rs, cs)));
    }
    function conArea(el, extra) { el.classList.add("hk-card"); if (extra) extra.split(" ").forEach(function (k) { el.classList.add(k); }); var st0 = (el.getAttribute("style") || "").trim(); el.setAttribute("style", (st0 ? st0.replace(/;?$/, ";") : "") + "grid-area:__AREA__"); return el.outerHTML; } // atributo literal: Safari reescribe style.gridArea en 4 propiedades y la tarjeta se salía a una 8.ª columna
    var saludoHTML = '<div class="hk-card hk-greet" style="grid-area:__AREA__"><small>Hola, soy MDZ.</small><strong>' + esc(saludo) + ",<br>" + esc(nombre) + '</strong><span><em>' + esc(fecha) + '</em><b class="hx-clk">' + esc(reloj) + "</b></span></div>";
    var buscarHTML = '<label class="hk-card hk-search" style="grid-area:__AREA__"><small>Buscar en todo</small><span><svg class="i"><use href="#i-search"/></svg><input type="search" data-hk-search placeholder="Escribe aquí…" autocomplete="off" aria-label="Buscar en todos los módulos"></span></label>';
    var estadoHTML = '<div class="hk-card hk-status" style="grid-area:__AREA__"><em>def mdz_estado()</em><div>' + pills + "</div></div>";
    var relojHTML = '<div class="hk-card hk-clock" style="grid-area:__AREA__"><em>mdz.reloj()</em><b class="hx-clk">' + esc(reloj) + "</b><small>Lima · PE</small></div>";
    // ---- widgets del panel de control (usan los datos reales de la app) ----
    var W = widgets();
    var cubiertos = W.cubre; // etiquetas de KPI que ya tienen widget propio
    var kpiHTML = kpis.filter(function (k) {
      var l = (k.querySelector(".kpi-top span") || k).textContent.trim();
      return !cubiertos.some(function (c) { return l.indexOf(c) === 0; });
    }).map(function (k) { return conArea(k, "hk-kpi"); });
    var letras = [];
    function libre(r, c, rs, cs) { for (var y = r; y < r + (rs || 1); y++) for (var x = c; x < c + (cs || 1); x++) if (ocupado[y + "," + x] || x >= C) return false; return true; }
    function ponerSi(html, r, c, rs, cs) { if (html) poner(html, r, c, rs, cs); return !!html; }

    if (C === 7) {
      // como la referencia: 5 filas con la persona; el centro (columnas 2 a 4) siempre libre
      poner(saludoHTML, 0, 0);
      ponerSi(W.balance, 0, 1);
      ponerSi(W.cal, 0, 5);
      ponerSi(W.prox, 0, 6);
      ponerSi(W.vault, 1, 0);
      ponerSi(W.pend, 1, 1);
      poner(buscarHTML, 1, 5);
      poner(W.marca, 1, 6);
      for (var c = 0; c < 7; c++) letras.push([2, c, PALABRA.charAt(c) + (c === 6 ? "™" : "")]);
      ponerSi(W.gastos, 4, 0);
      ponerSi(W.codigo, 3, 1);
      // exactamente 7 × 5: todo cabe en las celdas libres alrededor del rostro, sin filas extra
      var slots = [[3, 0], [3, 6], [3, 5], [4, 1], [4, 6], [4, 5]];
      if (rapido && libre(4, 5, 1, 2)) { poner(conArea(rapido, "hk-panel hk-quick"), 4, 5, 1, 2); rapido = null; }
      kpiHTML.forEach(function (h) { var s = slots.filter(function (p) { return libre(p[0], p[1]); })[0]; if (s) poner(h, s[0], s[1]); });
      if (rapido && libre(4, 5, 1, 2)) poner(conArea(rapido, "hk-panel hk-quick"), 4, 5, 1, 2);
      maxR = 4;
    } else if (m.tablet) {
      // iPad en vertical: como en horizontal, los datos rodean el rostro (columnas 1 a 3 libres desde la fila 1)
      poner(saludoHTML, 0, 0);
      ponerSi(W.balance, 0, 1);
      poner(buscarHTML, 0, 2);
      ponerSi(W.cal, 0, 3);
      ponerSi(W.prox, 0, 4);
      ponerSi(W.vault, 1, 0);
      ponerSi(W.pend, 1, 4);
      ponerSi(W.codigo, 2, 0);
      poner(W.marca, 2, 4);
      for (var t = 0; t < 3; t++) letras.push([3, t + 1, PALABRA_CORTA.charAt(t) + (t === 2 ? "™" : "")]);
      ponerSi(W.gastos, 4, 0);
      var huecos = [[3, 0], [3, 4], [4, 4], [5, 0], [5, 4], [6, 0], [6, 4], [7, 0], [7, 1], [7, 2], [7, 3], [7, 4]];
      kpiHTML.forEach(function (h) { var s2 = huecos.filter(function (p) { return libre(p[0], p[1]); })[0]; if (s2) poner(h, s2[0], s2[1]); });
      if (rapido) { var fr = maxR + 1; poner(conArea(rapido, "hk-panel hk-quick"), fr, 0, 1, 5); }
      maxR = Math.max(maxR, 6);
    } else {
      // teléfono (5 × 7): saludo arriba, la persona en las filas 1 a 5 con MDZ al centro; los datos debajo
      poner(saludoHTML, 0, 0, 1, 5);
      for (var i = 0; i < 3; i++) letras.push([3, i + 1, PALABRA_CORTA.charAt(i) + (i === 2 ? "™" : "")]);
      var r = 7;
      poner(buscarHTML, r, 0, 1, 5); r++;
      if (W.balance || W.vault) { ponerSi(W.balance, r, 0, 1, W.vault ? 3 : 5); ponerSi(W.vault, r, W.balance ? 3 : 0, 1, W.balance ? 2 : 5); r++; }
      if (W.cal) { poner(W.cal, r, 0, 2, 5); r += 2; }
      if (W.prox) { poner(W.prox, r, 0, 2, 5); r += 2; }
      var g = (W.pend ? [W.pend] : []).concat(kpiHTML), fila = 0;
      while (g.length) {
        if (g.length === 1) { poner(g.shift(), r, 0, 1, 5); r++; break; }
        var a1 = fila % 2 ? 2 : 3; poner(g.shift(), r, 0, 1, a1); poner(g.shift(), r, a1, 1, 5 - a1); r++; fila++;
      }
      if (W.gastos || W.codigo) { ponerSi(W.gastos, r, 0, 2, W.codigo ? 3 : 5); ponerSi(W.codigo, r, W.gastos ? 3 : 0, 2, W.gastos ? 2 : 5); r += 2; }
      if (rapido) { poner(conArea(rapido, "hk-panel hk-quick"), r, 0, 2, 5); r += 2; }
      // última fila: la marca de lado a lado (queda bajo la barra), así no hay filas vacías ni franjas
      poner(W.marca, r, 0, 1, 5); r++;
      maxR = Math.max(maxR, 6);
    }
    var R = maxR + 1, celdas = "";
    letras.forEach(function (l) { ocupado[l[0] + "," + l[1]] = "L" + l[2]; });
    for (var y = 0; y < R; y++) for (var x = 0; x < C; x++) {
      var o = ocupado[y + "," + x];
      if (o === true) continue;
      var a = area(y, x, 1, 1);
      celdas += typeof o === "string" ? '<div class="hk-c" style="grid-area:' + a + '"><span class="hk-l">' + esc(o.slice(1)).replace("™", '<sup class="hk-tm">™</sup>') + "</span></div>" : '<div class="hk-c" style="grid-area:' + a + '"></div>';
    }
    return '<div class="hk-home" style="--hk-cols:' + C + ";--hk-rows:" + R + '">' + celdas + cards.join("") + estrellas(C, R, cardDe) + "</div>";
  }
  safe(function () {
    if (typeof homeHTML !== "function") return;
    var homeOriginal = homeHTML;
    homeHTML = function () {
      var orig = homeOriginal.apply(this, arguments);
      var q = safe(function () { return S.query; }, "");
      if (q) return orig;
      return safe(function () { return resumenMatriz(orig); }, orig);
    };
  });

  // marcar pantalla actual
  function marcar() {
    safe(function () {
      body.dataset.route = (typeof S !== "undefined" && S.route) || "home";
      body.dataset.q = S && S.query ? "1" : "";
    });
    prepararBarra();
    alinear();
  }
  // el video del Resumen empieza justo donde empiezan los cuadros (por si el iPhone agrega margen arriba)
  function alinear() {
    var hh = document.querySelector(".hk-home");
    var top = hh ? Math.round(hh.getBoundingClientRect().top + (window.scrollY || 0)) : 0;
    root.style.setProperty("--hk-off", top + "px");
  }
  // ---------------- MASCOTA: ROBOT DE LA PORTADA (ya no araña) ----------------
  var ROBOT = '<path d="M32 9C22.6 9 16.5 15.4 16.5 24.5v6c0 5.6 2.9 9.5 6.8 11.3V46C16 47.8 10.5 51.5 8.6 60h46.8c-1.9-8.5-7.4-12.2-14.7-14v-4.2c3.9-1.8 6.8-5.7 6.8-11.3v-6C47.5 15.4 41.4 9 32 9z" style="fill:var(--hk-robot,#0f2b27)"/>' +
    '<path d="M23.5 17.5h17v12.5H38v2.5h-2.5v2h-7v-2H26V30h-2.5z" style="fill:var(--hk-face,#5eff88)"/>';
  safe(function () { var sym = $id("i-mdz"); if (sym) { sym.innerHTML = ROBOT; sym.setAttribute("fill", "none"); } });
  root.classList.add("hk-robot");

  // ---------------- VEHÍCULO: TARJETA DE ABASTECIMIENTO ----------------
  var ICONO_GRIFO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16"/><path d="M3 21h13"/><path d="M7 7h5v4H7z"/><path d="M15 10h1.5a1.5 1.5 0 0 1 1.5 1.5V16a1.5 1.5 0 0 0 3 0V8.5L18 6"/></svg>';
  function grupoComb(t) { t = String(t || "").toUpperCase(); return /GLP|GNV/.test(t) ? "glp" : "gas"; }
  var TANQUE_GAS_KEY = "mdz_tanque_gas";
  function tanqueGas() { var n = parseFloat(safe(function () { return localStorage.getItem(TANQUE_GAS_KEY); }, "")); return n > 0 ? n : 12; }
  // dos tanques: GLP (siempre se carga en 0) y gasolina (la del encendido)
  function tanqueInfo(g) {
    var num = function (v) { return Number(String(v == null ? "" : v).replace(/[^0-9.\-]/g, "")) || 0; };
    var fills = safe(function () { return itemsOf("combustible"); }, []).filter(function (it) { return grupoComb(it.data.tipo) === g; }).map(function (it) {
      var gal = num(it.data.galones), imp = num(it.data.importe), pr = num(it.data.precio);
      return { gal: gal || (pr && imp ? imp / pr : 0), imp: imp, pr: pr || (gal && imp ? imp / gal : 0), km: num(it.data.km), fecha: String(it.data.fecha || ""), tipo: it.data.tipo || "" };
    }).sort(function (a, b) { return b.fecha.localeCompare(a.fecha) || b.km - a.km; });
    var ult = fills[0] || null, cap = g === "glp" ? tanqueGal() : tanqueGas();
    var pc = ult ? Math.max(0, Math.min(100, Math.round(ult.gal / cap * 100))) : 0;
    // consumo entre cargas de gasolina: galones de la carga anterior repartidos en los km y días hasta la siguiente
    var cons = null;
    for (var i = 0; i < fills.length - 1 && !cons; i++) {
      var c = fills[i], p = fills[i + 1];
      var km = c.km && p.km ? c.km - p.km : 0, dd = (new Date(c.fecha + "T00:00") - new Date(p.fecha + "T00:00")) / 864e5;
      if (p.gal && (km > 0 || dd > 0)) cons = { por100: km > 0 ? p.gal / km * 100 : 0, porDia: dd > 0 ? p.gal / dd : 0, km: km, dias: dd };
    }
    return { g: g, ult: ult, cap: cap, pc: pc, n: fills.length, cons: cons };
  }

  // ---- rendimiento de combustible (Andrea carga siempre con el tanque en 0) ----
  // lo recorrido entre dos cargas lo rindió la carga ANTERIOR: km / galones de esa carga.
  // Una placa vacía no corta el tramo (antes, una carga sin placa y otra con placa daban "—").
  safe(function () {
    if (typeof fuelStats !== "function") return;
    var fuelOriginal = fuelStats;
    fuelStats = function () {
      var st = fuelOriginal.apply(this, arguments);
      return safe(function () {
        var num = function (v) { return Number(String(v == null ? "" : v).replace(/[^0-9.\-]/g, "")) || 0; };
        var pl = function (v) { return String(v || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, ""); };
        var fill = itemsOf("combustible").map(function (it) { return { it: it, km: num(it.data.km), gal: num(it.data.galones), imp: num(it.data.importe), fecha: String(it.data.fecha || ""), placa: pl(it.data.placa) }; });
        var by = new Map(), tDist = 0, tGal = 0, tImp = 0, dImp = 0, porGrupo = {};
        ["glp", "gas"].forEach(function (g) {
        var conKm = fill.filter(function (f) { return f.km > 0 && grupoComb(f.it.data.tipo) === g; }).sort(function (a, b) { return a.km - b.km || a.fecha.localeCompare(b.fecha); });
        var gD = 0, gG = 0;
        for (var i = 0; i < conKm.length; i++) {
          var c = conKm[i], p = null;
          for (var k = i - 1; k >= 0; k--) { var q = conKm[k]; if (!q.placa || !c.placa || q.placa === c.placa) { p = q; break; } }
          if (!p) continue;
          var dist = c.km - p.km;
          if (dist <= 0 || dist > 3000 || !p.gal) continue;
          var x = { dist: dist, gal: p.gal, imp: p.imp, kmgal: dist / p.gal, costkm: p.imp ? p.imp / dist : 0, from: p.km };
          by.set(c.it.id, x); gD += dist; gG += p.gal;
          if (g === "glp" || !porGrupo.glp) { /* el rendimiento principal es el del GLP */ }
          if (g === "glp") { tDist += dist; tGal += p.gal; if (p.imp) { tImp += p.imp; dImp += dist; } }
        }
        porGrupo[g] = { dist: gD, gal: gG, kmgal: gG ? gD / gG : 0 };
        });
        if (!tDist && porGrupo.gas && porGrupo.gas.dist) { tDist = porGrupo.gas.dist; tGal = porGrupo.gas.gal; }
        st.porGrupo = porGrupo;
        if (!by.size) return st;
        st.by = by; st.tDist = tDist; st.kmgal = tGal ? tDist / tGal : 0; st.costkm = dImp ? tImp / dImp : 0;
        return st;
      }, st);
    };
  });

  var TANQUE_KEY = "mdz_tanque_gal";
  function tanqueGal() { var n = parseFloat(safe(function () { return localStorage.getItem(TANQUE_KEY); }, "")); return n > 0 ? n : 10; }
  function vehiculoCard() {
    return safe(function () {
      var m = modById("coche"); if (!m) return "";
      var items = itemsOf("coche"), pend = items.filter(function (i) { return !isDone(m, i); });
      var deuda = pend.reduce(function (a, i) { return a + (Number(i.data.monto) || 0); }, 0);
      var f = safe(function () { return tieneMod("combustible") ? fuelStats() : null; }, null);
      var hoy = new Date(); hoy.setHours(0, 0, 0, 0);
      var prox = pend.map(function (i) { var d = i.data.vence ? new Date(i.data.vence + "T00:00") : null; return { i: i, d: d }; })
        .filter(function (x) { return x.d && !isNaN(x.d); }).sort(function (a, b) { return a.d - b.d; })[0];
      var kmAviso = null;
      if (f && f.lastKm) items.forEach(function (i) { var pk = Number(i.data.proximo_km) || 0; if (pk > f.lastKm && (!kmAviso || pk - f.lastKm < kmAviso.n)) kmAviso = { n: pk - f.lastKm, t: titleOf(m, i) }; });
      function dias(d) { var n = Math.round((d - hoy) / 864e5); return n < 0 ? "vencido hace " + (-n) + " d" : n === 0 ? "hoy" : "en " + n + " días"; }
      // tanque: lo que cargaste la última vez frente a la capacidad (siempre cargas con el tanque en 0)
      var ult = f && f.last ? f.last : null;
      var gal = ult ? (ult.gal || (ult.pr && ult.imp ? ult.imp / ult.pr : 0)) : 0;
      var precio = ult ? (ult.pr || (gal && ult.imp ? ult.imp / gal : 0)) : 0;
      var cap = tanqueGal(), pc = Math.max(0, Math.min(100, Math.round(gal / cap * 100)));
      var ultD = ult && ult.fecha ? new Date(ult.fecha + "T00:00") : null;
      var hace = ultD ? Math.max(0, Math.round((hoy - ultD) / 864e5)) : null;
      var galTxt = function (n) { return Number(n).toLocaleString("es-PE", { maximumFractionDigits: 3 }); };
      var stat = function (k, v, sub) { return '<div class="hk-vs"><small>' + esc(k) + '</small><b>' + v + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : "") + '</div>'; };
      var enComb = body.dataset.route === "combustible";
      return '<section class="hk-veh" aria-label="Vehículo y abastecimiento">' +
        '<header><span class="hk-veh-ico">' + ICONO_GRIFO + '</span><div><small>Vehículo · abastecimiento</small><strong>Estado del vehículo</strong></div>' +
          '<div class="hk-veh-tabs" role="tablist"><button type="button" role="tab" data-act="nav" data-route="coche" aria-selected="' + !enComb + '">Mantenimiento</button><button type="button" role="tab" data-act="nav" data-route="combustible" aria-selected="' + enComb + '">Abastecimiento</button></div></header>' +
        '<div class="hk-veh-in">' +
          '<div class="hk-tanques">' + [tanqueInfo("glp"), tanqueInfo("gas")].map(function (t) {
            var nombre = t.g === "glp" ? "GLP" : "Gasolina";
            var pie = t.g === "gas" && t.cons ? (t.cons.por100 ? "≈ " + t.cons.por100.toFixed(1) + " gal / 100 km" : "≈ " + t.cons.porDia.toFixed(2) + " gal / día") : (t.ult ? "hace " + Math.max(0, Math.round((hoy - new Date(t.ult.fecha + "T00:00")) / 864e5)) + " d" : "");
            return '<div class="hk-tanque-w hk-t-' + t.g + '"><em class="hk-t-nom">' + nombre + '</em><div class="hk-tanque" style="--p:' + t.pc + '"><i></i><span><b>' + (t.ult ? t.pc + "%" : "—") + '</b><small>' + (t.ult ? galTxt(t.ult.gal) + " de " + galTxt(t.cap) + " gal" : "sin cargas") + '</small></span></div>' +
              '<label class="hk-cap">Tanque <input type="number" min="1" max="40" step="0.5" value="' + t.cap + '" ' + (t.g === "glp" ? "data-hk-tanque" : "data-hk-tanque-gas") + ' aria-label="Capacidad del tanque de ' + nombre + ' en galones"> gal</label>' +
              (pie ? '<span class="hk-t-pie">' + esc(pie) + "</span>" : "") + "</div>";
          }).join("") + "</div>" +
          '<div class="hk-veh-g">' +
            stat("Último abastecimiento", ult ? esc(galTxt(gal)) + " <i>gal</i>" : "—", ult ? dinero(ult.imp) + (precio ? " · " + dinero(precio) + "/gal" : "") + (hace === null ? "" : " · " + (hace === 0 ? "hoy" : "hace " + hace + " d")) : "Registra tu primera carga") +
            stat("Rendimiento", f && f.kmgal ? esc(f.kmgal.toFixed(1)) + " <i>km/gal</i>" : "—", f && f.monthImp ? "Este mes " + dinero(f.monthImp) : "Anota el km en cada carga") +
            stat("Por pagar", esc(dinero(deuda)), pend.length + " pendiente(s)") +
            stat("Próximo vencimiento", prox ? esc(dias(prox.d)) : "—", prox ? titleOf(m, prox.i) : (kmAviso ? kmAviso.t + " en " + kmAviso.n.toLocaleString("es-PE") + " km" : "Sin fechas")) +
          '</div></div>' +
        (safe(function () { return canTouch(); }, false) ? '<footer class="hk-veh-acts"><button type="button" data-act="new" data-mod="combustible">+ Registrar abastecimiento</button><button type="button" data-act="new" data-mod="coche">+ Mantenimiento o pago</button></footer>' : "") +
        '</section>';
    }, "");
  }
  document.addEventListener("change", function (e) {
    var t = e.target; if (!t.matches || !t.matches("[data-hk-tanque], [data-hk-tanque-gas]")) return;
    var n = parseFloat(t.value); if (!(n > 0)) return;
    safe(function () { localStorage.setItem(t.matches("[data-hk-tanque-gas]") ? TANQUE_GAS_KEY : TANQUE_KEY, String(n)); });
    var v = $id("view"), c = v && v.querySelector(".hk-veh"); if (c) { c.remove(); ponerVehiculo(); }
  });
  function ponerVehiculo() {
    safe(function () {
      if ((body.dataset.route !== "coche" && body.dataset.route !== "combustible") || S.query) return;
      var v = $id("view"); if (!v || v.querySelector(".hk-veh")) return;
      var head = v.querySelector(".mod-head"); var html = vehiculoCard(); if (!html) return;
      if (head) head.insertAdjacentHTML("afterend", html); else v.insertAdjacentHTML("afterbegin", html);
    });
  }

  safe(function () {
    if (typeof render !== "function") return;
    var renderOriginal = render;
    render = function () { medidas(); var out = renderOriginal.apply(this, arguments); marcar(); ponerVehiculo(); return out; };
  });
  var view = $id("view");
  if (view) new MutationObserver(function () { marcar(); ponerEnAjustes(); ponerVehiculo(); }).observe(view, { childList: true });

  // buscar desde el Resumen
  document.addEventListener("input", function (e) {
    var t = e.target; if (!t.matches || !t.matches("[data-hk-search]")) return;
    var gs = $id("globalSearch"); if (!gs) return;
    var v = t.value; gs.value = v;
    gs.dispatchEvent(new Event("input", { bubbles: true }));
    setTimeout(function () { var g = $id("globalSearch"); if (g) { g.focus(); try { g.setSelectionRange(v.length, v.length); } catch (x) {} } }, 0);
  });

  // ---------------- 5. MENÚ "MDZ" EN LA BARRA ----------------
  var menu = document.createElement("div");
  menu.className = "hk-menu"; menu.id = "hkMenu"; menu.setAttribute("role", "dialog"); menu.setAttribute("aria-label", "Menú MDZ");
  menu.innerHTML =
    '<div class="hk-menu-head"><span class="hk-logo"></span><b>MDZ</b><small>Sanctuary · v132</small></div>' +
    '<h4>Color</h4><div class="hk-pal-grid">' + swatches() + "</div>" +
    '<h4>Estilo</h4><div class="hk-seg"><button type="button" data-hk-style="mint">Menta</button><button type="button" data-hk-style="glass">Liquid glass</button></div>' +
    '<div class="hk-menu-acts"><button type="button" data-act="lock"><svg class="i"><use href="#i-lock"/></svg>Bloquear</button><button type="button" data-act="logout" class="out"><svg class="i"><use href="#i-logout"/></svg>Salir</button></div>';
  body.appendChild(menu);
  aplicarColor(leerColor()); aplicarEstilo();

  function abrirMenu(anchor) {
    var r = anchor.getBoundingClientRect(), W = Math.min(300, innerWidth - 20);
    menu.style.width = W + "px";
    menu.style.left = Math.max(10, Math.min(innerWidth - W - 10, r.left)) + "px";
    menu.style.bottom = (innerHeight - r.top + 12) + "px";
    menu.classList.add("open"); anchor.setAttribute("aria-expanded", "true");
  }
  function cerrarMenu() {
    menu.classList.remove("open");
    var b = document.querySelector(".dock-brand"); if (b) b.setAttribute("aria-expanded", "false");
  }
  document.addEventListener("click", function (e) {
    var p = e.target.closest("button[data-hk]");
    if (p) { aplicarColor(p.dataset.hk); return; }
    var s = e.target.closest("[data-hk-style]");
    if (s) {
      safe(function () { prefs.th10 = s.dataset.hkStyle; savePrefs(); });
      aplicarEstilo();
      if (body.dataset.route === "settings") safe(function () { render(); });
      return;
    }
    var b = e.target.closest(".dock-brand");
    if (b) { menu.classList.contains("open") ? cerrarMenu() : abrirMenu(b); return; }
    if (e.target.closest("#hkMenu [data-act]")) { cerrarMenu(); return; }
    if (!e.target.closest("#hkMenu")) cerrarMenu();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") cerrarMenu();
    if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("dock-brand")) { e.preventDefault(); e.target.click(); }
  });

  // la marca de la barra se vuelve un botón
  var dock = $id("dock");
  function prepararBarra() {
    if (!dock) return;
    var b = dock.querySelector(".dock-brand");
    if (b && !b.dataset.hk) {
      b.dataset.hk = "1"; b.setAttribute("role", "button"); b.setAttribute("tabindex", "0");
      b.setAttribute("aria-haspopup", "dialog"); b.setAttribute("aria-controls", "hkMenu"); b.setAttribute("aria-expanded", "false"); b.title = "Colores, estilo y sesión";
      b.innerHTML = '<span class="hk-logo"></span><b>MDZ</b><svg class="hk-chev" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 6.5 5 3.5l3 3"/></svg>';
    }
    // solo íconos: el nombre queda como ayuda al pasar el mouse y para lectores de pantalla
    Array.prototype.forEach.call(dock.querySelectorAll(".dock-btn"), function (x) {
      var sp = x.querySelector("span"), n = sp ? sp.textContent.trim() : "";
      if (n && !x.title) { x.title = n; x.setAttribute("aria-label", n); }
      // Vehículo y Combustible son un solo módulo
      if (x.dataset.route === "combustible" && safe(function () { return !!modById("coche"); }, false)) x.hidden = true;
      if (x.dataset.route === "coche") x.classList.toggle("active", body.dataset.route === "coche" || body.dataset.route === "combustible");
    });
    // el asistente MDZ vive dentro de la barra, junto a los módulos (el botón flotante se oculta)
    if (!dock.querySelector(".hk-ask")) {
      var ask = document.createElement("button");
      ask.type = "button"; ask.className = "dock-btn hk-ask"; ask.title = "Pregúntale a MDZ (Ctrl+K)"; ask.setAttribute("aria-label", "Pregúntale a MDZ");
      ask.innerHTML = '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="7" width="14" height="11" rx="3"/><path d="M12 7V4M9.5 12h.01M14.5 12h.01M9.5 15h5"/></svg><span>Asistente</span>';
      ask.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); var f = $id("r9Fab"); if (f) f.click(); });
      var marca = dock.querySelector(".dock-brand");
      if (marca && marca.nextSibling) dock.insertBefore(ask, marca.nextSibling); else dock.appendChild(ask);
    }
  }
  if (dock) new MutationObserver(prepararBarra).observe(dock, { childList: true });
  prepararBarra();

  // ---------------- 6. AJUSTES › APARIENCIA ----------------
  function ponerEnAjustes() {
    if (!view || view.querySelector(".hk-set")) return;
    var est = view.querySelector("[data-th10]"); if (!est) return;
    var fila = est.closest(".set-row") || est.parentElement; if (!fila) return;
    fila.insertAdjacentHTML("afterend", '<div class="set-row hk-set" style="display:block"><div class="t"><b>Color</b><small>También lo cambias tocando “MDZ” en la barra de abajo.</small></div><div class="hk-pal-grid">' + swatches() + "</div></div>");
    aplicarColor(leerColor());
  }

  // ---------------- 7. CAMBIOS DE TAMAÑO ----------------
  var C0 = cols(), W0 = innerWidth, H0 = innerHeight;
  addEventListener("mdz-remedir", function () { altoFijo = 0; medidas(); construirFondo(); alinear(); if (body.classList.contains("in-app") && body.dataset.route === "home") safe(function () { render(); }); });
  addEventListener("resize", function () {
    medidas(); alinear();
    if (innerWidth !== W0) cerrarMenu();
    var C1 = cols();
    if (C1 !== C0 || innerWidth !== W0 || innerHeight !== H0) { construirFondo(); W0 = innerWidth; H0 = innerHeight; }
    if (C1 !== C0) { C0 = C1; if (body.classList.contains("in-app") && body.dataset.route === "home") safe(function () { render(); }); }
  });

  // ---------------- 8. SIN ARAÑA DE FONDO DENTRO DE LA APP ----------------
  safe(function () {
    if (typeof Spider !== "undefined" && Spider && typeof Spider.wanted === "function") {
      var quiere = Spider.wanted;
      Spider.wanted = function () { return body.classList.contains("in-app") ? false : quiere.call(Spider); };
    }
  });
  var dentro = null;
  function alCambiar() {
    videoOn();
    var ahora = body.classList.contains("in-app");
    if (ahora === dentro) return; dentro = ahora; cerrarMenu(); medidas(); construirFondo(); marcar(); aplicarEstilo();
    if (ahora) safe(function () { if (typeof Spider !== "undefined") Spider.setMode("app"); });
  }

  // ================= V121 =================
  // ---- 1. Listas compactas en todos los módulos: una fila por registro; se abre al tocarla ----
  var abiertos = {};
  function idDe(card) { var x = card.querySelector("[data-id]"); return x ? x.getAttribute("data-id") : ""; }
  function resumenDe(card) {
    var filas = card.querySelectorAll(".card-body .v-row");
    for (var i = 0; i < filas.length; i++) {
      var v = filas[i].querySelector(".v-val"); if (!v || v.classList.contains("v-secret")) continue;
      var k = filas[i].firstElementChild ? filas[i].firstElementChild.textContent.trim() : "";
      var t = v.cloneNode(true); var soon = t.querySelector(".soon, .late, span"); var extra = soon ? soon.textContent.trim() : ""; if (soon) soon.remove();
      var txt = t.textContent.replace(/\s+/g, " ").trim(); if (!txt) continue;
      return '<span class="hk-fila-k">' + esc(k) + '</span><span class="hk-fila-v">' + esc(txt) + "</span>" + (extra ? '<span class="hk-fila-x">' + esc(extra) + "</span>" : "");
    }
    return "";
  }
  function compactar() {
    safe(function () {
      if (!view || view.querySelector(".hk-home")) return;
      view.querySelectorAll(".cards").forEach(function (lista) {
        lista.classList.add("hk-lista");
        lista.querySelectorAll(":scope > article.card").forEach(function (card) {
          if (card.dataset.hkFila) return;
          card.dataset.hkFila = "1";
          var id = idDe(card), head = card.querySelector(".card-head"); if (!head) return;
          var res = document.createElement("div"); res.className = "hk-fila-res"; res.innerHTML = resumenDe(card);
          var flecha = document.createElement("button"); flecha.type = "button"; flecha.className = "hk-fila-btn"; flecha.setAttribute("aria-label", "Abrir"); flecha.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
          head.appendChild(res); head.appendChild(flecha);
          head.setAttribute("role", "button"); head.setAttribute("tabindex", "0");
          if (abiertos[id]) card.classList.add("hk-abierta");
          head.setAttribute("aria-expanded", String(!!abiertos[id]));
        });
      });
    });
  }
  document.addEventListener("click", function (e) {
    var head = e.target.closest && e.target.closest(".hk-lista article.card > .card-head");
    if (!head) return;
    if (e.target.closest("a, input, select, textarea") || (e.target.closest("button") && !e.target.closest(".hk-fila-btn"))) return;
    var card = head.parentElement, id = idDe(card), on = !card.classList.contains("hk-abierta");
    card.classList.toggle("hk-abierta", on); head.setAttribute("aria-expanded", String(on));
    if (id) { if (on) abiertos[id] = 1; else delete abiertos[id]; }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    var head = e.target.closest && e.target.closest(".hk-lista article.card > .card-head"); if (!head || e.target !== head) return;
    e.preventDefault(); head.click();
  });

  // ---- 2. Ajustes: sin el panel "Cómo se protege tu información" ----
  function quitarProteccion() {
    safe(function () {
      if (!view) return;
      view.querySelectorAll("section.panel, .panel").forEach(function (p) {
        var h = p.querySelector("h3"); if (h && /^C[oó]mo se protege/i.test(h.textContent.trim())) p.remove();
      });
    });
  }

  // ---- 3. Finanzas: gasto / ingreso directo en cada cuenta + historial del saldo inicial ----
  function cuentasRapidas() {
    safe(function () {
      if (!view || body.dataset.route !== "finanzas") return;
      // "Gasto por categoría" va debajo de Mis cuentas
      var cuentasP = view.querySelector(".acc-panel"), barras = view.querySelector(".bars");
      var catP = barras ? barras.closest(".panel") : null;
      if (cuentasP && catP && catP !== cuentasP && (catP.compareDocumentPosition(cuentasP) & Node.DOCUMENT_POSITION_FOLLOWING)) cuentasP.after(catP);
      view.querySelectorAll(".acc-grid .acc-card").forEach(function (c) {
        if (c.querySelector(".hk-acc-q")) return;
        var nm = c.querySelector(".acc-name"); var cuenta = nm ? nm.textContent.trim() : "";
        if (cuenta === "Sin cuenta") { c.hidden = true; c.style.display = "none"; return; } // oculta: los movimientos siguen guardados
        if (!cuenta) return;
        var col = (c.getAttribute("style") || "").match(/--ac:\s*([^;]+)/); if (col) c.style.setProperty("--hk-acc", col[1].trim());
        c.insertAdjacentHTML("beforeend", '<span class="hk-acc-q"><button type="button" data-hk-acc="Gasto" data-cuenta="' + esc(cuenta) + '">− Gasto</button><button type="button" data-hk-acc="Ingreso" data-cuenta="' + esc(cuenta) + '">+ Ingreso</button></span>');
      });
    });
  }
  function ponerCampo(form, key, val) {
    var el = form.querySelector("#f_" + key) || form.querySelector('[name="' + key + '"]'); if (!el) return;
    if (el.tagName === "SELECT" && ![].some.call(el.options, function (o) { return o.value === val; })) return;
    el.value = val; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-hk-acc]"); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var tipo = b.getAttribute("data-hk-acc"), cuenta = b.getAttribute("data-cuenta");
    safe(function () {
      if (!canTouch()) { var t = $id("editToggle"); if (t) t.click(); }
      setTimeout(function () {
        safe(function () { openItemForm("finanzas"); });
        setTimeout(function () {
          var f = $id("itemForm"); if (!f) return;
          ponerCampo(f, "tipo", tipo); ponerCampo(f, "cuenta", cuenta);
          var h = document.querySelector(".modal-card h3"); if (h && !h.querySelector(".hk-acc-tag")) h.insertAdjacentHTML("beforeend", ' <span class="hk-acc-tag">' + esc(tipo) + " · " + esc(cuenta) + "</span>");
          var m = f.querySelector("#f_monto"); if (m) m.focus();
        }, 60);
      }, canTouch() ? 0 : 250);
    });
  }, true);
  // historial: cada vez que cambias el saldo inicial, el valor anterior queda guardado (cifrado junto a tus módulos)
  safe(function () {
    if (typeof submitAccForm !== "function") return;
    var accOriginal = submitAccForm;
    submitAccForm = function (f) {
      safe(function () {
        var fin = modById("finanzas"), name = modalCtx && modalCtx.name; if (!fin || !name) return;
        var antes = (fin.accounts || {})[name]; if (!antes) return;
        var raw = f.elements.inicial.value.trim(), nuevo = raw === "" ? "" : Number(raw), desde = f.elements.desde.value || "";
        if (String(antes.inicial) === String(nuevo) && String(antes.desde || "") === desde) return;
        var h = Object.assign({}, fin.accountsHist || {}); h[name] = (h[name] || []).concat([{ inicial: antes.inicial, desde: antes.desde || "", hasta: new Date().toISOString() }]).slice(-40);
        fin.accountsHist = h;
      });
      return accOriginal.apply(this, arguments);
    };
  });
  safe(function () {
    if (typeof openAccEdit !== "function") return;
    var abrirOriginal = openAccEdit;
    openAccEdit = function (name) {
      var out = abrirOriginal.apply(this, arguments);
      safe(function () {
        var fin = modById("finanzas"); var h = name && fin && fin.accountsHist ? (fin.accountsHist[name] || []) : [];
        var form = $id("accForm"); if (!form || !h.length) return;
        var filas = h.slice().reverse().map(function (x) {
          var d = new Date(x.hasta), cuando = isNaN(d) ? "" : d.toLocaleDateString("es-PE", { day: "2-digit", month: "short", year: "numeric" });
          return '<li><b>' + esc(money(Number(x.inicial) || 0)) + '</b><span>desde ' + esc(x.desde || "—") + '</span><em>cambiado el ' + esc(cuando) + "</em></li>";
        }).join("");
        form.insertAdjacentHTML("afterend", '<div class="hk-acc-hist"><small>Historial del saldo inicial</small><ul>' + filas + "</ul></div>");
      });
      return out;
    };
  });

  // ---- 4. Observador: aplica todo cada vez que la vista cambia ----
  var pendiente = false;
  if (view) new MutationObserver(function () {
    if (pendiente) return; pendiente = true;
    requestAnimationFrame(function () { pendiente = false; compactar(); quitarProteccion(); cuentasRapidas(); });
  }).observe(view, { childList: true, subtree: true });


  // ================= V124 · Comparador de precios + proyección de recarga =================
  // módulo nuevo: se agrega a la lista de módulos de la app (se guarda cifrado en tu base de datos como los demás)
  safe(function () {
    if (typeof DEFAULT_MODULES === "undefined" || DEFAULT_MODULES.some(function (m) { return m.id === "precios"; })) return;
    DEFAULT_MODULES.push({ id: "precios", name: "Precios", icon: "i-tag", color: "#4fe8ff", desc: "Compara precios por tienda y fecha: celulares, tablets, electrodomésticos, entradas a conciertos…", builtin: true, enabled: true, fields: [
      { key: "concepto", label: "Producto o evento", type: "text", title: true, required: true },
      { key: "categoria", label: "Categoría", type: "select", options: ["Celulares", "Tablets", "Cómputo", "Electrodomésticos", "Conciertos y entradas", "Otros"], chip: true },
      { key: "fecha", label: "Fecha", type: "date", card: true, default: "today" },
      { key: "precio1", label: "Precio 1", type: "money", card: true },
      { key: "tienda1", label: "Tienda 1", type: "text" },
      { key: "precio2", label: "Precio 2", type: "money", card: true },
      { key: "tienda2", label: "Tienda 2", type: "text" },
      { key: "precio3", label: "Precio 3", type: "money", card: true },
      { key: "tienda3", label: "Tienda 3", type: "text" },
      { key: "estado", label: "Estado", type: "select", options: ["Nuevo", "Seminuevo", "Usado", "Preventa", "Agotado"], chip: true },
      { key: "decision", label: "Decisión", type: "select", options: ["Comparando", "Comprado", "Descartado"], chip: true, default: "Comparando" },
      { key: "link", label: "Enlace", type: "url" },
      { key: "detalles", label: "Observaciones", type: "textarea", card: true }] });
  });
  // ícono de etiqueta de precio
  safe(function () {
    if (document.getElementById("i-tag")) return;
    var ref = document.getElementById("i-cart"); if (!ref || !ref.parentNode) return;
    var ns = "http://www.w3.org/2000/svg", sym = document.createElementNS(ns, "symbol");
    sym.setAttribute("id", "i-tag"); sym.setAttribute("viewBox", "0 0 24 24");
    sym.innerHTML = '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="7.5" cy="7.5" r="1.6" fill="currentColor"/>';
    ref.parentNode.appendChild(sym);
  });
  function numero(v) { return Number(String(v == null ? "" : v).replace(/[^0-9.\-]/g, "")) || 0; }
  function mejorPrecio(d) {
    var op = [1, 2, 3].map(function (n) { return { p: numero(d["precio" + n]), t: String(d["tienda" + n] || "").trim() || ("Precio " + n) }; }).filter(function (x) { return x.p > 0; });
    if (!op.length) return null;
    op.sort(function (a, b) { return a.p - b.p; });
    return { p: op[0].p, t: op[0].t, max: op[op.length - 1].p, n: op.length };
  }
  function clave(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim(); }
  function panelPrecios() {
    safe(function () {
      if (!view || body.dataset.route !== "precios" || view.querySelector(".hk-precios")) return;
      var items = itemsOf("precios"); if (!items.length) return;
      var grupos = {};
      items.forEach(function (it) { var b = mejorPrecio(it.data); if (!b) return; var k = clave(it.data.concepto); (grupos[k] = grupos[k] || []).push({ it: it, b: b, f: String(it.data.fecha || it.updated_at || "").slice(0, 10) }); });
      var filas = Object.keys(grupos).map(function (k) {
        var g = grupos[k].sort(function (a, b) { return a.f.localeCompare(b.f); });
        var ult = g[g.length - 1], prim = g[0], min = g.reduce(function (a, x) { return x.b.p < a.b.p ? x : a; }, g[0]);
        var cambio = g.length > 1 && prim.b.p ? (ult.b.p - prim.b.p) / prim.b.p * 100 : null;
        var ahorro = ult.b.max - ult.b.p;
        var fecha = function (f) { var d = new Date(f + "T00:00"); return isNaN(d) ? "—" : d.toLocaleDateString("es-PE", { day: "2-digit", month: "short" }); };
        return '<tr><td><b>' + esc(ult.it.data.concepto) + '</b><small>' + esc(ult.it.data.categoria || "") + (ult.it.data.estado ? " · " + esc(ult.it.data.estado) : "") + '</small></td>' +
          '<td class="n">' + esc(money(ult.b.p)) + '<small>' + esc(ult.b.t) + " · " + esc(fecha(ult.f)) + '</small></td>' +
          '<td class="n">' + (ahorro > 0 ? esc(money(ahorro)) + '<small>entre ' + ult.b.n + ' tiendas</small>' : "—") + '</td>' +
          '<td class="n">' + esc(money(min.b.p)) + '<small>' + esc(fecha(min.f)) + '</small></td>' +
          '<td class="n ' + (cambio === null ? "" : cambio > 0 ? "sube" : cambio < 0 ? "baja" : "") + '">' + (cambio === null ? "—" : (cambio > 0 ? "▲ " : cambio < 0 ? "▼ " : "") + Math.abs(cambio).toFixed(1) + "%") + '<small>' + (g.length > 1 ? g.length + " registros" : "1 registro") + '</small></td></tr>';
      }).join("");
      var html = '<section class="panel lg hk-precios"><div class="panel-head"><div><h3>Comparador</h3><p>El mejor precio de cada producto, cuánto ahorras entre tiendas y cómo cambió desde tu primer registro.</p></div></div>' +
        '<div class="hk-precios-t"><table><thead><tr><th>Producto</th><th>Mejor precio hoy</th><th>Ahorro</th><th>Más bajo visto</th><th>Variación</th></tr></thead><tbody>' + filas + '</tbody></table></div></section>';
      var head = view.querySelector(".summary") || view.querySelector(".mod-head");
      if (head) head.insertAdjacentHTML("afterend", html); else view.insertAdjacentHTML("afterbegin", html);
    });
  }

  // ---- combustible: dónde tocaría la próxima recarga de GLP ----
  function proyeccion() {
    return safe(function () {
      var f = fuelStats(); if (!f || !f.kmgal) return null;
      var t = tanqueInfo("glp"); if (!t.ult || !t.ult.gal || !t.ult.km) return null;
      var alcance = f.kmgal * t.ult.gal, km = t.ult.km + alcance;
      return { km: km, alcance: alcance, desde: t.ult.km, ahora: f.lastKm || t.ult.km };
    }, null);
  }
  function ponerProyeccion() {
    safe(function () {
      var c = view && view.querySelector(".hk-veh .hk-veh-g"); if (!c || c.querySelector(".hk-proy")) return;
      var p = proyeccion(); if (!p) return;
      var fmt = function (n) { return Math.round(n).toLocaleString("es-PE"); };
      var falta = p.km - p.ahora;
      c.insertAdjacentHTML("beforeend", '<div class="hk-vs hk-proy"><small>Próxima recarga GLP</small><b>≈ ' + esc(fmt(p.km)) + ' <i>km</i></b><span>' + esc(fmt(p.alcance)) + ' km desde ' + esc(fmt(p.desde)) + (falta > 0 && p.ahora > p.desde ? " · faltan ≈ " + esc(fmt(falta)) : "") + "</span></div>");
    });
  }
  if (view) new MutationObserver(function () { requestAnimationFrame(function () { panelPrecios(); ponerProyeccion(); }); }).observe(view, { childList: true, subtree: true });


  // ================= V132 · Vehículo: kilometraje, SOAT, revisión técnica… + calendario sin duplicados =================
  var TIPOS_VEH = ["Kilometraje", "SOAT", "Revisión técnica", "Revisión anual GLP", "Cambio de aceite", "Llantas", "Batería", "Brevete", "Impuesto vehicular", "Seguro", "Mantenimiento", "Papeleta", "Pago pendiente", "Otro"];
  safe(function () {
    var def = typeof DEFAULT_MODULES !== "undefined" && DEFAULT_MODULES.filter(function (m) { return m.id === "coche"; })[0]; if (!def) return;
    var t = def.fields.filter(function (f) { return f.key === "tipo"; })[0]; if (t) t.options = TIPOS_VEH.slice();
    if (!def.fields.some(function (f) { return f.key === "aseguradora"; })) def.fields.push({ key: "aseguradora", label: "Aseguradora / taller / entidad", type: "text", card: true });
    if (!def.fields.some(function (f) { return f.key === "poliza"; })) def.fields.push({ key: "poliza", label: "N.º de póliza / certificado", type: "text" });
  });
  safe(function () {
    if (typeof mergeModules !== "function") return;
    var mergeOriginal = mergeModules;
    mergeModules = function () {
      var list = mergeOriginal.apply(this, arguments);
      safe(function () {
        var m = list.filter(function (x) { return x.id === "coche"; })[0]; if (!m) return;
        var t = m.fields.filter(function (f) { return f.key === "tipo"; })[0];
        if (t && Array.isArray(t.options)) TIPOS_VEH.forEach(function (o) { if (t.options.indexOf(o) < 0) t.options.push(o); });
      });
      return list;
    };
  });
  function fichaHTML() {
    return safe(function () {
      var m = modById("coche"); if (!m) return "";
      var items = itemsOf("coche"), hoy = new Date(); hoy.setHours(0, 0, 0, 0);
      var lecturas = [];
      items.forEach(function (i) { var k = Number(i.data.km) || 0; if (k) lecturas.push({ km: k, fecha: i.data.fecha || "" }); });
      safe(function () { if (tieneMod("combustible")) itemsOf("combustible").forEach(function (i) { var k = Number(i.data.km || i.data.kilometraje) || 0; if (k) lecturas.push({ km: k, fecha: i.data.fecha || "" }); }); });
      var act = lecturas.sort(function (a, b) { return b.km - a.km; })[0];
      var ultimo = function (tipo) { return items.filter(function (i) { return i.data.tipo === tipo && i.data.vence; }).sort(function (a, b) { return String(b.data.vence).localeCompare(String(a.data.vence)); })[0]; };
      var dias = function (v) { var d = new Date(v + "T00:00"); if (isNaN(d)) return null; return Math.round((d - hoy) / 864e5); };
      var fechaTxt = function (v) { var d = new Date(v + "T00:00"); return isNaN(d) ? "" : d.toLocaleDateString("es-PE", { day: "numeric", month: "short", year: "numeric" }); };
      var tile = function (k, tipo) {
        var it = ultimo(tipo); if (!it) return '<div class="hk-vs hk-f-vacio"><small>' + esc(k) + '</small><b>—</b><span>Sin registrar</span></div>';
        var n = dias(it.data.vence), cls = n === null ? "" : n < 0 ? " hk-f-mal" : n <= 30 ? " hk-f-ojo" : " hk-f-ok";
        var txt = n === null ? "—" : n < 0 ? "Vencido" : n === 0 ? "Vence hoy" : n + " <i>días</i>";
        return '<div class="hk-vs' + cls + '"><small>' + esc(k) + '</small><b>' + txt + '</b><span>Vence ' + esc(fechaTxt(it.data.vence)) + (it.data.aseguradora ? " · " + esc(it.data.aseguradora) : "") + "</span></div>";
      };
      var mant = items.filter(function (i) { return Number(i.data.proximo_km) > 0; }).sort(function (a, b) { return Number(b.data.km || 0) - Number(a.data.km || 0); })[0];
      var mantTile = '<div class="hk-vs hk-f-vacio"><small>Próximo mantenimiento</small><b>—</b><span>Anota "Próximo cambio (km)"</span></div>';
      if (mant && act) { var falta = Number(mant.data.proximo_km) - act.km; mantTile = '<div class="hk-vs' + (falta < 0 ? " hk-f-mal" : falta <= 500 ? " hk-f-ojo" : " hk-f-ok") + '"><small>Próximo mantenimiento</small><b>' + (falta < 0 ? "Pasado " + Math.abs(falta).toLocaleString("es-PE") : falta.toLocaleString("es-PE")) + ' <i>km</i></b><span>' + esc(titleOf(m, mant)) + " a los " + Number(mant.data.proximo_km).toLocaleString("es-PE") + " km</span></div>"; }
      var btn = function (tipo, txt) { return '<button type="button" data-hk-veh="' + esc(tipo) + '">+ ' + esc(txt) + "</button>"; };
      return '<div class="hk-ficha"><h4>Documentos y control</h4><div class="hk-ficha-g">' +
        '<div class="hk-vs hk-f-km"><small>Kilometraje actual</small><b>' + (act ? act.km.toLocaleString("es-PE") + " <i>km</i>" : "—") + '</b><span>' + (act ? (act.fecha ? "Al " + esc(fechaTxt(act.fecha)) : "Última lectura") : "Registra tu kilometraje") + "</span></div>" +
        tile("SOAT", "SOAT") + tile("Revisión técnica", "Revisión técnica") + tile("Revisión anual GLP", "Revisión anual GLP") + tile("Impuesto vehicular", "Impuesto vehicular") + mantTile +
        '</div><div class="hk-ficha-acts">' + btn("Kilometraje", "Kilometraje") + btn("SOAT", "SOAT") + btn("Revisión técnica", "Revisión técnica") + btn("Revisión anual GLP", "Revisión GLP") + btn("Cambio de aceite", "Mantenimiento") + btn("Pago pendiente", "Pago") + "</div></div>";
    }, "");
  }
  function ponerFicha() {
    safe(function () {
      if (body.dataset.route !== "coche" || S.query) return;
      var c = view && view.querySelector(".hk-veh"); if (!c || c.querySelector(".hk-ficha")) return;
      var h = fichaHTML(); if (!h) return;
      var pie = c.querySelector(".hk-veh-acts"); if (pie) pie.remove();
      c.insertAdjacentHTML("beforeend", h);
    });
  }
  if (view) new MutationObserver(function () { requestAnimationFrame(ponerFicha); }).observe(view, { childList: true, subtree: true });
  var HOY_ISO = function () { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-hk-veh]"); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var tipo = b.getAttribute("data-hk-veh");
    safe(function () {
      if (!canTouch()) setEditMode(true);
      openItemForm("coche");
      setTimeout(function () {
        var f = $id("itemForm"); if (!f) return;
        ponerCampo(f, "tipo", tipo);
        var placa = safe(function () { var p = itemsOf("coche").map(function (i) { return i.data.placa; }).filter(Boolean)[0]; return p || ""; }, "");
        if (placa) ponerCampo(f, "placa", placa);
        if (tipo === "Kilometraje") { ponerCampo(f, "concepto", "Lectura de kilometraje"); ponerCampo(f, "estado", "Pagado / Hecho"); ponerCampo(f, "fecha", HOY_ISO()); var k = f.querySelector("#f_km"); if (k) k.focus(); }
        else if (tipo === "Pago pendiente") { var c = f.querySelector("#f_concepto"); if (c) c.focus(); }
        else { ponerCampo(f, "concepto", tipo === "Cambio de aceite" ? "Mantenimiento" : tipo); var v = f.querySelector("#f_vence"); if (v) v.focus(); }
        var h = document.querySelector(".modal-card h3"); if (h && !h.querySelector(".hk-acc-tag")) h.insertAdjacentHTML("beforeend", ' <span class="hk-acc-tag">' + esc(tipo) + "</span>");
      }, 60);
    });
  }, true);

  // calendario: cada evento lleva siempre el mismo UID; además MDZ recuerda qué ya enviaste a tu teléfono
  // y en las exportaciones masivas solo manda lo nuevo o lo que cambió (así el teléfono no lo graba dos veces)
  var ICS_KEY = "mdz_ics_enviados", icsForzar = { uid: "", t: 0 };
  var icsLeer = function () { return safe(function () { return JSON.parse(localStorage.getItem(ICS_KEY) || "{}"); }, {}) || {}; };
  var icsHuella = function (ev) { var s = [ev.summary, ev.start && ev.start.getTime(), ev.end && ev.end.getTime(), ev.allDay, ev.location, ev.description, ev.alarm].join("|"), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
  safe(function () {
    if (typeof buildICS !== "function" || typeof downloadICS !== "function") return;
    var buildOriginal = buildICS, downloadOriginal = downloadICS;
    buildICS = function (events) {
      var reg = icsLeer();
      var txt = buildOriginal.apply(this, arguments);
      // SEQUENCE + LAST-MODIFIED: Google y Outlook actualizan el evento existente en vez de crear otro
      return txt.replace(/UID:([^\r\n]+)\r\n/g, function (all, uid) { var r = reg[uid]; return all + "SEQUENCE:" + (r ? r.seq : 0) + "\r\n"; });
    };
    downloadICS = function (events, name) {
      events = (events || []).filter(Boolean);
      if (!events.length) return downloadOriginal.apply(this, arguments);
      var reg = icsLeer(), nuevos = [], iguales = 0;
      events.forEach(function (ev) {
        var h = icsHuella(ev), r = reg[ev.uid];
        if (r && r.h === h) { iguales++; if (events.length === 1) nuevos.push(ev); return; }
        reg[ev.uid] = { h: h, seq: r ? r.seq + 1 : 0, t: Date.now() };
        nuevos.push(ev);
      });
      if (events.length === 1 && iguales === 1) {
        var uid = events[0].uid;
        if (!(icsForzar.uid === uid && Date.now() - icsForzar.t < 8000)) {
          icsForzar = { uid: uid, t: Date.now() };
          showToast("Este evento ya está en tu calendario. Tócalo otra vez para enviarlo igual.");
          return;
        }
        icsForzar = { uid: "", t: 0 };
      } else if (!nuevos.length) {
        showToast("Todo ya está en tu calendario: no hay eventos nuevos ni cambios.");
        return;
      }
      safe(function () { localStorage.setItem(ICS_KEY, JSON.stringify(reg)); });
      downloadOriginal.call(this, nuevos, name);
      if (iguales && events.length > 1) setTimeout(function () { showToast(nuevos.length + " nuevo(s) o cambiado(s). " + iguales + " ya estaban en tu calendario."); }, 2600);
    };
  });
  window.mdzIcsReiniciar = function () { safe(function () { localStorage.removeItem(ICS_KEY); }); showToast("Listo: la próxima exportación enviará todo otra vez."); };

  new MutationObserver(alCambiar).observe(body, { attributes: true, attributeFilter: ["class"] });
  alCambiar();
})();
// MDZ_V111: vuelve a medir cuando la página terminó de cargar (algunos navegadores informan mal la altura al inicio)
addEventListener("load", function () { setTimeout(function () { dispatchEvent(new Event("mdz-remedir")); }, 120); });
