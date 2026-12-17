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
    { id: "acido",   nombre: "Ácido",     a: "#b6ff00", b: "#060a02", base: "noche" },
    { id: "coral",   nombre: "Coral",   a: "#ff6f59", b: "#fdeae6" },
    { id: "cielo",   nombre: "Cielo",   a: "#5b9dff", b: "#e4edfc" },
    { id: "mandarina", nombre: "Mandarina", a: "#ff9a3c", b: "#fdeedd" },
    { id: "oro",     nombre: "Oro",       a: "#e2b84b", b: "#0c0a06", base: "noche" },
    { id: "rubi",    nombre: "Rubí",      a: "#ff3b4e", b: "#12050a", base: "noche" },
    { id: "hielo",   nombre: "Hielo",     a: "#bfe9ff", b: "#081018", base: "noche" },
    { id: "esmeralda", nombre: "Esmeralda", a: "#00d48a", b: "#04110c", base: "noche" },
    { id: "mono",    nombre: "Mono",      a: "#f2f2f2", b: "#0a0a0a", base: "noche" }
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
    var ok = !!pal; if (!pal) { id = "menta"; pal = PALETAS[0]; }
    root.setAttribute("data-hk", pal.base || id);
    if (pal.base) root.setAttribute("data-hkc", id); else root.removeAttribute("data-hkc");
    if (ok) try { localStorage.setItem(KEY, id); } catch (e) {}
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
    var buscarHTML = '<label class="hk-card hk-search" style="grid-area:__AREA__"><small>Buscar en todo</small><span><svg class="i"><use href="#i-search"/></svg><input type="search" data-hk-search enterkeyhint="search" placeholder="Escribe y pulsa Buscar…" autocomplete="off" aria-label="Buscar en todos los módulos"></span></label>';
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

  // ---- rendimiento de combustible (se recarga con el tanque en 0) ----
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
        var fill = itemsOf("combustible").map(function (it) { var g0 = num(it.data.galones), i0 = num(it.data.importe), p0 = num(it.data.precio); return { it: it, km: num(it.data.km), gal: g0 || (i0 && p0 ? i0 / p0 : 0), imp: i0, fecha: String(it.data.fecha || ""), placa: pl(it.data.placa) }; });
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
    // V133: ya no se busca letra por letra (en el iPhone el foco saltaba a otro campo y iOS cerraba el teclado)
  });
  document.addEventListener("keydown", function (e) {
    var t = e.target; if (e.key !== "Enter" || !t.matches || !t.matches("[data-hk-search]")) return;
    e.preventDefault();
    var gs = $id("globalSearch"), v = t.value.trim(); if (!gs || !v) return;
    t.blur(); gs.value = v;
    gs.dispatchEvent(new Event("input", { bubbles: true }));
    window.scrollTo(0, 0);
  });

  // ---------------- 5. MENÚ "MDZ" EN LA BARRA ----------------
  var menu = document.createElement("div");
  menu.className = "hk-menu"; menu.id = "hkMenu"; menu.setAttribute("role", "dialog"); menu.setAttribute("aria-label", "Menú MDZ");
  menu.innerHTML =
    '<div class="hk-menu-head"><span class="hk-logo"></span><b>MDZ</b><small>Sanctuary · v144</small></div>' +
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
      if (x.dataset.route === "documentos" && safe(function () { return !!modById("salud"); }, false)) x.hidden = true;
      if (x.dataset.route === "reventa" && safe(function () { return !!modById("precios"); }, false)) x.hidden = true;
      if (x.dataset.route === "precios") x.classList.toggle("active", body.dataset.route === "precios" || body.dataset.route === "reventa");
      if (x.dataset.route === "salud") x.classList.toggle("active", body.dataset.route === "salud" || body.dataset.route === "documentos");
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
  // V133: kilometraje actual = la lectura más reciente (por fecha) de Combustible o de Vehículo.
  // Si corriges un km, todo lo que depende de él (rendimiento, proyección, mantenimiento) se recalcula solo.
  function numero(v) { return Number(String(v == null ? "" : v).replace(/[^0-9.\-]/g, "")) || 0; }
  function kmActual() {
    return safe(function () {
      var l = [];
      if (tieneMod("combustible")) itemsOf("combustible").forEach(function (i) { var k = numero(i.data.km); if (k) l.push({ km: k, fecha: String(i.data.fecha || "") }); });
      if (tieneMod("coche")) itemsOf("coche").forEach(function (i) { var k = numero(i.data.km); if (k) l.push({ km: k, fecha: String(i.data.fecha || "") }); });
      return l.sort(function (a, b) { return b.fecha.localeCompare(a.fecha) || b.km - a.km; })[0] || null;
    }, null);
  }
  // cargas de GLP ordenadas por km, con los galones calculados si solo pusiste importe y precio
  function cargasGLP() {
    return safe(function () {
      return itemsOf("combustible").filter(function (it) { return grupoComb(it.data.tipo) === "glp"; }).map(function (it) {
        var gal = numero(it.data.galones), imp = numero(it.data.importe), pr = numero(it.data.precio);
        return { km: numero(it.data.km), gal: gal || (imp && pr ? imp / pr : 0), fecha: String(it.data.fecha || "") };
      }).filter(function (c) { return c.km > 0 && c.gal > 0; }).sort(function (a, b) { return a.km - b.km; });
    }, []);
  }
  // rendimiento con los últimos 5 tramos (lo recorrido entre dos cargas lo rindió la carga anterior)
  function rendimiento(cargas, hasta) {
    var d = 0, g = 0, n = 0;
    for (var i = Math.min(hasta, cargas.length - 1); i >= 1 && n < 5; i--) {
      var dist = cargas[i].km - cargas[i - 1].km; if (dist <= 0 || dist > 3000) continue;
      d += dist; g += cargas[i - 1].gal; n++;
    }
    return g ? { kmgal: d / g, tramos: n } : null;
  }
  function proyeccion() {
    return safe(function () {
      var c = cargasGLP(); if (!c.length) return null;
      var r = rendimiento(c, c.length - 1); if (!r) return null;
      var u = c[c.length - 1], alcance = r.kmgal * u.gal, act = kmActual();
      // ¿cómo nos fue? lo que habría predicho la carga anterior frente a dónde recargaste de verdad
      var prev = null;
      if (c.length >= 3) { var r0 = rendimiento(c, c.length - 2); if (r0) { var p = c[c.length - 2], pred = p.km + r0.kmgal * p.gal; prev = { pred: pred, real: u.km, dif: u.km - pred, rinde: (u.km - p.km) / p.gal }; } }
      return { km: u.km + alcance, alcance: alcance, desde: u.km, gal: u.gal, kmgal: r.kmgal, tramos: r.tramos, ahora: act ? act.km : u.km, prev: prev };
    }, null);
  }
  function ponerProyeccion() {
    safe(function () {
      var c = view && view.querySelector(".hk-veh .hk-veh-g"); if (!c || c.querySelector(".hk-proy")) return;
      var p = proyeccion(); if (!p) return;
      var fmt = function (n) { return Math.round(n).toLocaleString("es-PE"); };
      var falta = p.km - p.ahora;
      c.insertAdjacentHTML("beforeend", '<div class="hk-vs hk-proy"><small>Próxima recarga GLP</small><b>≈ ' + esc(fmt(p.km)) + ' <i>km</i></b><span>' + esc(fmt(p.alcance)) + ' km con ' + esc(p.gal.toLocaleString("es-PE", { maximumFractionDigits: 2 })) + ' gal a ' + esc(p.kmgal.toFixed(1)) + ' km/gal' + (falta > 0 && p.ahora > p.desde ? " · faltan ≈ " + esc(fmt(falta)) : "") + "</span></div>" +
        (p.prev ? '<div class="hk-vs hk-proy hk-prec"><small>¿Cómo nos fue?</small><b>' + (p.prev.dif >= 0 ? "+" : "−") + esc(fmt(Math.abs(p.prev.dif))) + ' <i>km</i></b><span>Predije ' + esc(fmt(p.prev.pred)) + " · recargaste a los " + esc(fmt(p.prev.real)) + " (rindió " + esc(p.prev.rinde.toFixed(1)) + " km/gal)</span></div>" : ""));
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
      var act = kmActual() || lecturas.sort(function (a, b) { return b.km - a.km; })[0];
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


  // ================= V133 =================
  // ---- asistente: solo lo que pides (sin la fila de accesos ni el aviso de respaldo) ----
  safe(function () {
    var log = $id("r9Log"); if (!log) return;
    var limpiar = function () { [].forEach.call(log.querySelectorAll(".r9-msg"), function (m) { if (/^\s*(Aún no has descargado un respaldo|Tu último respaldo fue hace)/.test(m.textContent)) m.remove(); }); };
    new MutationObserver(limpiar).observe(log, { childList: true }); limpiar();
  });

  // ---- formularios: galones automáticos y campos de salud según el tipo ----
  var CAMPOS_MEDIDA = ["peso", "talla", "cintura", "presion", "frecuencia", "saturacion"], CAMPOS_EXAMEN = ["glucosa", "hba1c", "colesterol", "ldl", "hdl", "trigliceridos", "resultado"], CAMPOS_CITA = ["lugar", "monto", "recordatorio", "estado"];
  safe(function () {
    var def = typeof DEFAULT_MODULES !== "undefined" && DEFAULT_MODULES.filter(function (m) { return m.id === "salud"; })[0]; if (!def) return;
    var add = function (f) { if (!def.fields.some(function (x) { return x.key === f.key; })) def.fields.push(f); };
    add({ key: "peso", label: "Peso (kg)", type: "number", card: true });
    add({ key: "talla", label: "Talla (cm o m, ej. 180 o 1.80)", type: "number" });
    add({ key: "cintura", label: "Cintura (cm)", type: "number" });
    add({ key: "presion", label: "Presión arterial (ej. 120/80)", type: "text" });
    add({ key: "glucosa", label: "Glucosa en ayunas (mg/dL)", type: "number", card: true });
    add({ key: "hba1c", label: "Hemoglobina glicosilada HbA1c (%)", type: "number" });
    add({ key: "colesterol", label: "Colesterol total (mg/dL)", type: "number" });
    add({ key: "ldl", label: "LDL (mg/dL)", type: "number" });
    add({ key: "hdl", label: "HDL (mg/dL)", type: "number" });
    add({ key: "trigliceridos", label: "Triglicéridos (mg/dL)", type: "number" });
    add({ key: "frecuencia", label: "Pulso en reposo (lpm)", type: "number" });
    add({ key: "saturacion", label: "Saturación de oxígeno (%)", type: "number" });
    add({ key: "resultado", label: "Resultado", type: "select", options: ["Normal", "Para revisar", "Fuera de rango"], chip: true });
  });
  safe(function () {
    if (typeof mergeModules !== "function") return;
    var m0 = mergeModules;
    mergeModules = function () {
      var list = m0.apply(this, arguments);
      safe(function () {
        var m = list.filter(function (x) { return x.id === "salud"; })[0]; if (!m) return;
        var t = m.fields.filter(function (f) { return f.key === "tipo"; })[0];
        if (t && Array.isArray(t.options)) ["Medición", "Examen de laboratorio"].forEach(function (o) { if (t.options.indexOf(o) < 0) t.options.unshift(o); });
      });
      return list;
    };
  });
  function filaDe(form, key) { var el = form.querySelector("#f_" + key); return el ? el.closest(".field") : null; }
  function ajustarSalud(form) {
    var tipo = (form.querySelector("#f_tipo") || {}).value || "";
    var med = tipo === "Medición", ex = tipo === "Examen de laboratorio";
    CAMPOS_MEDIDA.forEach(function (k) { var f = filaDe(form, k); if (f) f.style.display = med ? "" : "none"; });
    CAMPOS_EXAMEN.forEach(function (k) { var f = filaDe(form, k); if (f) f.style.display = ex ? "" : "none"; });
    CAMPOS_CITA.forEach(function (k) { var f = filaDe(form, k); if (f) f.style.display = med ? "none" : ""; });
  }
  safe(function () {
    if (typeof openItemForm !== "function") return;
    var o0 = openItemForm;
    openItemForm = function (modId) {
      var out = o0.apply(this, arguments);
      safe(function () {
        var f = $id("itemForm"); if (!f) return;
        if (modId === "combustible") {
          var g = f.querySelector("#f_galones"), i = f.querySelector("#f_importe"), p = f.querySelector("#f_precio"); if (!g || !i || !p) return;
          var auto = !numero(g.value);
          var calc = function () { var a = numero(i.value), b = numero(p.value); if (auto && a && b) g.value = (a / b).toFixed(3); };
          g.addEventListener("input", function () { auto = !numero(g.value); });
          i.addEventListener("input", calc); p.addEventListener("input", calc); calc();
        }
        if (modId === "salud") { var t = f.querySelector("#f_tipo"); if (t) t.addEventListener("change", function () { ajustarSalud(f); }); ajustarSalud(f); }
      });
      return out;
    };
  });

  // ---- Salud + Documentos en un solo lugar ----
  function fechaDe(v) { var s = String(v || ""); var d = new Date(s.length <= 10 ? s + "T00:00" : s); return isNaN(d) ? null : d; }
  // V135: indicadores de salud con semáforo; cada dato se puede editar tocándolo
  var IND = [
    { k: "peso", n: "Peso", u: "kg", g: "m" },
    { k: "imc", n: "IMC", u: "", calc: true },
    { k: "glucosa", n: "Glucosa en ayunas", u: "mg/dL", g: "e", r: function (v) { return v < 70 ? ["Baja", "ojo"] : v < 100 ? ["Normal", "ok"] : v < 126 ? ["Prediabetes", "ojo"] : ["Alta", "mal"]; } },
    { k: "hba1c", n: "HbA1c", u: "%", g: "e", r: function (v) { return v < 5.7 ? ["Normal", "ok"] : v < 6.5 ? ["Prediabetes", "ojo"] : ["Alta", "mal"]; } },
    { k: "presion", n: "Presión arterial", u: "mmHg", g: "m", texto: true, r: function (v) { var m = String(v).match(/(\d+)\s*\/\s*(\d+)/); if (!m) return ["", ""]; var s = +m[1], d = +m[2]; return s >= 140 || d >= 90 ? ["Alta", "mal"] : s >= 120 || d >= 80 ? ["Elevada", "ojo"] : s < 90 || d < 60 ? ["Baja", "ojo"] : ["Normal", "ok"]; } },
    { k: "cintura", n: "Cintura", u: "cm", g: "m", r: function (v) { var sx = sexoRef(); if (!sx) return ["Elige referencia", ""]; var a = sx === "m" ? [80, 88] : [94, 102]; return v < a[0] ? ["Normal", "ok"] : v < a[1] ? ["Riesgo aumentado", "ojo"] : ["Riesgo alto", "mal"]; } },
    { k: "colesterol", n: "Colesterol total", u: "mg/dL", g: "e", r: function (v) { return v < 200 ? ["Deseable", "ok"] : v < 240 ? ["Límite", "ojo"] : ["Alto", "mal"]; } },
    { k: "ldl", n: "LDL (malo)", u: "mg/dL", g: "e", r: function (v) { return v < 100 ? ["Óptimo", "ok"] : v < 160 ? ["Límite", "ojo"] : ["Alto", "mal"]; } },
    { k: "hdl", n: "HDL (bueno)", u: "mg/dL", g: "e", r: function (v) { var lim = sexoRef() === "h" ? 40 : 50; return v >= 60 ? ["Protector", "ok"] : v >= lim ? ["Aceptable", "ok"] : ["Bajo", "mal"]; } },
    { k: "trigliceridos", n: "Triglicéridos", u: "mg/dL", g: "e", r: function (v) { return v < 150 ? ["Normal", "ok"] : v < 200 ? ["Límite", "ojo"] : ["Alto", "mal"]; } },
    { k: "frecuencia", n: "Pulso en reposo", u: "lpm", g: "m", r: function (v) { return v >= 60 && v <= 100 ? ["Normal", "ok"] : v >= 50 && v <= 110 ? ["Revisar", "ojo"] : ["Fuera de rango", "mal"]; } },
    { k: "saturacion", n: "Saturación O₂", u: "%", g: "m", r: function (v) { return v >= 95 ? ["Normal", "ok"] : v >= 92 ? ["Baja", "ojo"] : ["Muy baja", "mal"]; } }
  ];
  var SEXO_KEY = "mdz_salud_ref";
  function sexoRef() { return safe(function () { return localStorage.getItem(SEXO_KEY) || ""; }, ""); }
  function tallaCm(v) { v = numero(v); return v > 0 && v < 3 ? v * 100 : v; }
  function saludDatos() {
    return safe(function () {
      var its = itemsOf("salud").map(function (i) { return { id: i.id, d: fechaDe(i.data.fecha) || new Date(i.updated_at || 0), x: i.data }; }).sort(function (a, b) { return a.d - b.d; });
      var out = {};
      IND.forEach(function (ind) {
        if (ind.calc) return;
        out[ind.k] = its.filter(function (i) { return ind.texto ? /\d+\s*\/\s*\d+/.test(i.x[ind.k] || "") : numero(i.x[ind.k]) > 0; }).map(function (i) { return { id: i.id, d: i.d, v: ind.texto ? String(i.x[ind.k]).trim() : numero(i.x[ind.k]) }; });
      });
      out.talla = its.filter(function (i) { return tallaCm(i.x.talla) > 0; }).map(function (i) { return { id: i.id, d: i.d, v: tallaCm(i.x.talla) }; });
      return out;
    }, null);
  }
  var ultimo = function (s) { return s && s.length ? s[s.length - 1] : null; };
  function rango(k, v) { if (k === "imc") return v < 18.5 ? ["Bajo peso", "ojo"] : v < 25 ? ["Normal", "ok"] : v < 30 ? ["Sobrepeso", "ojo"] : ["Obesidad", "mal"]; var i = IND.filter(function (x) { return x.k === k; })[0]; return i && i.r ? i.r(v) : ["", ""]; }
  function linea(s) {
    if (!s || s.length < 2) return "";
    var xs = s.slice(-12), min = Math.min.apply(null, xs.map(function (p) { return p.v; })), max = Math.max.apply(null, xs.map(function (p) { return p.v; })), r = max - min || 1;
    var pts = xs.map(function (p, i) { return (i / (xs.length - 1) * 100).toFixed(1) + "," + (28 - (p.v - min) / r * 24).toFixed(1); }).join(" ");
    return '<svg class="hk-spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><polyline points="' + pts + '"/></svg>';
  }
  var SIL = '<circle cx="60" cy="24" r="16"/><path d="M52 40h16v10H52z"/><path d="M34 54c6-4 14-5 26-5s20 1 26 5l8 50c1 6-6 8-8 3l-8-38-2 46 4 98c0 6-9 7-10 1l-8-88h-4l-8 88c-1 6-10 5-10-1l4-98-2-46-8 38c-2 5-9 3-8-3z"/>';
  var CUERPO = '<svg class="hk-cuerpo" viewBox="0 0 120 260" aria-hidden="true"><defs><pattern id="hkScan" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 3.5h4"/></pattern><clipPath id="hkSil">' + SIL + '</clipPath></defs>' +
    '<g class="hk-c-sil">' + SIL + '</g><rect x="0" y="0" width="120" height="260" fill="url(#hkScan)" clip-path="url(#hkSil)" class="hk-c-scan"/>' +
    '<line class="hk-c-barrido" x1="14" x2="106" y1="0" y2="0" clip-path="url(#hkSil)"/></svg>';
  function saludHTML() {
    return safe(function () {
      var D = saludDatos(); if (!D) return "";
      var p = ultimo(D.peso), t = ultimo(D.talla), c = ultimo(D.cintura);
      var imc = p && t ? p.v / Math.pow(t.v / 100, 2) : 0;
      var fecha = function (x) { return x ? x.d.toLocaleDateString("es-PE", { day: "numeric", month: "short", year: "numeric" }) : ""; };
      var nf1 = function (n) { return Number(n).toLocaleString("es-PE", { maximumFractionDigits: 1 }); };
      var dif = function (s) { if (!s || s.length < 2 || typeof s[0].v !== "number") return ""; var d = s[s.length - 1].v - s[s.length - 2].v; return (d > 0 ? "+" : d < 0 ? "−" : "±") + nf1(Math.abs(d)) + " vs anterior"; };
      var cont = { ok: 0, ojo: 0, mal: 0 }, tiles = [];
      IND.forEach(function (ind) {
        var x = ind.calc ? null : ultimo(D[ind.k]), v = ind.calc ? imc : x ? x.v : null;
        var nucleo = ["peso", "imc", "glucosa", "hba1c", "presion", "cintura"].indexOf(ind.k) >= 0;
        if (!v && !nucleo) return;
        var est = v ? (ind.k === "peso" ? (imc ? rango("imc", imc) : ["", ""]) : rango(ind.k, v)) : null;
        if (est && est[1] && ind.k !== "peso") cont[est[1]]++;
        var sub = !v ? (ind.calc ? "Necesita peso y talla" : ind.g === "e" ? "Toca + Examen para anotarlo" : "Toca + Medición para anotarlo")
          : ind.calc ? "con " + nf1(t.v) + " cm" : (dif(D[ind.k]) || fecha(x));
        var edita = ind.calc ? (p ? p.id : "") : x ? x.id : "";
        var extra = ind.k === "cintura" && !sexoRef() ? '<span class="hk-sx"><button type="button" data-hk-sx="m">Ref. mujer</button><button type="button" data-hk-sx="h">Ref. hombre</button></span>' : "";
        tiles.push('<div class="hk-sd' + (est && est[1] && ind.k !== "peso" ? " hk-f-" + est[1] : "") + '"' + (edita ? ' data-hk-sd="' + esc(edita) + '" role="button" tabindex="0" title="Tocar para editar"' : ' data-hk-salud="' + (ind.g === "e" ? "Examen de laboratorio" : "Medición") + '" role="button" tabindex="0"') + "><small>" + esc(ind.n) + (est && est[1] && ind.k !== "peso" ? '<i class="hk-dot"></i>' : "") + "</small><b>" + (v ? esc(ind.texto ? v : nf1(v)) + (ind.u ? " <i>" + esc(ind.u) + "</i>" : "") : "—") + "</b><span>" + (est && est[0] && ind.k !== "peso" ? "<em>" + esc(est[0]) + "</em> · " : "") + esc(sub) + "</span>" + extra + "</div>");
      });
      var peor = cont.mal ? "mal" : cont.ojo ? "ojo" : cont.ok ? "ok" : "";
      var resumen = peor ? '<div class="hk-sem-salud hk-f-' + peor + '"><i class="hk-dot"></i><b>' + (peor === "mal" ? "Hay valores fuera de rango" : peor === "ojo" ? "Algunos valores para vigilar" : "Todo en rango") + "</b><span>" + cont.ok + " en verde · " + cont.ojo + " en ámbar · " + cont.mal + " en rojo</span></div>" : "";
      var btn = function (tipo, txt, mod) { return '<button type="button" data-hk-salud="' + esc(tipo) + '"' + (mod ? ' data-mod="' + mod + '"' : "") + ">+ " + esc(txt) + "</button>"; };
      return resumen + '<div class="hk-salud-in hk-est-' + (peor || "na") + '">' +
        '<div class="hk-cuerpo-w">' + CUERPO +
          '<span class="hk-tag hk-tag-1">' + (t ? esc(nf1(t.v)) + " cm" : "talla —") + '</span><span class="hk-tag hk-tag-2">' + (p ? esc(nf1(p.v)) + " kg" : "peso —") + '</span><span class="hk-tag hk-tag-3">' + (c ? "cintura " + esc(nf1(c.v)) : "cintura —") + "</span></div>" +
        '<div class="hk-salud-g">' + tiles.join("") + "</div></div>" +
        (D.peso.length > 1 ? '<div class="hk-salud-tr"><small>Peso · últimos registros</small>' + linea(D.peso) + "</div>" : "") +
        '<p class="hk-salud-nota">Toca un dato para corregirlo. Semáforo con referencias generales para adultos (OMS, ADA, AHA). No reemplaza la lectura de tu médico.</p>' +
        '<div class="hk-ficha-acts">' + btn("Medición", "Medición (peso, talla, presión…)") + btn("Examen de laboratorio", "Examen (glucosa, colesterol…)") + btn("Cita", "Cita") + btn("", "Documento", "documentos") + "</div>";
    }, "");
  }
  function ponerSalud() {
    safe(function () {
      var r = body.dataset.route; if ((r !== "salud" && r !== "documentos") || S.query) return;
      var v = $id("view"); if (!v || v.querySelector(".hk-salud")) return;
      var hayDocs = tieneMod("documentos"), enDocs = r === "documentos";
      var html = '<section class="hk-veh hk-salud"><header><span class="hk-veh-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/><path d="M3.5 12h4l2-3 3 6 2-3h6"/></svg></span><div><small>Salud · documentos</small><strong>' + (enDocs ? "Tus documentos" : "Tu cuerpo en datos") + "</strong></div>" +
        (hayDocs ? '<div class="hk-veh-tabs" role="tablist"><button type="button" role="tab" data-act="nav" data-route="salud" aria-selected="' + !enDocs + '">Salud</button><button type="button" role="tab" data-act="nav" data-route="documentos" aria-selected="' + enDocs + '">Documentos</button></div>' : "") + "</header>" +
        (enDocs ? "" : saludHTML()) + "</section>";
      var head = v.querySelector(".mod-head"); if (head) head.insertAdjacentHTML("afterend", html); else v.insertAdjacentHTML("afterbegin", html);
    });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-hk-salud]"); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var tipo = b.getAttribute("data-hk-salud"), mod = b.getAttribute("data-mod") || "salud";
    safe(function () {
      if (!canTouch()) setEditMode(true);
      openItemForm(mod);
      if (!tipo) return;
      var f = $id("itemForm"); if (!f) return;
      ponerCampo(f, "tipo", tipo);
      var ahora = new Date(); ahora.setMinutes(ahora.getMinutes() - ahora.getTimezoneOffset());
      if (tipo !== "Cita") { ponerCampo(f, "estado", "Hecho"); ponerCampo(f, "fecha", ahora.toISOString().slice(0, 16)); }
      if (tipo === "Medición") { ponerCampo(f, "concepto", "Peso y talla"); var D = saludDatos(), t = D && ultimo(D.talla); if (t) ponerCampo(f, "talla", String(t.v)); }
      if (tipo === "Examen de laboratorio") ponerCampo(f, "concepto", "Descarte de diabetes");
      ajustarSalud(f);
      var foco = f.querySelector(tipo === "Medición" ? "#f_peso" : tipo === "Examen de laboratorio" ? "#f_glucosa" : "#f_concepto"); if (foco) foco.focus();
    });
  }, true);

  // ---- Finanzas: indicadores semanales ----
  var DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
  function lunes(d) { var x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
  function semanaHTML() {
    return safe(function () {
      var gastos = itemsOf("finanzas").filter(function (i) { return i.data.tipo === "Gasto" && numero(i.data.monto) > 0 && /^\d{4}-\d{2}-\d{2}/.test(i.data.fecha || ""); })
        .map(function (i) { return { d: new Date(String(i.data.fecha).slice(0, 10) + "T00:00"), m: numero(i.data.monto), c: i.data.categoria || "Otros" }; });
      if (!gastos.length) return "";
      var L0 = lunes(new Date()), N = 8, semanas = [], porDia = [0, 0, 0, 0, 0, 0, 0], cats = {};
      for (var k = 0; k < N; k++) { var ini = new Date(L0); ini.setDate(ini.getDate() - 7 * (N - 1 - k)); semanas.push({ ini: ini, t: 0 }); }
      var desde = semanas[0].ini;
      gastos.forEach(function (g) {
        if (g.d < desde) return;
        var w = Math.floor((lunes(g.d) - desde) / (7 * 864e5) + .5); if (w >= 0 && w < N) semanas[w].t += g.m;
        porDia[(g.d.getDay() + 6) % 7] += g.m;
        if (w === N - 1) cats[g.c] = (cats[g.c] || 0) + g.m;
      });
      var esta = semanas[N - 1].t, pasada = semanas[N - 2].t;
      var conDatos = semanas.slice(0, N - 1).filter(function (s) { return s.t > 0; });
      var prom = conDatos.length ? conDatos.reduce(function (a, s) { return a + s.t; }, 0) / conDatos.length : 0;
      var totDias = porDia.reduce(function (a, b) { return a + b; }, 0) || 1, maxD = Math.max.apply(null, porDia) || 1, iMax = porDia.indexOf(Math.max.apply(null, porDia));
      var finde = (porDia[5] + porDia[6]) / totDias * 100;
      var topCat = Object.keys(cats).sort(function (a, b) { return cats[b] - cats[a]; })[0];
      var maxS = Math.max.apply(null, semanas.map(function (s) { return s.t; })) || 1;
      var var1 = pasada ? (esta - pasada) / pasada * 100 : 0;
      var dd = function (d) { return d.toLocaleDateString("es-PE", { day: "numeric", month: "short" }); };
      var fin = new Date(L0); fin.setDate(fin.getDate() + 6);
      return '<section class="panel hk-semana" aria-label="Gasto semanal"><div class="hk-sem-head"><h3>Gasto semanal</h3><small>' + esc(dd(L0)) + " – " + esc(dd(fin)) + "</small></div>" +
        '<div class="hk-sem-kpi">' +
          '<div class="hk-vs"><small>Esta semana</small><b>' + esc(dinero(esta)) + "</b><span>" + (pasada && esta ? (var1 >= 0 ? "▲ " : "▼ ") + Math.abs(Math.round(var1)) + "% vs la anterior (" + esc(dinero(pasada)) + ")" : pasada ? "Semana en curso · la anterior " + esc(dinero(pasada)) : "Sin datos de la semana pasada") + "</span></div>" +
          '<div class="hk-vs"><small>Promedio semanal</small><b>' + esc(dinero(prom)) + "</b><span>últimas " + conDatos.length + " semana(s) con gastos</span></div>" +
          '<div class="hk-vs"><small>Día que más gastas</small><b>' + esc(["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"][iMax]) + "</b><span>" + Math.round(porDia[iMax] / totDias * 100) + "% de lo gastado en 8 semanas</span></div>" +
          '<div class="hk-vs"><small>Fin de semana</small><b>' + Math.round(finde) + " <i>%</i></b><span>sábado y domingo" + (topCat ? " · esta semana lidera " + esc(topCat) : "") + "</span></div>" +
        "</div>" +
        '<div class="hk-sem-graf"><div><small>Por día de la semana · 8 semanas</small><div class="hk-barras">' + porDia.map(function (v, i) { return '<div class="hk-bar' + (i === iMax ? " hk-max" : "") + (i >= 5 ? " hk-finde" : "") + '"><span style="height:' + Math.max(3, Math.round(v / maxD * 100)) + '%" title="' + esc(dinero(v)) + '"></span><em>' + DIAS[i] + "</em></div>"; }).join("") + "</div></div>" +
        '<div><small>Últimas 8 semanas</small><div class="hk-barras">' + semanas.map(function (s, i) { return '<div class="hk-bar' + (i === N - 1 ? " hk-max" : "") + '"><span style="height:' + Math.max(3, Math.round(s.t / maxS * 100)) + '%" title="' + esc(dinero(s.t)) + '"></span><em>' + s.ini.getDate() + "/" + (s.ini.getMonth() + 1) + "</em></div>"; }).join("") + "</div></div></div>" +
        "</section>";
    }, "");
  }
  function ponerSemana() {
    safe(function () {
      if (body.dataset.route !== "finanzas" || S.query) return;
      var v = $id("view"); if (!v || v.querySelector(".hk-semana")) return;
      var h = semanaHTML(); if (!h) return;
      var ref = v.querySelector(".acc-panel") || v.querySelector(".kpis"); if (ref) ref.insertAdjacentHTML(ref.classList.contains("acc-panel") ? "beforebegin" : "afterend", h); else { var hd = v.querySelector(".mod-head"); if (hd) hd.insertAdjacentHTML("afterend", h); }
    });
  }
  if (view) new MutationObserver(function () { requestAnimationFrame(function () { ponerSalud(); ponerSemana(); }); }).observe(view, { childList: true, subtree: true });


  // ================= V134 =================
  // ---- 1. Compra y reventa (módulo propio, en pestaña junto a Precios) ----
  var REV_ESTADOS = ["Lo tengo", "En venta", "Reservado", "Vendido", "Regalado"];
  safe(function () {
    if (typeof DEFAULT_MODULES === "undefined" || DEFAULT_MODULES.some(function (m) { return m.id === "reventa"; })) return;
    DEFAULT_MODULES.push({ id: "reventa", name: "Compra y reventa", icon: "i-tag", color: "#ffb347", desc: "Lo que compras, cuánto te costó y cuánto esperas recuperar al venderlo.", builtin: true, enabled: true, fields: [
      { key: "item", label: "Ítem", type: "text", title: true, required: true },
      { key: "categoria", label: "Categoría", type: "select", options: ["Consolas", "Celulares", "Tablets", "Cómputo", "Accesorios", "Electrodomésticos", "Ropa", "Otros"], chip: true },
      { key: "fecha", label: "Fecha de compra", type: "date", card: true, default: "today" },
      { key: "precio", label: "Precio (lo que pagué)", type: "money", card: true, required: true },
      { key: "esperado", label: "Esperado (precio de venta)", type: "money", card: true },
      { key: "vendido", label: "Vendido en (real)", type: "money", card: true },
      { key: "perdida", label: "Pérdida (negativo = ganancia)", type: "money", card: true },
      { key: "estado", label: "Estado", type: "select", options: REV_ESTADOS, chip: true, default: "Lo tengo" },
      { key: "detalle", label: "Detalle", type: "textarea", card: true }] });
  });
  function revNum(v) {
    var s = String(v == null ? "" : v).replace(/[^0-9.,\-]/g, "");
    if (s.indexOf(",") >= 0 && s.indexOf(".") >= 0) s = s.lastIndexOf(",") > s.lastIndexOf(".") ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
    else if (/,\d{1,2}$/.test(s)) s = s.replace(",", "."); else s = s.replace(/,/g, "");
    return Number(s) || 0;
  }
  function revCalc(d) { var p = revNum(d.precio), ref = revNum(d.vendido) || revNum(d.esperado); return p && ref ? p - ref : (d.perdida !== undefined && d.perdida !== "" ? revNum(d.perdida) : 0); }
  function tabsPrecios() {
    safe(function () {
      var r = body.dataset.route; if ((r !== "precios" && r !== "reventa") || S.query) return;
      var v = $id("view"); if (!v || v.querySelector(".hk-tabsbar")) return;
      if (!tieneMod("reventa") || !tieneMod("precios")) return;
      var en = r === "reventa";
      var h = '<div class="hk-tabsbar"><div class="hk-veh-tabs" role="tablist"><button type="button" role="tab" data-act="nav" data-route="precios" aria-selected="' + !en + '">Comparador</button><button type="button" role="tab" data-act="nav" data-route="reventa" aria-selected="' + en + '">Compra y reventa</button></div></div>';
      var head = v.querySelector(".mod-head"); if (head) head.insertAdjacentHTML("afterend", h); else v.insertAdjacentHTML("afterbegin", h);
    });
  }
  function panelReventa() {
    safe(function () {
      if (body.dataset.route !== "reventa" || S.query) return;
      var v = $id("view"); if (!v || v.querySelector(".hk-reventa")) return;
      var items = itemsOf("reventa");
      var vivos = items.filter(function (i) { return ["Vendido", "Regalado"].indexOf(i.data.estado) < 0; });
      var vend = items.filter(function (i) { return i.data.estado === "Vendido"; });
      var sum = function (l, f) { return l.reduce(function (a, i) { return a + f(i.data); }, 0); };
      var inv = sum(vivos, function (d) { return revNum(d.precio); }), esp = sum(vivos, function (d) { return revNum(d.esperado); });
      var perE = sum(vivos, function (d) { return revNum(d.esperado) ? revCalc(d) : 0; });
      var perR = sum(vend, revCalc), recu = sum(vend, function (d) { return revNum(d.vendido); });
      var pct = function (a, b) { return b ? Math.round(a / b * 100) : 0; };
      var dn = function (n) { return esc(dinero(n)); };
      var kpi = function (k, val, sub, cls) { return '<div class="hk-vs' + (cls ? " " + cls : "") + '"><small>' + esc(k) + "</small><b>" + val + "</b><span>" + sub + "</span></div>"; };
      var filas = items.slice().sort(function (a, b) { return String(b.data.fecha || "").localeCompare(String(a.data.fecha || "")); }).map(function (i) {
        var d = i.data, p = revNum(d.precio), per = revCalc(d), pp = p ? Math.round(per / p * 100) : 0;
        var cls = per > 0 ? (pp >= 30 ? "hk-mal" : "hk-ojo") : per < 0 ? "hk-ok" : "";
        return '<tr data-hk-rev="' + esc(i.id) + '"><td><b>' + esc(d.item || "—") + "</b>" + (d.categoria ? "<small>" + esc(d.categoria) + "</small>" : "") + "</td><td>" + (p ? dn(p) : "—") + "</td><td>" + (revNum(d.vendido) ? dn(revNum(d.vendido)) + "<small>vendido</small>" : revNum(d.esperado) ? dn(revNum(d.esperado)) : "—") + '</td><td class="' + cls + '">' + (per ? (per < 0 ? "+" + dn(-per) + "<small>ganancia</small>" : dn(per) + "<small>" + pp + "%</small>") : "—") + '</td><td><span class="hk-rev-est">' + esc(d.estado || "—") + '</span></td><td class="hk-rev-det">' + esc(d.detalle || "") + "</td></tr>";
      }).join("");
      var h = '<section class="panel hk-semana hk-reventa"><div class="hk-sem-head"><h3>Compra y reventa</h3><small>' + items.length + " ítem(s)</small></div>" +
        '<div class="hk-sem-kpi">' +
          kpi("Invertido (lo que tienes)", dn(inv), vivos.length + " ítem(s) sin vender") +
          kpi("Esperas recuperar", dn(esp), esp && inv ? pct(esp, inv) + "% de lo invertido" : "Pon el precio esperado") +
          kpi("Pérdida estimada", perE > 0 ? dn(perE) : perE < 0 ? "+" + dn(-perE) : "—", perE ? pct(Math.abs(perE), inv) + "% " + (perE > 0 ? "si vendes a lo esperado" : "de ganancia esperada") : "—", perE > 0 ? "hk-f-ojo" : "hk-f-ok") +
          kpi("Ya vendido", dn(recu), vend.length ? (perR > 0 ? "perdiste " + dn(perR) : "ganaste " + dn(-perR)) + " en " + vend.length + " venta(s)" : "Aún sin ventas") +
        "</div>" +
        '<div class="hk-rev-acts"><button type="button" data-hk-rev-nuevo>+ Agregar ítem</button><button type="button" data-hk-rev-imp>Importar Excel</button><button type="button" data-hk-rev-plant>Descargar plantilla</button></div>' +
        (items.length ? '<div class="hk-rev-tabla"><table><thead><tr><th>Ítem</th><th>Precio</th><th>Esperado</th><th>Pérdida</th><th>Estado</th><th>Detalle</th></tr></thead><tbody>' + filas + "</tbody></table></div>" : '<p class="hk-rev-vacio">Agrega tu primer ítem o importa tu Excel con las columnas ITEM, PRECIO, ESPERADO, PÉRDIDA, ESTADO y DETALLE.</p>') +
        "</section>";
      var ref = v.querySelector(".hk-tabsbar") || v.querySelector(".mod-head");
      if (ref) ref.insertAdjacentHTML("afterend", h); else v.insertAdjacentHTML("afterbegin", h);
    });
  }
  // pérdida automática en el formulario
  safe(function () {
    if (typeof openItemForm !== "function") return;
    var o1 = openItemForm;
    openItemForm = function (modId) {
      var out = o1.apply(this, arguments);
      safe(function () {
        var f = $id("itemForm"); if (!f) return;
        if (modId === "reventa") {
          var q = function (k) { return f.querySelector("#f_" + k); }, per = q("perdida"); if (!per) return;
          var auto = !String(per.value).trim();
          var calc = function () { if (!auto) return; var p = revNum((q("precio") || {}).value), r = revNum((q("vendido") || {}).value) || revNum((q("esperado") || {}).value); per.value = p && r ? (p - r).toFixed(2) : ""; };
          per.addEventListener("input", function () { auto = !String(per.value).trim(); });
          ["precio", "esperado", "vendido"].forEach(function (k) { var x = q(k); if (x) x.addEventListener("input", calc); });
          calc();
        }
        if (modId === "notas") {
          var fm = f.querySelector("#f_formato"), ta = f.querySelector("#f_contenido"); if (!fm || !ta) return;
          var ph = function () { ta.placeholder = NOTA_AYUDA[fm.value] || ""; var a = f.querySelector(".hk-nota-ayuda"); if (!a) { a = document.createElement("small"); a.className = "hk-nota-ayuda"; ta.parentNode.appendChild(a); } a.textContent = NOTA_AYUDA[fm.value] ? "Formato: " + NOTA_AYUDA[fm.value].split("\n")[0] : ""; };
          fm.addEventListener("change", ph); ph();
        }
      });
      return out;
    };
  });
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-hk-rev], [data-hk-rev-nuevo], [data-hk-rev-imp], [data-hk-rev-plant], [data-hk-rev-ok]"); if (!t) return;
    e.preventDefault();
    safe(function () {
      if (t.hasAttribute("data-hk-rev")) return openItemForm("reventa", t.getAttribute("data-hk-rev"));
      if (t.hasAttribute("data-hk-rev-nuevo")) { if (!canTouch()) setEditMode(true); return openItemForm("reventa"); }
      if (t.hasAttribute("data-hk-rev-plant")) return downloadFile("plantilla-compra-reventa.csv", "text/csv;charset=utf-8", "﻿ITEM;PRECIO;ESPERADO;PERDIDA;ESTADO;DETALLE;FECHA;CATEGORIA\nPS5 Slim;2100;1800;;Lo tengo;Con 2 mandos;2026-11-15;Consolas\n");
      if (t.hasAttribute("data-hk-rev-imp")) return abrirImportRev();
      if (t.hasAttribute("data-hk-rev-ok")) return guardarImportRev(t);
    });
  });
  var revImp = null;
  var COLS_REV = { item: /^(item|ítem|producto|articulo|artículo|concepto|nombre)/, precio: /^(precio|costo|compra|pague|pagué|valor)/, esperado: /^(esperado|venta|reventa|precio.?venta|esperad)/, perdida: /^(perdida|pérdida|merma|diferencia)/, estado: /^(estado|situacion|situación|status)/, detalle: /^(detalle|detalles|notas|observ|comentario)/, fecha: /^(fecha)/, categoria: /^(categoria|categoría|tipo|rubro)/, vendido: /^(vendido|vendi|vendí|precio.?real)/ };
  function abrirImportRev() {
    if (!canTouch()) setEditMode(true);
    openModal('<h3><span class="mod-ico" style="width:38px;height:38px;border-radius:12px;"><svg class="i"><use href="#i-upload"/></svg></span>Importar compra y reventa</h3>' +
      '<p class="hint-text">Elige tu Excel (.xlsx) o CSV. La primera fila debe tener los títulos: ITEM, PRECIO, ESPERADO, PÉRDIDA, ESTADO, DETALLE (FECHA y CATEGORÍA son opcionales). El archivo se lee solo en este navegador y se guarda cifrado.</p>' +
      '<div class="field span2" style="margin-top:10px;"><input type="file" id="hkRevFile" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" /></div><div id="hkRevBody"></div>' +
      '<div class="modal-actions"><span class="spacer"></span><button type="button" class="btn btn-glass btn-sm" data-act="close-modal">Cancelar</button><button type="button" class="btn btn-acc btn-sm" data-hk-rev-ok id="hkRevOk" disabled>Importar</button></div>');
    var inp = $id("hkRevFile"); if (inp) inp.addEventListener("change", function () { if (inp.files[0]) leerImportRev(inp.files[0]); });
  }
  async function leerImportRev(file) {
    var body2 = $id("hkRevBody"); body2.innerHTML = '<p class="hint-text">Leyendo…</p>';
    try {
      var grid = /\.csv$/i.test(file.name) || /csv/.test(file.type) ? parseCSV(await file.text()) : await readXlsx(await file.arrayBuffer());
      var hi = grid.findIndex(function (r) { return r && r.some(function (c) { return COLS_REV.item.test(fold(c || "")); }); });
      if (hi < 0) throw new Error("No encontré la columna ITEM en la primera fila.");
      var map = {}; (grid[hi] || []).forEach(function (c, i) { var k = fold(c || "").trim(); Object.keys(COLS_REV).forEach(function (f) { if (map[f] === undefined && COLS_REV[f].test(k)) map[f] = i; }); });
      if (map.esperado === map.precio) delete map.esperado;
      var filas = grid.slice(hi + 1).filter(function (r) { return r && map.item !== undefined && String(r[map.item] || "").trim(); }).map(function (r) {
        var d = {}; Object.keys(map).forEach(function (f) { var val = String(r[map[f]] == null ? "" : r[map[f]]).trim(); if (val) d[f] = val; });
        ["precio", "esperado", "vendido", "perdida"].forEach(function (k) { if (d[k] !== undefined) d[k] = revNum(d[k]); });
        if (d.fecha && /^\d{5}$/.test(d.fecha)) { var x = new Date(Date.UTC(1899, 11, 30) + Number(d.fecha) * 864e5); d.fecha = x.toISOString().slice(0, 10); }
        if (d.estado) { var m = REV_ESTADOS.filter(function (s) { return fold(s) === fold(d.estado); })[0]; d.estado = m || (/vend/i.test(d.estado) ? "Vendido" : /venta/i.test(d.estado) ? "En venta" : "Lo tengo"); } else d.estado = "Lo tengo";
        if (d.perdida === undefined && d.precio && (d.vendido || d.esperado)) d.perdida = +(d.precio - (d.vendido || d.esperado)).toFixed(2);
        return d;
      });
      revImp = filas;
      body2.innerHTML = '<p class="count" style="margin:10px 0 6px;">' + filas.length + ' FILA(S) LISTAS</p><div class="table-wrap vimp-table"><table><thead><tr><th>Ítem</th><th>Precio</th><th>Esperado</th><th>Pérdida</th><th>Estado</th><th>Detalle</th></tr></thead><tbody>' +
        filas.slice(0, 50).map(function (d) { return "<tr><td>" + esc(d.item) + "</td><td>" + esc(d.precio || "") + "</td><td>" + esc(d.esperado || "") + "</td><td>" + esc(d.perdida === undefined ? "" : d.perdida) + "</td><td>" + esc(d.estado) + "</td><td>" + esc(d.detalle || "") + "</td></tr>"; }).join("") + "</tbody></table></div>";
      var b = $id("hkRevOk"); b.disabled = !filas.length; b.textContent = filas.length ? "Cifrar e importar " + filas.length : "Importar";
    } catch (ex) { body2.innerHTML = '<div class="error-msg">' + esc(ex.message || "No se pudo leer el archivo.") + "</div>"; }
  }
  async function guardarImportRev(b) {
    if (!revImp || !revImp.length) return;
    b.disabled = true; b.textContent = "Cifrando…";
    var rows = revImp.map(function (d) { return { id: uuid(), module: "reventa", data: d }; });
    try { await saveItemsBulk(rows); } catch (ex) { b.disabled = false; b.textContent = "Reintentar"; return; }
    var now = new Date().toISOString();
    rows.forEach(function (r) { S.items.push({ id: r.id, module: "reventa", data: r.data, updated_at: now }); });
    revImp = null; closeModal(); S.route = "reventa"; render(); showToast(rows.length + " ítem(s) importados y cifrados.");
  }

  // ---- 3. Notas con formato (V136: detección automática + separadores flexibles) ----
  var NOTA_AYUDA = {
    "Automático": "MDZ detecta el formato solo: escribe como siempre\nAPPLE WATCH : 79% \\ 23-03-20\n- Un tip por línea",
    "Lista con %": "una línea por ítem: nombre, porcentaje y fecha (separa con : | / \\ o -)\nAPPLE WATCH : 79% \\ 23-03-20\nPS5 mando | 87 | 2026-12-10",
    "Tips": "una línea por tip (puede empezar con -, • o 1.); usa # o termina en : para un subtítulo\n# Configuración\n- Activa el modo rendimiento",
    "Checklist": "una línea por tarea; [x] marca las hechas\n[x] Comprar cable\n[ ] Actualizar firmware",
    "Tabla": "columnas separadas por | ; o tabulación (la primera fila son los títulos)\nJuego | Precio | Dónde\nGTA VI | 299 | Falabella",
    "Texto simple": "texto libre, sin formato"
  };
  var NOTA_FORMATOS = ["Automático", "Lista con %", "Tips", "Checklist", "Tabla", "Texto simple"];
  safe(function () {
    var def = typeof DEFAULT_MODULES !== "undefined" && DEFAULT_MODULES.filter(function (m) { return m.id === "notas"; })[0]; if (!def) return;
    var f = def.fields.filter(function (x) { return x.key === "formato"; })[0];
    if (!f) def.fields.splice(2, 0, { key: "formato", label: "Formato", type: "select", options: NOTA_FORMATOS.slice(), default: "Automático" });
    else { f.options = NOTA_FORMATOS.slice(); f.default = "Automático"; }
  });
  // Fecha: 23-03-20, 23/03/2020, 2026-12-10, 23.03.20
  var RX_FECHA = /(?:^|[\s:|\\\/(])(\d{4}[-\/.]\d{1,2}[-\/.]\d{1,2}|\d{1,2}[-\/.]\d{1,2}[-\/.]\d{2,4})(?=$|[\s:|\\\/)])/;
  var RX_SEP = /\s*(?:\||:|\\|\/|\t|;)\s*|\s+[-–—]\s+/;
  var limpiaBordes = function (s) { return String(s || "").replace(/^[\s:|\\\/;\-–—•*]+|[\s:|\\\/;\-–—]+$/g, "").trim(); };
  function lineaPct(l) {
    var resto = l, fecha = "", pc = null, m = resto.match(RX_FECHA);
    if (m) { fecha = m[1]; resto = resto.slice(0, m.index) + " | " + resto.slice(m.index + m[0].length); }
    var mp = resto.match(/(\d{1,3}(?:[.,]\d+)?)\s*%/);
    if (mp) { pc = Number(mp[1].replace(",", ".")); resto = resto.slice(0, mp.index) + " | " + resto.slice(mp.index + mp[0].length); }
    else if (fecha || /\|/.test(l)) {
      var seg = resto.split(RX_SEP), nombre = [];
      seg.forEach(function (x, i) { var t = x.trim(); if (pc === null && i > 0 && /^\d{1,3}(?:[.,]\d+)?$/.test(t) && Number(t.replace(",", ".")) <= 100) pc = Number(t.replace(",", ".")); else nombre.push(t); });
      if (pc !== null) resto = nombre.join(" | ");
    }
    if (pc === null) return null;
    var nom = resto.split(RX_SEP).map(limpiaBordes).filter(Boolean).join(" · ");
    return { nombre: nom || "—", pc: Math.max(0, Math.min(100, pc)), fecha: fecha };
  }
  var RX_CK = /^(\[[ xX✓]?\]|☐|☑|✅|✔)\s*/, RX_HECHO = /^(\[(x|X|✓)\]|☑|✅|✔)/;
  var RX_VIÑETA = /^([-*•·▪►>]|\d{1,2}[.)-]|[a-z][.)])\s+/i;
  var esTitulo = function (l) { return /^#/.test(l) || (/:$/.test(l) && l.length <= 40); };
  var colsTabla = function (l) { return l.split(/\s*\|\s*|\t|\s*;\s*/); };
  function detectarFormato(lineas) {
    var n = lineas.length; if (!n) return "";
    var mayoria = function (fn, min) { var c = lineas.filter(fn).length; return c >= (min || 1) && c >= Math.ceil(n * 0.6) ? c : 0; };
    if (mayoria(function (l) { return RX_CK.test(l); })) return "Checklist";
    if (mayoria(function (l) { return !!lineaPct(l); })) return "Lista con %";
    var cols = lineas.map(function (l) { return colsTabla(l).length; });
    if (n >= 2 && cols[0] >= 3 && mayoria(function (l) { return colsTabla(l).length === cols[0]; }, 2)) return "Tabla";
    var cuerpo = lineas.filter(function (l) { return !esTitulo(l); });
    if (cuerpo.length >= 2 && cuerpo.filter(function (l) { return RX_VIÑETA.test(l); }).length >= Math.ceil(cuerpo.length * 0.6)) return "Tips";
    if (n >= 3 && cuerpo.length >= 2 && lineas.some(esTitulo)) return "Tips";
    if (n >= 3 && lineas.every(function (l) { return l.length <= 120; })) return "Tips";
    return "";
  }
  function notaHTML(d, id) {
    var fm = d.formato, lineas = String(d.contenido || "").split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    if (fm === "Texto simple" || !lineas.length) return "";
    if (!fm || fm === "Texto" || fm === "Automático") fm = detectarFormato(lineas);
    if (!fm) return "";
    if (fm === "Lista con %") return '<div class="hk-nota hk-nota-pct">' + lineas.map(function (l) {
      var r = lineaPct(l);
      if (!r) return esTitulo(l) ? "<h5>" + esc(limpiaBordes(l.replace(/^#+/, ""))) + "</h5>" : '<div class="hk-np"><span class="hk-np-n">' + esc(limpiaBordes(l)) + '</span><span class="hk-np-bar"><i style="width:0"></i></span><b>—</b><small></small></div>';
      var cls = r.pc >= 80 ? "ok" : r.pc >= 50 ? "ojo" : "mal";
      return '<div class="hk-np"><span class="hk-np-n">' + esc(r.nombre) + '</span><span class="hk-np-bar ' + cls + '"><i style="width:' + r.pc + '%"></i></span><b>' + esc(String(r.pc)) + "%</b><small>" + esc(r.fecha) + "</small></div>";
    }).join("") + "</div>";
    if (fm === "Tips") { var n = 0; return '<div class="hk-nota hk-nota-tips">' + lineas.map(function (l) {
      if (esTitulo(l)) { n = 0; return "<h5>" + esc(l.replace(/^#+\s*/, "").replace(/:$/, "")) + "</h5>"; }
      n++; var t = l.replace(RX_VIÑETA, ""), k = t.match(/^([^:]{2,28}):\s+(.+)$/);
      return '<div class="hk-tip"><em>' + String(n).padStart(2, "0") + "</em><span>" + (k ? "<b>" + esc(k[1]) + ":</b> " + esc(k[2]) : esc(t)) + "</span></div>"; }).join("") + "</div>"; }
    if (fm === "Checklist") return '<div class="hk-nota hk-nota-check">' + lineas.map(function (l, i) { var hecho = RX_HECHO.test(l); return '<button type="button" class="hk-ck' + (hecho ? " on" : "") + '" data-hk-ck="' + esc(id) + '" data-i="' + i + '"><i></i><span>' + esc(l.replace(RX_CK, "").replace(RX_VIÑETA, "")) + "</span></button>"; }).join("") + "</div>";
    if (fm === "Tabla") { var rows = lineas.map(colsTabla); return '<div class="hk-nota hk-rev-tabla"><table><thead><tr>' + rows[0].map(function (c) { return "<th>" + esc(c) + "</th>"; }).join("") + "</tr></thead><tbody>" + rows.slice(1).map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + esc(c) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>"; }
    return "";
  }
  function notasConFormato() {
    safe(function () {
      if (body.dataset.route !== "notas" || !view) return;
      view.querySelectorAll("article.card").forEach(function (card) {
        if (card.querySelector(".hk-nota")) return;
        var id = idDe(card), it = id && S.items.filter(function (i) { return i.id === id; })[0]; if (!it) return;
        var h = notaHTML(it.data, id); if (!h) return;
        var cb = card.querySelector(".card-body"); if (!cb) return;
        [].forEach.call(cb.querySelectorAll(".v-row"), function (r) { var l = r.querySelector("span"); if (l && /^(Contenido|Formato)$/.test(l.textContent.trim())) r.style.display = "none"; });
        var raw = String(it.data.contenido || "").trim();
        [].forEach.call(cb.querySelectorAll(".v-notes"), function (n) { if (n.textContent.trim() === raw) n.style.display = "none"; });
        cb.insertAdjacentHTML("afterbegin", h);
      });
    });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-hk-ck]"); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    safe(function () {
      if (!canEdit()) return;
      var it = S.items.filter(function (i) { return i.id === b.getAttribute("data-hk-ck"); })[0]; if (!it) return;
      var idx = Number(b.getAttribute("data-i")), n = -1;
      var nuevo = String(it.data.contenido || "").split(/\r?\n/).map(function (l) { if (!l.trim()) return l; n++; if (n !== idx) return l; var t = l.trim(); return /^\[(x|X|✓)\]/.test(t) ? t.replace(/^\[(x|X|✓)\]/, "[ ]") : "[x] " + t.replace(/^\[\s?\]\s*|^[-*•]\s*/, ""); }).join("\n");
      var data = Object.assign({}, it.data, { contenido: nuevo });
      b.classList.toggle("on");
      saveItemsBulk([{ id: it.id, module: it.module, data: data }]).then(function () { it.data = data; it.updated_at = new Date().toISOString(); }).catch(function () { b.classList.toggle("on"); showToast("No se pudo guardar. Revisa tu conexión."); });
    });
  }, true);

  // ---- 4. Bóveda: qué cambiar primero ----
  var CRITICAS = { "Bancos": 3, "Correo": 3, "Sistemas": 2, "Redes": 1, "Plataformas": 1, "Accesos Web": 1 };
  function debil(p) { return !!p && (p.length < 10 || !/[^a-z0-9]/i.test(p) || !/\d/.test(p)); }
  function panelBoveda() {
    safe(function () {
      if (body.dataset.route !== "vault" || S.query || !view || view.querySelector(".hk-pw")) return;
      var its = itemsOf("vault").filter(function (i) { return i.data.pass; }); if (!its.length) return;
      var grupos = {}; its.forEach(function (i) { (grupos[i.data.pass] = grupos[i.data.pass] || []).push(i); });
      var rep = Object.keys(grupos).filter(function (k) { return grupos[k].length > 1; }).map(function (k) { return grupos[k]; }).sort(function (a, b) { return b.length - a.length; });
      var ahora = Date.now(), dias = function (i) { var t = Math.max(Date.parse(i.updated_at || "") || 0, Date.parse((i.data.revisado || {}).fecha || "") || 0); return !t ? 0 : Math.floor((ahora - t) / 864e5); };
      var lista = its.map(function (i) {
        var d = i.data, n = grupos[d.pass].length, a = dias(i), w = debil(d.pass), c = CRITICAS[d.categoria] || 0, pts = c, why = [];
        if (n > 1) { pts += 2 + Math.min(3, n - 2); why.push("repetida en " + n); }
        if (w) { pts += 2; why.push("débil"); }
        if (a > 365) { pts += 2; why.push(Math.floor(a / 365) + " año(s) sin cambiar"); } else if (a > 180) { pts += 1; why.push(Math.round(a / 30) + " meses sin cambiar"); }
        if (c >= 2) why.unshift("crítica: " + d.categoria);
        return { i: i, pts: pts, why: why, riesgo: n > 1 || w || a > 180 };
      }).filter(function (x) { return x.riesgo; }).sort(function (a, b) { return b.pts - a.pts; });
      var nRep = rep.reduce(function (s, g) { return s + g.length; }, 0), nDeb = its.filter(function (i) { return debil(i.data.pass); }).length, nVie = its.filter(function (i) { return dias(i) > 365; }).length;
      var sano = Math.round(its.filter(function (i) { return grupos[i.data.pass].length === 1 && !debil(i.data.pass) && dias(i) <= 365; }).length / its.length * 100);
      var titulo = function (i) { return esc(i.data.servicio || "—"); };
      var h = '<section class="panel hk-semana hk-pw"><div class="hk-sem-head"><h3>Salud de contraseñas</h3><small>' + its.length + " con contraseña</small></div>" +
        '<div class="hk-sem-kpi">' +
          '<div class="hk-vs ' + (sano >= 80 ? "hk-f-ok" : sano >= 50 ? "hk-f-ojo" : "hk-f-mal") + '"><small>Sanas</small><b>' + sano + ' <i>%</i></b><span>únicas, fuertes y de menos de 1 año</span></div>' +
          '<div class="hk-vs"><small>Repetidas</small><b>' + nRep + "</b><span>en " + rep.length + " grupo(s)</span></div>" +
          '<div class="hk-vs"><small>Débiles</small><b>' + nDeb + "</b><span>menos de 10 caracteres, sin número o símbolo</span></div>" +
          '<div class="hk-vs"><small>Más de 1 año</small><b>' + nVie + "</b><span>según su última edición</span></div>" +
        "</div>" + revisadasHTML(its) +
        '<div class="hk-pw-g"><div><h4>Más repetidas</h4>' + (rep.length ? rep.slice(0, 5).map(function (g, k) {
          return '<div class="hk-pw-rep"><div><button type="button" class="hk-pw-ver" data-hk-pw="' + k + '">•••••••• <em>Ver</em></button><b>' + g.length + " sitios</b></div><p>" + g.slice(0, 8).map(function (i) { return '<span data-hk-pw-abrir="' + esc(i.id) + '">' + titulo(i) + "</span>"; }).join("") + (g.length > 8 ? "<span>+" + (g.length - 8) + "</span>" : "") + "</p></div>";
        }).join("") : '<p class="hk-rev-vacio">Ninguna repetida. Bien.</p>') + "</div>" +
        '<div><h4>Cambiar primero</h4><ol class="hk-pw-top">' + lista.slice(0, 10).map(function (x) { return '<li data-hk-pw-abrir="' + esc(x.i.id) + '"><b>' + titulo(x.i) + (x.i.data.revisado ? ' <em class="hk-rv-mini">✓ ' + esc(x.i.data.revisado.estado || "comprobada") + "</em>" : "") + "</b><span>" + x.why.map(esc).join(" · ") + "</span></li>"; }).join("") + (lista.length ? "" : '<p class="hk-rev-vacio">Nada urgente.</p>') + "</ol></div></div>" +
        '<p class="hk-salud-nota">El tiempo se cuenta desde la última vez que editaste el acceso. Al cambiar una contraseña, guárdala aquí y saldrá de la lista.</p></section>';
      var ref = view.querySelector(".mod-head"); if (ref) ref.insertAdjacentHTML("afterend", h); else view.insertAdjacentHTML("afterbegin", h);
      panelBoveda.rep = rep;
    });
  }
  document.addEventListener("click", function (e) {
    var v = e.target.closest && e.target.closest("[data-hk-pw]"), a = e.target.closest && e.target.closest("[data-hk-pw-abrir]");
    if (v) { e.preventDefault(); var g = (panelBoveda.rep || [])[Number(v.getAttribute("data-hk-pw"))]; if (!g) return; var on = v.classList.toggle("on"); v.innerHTML = on ? '<code>' + esc(g[0].data.pass) + "</code> <em>Ocultar</em>" : "•••••••• <em>Ver</em>"; if (on) setTimeout(function () { if (v.classList.contains("on")) v.click(); }, 15000); return; }
    if (a) { e.preventDefault(); safe(function () { openItemForm("vault", a.getAttribute("data-hk-pw-abrir")); }); }
  });

  if (view) new MutationObserver(function () { requestAnimationFrame(function () { tabsPrecios(); panelReventa(); notasConFormato(); panelBoveda(); }); }).observe(view, { childList: true, subtree: true });


  // ================= V135 =================
  // ---- salud: editar tocando el dato, referencia de cintura, talla en m o cm ----
  document.addEventListener("click", function (e) {
    var sx = e.target.closest && e.target.closest("[data-hk-sx]");
    if (sx) { e.preventDefault(); e.stopPropagation(); safe(function () { localStorage.setItem(SEXO_KEY, sx.getAttribute("data-hk-sx")); }); var s0 = view && view.querySelector(".hk-salud"); if (s0) { s0.remove(); ponerSalud(); } return; }
    var t = e.target.closest && e.target.closest("[data-hk-sd]"); if (!t) return;
    e.preventDefault();
    safe(function () { if (!canTouch()) setEditMode(true); openItemForm("salud", t.getAttribute("data-hk-sd")); });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    var t = e.target; if (t && t.matches && t.matches(".hk-sd[role=button]")) { e.preventDefault(); t.click(); }
  });
  safe(function () {
    if (typeof mergeModules !== "function") return;
    var m2 = mergeModules;
    mergeModules = function () {
      var list = m2.apply(this, arguments);
      safe(function () { var m = list.filter(function (x) { return x.id === "salud"; })[0]; var f = m && m.fields.filter(function (x) { return x.key === "talla"; })[0]; if (f) f.label = "Talla (cm o m, ej. 180 o 1.80)"; });
      return list;
    };
  });
  safe(function () {
    var o2 = openItemForm;
    openItemForm = function (modId) {
      var out = o2.apply(this, arguments);
      safe(function () {
        if (modId !== "salud") return;
        var f = $id("itemForm"), ta = f && f.querySelector("#f_talla"); if (!ta) return;
        var nota = document.createElement("small"); nota.className = "hk-nota-ayuda"; ta.parentNode.appendChild(nota);
        var fix = function () { var v = numero(ta.value); if (v > 0 && v < 3) { ta.value = String(Math.round(v * 1000) / 10); nota.textContent = "Lo pasé a centímetros: " + ta.value + " cm"; } else if (v && (v < 50 || v > 250)) nota.textContent = "Revisa la talla: escribe en cm (ej. 165) o en metros (1.65)."; else nota.textContent = ""; };
        ta.addEventListener("change", fix); ta.addEventListener("blur", fix);
      });
      return out;
    };
  });

  // ---- el buscador del módulo va primero, debajo del encabezado; al filtrar se esconden los paneles ----
  function buscadorPrimero() {
    safe(function () {
      if (!view || view.querySelector(".hk-home")) return;
      var head = view.querySelector(":scope > .mod-head"); if (!head) return;
      var tb = view.querySelector(".mod-toolbar"); if (!tb) return;
      var caja = view.querySelector(":scope > .hk-buscador");
      if (!caja) {
        var lista = tb.closest("section.panel"); if (lista) lista.classList.add("hk-lista-panel");
        caja = document.createElement("section"); caja.className = "panel lg hk-buscador";
        var chips = tb.nextElementSibling && tb.nextElementSibling.classList.contains("segmented") ? tb.nextElementSibling : null;
        caja.appendChild(tb); if (chips) caja.appendChild(chips);
      }
      if (head.nextElementSibling !== caja) head.insertAdjacentElement("afterend", caja);
      filtrando();
    });
  }
  function filtrando() {
    safe(function () {
      var inp = view && view.querySelector('.hk-buscador [data-input="mod-search"]'), chip = view && view.querySelector(".hk-buscador .chip.active");
      var on = !!(inp && inp.value.trim()) || !!(chip && chip.dataset.val && chip.dataset.val !== "ALL");
      view.classList.toggle("hk-filtrando", on);
    });
  }
  document.addEventListener("input", function (e) { if (e.target.matches && e.target.matches('[data-input="mod-search"]')) filtrando(); });

  // ---- compra y reventa: indicadores y agrupaciones ----
  function gruposReventa() {
    return safe(function () {
      var items = itemsOf("reventa"); if (!items.length) return "";
      var hoy = Date.now(), dn = function (n) { return esc(dinero(n)); };
      var vivos = items.filter(function (i) { return ["Vendido", "Regalado"].indexOf(i.data.estado) < 0; });
      var conRef = items.filter(function (i) { return revNum(i.data.precio) && (revNum(i.data.vendido) || revNum(i.data.esperado)); });
      var pctDe = function (i) { return revCalc(i.data) / revNum(i.data.precio) * 100; };
      var prom = conRef.length ? conRef.reduce(function (a, i) { return a + pctDe(i); }, 0) / conRef.length : 0;
      var peor = conRef.slice().sort(function (a, b) { return pctDe(b) - pctDe(a); })[0];
      var mejor = conRef.slice().sort(function (a, b) { return pctDe(a) - pctDe(b); })[0];
      var dias = vivos.map(function (i) { var d = Date.parse(String(i.data.fecha || "") + "T00:00"); return isNaN(d) ? null : (hoy - d) / 864e5; }).filter(function (x) { return x !== null; });
      var diasP = dias.length ? Math.round(dias.reduce(function (a, b) { return a + b; }, 0) / dias.length) : 0;
      var agrupar = function (campo, orden) {
        var g = {};
        items.forEach(function (i) { var k = i.data[campo] || "Sin " + campo; var x = g[k] = g[k] || { n: 0, inv: 0, per: 0, ref: 0 }; x.n++; x.inv += revNum(i.data.precio); if (revNum(i.data.vendido) || revNum(i.data.esperado)) { x.per += revCalc(i.data); x.ref += revNum(i.data.precio); } });
        var keys = Object.keys(g).sort(orden ? function (a, b) { return (orden.indexOf(a) + 99 * (orden.indexOf(a) < 0)) - (orden.indexOf(b) + 99 * (orden.indexOf(b) < 0)); } : function (a, b) { return g[b].inv - g[a].inv; });
        var max = Math.max.apply(null, keys.map(function (k) { return g[k].inv; })) || 1;
        return keys.map(function (k) { var x = g[k], pc = x.ref ? Math.round(x.per / x.ref * 100) : null; var cls = pc === null ? "" : pc <= 0 ? "ok" : pc < 30 ? "ojo" : "mal";
          return '<div class="hk-gr"><span class="hk-gr-n">' + esc(k) + "<small>" + x.n + " ítem(s)</small></span>" + '<span class="hk-np-bar ' + cls + '"><i style="width:' + Math.max(3, Math.round(x.inv / max * 100)) + '%"></i></span><b>' + dn(x.inv) + "</b><em class=\"hk-gr-p " + cls + "\">" + (pc === null ? "—" : (pc <= 0 ? "+" + Math.abs(pc) + "% gan." : pc + "% pérd.")) + "</em></div>"; }).join("");
      };
      var kpi = function (k, val, sub, cls) { return '<div class="hk-vs' + (cls ? " " + cls : "") + '"><small>' + esc(k) + "</small><b>" + val + "</b><span>" + sub + "</span></div>"; };
      return '<div class="hk-sem-kpi hk-rev-kpi2">' +
          kpi("Pérdida promedio", conRef.length ? Math.round(prom) + " <i>%</i>" : "—", "sobre lo que pagaste (" + conRef.length + " ítems con precio de venta)", prom > 30 ? "hk-f-mal" : prom > 0 ? "hk-f-ojo" : "hk-f-ok") +
          kpi("Peor reventa", peor ? esc(peor.data.item) : "—", peor ? Math.round(pctDe(peor)) + "% · " + dn(revCalc(peor.data)) : "", "hk-f-mal") +
          kpi("Mejor reventa", mejor ? esc(mejor.data.item) : "—", mejor ? (pctDe(mejor) <= 0 ? "ganancia " + Math.round(-pctDe(mejor)) + "%" : "pierdes solo " + Math.round(pctDe(mejor)) + "%") : "", "hk-f-ok") +
          kpi("Tiempo en tu poder", diasP ? diasP + " <i>días</i>" : "—", "promedio de lo que aún tienes") +
        "</div>" +
        '<div class="hk-sem-graf"><div><small>Por estado · invertido y pérdida</small>' + agrupar("estado", REV_ESTADOS) + "</div><div><small>Por categoría</small>" + agrupar("categoria") + "</div></div>";
    }, "");
  }
  function ponerGruposReventa() {
    safe(function () {
      var p = view && view.querySelector(".hk-reventa"); if (!p || p.querySelector(".hk-rev-kpi2")) return;
      var h = gruposReventa(); if (!h) return;
      var acts = p.querySelector(".hk-rev-acts"); if (acts) acts.insertAdjacentHTML("beforebegin", h);
    });
  }

  if (view) new MutationObserver(function () { requestAnimationFrame(function () { ponerGruposReventa(); buscadorPrimero(); }); }).observe(view, { childList: true, subtree: true });

  // ================= V137 =================
  // ---- 1. Notas con plantillas (estilo formulario): se elige al crear, cada una con sus campos ----
  var PL = {
    checklist: { n: "Checklist", ico: "☑", d: "Tareas para marcar", ej: "Antes de viajar", campos: [["t", "Tarea"]], ph: ["Cargar el power bank"] },
    seguimiento: { n: "Seguimiento %", ico: "▮▮▯", d: "Barras con porcentaje y fecha", ej: "Batería de mis equipos", campos: [["t", "Qué mides"], ["pct", "%", "number"], ["fecha", "Fecha", "date"]], ph: ["Apple Watch", "79", ""] },
    pasos: { n: "Pasos", ico: "1→2", d: "Un proceso paso a paso", ej: "Cómo bootear una Mac", campos: [["t", "Paso"], ["d", "Detalle (opcional)"]], ph: ["Apaga la Mac", "Mantén presionado el botón de encendido"] },
    tips: { n: "Tips", ico: "✦", d: "Consejos o datos útiles", ej: "PS5: mods y parches", campos: [["t", "Tip"], ["d", "Explicación (opcional)"]], ph: ["Para GTA 6 basta kstuff + prospero patch", "Canal: Nanospeedgamer"] },
    datos: { n: "Datos clave", ico: "#", d: "Etiqueta y valor, se copian con un toque", ej: "Finanzas", campos: [["t", "Etiqueta"], ["v", "Valor"]], ph: ["Sueldo mensual", "2465.97"] },
    proyecto: { n: "Proyecto con LEDs", ico: "●●○", d: "Piezas y tareas que se encienden al completarlas", ej: "Panel de desarrollo Arduino", campos: [["t", "Pieza o tarea"], ["g", "Tipo", "sel", ["Pieza", "Tarea"]], ["e", "Estado", "sel", ["Pendiente", "En curso", "Listo"]]], ph: ["Pantalla", "", ""] }
  };
  var PL_ORDEN = ["checklist", "seguimiento", "pasos", "tips", "datos", "proyecto"];
  var plHecho = function (p, x) { return p === "checklist" || p === "pasos" ? !!x.ok : p === "proyecto" ? x.e === "Listo" : p === "seguimiento" ? Number(x.pct) >= 100 : !!String(x.t || "").trim(); };
  var plLleno = function (x) { return !!String(x.t || "").trim(); };
  function plTexto(p, items) {
    return items.filter(plLleno).map(function (x, i) {
      if (p === "checklist") return (x.ok ? "[x] " : "[ ] ") + x.t;
      if (p === "seguimiento") return x.t + " | " + (x.pct === "" || x.pct == null ? "—" : x.pct + "%") + (x.fecha ? " | " + x.fecha : "");
      if (p === "pasos") return (i + 1) + ". " + x.t + (x.d ? " — " + x.d : "");
      if (p === "tips") return "- " + x.t + (x.d ? ": " + x.d : "");
      if (p === "datos") return x.t + ": " + (x.v || "");
      if (p === "proyecto") return "[" + (x.e || "Pendiente") + "] " + x.t + " (" + (x.g || "Tarea") + ")";
      return x.t;
    }).join("\n");
  }
  var fechaCorta = function (f) { var m = String(f || "").match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? m[3] + "/" + m[2] + "/" + m[1].slice(2) : String(f || ""); };
  function leds(p, items, grande) {
    return '<div class="hkp-leds' + (grande ? " big" : "") + '">' + items.filter(plLleno).map(function (x) {
      var c = plHecho(p, x) ? "on" : p === "proyecto" && x.e === "En curso" ? "run" : "";
      return '<i class="' + c + '" title="' + esc(x.t) + '"></i>';
    }).join("") + "</div>";
  }
  function plantillaHTML(d, id) {
    var p = d.plantilla, items = (Array.isArray(d.bloques) ? d.bloques : []).filter(plLleno); if (!PL[p]) return "";
    var hechos = items.filter(function (x) { return plHecho(p, x); }).length, tot = items.length, pc = tot ? Math.round(hechos / tot * 100) : 0;
    var intro = d.intro ? '<p class="hkp-intro">' + esc(d.intro) + "</p>" : "";
    var cab = function (txt) { return '<div class="hkp-cab"><span>' + esc(PL[p].n) + "</span>" + leds(p, items) + "<b>" + txt + "</b></div>"; };
    var tap = function (i) { return ' data-hkp-tap="' + esc(id) + '" data-i="' + i + '"'; };
    var h = "";
    if (p === "checklist") h = cab(hechos + "/" + tot) + items.map(function (x, i) { return '<button type="button" class="hk-ck' + (x.ok ? " on" : "") + '"' + tap(i) + "><i></i><span>" + esc(x.t) + "</span></button>"; }).join("");
    if (p === "seguimiento") h = '<div class="hkp-cab"><span>' + esc(PL[p].n) + "</span><b>" + tot + " ítem(s)</b></div>" + items.map(function (x) {
      var v = x.pct === "" || x.pct == null ? null : Math.max(0, Math.min(100, Number(x.pct))), cls = v === null ? "" : v >= 80 ? "ok" : v >= 50 ? "ojo" : "mal";
      return '<div class="hk-np"><span class="hk-np-n">' + esc(x.t) + '</span><span class="hk-np-bar ' + cls + '"><i style="width:' + (v || 0) + '%"></i></span><b>' + (v === null ? "—" : v + "%") + "</b><small>" + esc(fechaCorta(x.fecha)) + "</small></div>"; }).join("");
    if (p === "pasos") h = cab(hechos + "/" + tot + " pasos") + '<ol class="hkp-pasos">' + items.map(function (x, i) { return '<li class="' + (x.ok ? "on" : "") + '"><button type="button"' + tap(i) + '><em>' + (i + 1) + "</em></button><div><b>" + esc(x.t) + "</b>" + (x.d ? "<span>" + esc(x.d) + "</span>" : "") + "</div></li>"; }).join("") + "</ol>";
    if (p === "tips") h = '<div class="hkp-cab"><span>' + esc(PL[p].n) + "</span><b>" + tot + " tip(s)</b></div>" + '<div class="hkp-tips">' + items.map(function (x, i) { return '<div class="hkp-tip"><em>' + String(i + 1).padStart(2, "0") + "</em><b>" + esc(x.t) + "</b>" + (x.d ? "<span>" + esc(x.d) + "</span>" : "") + "</div>"; }).join("") + "</div>";
    if (p === "datos") h = '<div class="hkp-cab"><span>' + esc(PL[p].n) + "</span><b>toca para copiar</b></div>" + '<div class="hkp-datos">' + items.map(function (x) { return '<button type="button" class="hkp-dato" data-hkp-copiar="' + esc(x.v || "") + '"><small>' + esc(x.t) + "</small><b>" + esc(x.v || "—") + "</b></button>"; }).join("") + "</div>";
    if (p === "proyecto") {
      var grupo = function (g) { var xs = items.map(function (x, i) { return [x, i]; }).filter(function (a) { return (a[0].g || "Tarea") === g; }); if (!xs.length) return "";
        return '<div class="hkp-grupo"><small>' + (g === "Pieza" ? "Piezas" : "Tareas") + "</small>" + xs.map(function (a) { var x = a[0], st = x.e || "Pendiente";
          return '<button type="button" class="hkp-item st-' + (st === "Listo" ? "on" : st === "En curso" ? "run" : "off") + '"' + tap(a[1]) + "><i></i><span>" + esc(x.t) + "</span><em>" + esc(st) + "</em></button>"; }).join("") + "</div>"; };
      h = '<div class="hkp-panel"><div class="hkp-panel-top"><span>' + esc(d.titulo || "Proyecto") + "</span><b>" + pc + "%</b></div>" + leds(p, items, true) +
        '<div class="hkp-panel-sub">' + hechos + " de " + tot + " listos · " + items.filter(function (x) { return x.e === "En curso"; }).length + " en curso</div></div>" + grupo("Pieza") + grupo("Tarea");
    }
    return '<div class="hk-nota hkp hkp-w-' + p + '">' + intro + h + "</div>";
  }
  safe(function () {
    var base = notaHTML;
    notaHTML = function (d, id) { return d && d.plantilla && PL[d.plantilla] ? plantillaHTML(d, id) : base(d, id); };
  });
  // tocar en la tarjeta: marcar tarea/paso, cambiar estado de pieza, copiar dato
  document.addEventListener("click", function (e) {
    var c = e.target.closest && e.target.closest("[data-hkp-copiar]");
    if (c) { e.preventDefault(); e.stopPropagation(); var v = c.getAttribute("data-hkp-copiar"); if (v && navigator.clipboard) navigator.clipboard.writeText(v).then(function () { showToast("Copiado: " + v); }, function () {}); return; }
    var b = e.target.closest && e.target.closest("[data-hkp-tap]"); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    safe(function () {
      if (!canTouch()) { showToast("Activa el modo edición para marcar."); return; }
      var it = S.items.filter(function (i) { return i.id === b.getAttribute("data-hkp-tap"); })[0]; if (!it) return;
      var p = it.data.plantilla, items = (it.data.bloques || []).filter(plLleno).map(function (x) { return Object.assign({}, x); }), x = items[Number(b.getAttribute("data-i"))]; if (!x) return;
      if (p === "proyecto") { var E = PL.proyecto.campos[2][3]; x.e = E[(E.indexOf(x.e || "Pendiente") + 1) % 3]; } else x.ok = !x.ok;
      var data = Object.assign({}, it.data, { bloques: items, contenido: plTexto(p, items) });
      var nota = b.closest(".hk-nota"); if (nota) nota.outerHTML = plantillaHTML(data, it.id);
      saveItemsBulk([{ id: it.id, module: it.module, data: data }]).then(function () { it.data = data; it.updated_at = new Date().toISOString(); })
        .catch(function () { showToast("No se pudo guardar. Revisa tu conexión."); render(); });
    });
  }, true);

  // ---- selector de plantillas (galería tipo formulario) ----
  function convertirLineas(p, texto) {
    return String(texto || "").split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) {
      var ok = /^\[(x|X|✓)\]/.test(l), t = l.replace(/^\[[^\]]*\]\s*/, "").replace(/^([-*•]|\d{1,2}[.)])\s+/, "");
      var kv = t.split(/\s*(?:\||:|\\|\t)\s*/);
      if (p === "datos") return kv.length > 1 ? { t: kv[0], v: kv.slice(1).join(" ") } : { t: "Dato", v: t };
      if (p === "seguimiento") { var r = lineaPct(l); return r ? { t: r.nombre, pct: r.pc, fecha: "" } : { t: t, pct: "", fecha: "" }; }
      if (p === "tips" || p === "pasos") return kv.length > 1 && kv[0].length < 40 ? { t: kv[0], d: kv.slice(1).join(" "), ok: ok } : { t: t, d: "", ok: ok };
      if (p === "proyecto") return { t: t, g: "Tarea", e: ok ? "Listo" : "Pendiente" };
      return { t: t, ok: ok };
    });
  }
  function abrirGaleria(id) {
    var it = id && S.items.filter(function (i) { return i.id === id; })[0];
    var mini = { checklist: "<i class=on></i><i class=on></i><i></i>", seguimiento: "<u style=--w:80%></u><u style=--w:55%></u><u style=--w:30%></u>", pasos: "<s>1</s><s>2</s><s>3</s>", tips: "<q></q><q></q><q></q>", datos: "<kbd></kbd><kbd></kbd>", proyecto: "<i class=on></i><i class=on></i><i class=run></i><i></i><i></i>" };
    openModal('<div class="hkp-gal"><div class="hkp-gal-top"><small>' + (it ? "Convertir nota" : "Nueva nota") + "</small><h3>" + (it ? "¿Cómo quieres ver «" + esc(it.data.titulo || "") + "»?" : "¿Qué quieres crear?") + "</h3><p>Elige una plantilla: cada una trae sus propios campos, no tienes que escribir separadores.</p></div>" +
      '<div class="hkp-gal-grid">' + PL_ORDEN.map(function (k) { return '<button type="button" class="hkp-tpl hkp-t-' + k + '" data-hkp-elegir="' + k + '"' + (it ? ' data-id="' + esc(it.id) + '"' : "") + '><span class="hkp-mini">' + mini[k] + "</span><b>" + esc(PL[k].n) + "</b><small>" + esc(PL[k].d) + "</small><em>Ej.: " + esc(PL[k].ej) + "</em></button>"; }).join("") +
      (it ? "" : '<button type="button" class="hkp-tpl hkp-t-texto" data-hkp-elegir="texto"><span class="hkp-mini"><q></q><q></q></span><b>Texto libre</b><small>Una nota normal, como siempre</small><em>Ideas, borradores</em></button>') + "</div>" +
      '<div class="modal-actions"><span class="spacer"></span><button type="button" class="btn btn-glass btn-sm" data-act="close-modal">Cancelar</button></div>', "lgw hkp-modal");
  }
  // ---- editor (cada ítem es una tarjeta, como una pregunta de Google Forms) ----
  var ED = null;
  function abrirEditor(p, id, desdeTexto) {
    var it = id && S.items.filter(function (i) { return i.id === id; })[0], d = it ? it.data : {};
    var items = it && d.plantilla === p && Array.isArray(d.bloques) ? d.bloques.map(function (x) { return Object.assign({}, x); }) : it ? convertirLineas(p, d.contenido) : [];
    if (!items.length) items = [{}, {}, {}].map(function () { return p === "proyecto" ? { g: "Pieza", e: "Pendiente" } : {}; });
    ED = { p: p, id: it ? it.id : null, items: items, titulo: d.titulo || "", etiqueta: d.etiqueta || "", intro: d.intro || "", desdeTexto: !!desdeTexto };
    pintarEditor();
  }
  function pintarEditor() {
    var p = ED.p, def = PL[p], ets = ["Idea", "Negocio", "Contenido", "Legal", "Personal", "Otro"];
    var campo = function (x, i, c, j) {
      var k = c[0], v = x[k] == null ? "" : x[k], ph = j === 0 && i === 0 ? def.ph[0] : c[1];
      if (c[2] === "sel") return '<label class="hkp-sel"><small>' + esc(c[1]) + '</small><select data-hkp-f="' + k + '" data-i="' + i + '">' + c[3].map(function (o) { return "<option" + (o === v ? " selected" : "") + ">" + esc(o) + "</option>"; }).join("") + "</select></label>";
      return '<input class="hkp-in hkp-in-' + k + '" data-hkp-f="' + k + '" data-i="' + i + '" type="' + (c[2] || "text") + '"' + (c[2] === "number" ? ' min="0" max="100" inputmode="decimal"' : "") + ' value="' + esc(v) + '" placeholder="' + esc(i === 0 && def.ph[j] ? "Ej.: " + def.ph[j] : c[1]) + '" />';
    };
    var chk = p === "checklist" || p === "pasos";
    openModal('<div class="hkp-ed hkp-e-' + p + '"><div class="hkp-ed-head"><div class="hkp-ed-band"></div>' +
      '<div class="hkp-ed-tipo"><span>' + esc(def.ico) + " " + esc(def.n) + '</span><button type="button" class="hkp-link" data-hkp-cambiar>Cambiar plantilla</button></div>' +
      '<input class="hkp-ed-titulo" data-hkp-g="titulo" value="' + esc(ED.titulo) + '" placeholder="Título (ej.: ' + esc(def.ej) + ')" />' +
      '<input class="hkp-ed-intro" data-hkp-g="intro" value="' + esc(ED.intro) + '" placeholder="Descripción o para qué sirve (opcional)" />' +
      '<div class="hkp-ed-ets">' + ets.map(function (e) { return '<button type="button" class="' + (ED.etiqueta === e ? "on" : "") + '" data-hkp-et="' + e + '">' + e + "</button>"; }).join("") + "</div>" +
      '<div class="hkp-ed-prog">' + leds(p === "proyecto" ? p : "tips", ED.items, true) + "<small>" + ED.items.filter(plLleno).length + " de " + ED.items.length + " completos</small></div></div>" +
      '<div class="hkp-ed-list">' + ED.items.map(function (x, i) {
        return '<div class="hkp-q' + (plLleno(x) ? " lleno" : "") + '"><span class="hkp-q-n">' + (p === "pasos" ? "Paso " : "") + (i + 1) + "</span>" +
          (chk ? '<button type="button" class="hkp-q-ok' + (x.ok ? " on" : "") + '" data-hkp-ok="' + i + '" title="Hecho"></button>' : "") +
          '<div class="hkp-q-campos">' + def.campos.map(function (c, j) { return campo(x, i, c, j); }).join("") + "</div>" +
          '<div class="hkp-q-acc"><button type="button" data-hkp-mover="-1" data-i="' + i + '" title="Subir">↑</button><button type="button" data-hkp-mover="1" data-i="' + i + '" title="Bajar">↓</button><button type="button" data-hkp-quitar="' + i + '" title="Quitar">✕</button></div></div>';
      }).join("") + "</div>" +
      '<button type="button" class="hkp-add" data-hkp-add>+ Agregar ' + (p === "pasos" ? "paso" : p === "datos" ? "dato" : p === "tips" ? "tip" : p === "proyecto" ? "pieza o tarea" : p === "checklist" ? "tarea" : "ítem") + "</button>" +
      '<div id="hkpErr" class="error-msg"></div>' +
      '<div class="modal-actions">' + (ED.id ? '<button type="button" class="btn btn-danger btn-sm" data-act="delete" data-id="' + esc(ED.id) + '">Eliminar</button>' : "") + '<span class="spacer"></span><button type="button" class="btn btn-glass btn-sm" data-act="close-modal">Cancelar</button><button type="button" class="btn btn-acc btn-sm" data-hkp-guardar>Guardar</button></div></div>', "lgw hkp-modal");
  }
  function leerEditor() {
    var card = $id("modalCard"); if (!card || !ED) return;
    [].forEach.call(card.querySelectorAll("[data-hkp-f]"), function (el) { var x = ED.items[Number(el.getAttribute("data-i"))]; if (x) x[el.getAttribute("data-hkp-f")] = el.value.trim(); });
    [].forEach.call(card.querySelectorAll("[data-hkp-g]"), function (el) { ED[el.getAttribute("data-hkp-g")] = el.value.trim(); });
  }
  function refrescarProg() {
    var card = $id("modalCard"), pr = card && card.querySelector(".hkp-ed-prog"); if (!pr) return;
    pr.innerHTML = leds(ED.p === "proyecto" ? "proyecto" : "tips", ED.items, true) + "<small>" + ED.items.filter(plLleno).length + " de " + ED.items.length + " completos</small>";
    [].forEach.call(card.querySelectorAll(".hkp-q"), function (q, i) { q.classList.toggle("lleno", plLleno(ED.items[i] || {})); });
  }
  document.addEventListener("input", function (e) { if (!ED || !e.target.closest || !e.target.closest(".hkp-ed")) return; leerEditor(); refrescarProg(); }, true);
  document.addEventListener("change", function (e) { if (!ED || !e.target.closest || !e.target.closest(".hkp-ed")) return; leerEditor(); refrescarProg(); }, true);
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" || !ED || !e.target.matches || !e.target.matches(".hkp-in")) return;
    e.preventDefault(); leerEditor(); var i = Number(e.target.getAttribute("data-i"));
    if (i === ED.items.length - 1) { ED.items.push(ED.p === "proyecto" ? { g: (ED.items[i] || {}).g || "Tarea", e: "Pendiente" } : {}); pintarEditor(); }
    var sig = $id("modalCard").querySelector('.hkp-in[data-i="' + (i + 1) + '"]'); if (sig) sig.focus();
  }, true);
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-hkp-elegir], [data-hkp-add], [data-hkp-quitar], [data-hkp-mover], [data-hkp-ok], [data-hkp-et], [data-hkp-cambiar], [data-hkp-guardar], [data-hkp-convertir]"); if (!t) return;
    e.preventDefault(); e.stopPropagation();
    safe(function () {
      if (t.hasAttribute("data-hkp-convertir")) return abrirGaleria(t.getAttribute("data-hkp-convertir"));
      if (t.hasAttribute("data-hkp-elegir")) {
        var k = t.getAttribute("data-hkp-elegir"), id = t.getAttribute("data-id");
        if (k === "texto") { closeModal(); plSaltar = true; try { openItemForm("notas"); } finally { plSaltar = false; } return; }
        if (ED && !id && t.closest(".hkp-gal") && ED.cambiando) { leerEditor(); var viejo = ED; ED.p = k; ED.items = convertirLineas(k, plTexto(viejo.pOld, viejo.items)); if (!ED.items.length) ED.items = [{}]; ED.cambiando = false; return pintarEditor(); }
        ED = null; return abrirEditor(k, id);
      }
      if (!ED) return;
      leerEditor();
      if (t.hasAttribute("data-hkp-add")) { ED.items.push(ED.p === "proyecto" ? { g: "Tarea", e: "Pendiente" } : {}); pintarEditor(); var ins = $id("modalCard").querySelectorAll(".hkp-in-t"); if (ins.length) ins[ins.length - 1].focus(); return; }
      if (t.hasAttribute("data-hkp-quitar")) { ED.items.splice(Number(t.getAttribute("data-hkp-quitar")), 1); if (!ED.items.length) ED.items.push({}); return pintarEditor(); }
      if (t.hasAttribute("data-hkp-mover")) { var i = Number(t.getAttribute("data-i")), j = i + Number(t.getAttribute("data-hkp-mover")); if (j < 0 || j >= ED.items.length) return; var tmp = ED.items[i]; ED.items[i] = ED.items[j]; ED.items[j] = tmp; return pintarEditor(); }
      if (t.hasAttribute("data-hkp-ok")) { var x = ED.items[Number(t.getAttribute("data-hkp-ok"))]; x.ok = !x.ok; t.classList.toggle("on", x.ok); return; }
      if (t.hasAttribute("data-hkp-et")) { ED.etiqueta = ED.etiqueta === t.getAttribute("data-hkp-et") ? "" : t.getAttribute("data-hkp-et"); [].forEach.call(t.parentNode.children, function (b) { b.classList.toggle("on", b.getAttribute("data-hkp-et") === ED.etiqueta); }); return; }
      if (t.hasAttribute("data-hkp-cambiar")) { var guard = ED; guard.pOld = guard.p; guard.cambiando = true; abrirGaleria(); ED = guard; [].forEach.call($id("modalCard").querySelectorAll("[data-hkp-elegir=texto]"), function (b) { b.remove(); }); return; }
      if (t.hasAttribute("data-hkp-guardar")) {
        var err = $id("hkpErr"); if (!ED.titulo) { err.textContent = "Ponle un título a la nota."; var ti = $id("modalCard").querySelector(".hkp-ed-titulo"); if (ti) ti.focus(); return; }
        var items = ED.items.filter(plLleno).map(function (x) { var y = {}; Object.keys(x).forEach(function (k) { if (x[k] !== "" && x[k] != null) y[k] = x[k]; }); if (ED.p === "seguimiento" && y.pct != null) y.pct = Math.max(0, Math.min(100, Number(String(y.pct).replace(",", ".")) || 0)); return y; });
        if (!items.length) { err.textContent = "Agrega al menos un ítem."; return; }
        var it = ED.id && S.items.filter(function (i) { return i.id === ED.id; })[0];
        var data = Object.assign({}, it ? it.data : {}, { titulo: ED.titulo, plantilla: ED.p, bloques: items, contenido: plTexto(ED.p, items), formato: PL[ED.p].n });
        if (ED.etiqueta) data.etiqueta = ED.etiqueta; else delete data.etiqueta;
        if (ED.intro) data.intro = ED.intro; else delete data.intro;
        err.textContent = "Cifrando y guardando…"; t.disabled = true;
        saveItem("notas", ED.id || uuid(), data).then(function (ok) { t.disabled = false; if (!ok) { err.textContent = "No se pudo guardar."; return; } ED = null; closeModal(); render(); showToast("Guardado y cifrado."); });
      }
    });
  }, true);
  // nueva nota -> galería; nota con plantilla -> su editor; nota antigua -> botón "Convertir a plantilla"
  var plSaltar = false;
  safe(function () {
    var o3 = openItemForm;
    openItemForm = function (modId, id) {
      if (modId === "notas" && !plSaltar) {
        var it = id && S.items.filter(function (i) { return i.id === id; })[0];
        if (!id && canTouch()) { ED = null; return abrirGaleria(); }
        if (it && it.data.plantilla && PL[it.data.plantilla]) {
          if (canTouch()) return abrirEditor(it.data.plantilla, id);
          openModal('<h3>' + esc(it.data.titulo || "Nota") + "</h3>" + plantillaHTML(it.data, it.id) + '<div class="modal-actions"><span class="spacer"></span><button type="button" class="btn btn-glass btn-sm" data-act="close-modal">Cerrar</button>' +
            (canEdit() ? '<button type="button" class="btn btn-acc btn-sm" data-act="edit-unlock" data-mod="notas" data-id="' + esc(it.id) + '">Editar</button>' : "") + "</div>", "hkp-modal");
          return;
        }
      }
      var out = o3.apply(this, arguments);
      safe(function () {
        if (modId !== "notas" || !id || !canTouch()) return;
        var f = $id("itemForm"); if (!f || f.querySelector(".hkp-convert")) return;
        f.insertAdjacentHTML("afterbegin", '<div class="hkp-convert span2"><span>Dale forma a esta nota: checklist, pasos, tips, datos, seguimiento o proyecto con LEDs.</span><button type="button" class="btn btn-acc btn-sm" data-hkp-convertir="' + esc(id) + '">Convertir a plantilla</button></div>');
      });
      return out;
    };
  });

  // ---- 2. Contactos al iPhone/iPad (.vcf) con UID fijo y registro de lo ya enviado ----
  var VCF_KEY = "mdz_vcf_enviados", vcfForzar = { uid: "", t: 0 };
  var vcfEsc = function (s) { return String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n"); };
  var huella = function (s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return String(h >>> 0); };
  function uidDe(id) { var hx = String(id).replace(/[^0-9a-f]/gi, ""); return hx.length === 32 ? hx.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5").toUpperCase() : "MDZ-" + String(id).toUpperCase(); }
  function vcard(it) {
    var d = it.data, nom = String(d.nombre || "").trim(), partes = nom.split(/\s+/), ap = partes.length > 1 ? partes.slice(1).join(" ") : "", pn = partes[0] || nom;
    var L = ["BEGIN:VCARD", "VERSION:3.0", "PRODID:-//MDZ Sanctuary//ES", "UID:" + uidDe(it.id), "N:" + vcfEsc(ap) + ";" + vcfEsc(pn) + ";;;", "FN:" + vcfEsc(nom)];
    if (d.cargo) L.push("ORG:" + vcfEsc(d.cargo));
    if (d.telefono) L.push("TEL;TYPE=CELL:" + vcfEsc(d.telefono));
    if (d.telefono2) L.push("TEL;TYPE=OTHER:" + vcfEsc(d.telefono2));
    if (d.correo) L.push("EMAIL;TYPE=INTERNET:" + vcfEsc(d.correo));
    if (d.direccion) L.push("ADR;TYPE=HOME:;;" + vcfEsc(d.direccion) + ";;;;");
    if (/^\d{4}-\d{2}-\d{2}/.test(d.cumple || "")) L.push("BDAY:" + d.cumple.slice(0, 10));
    if (d.categoria) L.push("CATEGORIES:" + vcfEsc(d.categoria));
    L.push("NOTE:" + vcfEsc((d.notas || d.detalle || "") + (d.notas || d.detalle ? "\n" : "") + "MDZ Sanctuary"));
    L.push("END:VCARD");
    return L.join("\r\n") + "\r\n";
  }
  function enviarContactos(ids) {
    var lista = S.items.filter(function (i) { return i.module === "directorio" && (!ids || ids.indexOf(i.id) >= 0) && String(i.data.nombre || "").trim(); });
    if (!lista.length) { showToast("No hay contactos para enviar."); return; }
    var reg = safe(function () { return JSON.parse(localStorage.getItem(VCF_KEY) || "{}"); }, {}) || {}, nuevos = [], cambiados = 0;
    lista.forEach(function (it) { var v = vcard(it), u = uidDe(it.id), h = huella(v.replace(/^PRODID.*$/m, "")); if (reg[u] && reg[u].h === h) return; if (reg[u]) cambiados++; reg[u] = { h: h, t: Date.now() }; nuevos.push(v); });
    if (!nuevos.length) {
      if (lista.length === 1) { var u1 = uidDe(lista[0].id); if (!(vcfForzar.uid === u1 && Date.now() - vcfForzar.t < 8000)) { vcfForzar = { uid: u1, t: Date.now() }; showToast("Este contacto ya está en tu iPhone. Tócalo otra vez para enviarlo igual."); return; } nuevos = [vcard(lista[0])]; }
      else { showToast("Todos tus contactos ya están en tu iPhone: no hay nuevos ni cambios."); return; }
    }
    safe(function () { localStorage.setItem(VCF_KEY, JSON.stringify(reg)); });
    downloadFile(lista.length === 1 ? slug(lista[0].data.nombre) + ".vcf" : "mdz-contactos.vcf", "text/vcard;charset=utf-8", nuevos.join(""));
    showToast(nuevos.length + " contacto(s) listos para tu iPhone" + (cambiados ? " · " + cambiados + " con cambios: en Contactos elige «Fusionar» si te lo ofrece" : "") + ".", 5200);
  }
  window.mdzVcfReiniciar = function () { localStorage.removeItem(VCF_KEY); };
  function botonesContactos() {
    safe(function () {
      if (body.dataset.route !== "directorio" || !view) return;
      view.querySelectorAll("article.card").forEach(function (card) {
        var acts = card.querySelector(".card-foot .v-actions"); if (!acts || acts.querySelector("[data-hk-vcf]")) return;
        var id = idDe(card); if (!id) return;
        acts.insertAdjacentHTML("afterbegin", '<button type="button" class="v-btn" data-hk-vcf="' + esc(id) + '" title="Enviar a Contactos del iPhone (.vcf)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:15px;height:15px;stroke:currentColor"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.8-3.2 3-5 5.5-5s4.7 1.8 5.5 5"/><path d="M18 8v6M15 11h6"/></svg></button>');
      });
      var head = view.querySelector(":scope > .mod-head"); if (head && !view.querySelector("[data-hk-vcf-todos]")) {
        var donde = head.querySelector(".mod-actions, .links, .btn") ; var html = '<button type="button" class="btn btn-glass btn-sm hkp-vcf-todos" data-hk-vcf-todos>Enviar contactos al iPhone</button>';
        if (donde && donde.parentNode) donde.parentNode.insertAdjacentHTML("beforeend", html); else head.insertAdjacentHTML("beforeend", html);
      }
    });
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-hk-vcf], [data-hk-vcf-todos]"); if (!t) return;
    e.preventDefault(); e.stopPropagation();
    safe(function () { enviarContactos(t.hasAttribute("data-hk-vcf") ? [t.getAttribute("data-hk-vcf")] : null); });
  }, true);
  if (view) new MutationObserver(function () { requestAnimationFrame(botonesContactos); }).observe(view, { childList: true, subtree: true });

  // ================= V138 =================
  // ---- módulos nuevos: Pareja, Revisión de compras (carros), Super tips, Apps esenciales; recibos 50/50 ----
  safe(function () {
    if (typeof DEFAULT_MODULES === "undefined") return;
    var add = function (m) { if (!DEFAULT_MODULES.some(function (x) { return x.id === m.id; })) DEFAULT_MODULES.push(m); };
    add({ id: "pareja", name: "Pareja", icon: "i-heart", color: "#ff7ac6", desc: "Lo que le gusta, ideas de regalo, fechas especiales y tallas. Cifrado.", builtin: true, enabled: true, fields: [
      { key: "detalle", label: "Detalle", type: "text", title: true, required: true },
      { key: "tipo", label: "Tipo", type: "select", options: ["Le gusta", "Idea de regalo", "Fecha especial", "Talla / medida", "Nota", "Perfil"], chip: true, default: "Le gusta" },
      { key: "categoria", label: "Categoría", type: "select", options: ["Comida", "Ropa", "Accesorios", "Flores", "Música", "Lugares", "Tecnología", "Experiencias", "Belleza", "Otro"], chip: true },
      { key: "precio", label: "Precio aprox.", type: "money", card: true },
      { key: "donde", label: "Dónde comprarlo / link", type: "text", card: true, copy: true },
      { key: "estado", label: "Estado", type: "select", options: ["Pendiente", "Comprado", "Regalado"], chip: true, default: "Pendiente" },
      { key: "fecha", label: "Fecha (para fechas especiales)", type: "date", card: true, due: true },
      { key: "desde", label: "Juntos desde", type: "date", hidden: true },
      { key: "notas", label: "Notas", type: "textarea", card: true }] });
    add({ id: "autocompra", name: "Revisión de compras", icon: "i-car", color: "#ffb347", desc: "Carros que revisas para comprar o vender: checklist de inspección, precios y ganancia.", builtin: true, enabled: true, fields: [
      { key: "carro", label: "Carro (marca, modelo)", type: "text", title: true, required: true },
      { key: "estado", label: "Estado", type: "select", options: ["Revisando", "Lo compré", "Descartado", "Vendido"], chip: true, default: "Revisando" },
      { key: "anio", label: "Año", type: "number", card: true },
      { key: "placa", label: "Placa", type: "text", card: true },
      { key: "km", label: "Kilometraje", type: "number", card: true },
      { key: "pedido", label: "Precio que piden", type: "money", card: true },
      { key: "compra", label: "Precio de compra", type: "money", card: true },
      { key: "venta", label: "Precio de venta", type: "money", card: true },
      { key: "vendedor", label: "Vendedor", type: "text", card: true },
      { key: "telefono", label: "Teléfono", type: "phone", card: true },
      { key: "fecha", label: "Fecha de revisión", type: "date", card: true, default: "today" },
      { key: "notas", label: "Notas", type: "textarea", card: true }] });
    add({ id: "supertips", name: "Super tips", icon: "i-keys", color: "#4fe8ff", desc: "Atajos y trucos por sistema: Mac, Windows, iPhone, iPad.", builtin: true, enabled: true, fields: [
      { key: "atajo", label: "Atajo o truco", type: "text", title: true, required: true },
      { key: "sistema", label: "Sistema", type: "select", options: ["Mac", "Windows", "iPhone", "iPad", "Linux", "Otro"], chip: true, default: "Mac" },
      { key: "que", label: "Qué hace", type: "text", card: true },
      { key: "tipo", label: "Tipo", type: "select", options: ["Atajo de teclado", "Truco", "Terminal", "Jailbreak", "Configuración", "Otro"], chip: true, default: "Atajo de teclado" },
      { key: "notas", label: "Notas", type: "textarea", card: true }] });
    add({ id: "appsclave", name: "Apps esenciales", icon: "i-grid", color: "#b383ff", desc: "Las apps que nunca debes olvidar en Windows, Mac, iPhone e iPad.", builtin: true, enabled: true, fields: [
      { key: "app", label: "App", type: "text", title: true, required: true },
      { key: "plataforma", label: "Plataforma", type: "select", options: ["Windows", "Mac", "iPhone", "iPad", "iPhone y iPad", "Todas"], chip: true, default: "Mac" },
      { key: "categoria", label: "Categoría", type: "select", options: ["Productividad", "Seguridad", "Utilidad", "Diseño", "Desarrollo", "Multimedia", "Jailbreak", "Otro"], chip: true },
      { key: "fuente", label: "De dónde se instala", type: "select", options: ["App Store", "Web oficial", "Microsoft Store", "Homebrew", "Repo jailbreak", "Sideload", "Otro"], card: true },
      { key: "link", label: "Link", type: "text", card: true, copy: true },
      { key: "notas", label: "Para qué la uso", type: "textarea", card: true }] });
    var rec = DEFAULT_MODULES.filter(function (m) { return m.id === "recibos"; })[0];
    if (rec) {
      var after = rec.fields.findIndex(function (f) { return f.key === "monto"; }) + 1 || rec.fields.length;
      if (!rec.fields.some(function (f) { return f.key === "division"; })) rec.fields.splice(after, 0,
        { key: "division", label: "¿Cómo se paga?", type: "select", options: ["50/50 con mi pareja", "Solo yo", "Otro %"], default: "50/50 con mi pareja", chip: true },
        { key: "miporc", label: "Mi parte (%) si es Otro %", type: "number" },
        { key: "cobrado", label: "Mi pareja ya pagó su parte", type: "checkbox" });
    }
  });
  // las pestañas viven dentro de su módulo padre: no ocupan botón en la barra
  var HIJOS = { pareja: "salud", autocompra: "coche", appsclave: "supertips" };
  function barraV138() {
    safe(function () {
      var dock = document.querySelector(".dock"); if (!dock) return;
      [].forEach.call(dock.querySelectorAll(".dock-btn"), function (x) {
        var r = x.dataset.route, p = HIJOS[r];
        if (p && modById(p)) x.hidden = true;
        Object.keys(HIJOS).forEach(function (h) { if (r === HIJOS[h] && body.dataset.route === h) x.classList.add("active"); });
      });
    });
  }
  function tabsHTML(lista, actual) {
    return '<div class="hk-veh-tabs" role="tablist">' + lista.filter(function (t) { return tieneMod(t[0]); }).map(function (t) { return '<button type="button" role="tab" data-act="nav" data-route="' + t[0] + '" aria-selected="' + (t[0] === actual) + '">' + esc(t[1]) + "</button>"; }).join("") + "</div>";
  }
  var nuevoCon = function (mod, campos) {
    if (!canTouch()) setEditMode(true);
    openItemForm(mod);
    setTimeout(function () { var f = $id("itemForm"); if (!f) return; Object.keys(campos || {}).forEach(function (k) { var el = f.querySelector("#f_" + k); if (el) { el.value = campos[k]; el.dispatchEvent(new Event("change", { bubbles: true })); } }); }, 30);
  };
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-hk-nuevo]"); if (!t) return;
    e.preventDefault(); e.stopPropagation();
    safe(function () { var c = {}; try { c = JSON.parse(t.getAttribute("data-campos") || "{}"); } catch (x) {} nuevoCon(t.getAttribute("data-hk-nuevo"), c); });
  }, true);
  var dIso = function (s) { var m = String(s || "").match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
  var fCorta = function (d) { return d.toLocaleDateString("es-PE", { day: "numeric", month: "short", year: "numeric" }); };
  var cab = function (ico, sub, tit, tabs) { return '<header><span class="hk-veh-ico">' + ico + "</span><div><small>" + esc(sub) + "</small><strong>" + esc(tit) + "</strong></div>" + tabs + "</header>"; };
  var ICO_CORAZON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>';

  // ---- 1. Salud › Pareja: contador, aniversarios, gustos e ideas de regalo ----
  function perfilPareja() {
    var p = itemsOf("pareja").filter(function (i) { return i.data.tipo === "Perfil"; })[0];
    return { it: p, nombre: (p && p.data.detalle) || "Mi pareja", desde: (p && p.data.desde) || "" };
  }
  function tiempoJuntos(desde, ahora) {
    var a = desde.getFullYear(), m = desde.getMonth(), d = desde.getDate();
    var anios = ahora.getFullYear() - a, meses = ahora.getMonth() - m, dias = ahora.getDate() - d;
    if (dias < 0) { meses--; dias += new Date(ahora.getFullYear(), ahora.getMonth(), 0).getDate(); }
    if (meses < 0) { anios--; meses += 12; }
    return { anios: anios, meses: meses, dias: dias, total: Math.floor((new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate()) - desde) / 864e5) };
  }
  function parejaHTML() {
    var pf = perfilPareja(), h = parejaHTML0(); if (dIso(pf.desde)) return h;
    var set = '<div class="hk-pj-falta"><div><small>Falta un dato · se guarda cifrado</small><strong>¿Desde cuándo están juntos?</strong><p>Escríbelo una sola vez y vuelve el contador de años, meses y días.</p></div>' +
      '<div class="hk-pj-falta-f"><label><span>Nombre</span><input id="hkPjN" type="text" value="' + esc(pf.it ? pf.nombre : "") + '" placeholder="Nombre de tu pareja" /></label><label><span>Juntos desde</span><input id="hkPjD" type="date" /></label><button type="button" class="btn btn-acc" data-hk-pj-ok>Guardar</button></div></div>';
    return h.replace('<div class="hk-pj">', '<div class="hk-pj falta">' + set);
  }
  function parejaHTML0() {
    var pf = perfilPareja(), desde = dIso(pf.desde) || new Date(), hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    var t = tiempoJuntos(desde, hoy);
    var aniv = new Date(hoy.getFullYear(), desde.getMonth(), desde.getDate()); if (aniv < hoy) aniv.setFullYear(aniv.getFullYear() + 1);
    var nAniv = aniv.getFullYear() - desde.getFullYear(), faltaAniv = Math.round((aniv - hoy) / 864e5);
    var mesi = new Date(hoy.getFullYear(), hoy.getMonth(), desde.getDate()); if (mesi < hoy) mesi.setMonth(mesi.getMonth() + 1);
    var faltaMesi = Math.round((mesi - hoy) / 864e5);
    var hito = Math.ceil((t.total + 1) / 100) * 100, fHito = new Date(desde.getTime() + hito * 864e5);
    var items = itemsOf("pareja").filter(function (i) { return i.data.tipo !== "Perfil"; });
    var de = function (tipo) { return items.filter(function (i) { return i.data.tipo === tipo; }); };
    var regalo = function (i) {
      var d = i.data, st = d.estado || "Pendiente";
      return '<button type="button" class="hk-pj-g st-' + (st === "Pendiente" ? "pend" : "ok") + '" data-act="edit" data-id="' + esc(i.id) + '"><b>' + esc(d.detalle || "") + "</b>" +
        "<span>" + esc([d.categoria, d.precio ? dinero(d.precio) : "", d.donde, d.tipo === "Fecha especial" && dIso(d.fecha) ? fCorta(dIso(d.fecha)) : ""].filter(Boolean).join(" · ")) + "</span>" + (d.tipo === "Idea de regalo" ? "<em>" + esc(st) + "</em>" : "") + "</button>";
    };
    var lista = function (tit, arr, vacio, tipo) {
      return '<div class="hk-pj-col"><div class="hk-pj-h"><small>' + esc(tit) + "</small><b>" + arr.length + "</b>" + (canTouch() ? '<button type="button" data-hk-nuevo="pareja" data-campos=\'' + JSON.stringify({ tipo: tipo }) + "'>+</button>" : "") + "</div>" +
        (arr.length ? arr.map(regalo).join("") : '<p class="hk-pj-vacio">' + esc(vacio) + "</p>") + "</div>";
    };
    var fechas = de("Fecha especial").map(function (i) { var f = dIso(i.data.fecha); if (!f) return null; var n = new Date(hoy.getFullYear(), f.getMonth(), f.getDate()); if (n < hoy) n.setFullYear(n.getFullYear() + 1); return { i: i, n: n, dd: Math.round((n - hoy) / 864e5) }; }).filter(Boolean).sort(function (a, b) { return a.dd - b.dd; });
    var stat = function (k, v, s) { return '<div class="hk-vs"><small>' + esc(k) + "</small><b>" + v + "</b><span>" + esc(s) + "</span></div>"; };
    return '<div class="hk-pj">' +
      '<div class="hk-pj-hero"><div class="hk-pj-nom"><small>Juntos desde ' + esc(fCorta(desde)) + "</small><strong>" + esc(pf.nombre) + '</strong>' + (canEdit() ? '<button type="button" class="hkp-link" data-hk-pj-editar>Editar nombre y fecha</button>' : "") + "</div>" +
        '<div class="hk-pj-reloj"><div><b>' + t.anios + "</b><small>" + (t.anios === 1 ? "año" : "años") + "</small></div><div><b>" + t.meses + "</b><small>meses</small></div><div><b>" + t.dias + "</b><small>días</small></div>" +
        '<div class="hk-pj-vivo"><b data-hk-pj-vivo="' + esc(pf.desde) + '">--:--:--</b><small>horas · min · seg</small></div></div>' +
        '<div class="hk-pj-total"><b>' + t.total.toLocaleString("es-PE") + "</b> días juntos</div></div>" +
      '<div class="hk-sem-kpi">' +
        stat("Próximo aniversario", faltaAniv === 0 ? "¡Hoy!" : faltaAniv + " <i>días</i>", nAniv + (nAniv === 1 ? " año" : " años") + " · " + fCorta(aniv)) +
        stat("Próximo mesiversario", faltaMesi === 0 ? "¡Hoy!" : faltaMesi + " <i>días</i>", fCorta(mesi)) +
        stat("Próximo hito", hito.toLocaleString("es-PE") + " <i>días</i>", fCorta(fHito)) +
        stat("Ideas de regalo", String(de("Idea de regalo").filter(function (i) { return (i.data.estado || "Pendiente") === "Pendiente"; }).length), "pendientes de comprar") +
      "</div>" +
      (fechas.length ? '<div class="hk-pj-fechas">' + fechas.slice(0, 4).map(function (x) { return '<span data-act="edit" data-id="' + esc(x.i.id) + '"><b>' + esc(x.i.data.detalle) + "</b> " + (x.dd === 0 ? "hoy" : "en " + x.dd + " d") + " · " + esc(fCorta(x.n)) + "</span>"; }).join("") + "</div>" : "") +
      '<div class="hk-pj-grid">' + lista("Ideas de regalo", de("Idea de regalo"), "Anota aquí lo que quieras regalarle.", "Idea de regalo") + lista("Le gusta", de("Le gusta"), "Comidas, colores, marcas, lugares…", "Le gusta") +
        lista("Tallas y medidas", de("Talla / medida"), "Ropa, zapatos, anillo…", "Talla / medida") + lista("Fechas especiales", de("Fecha especial"), "Su cumpleaños, el día que se conocieron…", "Fecha especial") + "</div>" +
      '<p class="hk-salud-nota">Las fechas especiales se pueden enviar al calendario del iPhone; cada una lleva su propio UID y no se duplica.</p></div>';
  }
  function ponerPareja() {
    safe(function () {
      var r = body.dataset.route, v = $id("view"); if (!v || S.query) return;
      if ((r === "salud" || r === "documentos") && tieneMod("pareja")) {
        var tb = v.querySelector(".hk-salud .hk-veh-tabs"); if (tb && !tb.querySelector('[data-route="pareja"]')) tb.insertAdjacentHTML("beforeend", '<button type="button" role="tab" data-act="nav" data-route="pareja" aria-selected="false">' + esc(perfilPareja().nombre) + "</button>");
      }
      if (r !== "pareja" || v.querySelector(".hk-pj-sec")) return;
      var html = '<section class="hk-veh hk-pj-sec">' + cab(ICO_CORAZON, "Salud · relación", perfilPareja().nombre, tabsHTML([["salud", "Salud"], ["documentos", "Documentos"], ["pareja", perfilPareja().nombre]], "pareja")) + parejaHTML() + "</section>";
      var head = v.querySelector(".mod-head"); if (head) head.insertAdjacentHTML("afterend", html); else v.insertAdjacentHTML("afterbegin", html);
      // la ficha de perfil no se lista como registro
      var pf = perfilPareja().it; if (pf) v.querySelectorAll("article.card").forEach(function (c) { if (idDe(c) === pf.id) c.style.display = "none"; });
    });
  }
  setInterval(function () {
    var el = document.querySelector("[data-hk-pj-vivo]"); if (!el) return;
    var d = dIso(el.getAttribute("data-hk-pj-vivo")); if (!d) return;
    var s = Math.floor((Date.now() - d.getTime()) / 1000) % 86400, p = function (n) { return String(n).padStart(2, "0"); };
    el.textContent = p(Math.floor(s / 3600)) + ":" + p(Math.floor(s / 60) % 60) + ":" + p(s % 60);
  }, 1000);
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-hk-pj-editar], [data-hk-pj-ok]"); if (!t) return;
    e.preventDefault(); e.stopPropagation();
    safe(function () {
      var pf = perfilPareja();
      if (t.hasAttribute("data-hk-pj-editar")) {
        if (!canTouch()) setEditMode(true);
        return openModal('<h3>Tu relación</h3><div class="form-grid"><div class="field"><label>Nombre</label><input id="hkPjN" type="text" value="' + esc(pf.nombre) + '" /></div><div class="field"><label>Juntos desde</label><input id="hkPjD" type="date" value="' + esc(pf.desde) + '" /></div></div><div class="modal-actions"><span class="spacer"></span><button type="button" class="btn btn-glass btn-sm" data-act="close-modal">Cancelar</button><button type="button" class="btn btn-acc btn-sm" data-hk-pj-ok>Guardar</button></div>');
      }
      var n = ($id("hkPjN") || {}).value, d = ($id("hkPjD") || {}).value; if (!n || !d) { showToast("Escribe el nombre y la fecha."); return; }
      if (!canTouch()) setEditMode(true);
      var data = Object.assign({}, pf.it ? pf.it.data : {}, { detalle: n.trim(), tipo: "Perfil", desde: d });
      saveItem("pareja", pf.it ? pf.it.id : uuid(), data).then(function (ok) { if (ok) { closeModal(); render(); showToast("Guardado y cifrado."); } });
    });
  }, true);

  // ---- 2. Vehículo › Revisión de compras: checklist de inspección por carro ----
  var CHECK_BASE_KEY = "mdz_check_carro";
  var CHECK_BASE = ["Puertas: que cierren bien, revisar los extremos", "Tanque de combustible: ver si solo ha trabajado con gasolina", "Asientos y cinturones: que no estén forzados", "Llantas: estado por dentro", "Llantas: todas de la misma marca", "Caja (si es mecánico): que los cambios entren sin fuerza", "Pintura: señales de choques o repintado", "Llanta de repuesto: que exista y esté en buen estado", "Motor: número coincide con la tarjeta de propiedad y el VIN", "Llave o dado especial de las llantas (aros de seguridad)"];
  var checkBase = function () { return safe(function () { var x = JSON.parse(localStorage.getItem(CHECK_BASE_KEY) || "null"); return Array.isArray(x) && x.length ? x : CHECK_BASE; }, CHECK_BASE) || CHECK_BASE; };
  var ESTADOS_CK = ["", "bien", "ojo", "mal"], ETQ_CK = { "": "Sin revisar", bien: "Bien", ojo: "Observar", mal: "Mal" };
  function checksDe(it) { return Array.isArray(it.data.checks) && it.data.checks.length ? it.data.checks : checkBase().map(function (t) { return { t: t, s: "" }; }); }
  function resumenChecks(cs) { var c = { bien: 0, ojo: 0, mal: 0, "": 0 }; cs.forEach(function (x) { c[x.s || ""]++; }); return c; }
  function ledsChecks(cs) { return '<div class="hkp-leds">' + cs.map(function (x) { return '<i class="' + (x.s === "bien" ? "on" : x.s === "ojo" ? "run" : x.s === "mal" ? "mal" : "") + '" title="' + esc(x.t) + '"></i>'; }).join("") + "</div>"; }
  function panelAutos() {
    var its = itemsOf("autocompra"), n = function (e) { return its.filter(function (i) { return (i.data.estado || "Revisando") === e; }).length; };
    var gan = its.filter(function (i) { return Number(i.data.compra) && Number(i.data.venta); }).reduce(function (s, i) { return s + Number(i.data.venta) - Number(i.data.compra); }, 0);
    var stat = function (k, v, s) { return '<div class="hk-vs"><small>' + esc(k) + "</small><b>" + v + "</b><span>" + esc(s) + "</span></div>"; };
    return '<div class="hk-v8-in hk-autos"><div class="hk-sem-kpi">' + stat("Revisando", n("Revisando"), "carros en evaluación") + stat("Comprados", n("Lo compré"), "en tu poder") + stat("Vendidos", n("Vendido"), "operaciones cerradas") + stat("Ganancia", gan ? dinero(gan) : "—", "venta − compra de vendidos") + "</div>" +
      '<p class="hk-salud-nota">Cada carro trae su checklist de inspección (' + checkBase().length + ' puntos). Ábrelo desde la tarjeta del carro: marca Bien, Observar o Mal y anota lo que veas.</p>' +
      (canTouch() ? '<footer class="hk-veh-acts"><button type="button" data-hk-nuevo="autocompra">+ Nuevo carro para revisar</button><button type="button" data-hk-check-base>Editar checklist base</button></footer>' : "") + "</div>";
  }
  function ponerAutos() {
    safe(function () {
      var r = body.dataset.route, v = $id("view"); if (!v || S.query) return;
      if ((r === "coche" || r === "combustible") && tieneMod("autocompra")) {
        var tb = v.querySelector(".hk-veh .hk-veh-tabs"); if (tb && !tb.querySelector('[data-route="autocompra"]')) tb.insertAdjacentHTML("beforeend", '<button type="button" role="tab" data-act="nav" data-route="autocompra" aria-selected="false">Revisión de compras</button>');
      }
      if (r !== "autocompra") return;
      if (!v.querySelector(".hk-autos-sec")) {
        var html = '<section class="hk-veh hk-autos-sec">' + cab('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 16V11l2-5h10l2 5v5"/><path d="M3 16h18v3H3z"/><circle cx="7" cy="16" r="1.5"/><circle cx="17" cy="16" r="1.5"/><path d="m9 9 2 2 4-4"/></svg>', "Vehículo · compra y venta", "Revisión de compras", tabsHTML([["coche", "Mantenimiento"], ["combustible", "Abastecimiento"], ["autocompra", "Revisión de compras"]], "autocompra")) + panelAutos() + "</section>";
        var head = v.querySelector(".mod-head"); if (head) head.insertAdjacentHTML("afterend", html); else v.insertAdjacentHTML("afterbegin", html);
      }
      v.querySelectorAll("article.card").forEach(function (card) {
        if (card.querySelector(".hk-insp")) return;
        var id = idDe(card), it = id && S.items.filter(function (i) { return i.id === id; })[0]; if (!it) return;
        var cs = checksDe(it), c = resumenChecks(cs), cb = card.querySelector(".card-body"); if (!cb) return;
        cb.insertAdjacentHTML("afterbegin", '<button type="button" class="hk-insp" data-hk-insp="' + esc(id) + '"><span><small>Inspección</small>' + ledsChecks(cs) + "</span><b>" + c.bien + "/" + cs.length + ' bien</b><em>' + (c.mal ? c.mal + " mal · " : "") + (c.ojo ? c.ojo + " observar · " : "") + (c[""] ? c[""] + " sin revisar" : "completa") + "</em><u>Abrir checklist</u></button>");
      });
    });
  }
  var INSP = null;
  function abrirInspeccion(id, base) {
    var it = id && S.items.filter(function (i) { return i.id === id; })[0];
    INSP = base ? { base: true, cs: checkBase().map(function (t) { return { t: t, s: "" }; }) } : { id: id, cs: checksDe(it).map(function (x) { return Object.assign({}, x); }) };
    pintarInspeccion(it);
  }
  function pintarInspeccion(it) {
    var ro = !INSP.base && !canTouch(), cs = INSP.cs, c = resumenChecks(cs);
    openModal('<div class="hkp-ed hk-insp-ed"><div class="hkp-ed-head"><div class="hkp-ed-band"></div><div class="hkp-ed-tipo"><span>' + (INSP.base ? "Checklist base · para carros nuevos" : "Inspección") + "</span></div><h3>" + esc(INSP.base ? "Puntos que revisas siempre" : (it && it.data.carro) || "Carro") + "</h3>" +
      '<div class="hkp-ed-prog">' + ledsChecks(cs).replace("hkp-leds", "hkp-leds big") + "<small>" + c.bien + " bien · " + c.ojo + " observar · " + c.mal + " mal</small></div></div>" +
      '<div class="hkp-ed-list">' + cs.map(function (x, i) {
        return '<div class="hkp-q hk-ck-' + (x.s || "nada") + '"><span class="hkp-q-n">' + (i + 1) + '</span><div class="hkp-q-campos"><input class="hkp-in hkp-in-t" data-hk-insp-t="' + i + '" value="' + esc(x.t) + '"' + (ro ? " disabled" : "") + " />" +
          (INSP.base ? "" : '<div class="hk-insp-st">' + ["bien", "ojo", "mal"].map(function (s) { return '<button type="button" class="' + s + (x.s === s ? " on" : "") + '" data-hk-insp-s="' + s + '" data-i="' + i + '"' + (ro ? " disabled" : "") + ">" + ETQ_CK[s] + "</button>"; }).join("") + '</div><input class="hkp-in" data-hk-insp-n="' + i + '" value="' + esc(x.n || "") + '" placeholder="Nota (opcional): qué viste"' + (ro ? " disabled" : "") + " />") +
          "</div>" + (ro ? "" : '<div class="hkp-q-acc"><button type="button" data-hk-insp-quitar="' + i + '" title="Quitar">✕</button></div>') + "</div>";
      }).join("") + "</div>" +
      (ro ? "" : '<button type="button" class="hkp-add" data-hk-insp-add>+ Agregar punto</button>') +
      '<div class="modal-actions">' + (INSP.base ? '<button type="button" class="btn btn-glass btn-sm" data-hk-insp-reset>Volver a la lista original</button>' : "") + '<span class="spacer"></span><button type="button" class="btn btn-glass btn-sm" data-act="close-modal">' + (ro ? "Cerrar" : "Cancelar") + "</button>" + (ro ? "" : '<button type="button" class="btn btn-acc btn-sm" data-hk-insp-guardar>Guardar</button>') + "</div></div>", "lgw hkp-modal");
  }
  var leerInsp = function () { var card = $id("modalCard"); if (!card || !INSP) return; [].forEach.call(card.querySelectorAll("[data-hk-insp-t]"), function (el) { INSP.cs[+el.getAttribute("data-hk-insp-t")].t = el.value; }); [].forEach.call(card.querySelectorAll("[data-hk-insp-n]"), function (el) { INSP.cs[+el.getAttribute("data-hk-insp-n")].n = el.value.trim(); }); };
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-hk-insp], [data-hk-check-base], [data-hk-insp-s], [data-hk-insp-add], [data-hk-insp-quitar], [data-hk-insp-guardar], [data-hk-insp-reset]"); if (!t) return;
    e.preventDefault(); e.stopPropagation();
    safe(function () {
      if (t.hasAttribute("data-hk-insp")) return abrirInspeccion(t.getAttribute("data-hk-insp"));
      if (t.hasAttribute("data-hk-check-base")) return abrirInspeccion(null, true);
      if (!INSP) return; leerInsp();
      var it = INSP.id && S.items.filter(function (i) { return i.id === INSP.id; })[0];
      if (t.hasAttribute("data-hk-insp-s")) { var x = INSP.cs[+t.getAttribute("data-i")], s = t.getAttribute("data-hk-insp-s"); x.s = x.s === s ? "" : s; return pintarInspeccion(it); }
      if (t.hasAttribute("data-hk-insp-add")) { INSP.cs.push({ t: "", s: "" }); pintarInspeccion(it); var ins = $id("modalCard").querySelectorAll("[data-hk-insp-t]"); if (ins.length) ins[ins.length - 1].focus(); return; }
      if (t.hasAttribute("data-hk-insp-quitar")) { INSP.cs.splice(+t.getAttribute("data-hk-insp-quitar"), 1); return pintarInspeccion(it); }
      if (t.hasAttribute("data-hk-insp-reset")) { INSP.cs = CHECK_BASE.map(function (s) { return { t: s, s: "" }; }); return pintarInspeccion(); }
      var cs = INSP.cs.filter(function (x) { return String(x.t || "").trim(); });
      if (INSP.base) { localStorage.setItem(CHECK_BASE_KEY, JSON.stringify(cs.map(function (x) { return x.t.trim(); }))); INSP = null; closeModal(); render(); showToast("Checklist base guardado: se usará en los carros nuevos."); return; }
      if (!it) return;
      var data = Object.assign({}, it.data, { checks: cs.map(function (x) { var y = { t: x.t.trim(), s: x.s || "" }; if (x.n) y.n = x.n; return y; }) });
      t.disabled = true;
      saveItem("autocompra", it.id, data).then(function (ok) { t.disabled = false; if (ok) { INSP = null; closeModal(); render(); showToast("Inspección guardada y cifrada."); } });
    });
  }, true);

  // ---- 3. Super tips + Apps esenciales ----
  var TECLAS = { cmd: "⌘", command: "⌘", shift: "⇧", alt: "⌥", option: "⌥", opt: "⌥", ctrl: "⌃", control: "⌃", win: "⊞ Win", windows: "⊞ Win", enter: "↵", tab: "⇥", esc: "Esc", backspace: "⌫", del: "Supr", delete: "Supr", space: "Espacio", espacio: "Espacio" };
  function teclas(s) {
    var txt = String(s || "").trim(); if (!/\+/.test(txt)) return '<span class="hk-st-txt">' + esc(txt) + "</span>";
    var m = txt.match(/^([^()]+?)(\s*\(.*\))?$/), partes = (m ? m[1] : txt).split(/\s*\+\s*/);
    return '<span class="hk-keys">' + partes.map(function (k) { var kk = k.trim(), t = TECLAS[kk.toLowerCase()]; return "<kbd>" + esc(t ? (t.length === 1 ? t + " " + kk.charAt(0).toUpperCase() + kk.slice(1).toLowerCase() : t) : kk.toUpperCase()) + "</kbd>"; }).join('<i>+</i>') + "</span>" + (m && m[2] ? '<span class="hk-st-extra">' + esc(m[2].trim()) + "</span>" : "");
  }
  var FILTRO_ST = "Todos";
  function supertipsHTML() {
    var its = itemsOf("supertips"), sis = ["Todos"].concat(["Mac", "Windows", "iPhone", "iPad", "Linux", "Otro"].filter(function (s) { return its.some(function (i) { return (i.data.sistema || "Otro") === s; }); }));
    if (sis.indexOf(FILTRO_ST) < 0) FILTRO_ST = "Todos";
    var vis = its.filter(function (i) { return FILTRO_ST === "Todos" || (i.data.sistema || "Otro") === FILTRO_ST; });
    return '<div class="hk-v8-in"><div class="hk-st-seg">' + sis.map(function (s) { var n = s === "Todos" ? its.length : its.filter(function (i) { return (i.data.sistema || "Otro") === s; }).length; return '<button type="button" class="' + (s === FILTRO_ST ? "on" : "") + '" data-hk-st-f="' + s + '">' + esc(s) + " <i>" + n + "</i></button>"; }).join("") + "</div>" +
      (vis.length ? '<div class="hk-st-grid">' + vis.map(function (i) { var d = i.data; return '<button type="button" class="hk-st" data-act="edit" data-id="' + esc(i.id) + '"><small>' + esc([d.sistema, d.tipo].filter(Boolean).join(" · ")) + "</small>" + teclas(d.atajo) + "<b>" + esc(d.que || "") + "</b></button>"; }).join("") + "</div>"
        : '<p class="hk-pj-vacio">Aún no hay tips. Ej.: ⌘ Cmd + ⇧ Shift + 4 → captura de una parte de la pantalla.</p>') +
      (canTouch() ? '<footer class="hk-veh-acts"><button type="button" data-hk-nuevo="supertips" data-campos=\'{"sistema":"Mac"}\'>+ Tip de Mac</button><button type="button" data-hk-nuevo="supertips" data-campos=\'{"sistema":"Windows"}\'>+ Tip de Windows</button><button type="button" data-hk-nuevo="supertips" data-campos=\'{"sistema":"iPhone","tipo":"Truco"}\'>+ Tip de iPhone/iPad</button></footer>' : "") + "</div>";
  }
  function appsHTML() {
    var its = itemsOf("appsclave"), PLAT = ["Windows", "Mac", "iPhone", "iPad"];
    var en = function (p, i) { var x = i.data.plataforma || ""; return x === p || x === "Todas" || (x === "iPhone y iPad" && (p === "iPhone" || p === "iPad")); };
    return '<div class="hk-v8-in"><div class="hk-apps">' + PLAT.map(function (p) {
      var l = its.filter(function (i) { return en(p, i); });
      return '<div class="hk-apps-col"><div class="hk-pj-h"><small>' + p + "</small><b>" + l.length + "</b>" + (canTouch() ? '<button type="button" data-hk-nuevo="appsclave" data-campos=\'' + JSON.stringify({ plataforma: p }) + "'>+</button>" : "") + "</div>" +
        (l.length ? l.map(function (i) { var d = i.data, jb = d.categoria === "Jailbreak" || /jailbreak/i.test(d.fuente || ""); return '<button type="button" class="hk-app' + (jb ? " jb" : "") + '" data-act="edit" data-id="' + esc(i.id) + '"><span class="hk-app-ico">' + esc(String(d.app || "?").trim().charAt(0).toUpperCase()) + "</span><b>" + esc(d.app) + "</b><small>" + esc([d.categoria, d.fuente].filter(Boolean).join(" · ")) + "</small></button>"; }).join("") : '<p class="hk-pj-vacio">Sin apps aún.</p>') + "</div>";
    }).join("") + "</div></div>";
  }
  function ponerTips() {
    safe(function () {
      var r = body.dataset.route, v = $id("view"); if (!v || S.query || (r !== "supertips" && r !== "appsclave") || v.querySelector(".hk-st-sec")) return;
      var html = '<section class="hk-veh hk-st-sec">' + cab('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/></svg>', "Sistemas · Mac · Windows · iOS", r === "supertips" ? "Super tips" : "Apps esenciales", tabsHTML([["supertips", "Super tips"], ["appsclave", "Apps esenciales"]], r)) + (r === "supertips" ? supertipsHTML() : appsHTML()) + "</section>";
      var head = v.querySelector(".mod-head"); if (head) head.insertAdjacentHTML("afterend", html); else v.insertAdjacentHTML("afterbegin", html);
    });
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-hk-st-f]"); if (!t) return;
    e.preventDefault(); FILTRO_ST = t.getAttribute("data-hk-st-f");
    var s = document.querySelector(".hk-st-sec"); if (s) { s.remove(); ponerTips(); }
  }, true);

  // ---- 4. Recibos 50/50 ----
  function partes(d) {
    var tot = Number(d.monto) || 0, div = d.division || "50/50 con mi pareja";
    var pc = div === "Solo yo" ? 100 : div === "Otro %" ? Math.max(0, Math.min(100, Number(d.miporc) || 50)) : 50;
    return { tot: tot, yo: Math.round(tot * pc) / 100, ella: Math.round(tot * (100 - pc)) / 100, pc: pc };
  }
  function ponerRecibos() {
    safe(function () {
      if (body.dataset.route !== "recibos" || S.query) return;
      var v = $id("view"); if (!v) return;
      var nom = perfilPareja().nombre;
      if (!v.querySelector(".hk-recibos")) {
        var mes = todayISO().slice(0, 7), its = itemsOf("recibos").filter(function (i) { return String(i.data.vence || "").slice(0, 7) === mes; });
        var s = its.reduce(function (a, i) { var p = partes(i.data); a.tot += p.tot; a.yo += p.yo; a.ella += p.ella; if (!i.data.cobrado) a.cobrar += p.ella; return a; }, { tot: 0, yo: 0, ella: 0, cobrar: 0 });
        var stat = function (k, val, sub, cls) { return '<div class="hk-vs' + (cls ? " " + cls : "") + '"><small>' + esc(k) + "</small><b>" + val + "</b><span>" + esc(sub) + "</span></div>"; };
        var html = '<section class="hk-veh hk-recibos"><div class="hk-v8-in"><div class="hk-sem-kpi">' + stat("Recibos del mes", dinero(s.tot), its.length + " recibo(s) que vencen este mes") + stat("Tu parte", dinero(s.yo), "lo que te toca pagar") + stat("Parte de " + nom, dinero(s.ella), "según la división de cada recibo") + stat("Por cobrar", dinero(s.cobrar), s.cobrar ? "marca «ya pagó su parte» al recibirlo" : "todo al día", s.cobrar ? "hk-f-ojo" : "hk-f-ok") + "</div></div></section>";
        var ref = v.querySelector(".hk-buscador") || v.querySelector(".mod-head"); if (ref) ref.insertAdjacentHTML("afterend", html);
      }
      v.querySelectorAll("article.card").forEach(function (card) {
        if (card.querySelector(".hk-split")) return;
        var id = idDe(card), it = id && S.items.filter(function (i) { return i.id === id; })[0]; if (!it || !Number(it.data.monto)) return;
        var p = partes(it.data), cb = card.querySelector(".card-body"); if (!cb) return;
        [].forEach.call(cb.querySelectorAll(".v-row"), function (r) { var l = r.querySelector("span"); if (l && /^(Mi parte|¿Cómo se paga|Mi pareja ya)/.test(l.textContent.trim())) r.style.display = "none"; });
        cb.insertAdjacentHTML("afterbegin", '<div class="hk-split"><div style="--pc:' + p.pc + '%"><i></i></div><span><small>Tu parte · ' + p.pc + "%</small><b>" + dinero(p.yo) + "</b></span>" + (p.pc < 100 ? "<span><small>" + esc(nom) + " · " + (100 - p.pc) + "%</small><b>" + dinero(p.ella) + "</b><em>" + (it.data.cobrado ? "ya pagó ✓" : "por cobrar") + "</em></span>" : "<span><small>Pagas tú</small><b>100%</b></span>") + "</div>");
      });
    });
  }
  // en el formulario del recibo: muestra en vivo cuánto te toca
  safe(function () {
    var o4 = openItemForm;
    openItemForm = function (modId) {
      var out = o4.apply(this, arguments);
      if (modId === "recibos") safe(function () {
        var f = $id("itemForm"); if (!f) return;
        var q = function (k) { return f.querySelector("#f_" + k); }, mo = q("monto"), dv = q("division"), pc = q("miporc"); if (!mo || !dv) return;
        var ayuda = document.createElement("small"); ayuda.className = "hk-nota-ayuda"; dv.parentNode.appendChild(ayuda);
        var calc = function () { var p = partes({ monto: mo.value, division: dv.value, miporc: pc && pc.value }); if (pc) pc.closest(".field").style.display = dv.value === "Otro %" ? "" : "none"; ayuda.textContent = p.tot ? "Tu parte: " + dinero(p.yo) + (p.pc < 100 ? " · " + perfilPareja().nombre + ": " + dinero(p.ella) : "") : ""; };
        [mo, dv, pc].forEach(function (x) { if (x) { x.addEventListener("input", calc); x.addEventListener("change", calc); } }); calc();
      });
      return out;
    };
  });

  // ---- 5. Lugares: mapa (Leaflet, se carga solo al abrir el módulo) ----
  var LEAFLET = "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js", LEAFLET_SRI = "sha384-cxOPjt7s7Iz04uaHJceBmS+qpjv2JkIHNVcuOrM+YHwZOmJGBXI00mdUXEq65HTH";
  var cargaLeaflet = null, mapa = null;
  function leaflet() {
    if (window.L && window.L.map) return Promise.resolve(window.L);
    if (cargaLeaflet) return cargaLeaflet;
    cargaLeaflet = new Promise(function (ok, no) { var s = document.createElement("script"); s.src = LEAFLET; s.integrity = LEAFLET_SRI; s.crossOrigin = "anonymous"; s.onload = function () { ok(window.L); }; s.onerror = function () { cargaLeaflet = null; no(new Error("leaflet")); }; document.head.appendChild(s); });
    return cargaLeaflet;
  }
  function colorTexto(t) { var P = ["#4f8cff", "#3dffb0", "#ffc35a", "#b383ff", "#ff4d6d", "#4fe8ff", "#ff8a4c", "#ff7ac6"], h = 0; String(t || "").split("").forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) | 0; }); return P[Math.abs(h) % P.length]; }
  function ponerMapa() {
    safe(function () {
      if (body.dataset.route !== "lugares" || S.query) return;
      var v = $id("view"); if (!v || v.querySelector(".hk-mapa-sec")) return;
      var pts = itemsOf("lugares").map(function (i) { var g = i.data.ubicacion; return g && isFinite(g.lat) && isFinite(g.lng) ? { i: i, lat: +g.lat, lng: +g.lng } : null; }).filter(Boolean);
      var cats = {}; pts.forEach(function (p) { var c = p.i.data.categoria || "Otro"; cats[c] = (cats[c] || 0) + 1; });
      var html = '<section class="hk-veh hk-mapa-sec">' + cab('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/></svg>', "Lugares · mapa", pts.length + " lugar(es) con GPS", "") +
        '<div class="hk-v8-in"><div class="hk-mapa" id="hkMapa">' + (pts.length ? '<span class="hk-mapa-msg">Cargando mapa…</span>' : '<span class="hk-mapa-msg">Guarda un lugar con «Usar mi ubicación actual» y aparecerá aquí.</span>') + "</div>" +
        (pts.length ? '<div class="hk-mapa-ley">' + Object.keys(cats).map(function (c) { return '<span style="--c:' + colorTexto(c) + '"><i></i>' + esc(c) + " <b>" + cats[c] + "</b></span>"; }).join("") + "</div>" : "") + "</div></section>";
      var ref = v.querySelector(".hk-buscador") || v.querySelector(".mod-head"); if (ref) ref.insertAdjacentHTML("afterend", html); else v.insertAdjacentHTML("afterbegin", html);
      if (!pts.length) return;
      leaflet().then(function (L) {
        var el = $id("hkMapa"); if (!el) return; el.innerHTML = "";
        if (mapa) { try { mapa.remove(); } catch (x) {} }
        var claro = root.getAttribute("data-hk") !== "noche";
        mapa = L.map(el, { zoomControl: true, attributionControl: true, scrollWheelZoom: false });
        // OpenStreetMap: sin clave ni cuenta; en paletas oscuras se oscurece con un filtro (hk-mapa-noche)
        el.classList.toggle("hk-mapa-noche", !claro);
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, referrerPolicy: "strict-origin", attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>' }).addTo(mapa);
        var b = [];
        pts.forEach(function (p) {
          var d = p.i.data, c = colorTexto(d.categoria || "Otro"), q = p.lat + "," + p.lng;
          var ic = L.divIcon({ className: "hk-pin", html: '<i style="--c:' + c + '"></i>', iconSize: [18, 18], iconAnchor: [9, 9] });
          L.marker([p.lat, p.lng], { icon: ic, title: d.lugar || "" }).addTo(mapa).bindPopup('<div class="hk-pop"><small>' + esc(d.categoria || "Lugar") + "</small><b>" + esc(d.lugar || "") + "</b>" + (d.direccion ? "<span>" + esc(d.direccion) + "</span>" : "") +
            '<div><a href="https://www.google.com/maps/dir/?api=1&destination=' + q + '" target="_blank" rel="noopener noreferrer">Google Maps</a><a href="https://waze.com/ul?ll=' + q + '&navigate=yes" target="_blank" rel="noopener noreferrer">Waze</a><a href="https://maps.apple.com/?daddr=' + q + '" target="_blank" rel="noopener noreferrer">Apple Maps</a></div></div>');
          b.push([p.lat, p.lng]);
        });
        if (b.length === 1) mapa.setView(b[0], 16); else mapa.fitBounds(b, { padding: [30, 30], maxZoom: 16 });
        mapa.on("focus click", function () { mapa.scrollWheelZoom.enable(); });
      }).catch(function () { var el = $id("hkMapa"); if (el) el.innerHTML = '<span class="hk-mapa-msg">No se pudo cargar el mapa. Revisa tu conexión.</span>'; });
    });
  }

  // ---- 6. Luz lateral de color en las tarjetas (como las cuentas de Finanzas) ----
  var GENERICOS = /^(gasto|ingreso|transferencia|pendiente|hecho|pagado.*|revisando|lo compré|activo|activa)$/i;
  function luces() {
    safe(function () {
      if (!view) return;
      var m = modById(body.dataset.route);
      view.querySelectorAll("article.card").forEach(function (card) {
        if (card.querySelector(":scope > .hk-luz")) return;
        var chips = [].map.call(card.querySelectorAll(".card-title .tags > *"), function (x) { return x.textContent.trim(); }).filter(Boolean);
        var clave = chips.filter(function (c) { return !GENERICOS.test(c); })[0] || chips[0];
        var c = clave ? colorTexto(clave) : (m && m.color) || "";
        if (!c) return;
        card.style.setProperty("--hk-luz", c); card.classList.add("hk-con-luz");
        card.insertAdjacentHTML("afterbegin", '<i class="hk-luz" aria-hidden="true"></i>');
      });
    });
  }

    safe(function () {
    if (document.getElementById("i-keys")) return;
    var ref = document.getElementById("i-cart"); if (!ref || !ref.parentNode) return;
    var sym = document.createElementNS("http://www.w3.org/2000/svg", "symbol");
    sym.setAttribute("id", "i-keys"); sym.setAttribute("viewBox", "0 0 24 24");
    sym.innerHTML = '<rect x="2.5" y="6" width="19" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>';
    ref.parentNode.appendChild(sym);
  });
function todoV138() { barraV138(); ponerPareja(); ponerAutos(); ponerTips(); ponerRecibos(); ponerMapa(); luces(); }
  safe(function () { var r0 = render; render = function () { var o = r0.apply(this, arguments); todoV138(); return o; }; });
  if (view) new MutationObserver(function () { requestAnimationFrame(todoV138); }).observe(view, { childList: true, subtree: true });
  var dockEl = document.querySelector(".dock"); if (dockEl) new MutationObserver(function () { requestAnimationFrame(barraV138); }).observe(dockEl, { childList: true });

  // ================= V139 =================
  // ---- 1. Bóveda: marcar cada contraseña como Actualizada o Comprobada (se guarda cifrado con el acceso) ----
  function revisadasHTML(its) {
    var n = its.filter(function (i) { return i.data.revisado; }).length, pc = its.length ? Math.round(n / its.length * 100) : 0;
    return '<div class="hk-rv-prog"><div><small>Revisión gradual</small><b>' + n + " de " + its.length + " revisadas · " + pc + '%</b></div><div class="hkp-leds">' +
      its.map(function (i) { var r = i.data.revisado; return '<i class="' + (r ? (r.estado === "actualizada" ? "on" : "run2") : "") + '" title="' + esc(i.data.servicio || "") + '"></i>'; }).join("") +
      '</div><span>Verde: actualizada · celeste: comprobada sin cambios · gris: pendiente. Márcalas desde cada tarjeta.</span></div>';
  }
  function botonesRevision() {
    safe(function () {
      if (body.dataset.route !== "vault" || !view) return;
      view.querySelectorAll("article.card").forEach(function (card) {
        var cb = card.querySelector(".card-body"); if (!cb || cb.querySelector(".hk-rv")) return;
        var id = idDe(card), it = id && S.items.filter(function (i) { return i.id === id; })[0]; if (!it || it.module !== "vault") return;
        var r = it.data.revisado, f = r && r.fecha ? new Date(r.fecha).toLocaleDateString("es-PE", { day: "numeric", month: "short", year: "numeric" }) : "";
        var b = function (k, t) { return '<button type="button" class="' + (r && r.estado === k ? "on " + k : k) + '" data-hk-rv="' + k + '" data-id="' + esc(id) + '">' + t + "</button>"; };
        cb.insertAdjacentHTML("afterbegin", '<div class="hk-rv"><small>Revisión</small>' + b("actualizada", "✓ Actualizada") + b("comprobada", "✓ Comprobada") + "<em>" + (r ? esc(r.estado) + " el " + esc(f) : "pendiente") + "</em></div>");
      });
    });
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-hk-rv]"); if (!t) return;
    e.preventDefault(); e.stopPropagation();
    safe(function () {
      if (!canTouch()) { showToast("Activa el modo edición para marcarla."); return; }
      var it = S.items.filter(function (i) { return i.id === t.getAttribute("data-id"); })[0]; if (!it) return;
      var k = t.getAttribute("data-hk-rv"), data = Object.assign({}, it.data);
      if (data.revisado && data.revisado.estado === k) delete data.revisado; else data.revisado = { estado: k, fecha: new Date().toISOString() };
      t.disabled = true;
      saveItemsBulk([{ id: it.id, module: "vault", data: data }]).then(function () {
        it.data = data; it.updated_at = new Date().toISOString(); render();
        showToast(data.revisado ? "Marcada como " + k + "." : "Marca quitada.");
      }).catch(function () { t.disabled = false; showToast("No se pudo guardar. Revisa tu conexión."); });
    });
  }, true);

  // ---- 2. Seguridad: la app no se deja meter dentro de otra página (clickjacking) ----
  safe(function () {
    if (window.top !== window.self) {
      document.documentElement.style.display = "none";
      try { window.top.location = window.self.location.href; } catch (x) {}
    }
  });
  // lo copiado desde "Datos clave" de una nota se borra del portapapeles a los 30 s
  document.addEventListener("click", function (e) {
    var c = e.target.closest && e.target.closest("[data-hkp-copiar]"); if (!c) return;
    setTimeout(function () { if (navigator.clipboard) navigator.clipboard.writeText("").catch(function () {}); }, 30000);
  });

  if (view) new MutationObserver(function () { requestAnimationFrame(botonesRevision); }).observe(view, { childList: true, subtree: true });

  // ================= V140 =================
  // ---- 1. Pendientes y Compras: un solo módulo con dos pestañas (los registros no se mueven) ----
  HIJOS.compras = "pendientes";
  function ponerPendCompras() {
    safe(function () {
      var r = body.dataset.route, v = $id("view"); if (!v || S.query || (r !== "pendientes" && r !== "compras") || v.querySelector(".hk-pc-sec")) return;
      if (!tieneMod("pendientes") || !tieneMod("compras")) return;
      var pend = itemsOf("pendientes").filter(function (i) { return !i.data.hecho; }).length, comp = itemsOf("compras").filter(function (i) { return (i.data.estado || "Por comprar") === "Por comprar"; });
      var totComp = comp.reduce(function (s, i) { return s + (Number(i.data.precio) || 0) * (Number(i.data.cantidad) || 1); }, 0);
      var html = '<section class="hk-veh hk-pc-sec">' + cab('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m4 7 2 2 4-4"/><path d="M13 7h7M4 15h3l2 4h8l2-6H8"/></svg>', "Pendientes · compras",
        pend + " pendiente(s) · " + comp.length + " por comprar" + (totComp ? " (" + dinero(totComp) + ")" : ""), tabsHTML([["pendientes", "Pendientes"], ["compras", "Compras"]], r)) + "</section>";
      var head = v.querySelector(".mod-head"); if (head) head.insertAdjacentHTML("afterend", html); else v.insertAdjacentHTML("afterbegin", html);
    });
  }

  // ---- 2. Orden y filtros de la lista: A-Z, Z-A, monto, fecha + un filtro por cada campo de selección ----
  var ORDEN_KEY = "mdz_lista_orden", sinOrden = false, filtrosExtra = {};
  var leerOrden = function () { return safe(function () { return JSON.parse(localStorage.getItem(ORDEN_KEY) || "{}"); }, {}) || {}; };
  function camposDe(m) {
    var vis = m.fields.filter(function (f) { return !f.hidden; });
    var tit = vis.filter(function (f) { return f.title; })[0] || vis[0];
    var mon = vis.filter(function (f) { return f.type === "money"; })[0] || vis.filter(function (f) { return f.type === "number"; })[0];
    var fec = vis.filter(function (f) { return f.due && /date/.test(f.type); })[0] || vis.filter(function (f) { return /date/.test(f.type); })[0];
    var chipF = m.fields.filter(function (x) { return x.chip && x.type === "select" && !x.hidden; })[0];
    var sels = vis.filter(function (f) { return f.type === "select" && f !== chipF && Array.isArray(f.options) && f.options.length > 1; });
    return { tit: tit, mon: mon, fec: fec, sels: sels };
  }
  function opcionesOrden(m) {
    var c = camposDe(m), o = [["auto", "Orden normal"]];
    if (c.tit) o.push(["az", "A → Z"], ["za", "Z → A"]);
    if (c.mon) o.push(["m-", (c.mon.type === "money" ? "Monto" : c.mon.label) + ": mayor primero"], ["m+", (c.mon.type === "money" ? "Monto" : c.mon.label) + ": menor primero"]);
    if (c.fec) o.push(["f+", "Fecha: más próxima / antigua"], ["f-", "Fecha: más lejana / reciente"]);
    o.push(["u-", "Editados recientemente"]);
    return o;
  }
  var numDe = function (v) { var n = Number(String(v == null ? "" : v).replace(/[^0-9.\-]/g, "")); return isFinite(n) ? n : 0; };
  safe(function () {
    var fo = filteredItems;
    filteredItems = function (m) {
      var list = fo.apply(this, arguments);
      if (sinOrden || !m) return list;
      return safe(function () {
        var c = camposDe(m), fx = filtrosExtra[m.id] || {};
        Object.keys(fx).forEach(function (k) { if (fx[k]) list = list.filter(function (it) { return String(it.data[k] || "") === fx[k]; }); });
        var s = leerOrden()[m.id] || "auto"; if (s === "auto") return list;
        var col = new Intl.Collator("es", { numeric: true, sensitivity: "base" }), t = function (it) { return String((c.tit && it.data[c.tit.key]) || ""); };
        var cmp = {
          az: function (a, b) { return col.compare(t(a), t(b)); }, za: function (a, b) { return col.compare(t(b), t(a)); },
          "m-": function (a, b) { return numDe(b.data[c.mon.key]) - numDe(a.data[c.mon.key]); }, "m+": function (a, b) { return numDe(a.data[c.mon.key]) - numDe(b.data[c.mon.key]); },
          "f+": function (a, b) { var x = String(a.data[c.fec.key] || "9999"), y = String(b.data[c.fec.key] || "9999"); return x < y ? -1 : x > y ? 1 : 0; },
          "f-": function (a, b) { var x = String(a.data[c.fec.key] || ""), y = String(b.data[c.fec.key] || ""); return x < y ? 1 : x > y ? -1 : 0; },
          "u-": function (a, b) { return String(b.updated_at || "") < String(a.updated_at || "") ? -1 : 1; }
        }[s];
        return cmp ? list.slice().sort(cmp) : list;
      }, list);
    };
    if (typeof moveItem === "function") { var mv = moveItem; moveItem = function () { sinOrden = true; try { return mv.apply(this, arguments); } finally { sinOrden = false; } }; }
  });
  function barraOrden() {
    safe(function () {
      var m = modById(body.dataset.route); if (!m || !view) return;
      var tb = view.querySelector(".mod-toolbar"); if (!tb) return; var ya = view.querySelector(".hk-orden"); if (ya) { if (tb.nextElementSibling !== ya) tb.insertAdjacentElement("afterend", ya); return; }
      var c = camposDe(m), s = leerOrden()[m.id] || "auto", fx = filtrosExtra[m.id] || {};
      var sel = '<label class="hk-orden-s"><span>Ordenar</span><select data-hk-orden="' + esc(m.id) + '">' + opcionesOrden(m).map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === s ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select></label>";
      var fil = c.sels.map(function (f) { return '<label class="hk-orden-s"><span>' + esc(f.label) + '</span><select data-hk-filtro="' + esc(f.key) + '" data-mod="' + esc(m.id) + '"><option value="">Todos</option>' + f.options.map(function (o) { return "<option" + (fx[f.key] === o ? " selected" : "") + ">" + esc(o) + "</option>"; }).join("") + "</select></label>"; }).join("");
      var activos = Object.keys(fx).filter(function (k) { return fx[k]; }).length;
      tb.insertAdjacentHTML("afterend", '<div class="hk-orden">' + sel + fil + (activos || s !== "auto" ? '<button type="button" class="hk-orden-x" data-hk-orden-x="' + esc(m.id) + '">Quitar orden y filtros</button>' : "") + "</div>");
    });
  }
  var refrescarLista = function () { safe(function () { var b = view && view.querySelector(".hk-orden"); if (b) b.remove(); refreshList(); barraOrden(); }); };
  document.addEventListener("change", function (e) {
    var t = e.target; if (!t || !t.matches) return;
    if (t.matches("[data-hk-orden]")) { var o = leerOrden(); o[t.getAttribute("data-hk-orden")] = t.value; safe(function () { localStorage.setItem(ORDEN_KEY, JSON.stringify(o)); }); refrescarLista(); }
    if (t.matches("[data-hk-filtro]")) { var md = t.getAttribute("data-mod"); (filtrosExtra[md] = filtrosExtra[md] || {})[t.getAttribute("data-hk-filtro")] = t.value; refrescarLista(); }
  }, true);
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-hk-orden-x]"); if (!t) return;
    e.preventDefault(); var md = t.getAttribute("data-hk-orden-x"), o = leerOrden(); delete o[md]; delete filtrosExtra[md];
    safe(function () { localStorage.setItem(ORDEN_KEY, JSON.stringify(o)); }); refrescarLista();
  }, true);

  // ---- 3. Modo edición: mover los cuadros de cada módulo arriba o abajo (el orden se recuerda) ----
  var PANELES_KEY = "mdz_orden_paneles";
  var leerPaneles = function () { return safe(function () { return JSON.parse(localStorage.getItem(PANELES_KEY) || "{}"); }, {}) || {}; };
  function claveBloque(el) {
    if (el.querySelector("#modList")) return "lista";
    if (el.classList.contains("summary")) return "resumen";
    var cl = [].filter.call(el.classList, function (c) { return /^hk-|^acc|^fin|^panel-/.test(c) && c !== "hk-con-luz"; }).sort().join(".");
    var h = el.querySelector("h3, h4, header strong"); var txt = h ? h.textContent.trim().toLowerCase().replace(/[^a-záéíóúñ0-9]+/g, "-").slice(0, 24) : "";
    return (cl || el.tagName.toLowerCase()) + (txt ? ":" + txt : "");
  }
  function bloques() { return view ? [].filter.call(view.children, function (el) { return !el.classList.contains("mod-head") && !el.classList.contains("hk-mover-bar") && el.offsetParent !== null && el.tagName !== "SCRIPT"; }) : []; }
  var aplicando = false;
  function ordenPaneles() {
    safe(function () {
      var m = modById(body.dataset.route); if (!m || !view || aplicando) return;
      var guard = leerPaneles()[m.id], bs = bloques();
      if (guard && guard.length) {
        var mapa = {}; bs.forEach(function (b) { mapa[claveBloque(b)] = b; });
        var orden = guard.filter(function (k) { return mapa[k]; }).map(function (k) { return mapa[k]; });
        var resto = bs.filter(function (b) { return orden.indexOf(b) < 0; });
        var final = orden.concat(resto), actual = bloques();
        if (final.some(function (b, i) { return actual[i] !== b; })) { aplicando = true; final.forEach(function (b) { view.appendChild(b); }); aplicando = false; }
      }
      var ed = safe(function () { return canTouch(); }, false);
      view.classList.toggle("hk-ordenable", ed);
      bloques().forEach(function (b, i, arr) {
        var c = b.querySelector(":scope > .hk-mover");
        if (!ed) { if (c) c.remove(); return; }
        if (!c) { b.insertAdjacentHTML("afterbegin", '<div class="hk-mover"><button type="button" data-hk-mover="-1" title="Subir este cuadro">▲</button><button type="button" data-hk-mover="1" title="Bajar este cuadro">▼</button></div>'); c = b.querySelector(":scope > .hk-mover"); }
        c.children[0].disabled = i === 0; c.children[1].disabled = i === arr.length - 1;
      });
      var bar = view.querySelector(".hk-mover-bar");
      if (ed && guard && guard.length && !bar) { var head = view.querySelector(".mod-head"); if (head) head.insertAdjacentHTML("afterend", '<div class="hk-mover-bar"><span>Orden personalizado de los cuadros</span><button type="button" data-hk-mover-reset>Volver al orden original</button></div>'); }
      if ((!ed || !guard || !guard.length) && bar) bar.remove();
    });
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-hk-mover], [data-hk-mover-reset]"); if (!t) return;
    e.preventDefault(); e.stopPropagation();
    safe(function () {
      var m = modById(body.dataset.route); if (!m) return;
      var o = leerPaneles();
      if (t.hasAttribute("data-hk-mover-reset")) { delete o[m.id]; localStorage.setItem(PANELES_KEY, JSON.stringify(o)); render(); return; }
      var bs = bloques(), b = t.closest(".hk-mover").parentNode, i = bs.indexOf(b), j = i + Number(t.getAttribute("data-hk-mover"));
      if (i < 0 || j < 0 || j >= bs.length) return;
      var tmp = bs[i]; bs[i] = bs[j]; bs[j] = tmp;
      o[m.id] = bs.map(claveBloque); localStorage.setItem(PANELES_KEY, JSON.stringify(o));
      ordenPaneles(); b.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
  }, true);

  function todoV140() { ponerPendCompras(); barraOrden(); ordenPaneles(); }
  safe(function () { var r1 = render; render = function () { var o = r1.apply(this, arguments); todoV140(); return o; }; });
  if (view) new MutationObserver(function () { if (!aplicando) requestAnimationFrame(todoV140); }).observe(view, { childList: true });
  new MutationObserver(function () { requestAnimationFrame(ordenPaneles); }).observe(body, { attributes: true, attributeFilter: ["class"] });

  // ================= V141 =================
  // ---- 1. Mis cuentas: el "Disponible" suma solo las cuentas que elijas (por defecto BCP, Interbank, PREX y Yape) ----
  var SUMA_KEY = "mdz_cuentas_suma", SUMA_DEF = /bcp|interbank|prex|yape/i;
  var cuentasSuma = function () { return safe(function () { var x = JSON.parse(localStorage.getItem(SUMA_KEY) || "null"); return Array.isArray(x) ? x : null; }, null); };
  var sumaCuenta = function (k) { var l = cuentasSuma(); return l ? l.indexOf(k) >= 0 : SUMA_DEF.test(k); };
  function totalCuentas() {
    safe(function () {
      if (body.dataset.route !== "finanzas" || !view) return;
      var p = view.querySelector(".acc-panel"); if (!p || p.dataset.hkSuma === "1") return;
      var st = accountStats(), ks = Object.keys(st).filter(function (k) { return k !== "Sin cuenta" && sumaCuenta(k); });
      var tot = ks.reduce(function (s, k) { return s + st[k].bal; }, 0), ed = canTouch();
      var b = p.querySelector(".panel-head p b"); if (b) b.textContent = money(tot);
      var pp = p.querySelector(".panel-head p"); if (pp && !pp.querySelector(".hk-suma-nota")) pp.insertAdjacentHTML("beforeend", '<span class="hk-suma-nota"> · suma: ' + esc(ks.join(" + ") || "ninguna") + "</span>");
      p.querySelectorAll(".acc-card").forEach(function (c) {
        var k = c.getAttribute("data-val"); if (!k || k === "Sin cuenta") return;
        var si = sumaCuenta(k); c.classList.toggle("hk-no-suma", !si);
        if (!c.querySelector(".hk-suma-t")) c.insertAdjacentHTML("beforeend", ed ? '<button type="button" class="hk-suma-t' + (si ? " on" : "") + '" data-hk-suma="' + esc(k) + '" title="Incluir o quitar del total">' + (si ? "✓ Suma al total" : "No suma") + "</button>" : (si ? "" : '<span class="hk-suma-t">No suma al total</span>'));
      });
      p.dataset.hkSuma = "1";
    });
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-hk-suma]"); if (!t) return;
    e.preventDefault(); e.stopPropagation();
    safe(function () {
      var st = accountStats(), l = cuentasSuma() || Object.keys(st).filter(function (k) { return k !== "Sin cuenta" && SUMA_DEF.test(k); });
      var k = t.getAttribute("data-hk-suma"), i = l.indexOf(k); if (i >= 0) l.splice(i, 1); else l.push(k);
      localStorage.setItem(SUMA_KEY, JSON.stringify(l)); render();
    });
  }, true);

  // ---- 2. Salud de contraseñas en dos cuadros con gráficos ----
  function anillo(pc, color, centro, sub) {
    var r = 34, c = 2 * Math.PI * r, d = Math.max(0, Math.min(100, pc)) / 100 * c;
    return '<div class="hk-anillo"><svg viewBox="0 0 84 84"><circle cx="42" cy="42" r="' + r + '" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="9"/><circle cx="42" cy="42" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + d.toFixed(1) + " " + c.toFixed(1) + '" transform="rotate(-90 42 42)" style="filter:drop-shadow(0 0 6px ' + color + ')"/></svg><b>' + centro + "</b><small>" + esc(sub) + "</small></div>";
  }
  panelBoveda = function () {
    safe(function () {
      if (body.dataset.route !== "vault" || S.query || !view || view.querySelector(".hk-pw")) return;
      var its = itemsOf("vault").filter(function (i) { return i.data.pass; }); if (!its.length) return;
      var grupos = {}; its.forEach(function (i) { (grupos[i.data.pass] = grupos[i.data.pass] || []).push(i); });
      var rep = Object.keys(grupos).filter(function (k) { return grupos[k].length > 1; }).map(function (k) { return grupos[k]; }).sort(function (a, b) { return b.length - a.length; });
      var ahora = Date.now(), dias = function (i) { var t = Math.max(Date.parse(i.updated_at || "") || 0, Date.parse((i.data.revisado || {}).fecha || "") || 0); return !t ? 0 : Math.floor((ahora - t) / 864e5); };
      var info = its.map(function (i) {
        var d = i.data, n = grupos[d.pass].length, a = dias(i), w = debil(d.pass), c = CRITICAS[d.categoria] || 0, pts = c, tags = [];
        if (n > 1) { pts += 2 + Math.min(3, n - 2); tags.push(["rep", "×" + n]); }
        if (w) { pts += 2; tags.push(["deb", "débil"]); }
        if (a > 365) { pts += 2; tags.push(["vie", Math.floor(a / 365) + "a"]); } else if (a > 180) { pts += 1; tags.push(["vie", Math.round(a / 30) + "m"]); }
        if (c >= 2) tags.unshift(["cri", d.categoria]);
        var sana = n === 1 && !w && a <= 365;
        return { i: i, pts: pts, tags: tags, sana: sana, riesgo: n > 1 || w || a > 180 };
      });
      var lista = info.filter(function (x) { return x.riesgo; }).sort(function (a, b) { return b.pts - a.pts; });
      var T = its.length, nRep = rep.reduce(function (s, g) { return s + g.length; }, 0), nDeb = its.filter(function (i) { return debil(i.data.pass); }).length, nVie = its.filter(function (i) { return dias(i) > 365; }).length;
      var nSan = info.filter(function (x) { return x.sana; }).length, sano = Math.round(nSan / T * 100);
      var nRev = its.filter(function (i) { return i.data.revisado; }).length, pRev = Math.round(nRev / T * 100);
      var col = function (p) { return p >= 80 ? "var(--hk-neon)" : p >= 50 ? "#ffc35a" : "#ff4d6d"; };
      var barra = function (k, n, c, sub) { var p = T ? Math.round(n / T * 100) : 0; return '<div class="hk-pwb"><div><small>' + esc(k) + "</small><b>" + n + "<i>/" + T + '</i></b></div><span class="hk-pwb-t"><i style="width:' + Math.max(n ? 3 : 0, p) + "%;background:" + c + ";box-shadow:0 0 8px " + c + '"></i></span><em>' + esc(sub) + "</em></div>"; };
      var titulo = function (i) { return esc(i.data.servicio || "—"); };
      var A = '<section class="panel hk-semana hk-pw hk-pw-a"><div class="hk-sem-head"><h3>Estado de tus contraseñas</h3><small>' + T + " con contraseña</small></div>" +
        '<div class="hk-pw-graf">' + anillo(sano, col(sano), sano + "%", "sanas") +
          '<div class="hk-pw-barras">' + barra("Repetidas", nRep, "#ff4d6d", "en " + rep.length + " grupo(s)") + barra("Débiles", nDeb, "#ffc35a", "cortas o sin número/símbolo") + barra("Más de 1 año", nVie, "#b383ff", "sin cambiar ni revisar") + barra("Sanas", nSan, "var(--hk-neon)", "únicas, fuertes y recientes") + "</div>" +
          anillo(pRev, "#4fe8ff", pRev + "%", nRev + " de " + T + " revisadas") + "</div>" +
        '<div class="hk-pw-mapa"><small>Cada punto es un acceso</small><div class="hkp-leds big">' + info.map(function (x) { var r = x.i.data.revisado; return '<i class="' + (r ? (r.estado === "actualizada" ? "on" : "run2") : x.sana ? "on dim" : x.pts >= 4 ? "mal" : "run") + '" title="' + titulo(x.i) + '" data-hk-pw-abrir="' + esc(x.i.id) + '"></i>'; }).join("") + '</div><span class="hk-pw-ley"><i class="on"></i>actualizada <i class="run2"></i>comprobada <i class="on dim"></i>sana <i class="run"></i>riesgo <i class="mal"></i>urgente</span></div></section>';
      var maxG = rep.length ? rep[0].length : 1, maxP = lista.length ? lista[0].pts || 1 : 1;
      var B = '<section class="panel hk-semana hk-pw hk-pw-b"><div class="hk-sem-head"><h3>Qué cambiar</h3><small>' + lista.length + " con riesgo</small></div>" +
        '<div class="hk-pw-g"><div><h4>Más repetidas</h4>' + (rep.length ? rep.slice(0, 6).map(function (g, k) {
          return '<div class="hk-pw-rb"><div class="hk-pw-rb-h"><button type="button" class="hk-pw-ver" data-hk-pw="' + k + '">•••••••• <em>Ver</em></button><b>' + g.length + ' sitios</b></div><span class="hk-pwb-t"><i style="width:' + Math.round(g.length / maxG * 100) + '%;background:#ff4d6d;box-shadow:0 0 8px #ff4d6d"></i></span><p>' + g.slice(0, 10).map(function (i) { return '<span data-hk-pw-abrir="' + esc(i.id) + '">' + titulo(i) + "</span>"; }).join("") + (g.length > 10 ? "<span>+" + (g.length - 10) + "</span>" : "") + "</p></div>";
        }).join("") : '<p class="hk-rev-vacio">Ninguna repetida. Bien.</p>') + "</div>" +
        "<div><h4>Cambiar primero</h4>" + (lista.length ? lista.slice(0, 10).map(function (x, n) {
          var c = x.pts >= 5 ? "#ff4d6d" : x.pts >= 3 ? "#ffc35a" : "#b383ff";
          return '<div class="hk-pw-ri" data-hk-pw-abrir="' + esc(x.i.id) + '"><em>' + String(n + 1).padStart(2, "0") + "</em><b>" + titulo(x.i) + (x.i.data.revisado ? ' <span class="hk-rv-mini">✓</span>' : "") + '</b><span class="hk-pwb-t"><i style="width:' + Math.round(x.pts / maxP * 100) + "%;background:" + c + ";box-shadow:0 0 8px " + c + '"></i></span><span class="hk-pw-tags">' + x.tags.map(function (t) { return '<u class="t-' + t[0] + '">' + esc(t[1]) + "</u>"; }).join("") + "</span></div>";
        }).join("") : '<p class="hk-rev-vacio">Nada urgente.</p>') + "</div></div>" +
        '<p class="hk-salud-nota">Toca un nombre para abrirlo. Al cambiar una contraseña, márcala como «Actualizada» en su tarjeta.</p></section>';
      var ref = view.querySelector(".mod-head"); if (ref) ref.insertAdjacentHTML("afterend", A + B); else view.insertAdjacentHTML("afterbegin", A + B);
      panelBoveda.rep = rep;
    });
  };

  // ---- 3. Duplicar registros con fecha: abre uno nuevo con los mismos datos para cambiar solo la fecha u hora ----
  var tieneFecha = function (m) { return m && m.fields.some(function (f) { return !f.hidden && /date/.test(f.type); }); };
  function duplicar(id) {
    var it = S.items.filter(function (i) { return i.id === id; })[0], m = it && modById(it.module); if (!m) return;
    if (!canTouch()) setEditMode(true);
    openItemForm(m.id);
    setTimeout(function () {
      var f = $id("itemForm"); if (!f) return;
      m.fields.forEach(function (fd) {
        if (fd.hidden || ["file", "geo", "habit", "password"].indexOf(fd.type) >= 0) return;
        var el = f.querySelector("#f_" + fd.key), v = it.data[fd.key]; if (!el || v === undefined || v === null) return;
        if (el.type === "checkbox") el.checked = !!v; else el.value = typeof v === "object" ? "" : String(v);
        el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
      });
      var h = document.querySelector("#modalCard h3"); if (h && !h.querySelector(".hk-acc-tag")) h.insertAdjacentHTML("beforeend", ' <span class="hk-acc-tag">Copia</span>');
      var fe = [].filter.call(f.querySelectorAll('input[type="date"], input[type="datetime-local"]'), function (x) { return x.offsetParent; });
      fe.forEach(function (x) { x.classList.add("hk-dup-fecha"); }); if (fe[0]) fe[0].focus();
      showToast("Copia lista: cambia la fecha u hora y guarda.");
    }, 60);
  }
  function botonesDuplicar() {
    safe(function () {
      var m = modById(body.dataset.route); if (!view || !tieneFecha(m) || !canTouch()) return;
      view.querySelectorAll("article.card").forEach(function (card) {
        var acts = card.querySelector(".card-foot .v-actions"); if (!acts || acts.querySelector("[data-hk-dup]")) return;
        var id = idDe(card); if (!id) return;
        acts.insertAdjacentHTML("afterbegin", '<button type="button" class="v-btn" data-hk-dup="' + esc(id) + '" title="Duplicar (mismos datos, otra fecha)"><svg><use href="#i-copy"/></svg></button>');
      });
    });
  }
  safe(function () {
    var o5 = openItemForm;
    openItemForm = function (modId, id) {
      var out = o5.apply(this, arguments);
      if (id && canTouch()) safe(function () {
        var m = modById(modId), f = $id("itemForm"); if (!tieneFecha(m) || !f) return;
        var acts = document.querySelector("#modalCard .modal-actions"); if (!acts || acts.querySelector("[data-hk-dup]")) return;
        var sp = acts.querySelector(".spacer"); var html = '<button type="button" class="btn btn-glass btn-sm" data-hk-dup="' + esc(id) + '">Duplicar</button>';
        if (sp) sp.insertAdjacentHTML("afterend", html); else acts.insertAdjacentHTML("afterbegin", html);
      });
      return out;
    };
  });
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-hk-dup]"); if (!t) return;
    e.preventDefault(); e.stopPropagation(); safe(function () { duplicar(t.getAttribute("data-hk-dup")); });
  }, true);

  // ---- 4. Vehículo: cada cuadro de "Documentos y control" se toca para rellenarlo o editarlo (como en Salud) ----
  var VEH_TILES = { "Kilometraje actual": "Kilometraje", "SOAT": "SOAT", "Revisión técnica": "Revisión técnica", "Revisión anual GLP": "Revisión anual GLP", "Impuesto vehicular": "Impuesto vehicular", "Próximo mantenimiento": "Cambio de aceite" };
  function fichaEditable() {
    safe(function () {
      if (body.dataset.route !== "coche" || !view) return;
      var g = view.querySelector(".hk-ficha-g"); if (!g || g.dataset.hkEd === "1") return;
      var its = itemsOf("coche");
      [].forEach.call(g.querySelectorAll(".hk-vs"), function (t) {
        var k = (t.querySelector("small") || {}).textContent || "", tipo = VEH_TILES[k.trim()]; if (!tipo) return;
        var it = null;
        if (tipo === "Cambio de aceite") it = its.filter(function (i) { return Number(i.data.proximo_km); }).sort(function (a, b) { return Number(b.data.proximo_km) - Number(a.data.proximo_km); })[0];
        else if (tipo !== "Kilometraje") it = its.filter(function (i) { return i.data.tipo === tipo; }).sort(function (a, b) { return String(b.data.vence || b.data.fecha || "").localeCompare(String(a.data.vence || a.data.fecha || "")); })[0];
        t.classList.add("hk-tap"); t.setAttribute("role", "button"); t.tabIndex = 0;
        if (it) t.setAttribute("data-hk-veh-ed", it.id); else t.setAttribute("data-hk-veh", tipo);
        t.insertAdjacentHTML("beforeend", '<u class="hk-tap-u">' + (it ? "Toca para editar" : "Toca para rellenar") + "</u>");
      });
      var acts = view.querySelector(".hk-ficha-acts"); if (acts && !acts.querySelector('[data-hk-veh="Impuesto vehicular"]')) acts.insertAdjacentHTML("beforeend", '<button type="button" data-hk-veh="Impuesto vehicular">+ Impuesto</button><button type="button" data-hk-veh="Seguro">+ Seguro</button>');
      g.dataset.hkEd = "1";
    });
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-hk-veh-ed]"); if (!t) return;
    e.preventDefault(); e.stopPropagation();
    safe(function () { if (!canTouch()) setEditMode(true); openItemForm("coche", t.getAttribute("data-hk-veh-ed")); });
  }, true);

  // ---- 5. Tu foto en el círculo del usuario (se guarda solo en este dispositivo) ----
  var FOTO_KEY = "mdz_avatar";
  function ponerFoto() {
    safe(function () {
      var a = $id("userAvatar"); if (!a) return;
      var f = safe(function () { return localStorage.getItem(FOTO_KEY); }, null);
      if (f && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(f)) { if (!a.classList.contains("hk-foto")) { a.classList.add("hk-foto"); a.style.backgroundImage = 'url("' + f + '")'; } }
      else if (a.classList.contains("hk-foto")) { a.classList.remove("hk-foto"); a.style.backgroundImage = ""; }
      a.title = "Toca para poner tu foto"; a.style.cursor = "pointer";
    });
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("#userAvatar, [data-hk-foto-q]"); if (!a) return;
    e.preventDefault(); e.stopPropagation();
    if (a.hasAttribute("data-hk-foto-q")) { localStorage.removeItem(FOTO_KEY); closeModal(); ponerFoto(); return; }
    var hay = !!localStorage.getItem(FOTO_KEY);
    openModal('<h3>Tu foto</h3><p>Elige una imagen: se recorta en círculo y se guarda solo en este dispositivo (no se sube a internet).</p><div class="hk-foto-prev" style="' + (hay ? 'background-image:url(&quot;' + esc(localStorage.getItem(FOTO_KEY)) + '&quot;)' : "") + '"></div><label class="btn btn-acc btn-sm hk-foto-btn">Elegir foto<input type="file" accept="image/*" id="hkFotoIn" hidden /></label><div class="modal-actions">' + (hay ? '<button type="button" class="btn btn-danger btn-sm" data-hk-foto-q>Quitar foto</button>' : "") + '<span class="spacer"></span><button type="button" class="btn btn-glass btn-sm" data-act="close-modal">Cerrar</button></div>');
  }, true);
  document.addEventListener("change", function (e) {
    if (!e.target || e.target.id !== "hkFotoIn" || !e.target.files || !e.target.files[0]) return;
    var file = e.target.files[0]; if (!/^image\//.test(file.type) || file.size > 15e6) { showToast("Elige una imagen (máx. 15 MB)."); return; }
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      var s = 192, cv = document.createElement("canvas"); cv.width = cv.height = s;
      var k = Math.min(img.width, img.height), cx = cv.getContext("2d");
      cx.drawImage(img, (img.width - k) / 2, (img.height - k) / 2, k, k, 0, 0, s, s); URL.revokeObjectURL(url);
      var data = cv.toDataURL("image/jpeg", 0.85);
      try { localStorage.setItem(FOTO_KEY, data); } catch (x) { showToast("No se pudo guardar la foto."); return; }
      closeModal(); ponerFoto(); showToast("Foto actualizada.");
    };
    img.onerror = function () { URL.revokeObjectURL(url); showToast("No se pudo leer esa imagen."); };
    img.src = url;
  }, true);

  // ---- 6. Telegram más versátil: /nota con una palabra clave al inicio va al módulo correcto ----
  // ej.: "/nota compra Cable HDMI 45"  ·  "/nota recibo Luz 180 20/12"  ·  "/nota tip mac Cmd+Shift+4 = captura"
  //      "/nota pareja regalo Perfume 420" (o el nombre de su perfil)  ·  "/nota app iphone Sileo"  ·  "/nota pendiente Llamar al banco"  ·  "/nota lugar Notaría"
  var desdeTelegram = false;
  safe(function () { if (typeof importInbox !== "function") return; var oi = importInbox; importInbox = function () { desdeTelegram = true; var p = oi.apply(this, arguments); var fin = function () { desdeTelegram = false; }; if (p && p.then) p.then(fin, fin); else fin(); return p; }; });
  var nombrePareja = function () { return safe(function () { return String(perfilPareja().nombre || "").trim().split(/\s+/)[0].toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }, "") || "pareja"; };
  function rutaTelegram(txt) {
    var t = String(txt || "").trim(), m = t.match(/^(\S+)\s+([\s\S]+)$/); if (!m) return null;
    var k = m[1].toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""), r = m[2].trim();
    var monto = function (s) { var x = s.match(/(?:s\/\s*)?(\d+(?:[.,]\d{1,2})?)(?!\S*[\/-]\d)/); return x ? Number(x[1].replace(",", ".")) : undefined; };
    var fecha = function (s) { var x = s.match(/\b(\d{1,2})[\/-](\d{1,2})(?:[\/-](\d{2,4}))?\b/); if (!x) return undefined; var y = x[3] ? (x[3].length === 2 ? "20" + x[3] : x[3]) : String(new Date().getFullYear()); return y + "-" + String(x[2]).padStart(2, "0") + "-" + String(x[1]).padStart(2, "0"); };
    var sinNums = function (s) { return s.replace(/\b\d{1,2}[\/-]\d{1,2}(?:[\/-]\d{2,4})?\b/g, "").replace(/(?:s\/\s*)?\d+(?:[.,]\d{1,2})?/g, "").replace(/\s+/g, " ").trim(); };
    if (/^(compra|comprar|compras)$/.test(k) && tieneMod("compras")) return ["compras", { producto: sinNums(r) || r, precio: monto(r), estado: "Por comprar", cantidad: 1 }];
    if (/^(recibo|recibos)$/.test(k) && tieneMod("recibos")) return ["recibos", { concepto: sinNums(r) || r, monto: monto(r.replace(/\b\d{1,2}[\/-]\d{1,2}(?:[\/-]\d{2,4})?\b/g, "")), vence: fecha(r) || todayISO(), division: "50/50 con mi pareja" }];
    if (/^(tip|tips|atajo)$/.test(k) && tieneMod("supertips")) { var sm = r.match(/^(mac|windows|win|iphone|ipad|linux)\s+/i), sis = sm ? ({ win: "Windows" }[sm[1].toLowerCase()] || sm[1].charAt(0).toUpperCase() + sm[1].slice(1).toLowerCase()) : "Mac"; if (sis === "Iphone") sis = "iPhone"; if (sis === "Ipad") sis = "iPad"; var rr = sm ? r.slice(sm[0].length) : r, pq = rr.split(/\s*(?:=|→|->|:)\s*/); return ["supertips", { atajo: pq[0], que: pq.slice(1).join(" ") || "", sistema: sis, tipo: /\+/.test(pq[0]) ? "Atajo de teclado" : "Truco" }]; }
    if (/^(app|apps)$/.test(k) && tieneMod("appsclave")) { var am = r.match(/^(mac|windows|win|iphone|ipad|todas)\s+/i), pl = am ? ({ win: "Windows", iphone: "iPhone", ipad: "iPad", mac: "Mac", windows: "Windows", todas: "Todas" }[am[1].toLowerCase()]) : "Mac"; return ["appsclave", { app: am ? r.slice(am[0].length) : r, plataforma: pl }]; }
    if ((k === "pareja" || k === nombrePareja()) && tieneMod("pareja")) { var tm = r.match(/^(regalo|gusta|talla|fecha|nota)\s+/i), tp = tm ? { regalo: "Idea de regalo", gusta: "Le gusta", talla: "Talla / medida", fecha: "Fecha especial", nota: "Nota" }[tm[1].toLowerCase()] : "Le gusta", rest = tm ? r.slice(tm[0].length) : r; return ["pareja", { detalle: tp === "Idea de regalo" ? sinNums(rest) || rest : rest, tipo: tp, precio: tp === "Idea de regalo" ? monto(rest) : undefined, fecha: tp === "Fecha especial" ? fecha(rest) : undefined, estado: tp === "Idea de regalo" ? "Pendiente" : undefined }]; }
    if (/^(pendiente|tarea)$/.test(k) && tieneMod("pendientes")) return ["pendientes", { tarea: r, prioridad: "Media", fecha: fecha(r), notas: "Registrada desde Telegram" }];
    if (/^(lugar)$/.test(k) && tieneMod("lugares")) return ["lugares", { lugar: r, notas: "Registrado desde Telegram (sin GPS)" }];
    if (/^(carro|auto)$/.test(k) && tieneMod("autocompra")) { var um = r.match(/^(.*\S)\s+(?:s\/\s*)?(\d{4,}(?:[.,]\d{1,2})?)$/); return ["autocompra", { carro: um ? um[1] : r, pedido: um ? Number(um[2].replace(",", ".")) : undefined, estado: "Revisando", fecha: todayISO() }]; }
    return null;
  }
  safe(function () {
    var os = saveItem;
    saveItem = function (modId, id, data) {
      if (desdeTelegram && modId === "notas" && data && !data.plantilla) {
        var r = safe(function () { return rutaTelegram(data.contenido); }, null);
        if (r) { Object.keys(r[1]).forEach(function (k) { if (r[1][k] === undefined || r[1][k] === "") delete r[1][k]; }); return os.call(this, r[0], id, r[1]); }
      }
      return os.apply(this, arguments);
    };
  });

  // ---- 7. Más colores ----
  safe(function () {
    [{ id: "aqua", nombre: "Aqua", a: "#00e5c3", b: "#03110f", base: "noche" }, { id: "violeta", nombre: "Violeta", a: "#9d6bff", b: "#0b0718", base: "noche" },
     { id: "cobre", nombre: "Cobre", a: "#ff8c5a", b: "#140a06", base: "noche" }, { id: "matrix", nombre: "Matrix", a: "#00ff41", b: "#020a03", base: "noche" },
     { id: "medianoche", nombre: "Medianoche", a: "#6c8cff", b: "#060a1a", base: "noche" }, { id: "sakura", nombre: "Sakura", a: "#ff8fc7", b: "#14060e", base: "noche" },
     { id: "salvia", nombre: "Salvia", a: "#5fae7f", b: "#e5f2ea" }, { id: "arena", nombre: "Arena", a: "#d39b2f", b: "#f6eedd" }, { id: "uva", nombre: "Uva", a: "#7d5cff", b: "#ebe6fd" }
    ].forEach(function (p) { if (!PALETAS.some(function (x) { return x.id === p.id; })) PALETAS.push(p); });
    [].forEach.call(document.querySelectorAll(".hk-pal-grid"), function (g) { g.innerHTML = swatches(); });
    aplicarColor(leerColor());
  });

  function todoV141() { totalCuentas(); botonesDuplicar(); fichaEditable(); ponerFoto(); }
  safe(function () { var r2 = render; render = function () { var o = r2.apply(this, arguments); todoV141(); return o; }; });
  if (view) new MutationObserver(function () { requestAnimationFrame(todoV141); }).observe(view, { childList: true, subtree: true });
  setTimeout(ponerFoto, 500);


  // ================= V142 =================
  // ---- 1. Vistas de lista: En línea (todo en una tira) · Desplegable · Completa (todo abierto). Se recuerda por módulo ----
  var VISTA_KEY = "mdz_vista";
  var leerVistas = function () { return safe(function () { return JSON.parse(localStorage.getItem(VISTA_KEY) || "{}"); }, {}) || {}; };
  var vistaDe = function (mid) { var v = leerVistas()[mid]; return v === "desplegable" || v === "completa" ? v : "linea"; };
  var VISTAS = [["linea", "En línea", "M4 7h16M4 12h16M4 17h16"], ["desplegable", "Desplegable", "M4 6h16M4 12h10M6 18l3 0M14 17l3 3 3-3"], ["completa", "Completa", "M4 4h16v7H4zM4 14h16v6H4z"]];
  function paresDe(card) {
    var out = [];
    [].forEach.call(card.querySelectorAll(":scope > .card-body > .v-row, :scope > .card-body .v-row"), function (r) {
      var v = r.querySelector(".v-val"); if (!v || v.classList.contains("v-secret")) return;
      var k = r.firstElementChild ? r.firstElementChild.textContent.trim() : "";
      var t = v.cloneNode(true), x = t.querySelector(".soon, .late, .rel, span"), extra = x ? x.textContent.trim() : ""; if (x) x.remove();
      [].forEach.call(t.querySelectorAll(".meter, .s-track"), function (e) { e.remove(); });
      var txt = t.textContent.replace(/\s+/g, " ").trim(); if (!txt || out.some(function (o) { return o[0] === k; })) return;
      out.push([k, txt, extra]);
    });
    return out;
  }
  function accionesDe(card) {
    return [].map.call(card.querySelectorAll(":scope > .card-foot [data-act], :scope > .card-foot [data-hk-dup]"), function (b) {
      var c = b.cloneNode(true); c.classList.add("hk-fila-ac"); return c.outerHTML;
    }).join("");
  }
  function aplicarVistas() {
    safe(function () {
      var m = modById(body.dataset.route); if (!m || !view || view.querySelector(".hk-home")) return;
      var modo = vistaDe(m.id);
      view.querySelectorAll(".cards.hk-lista").forEach(function (lista) {
        lista.classList.toggle("hk-v-linea", modo === "linea"); lista.classList.toggle("hk-v-completa", modo === "completa");
        lista.querySelectorAll(":scope > article.card").forEach(function (card) {
          if (card.dataset.hkVst === modo) return; card.dataset.hkVst = modo;
          var head = card.querySelector(".card-head"), res = head && head.querySelector(".hk-fila-res"); if (!res) return;
          if (!res.dataset.hkUno) res.dataset.hkUno = res.innerHTML;
          var viejo = head.querySelector(".hk-fila-acs"); if (viejo) viejo.remove();
          if (modo === "linea") {
            var pares = paresDe(card);
            res.innerHTML = pares.length ? pares.map(function (p) { return '<span class="hk-par"><span class="hk-fila-k">' + esc(p[0]) + '</span><span class="hk-fila-v">' + esc(p[1]) + "</span>" + (p[2] ? '<span class="hk-fila-x">' + esc(p[2]) + "</span>" : "") + "</span>"; }).join("") : res.dataset.hkUno;
            var ac = accionesDe(card); if (ac) head.querySelector(".hk-fila-btn").insertAdjacentHTML("beforebegin", '<span class="hk-fila-acs">' + ac + "</span>");
          } else res.innerHTML = res.dataset.hkUno;
        });
      });
      var bar = view.querySelector(".hk-orden"), ya = view.querySelector(".hk-vistas");
      var html = '<div class="hk-vistas" role="group" aria-label="Vista de la lista"><span>Vista</span>' + VISTAS.map(function (v) { return '<button type="button" data-hk-vista="' + v[0] + '" data-mod="' + esc(m.id) + '" aria-pressed="' + (v[0] === modo) + '"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + v[2] + '"/></svg>' + v[1] + "</button>"; }).join("") + "</div>";
      if (ya && ya.parentElement !== bar && bar) { ya.remove(); ya = null; }
      if (!ya && view.querySelector(".cards.hk-lista")) { if (bar) bar.insertAdjacentHTML("afterbegin", html); else { var l = view.querySelector(".cards.hk-lista"); l.insertAdjacentHTML("beforebegin", html); } }
      else if (ya) [].forEach.call(ya.querySelectorAll("[data-hk-vista]"), function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-hk-vista") === modo)); });
    });
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("button[data-hk-vista]"); if (!t) return;
    e.preventDefault(); e.stopPropagation();
    var v = leerVistas(); v[t.getAttribute("data-mod")] = t.getAttribute("data-hk-vista");
    safe(function () { localStorage.setItem(VISTA_KEY, JSON.stringify(v)); });
    aplicarVistas();
  }, true);

  // ---- 2. Bóveda: copiar usuario y clave de un toque, sin abrir la tarjeta ----
  function copiaRapida() {
    safe(function () {
      if (body.dataset.route !== "vault" || !view) return;
      view.querySelectorAll(".cards article.card").forEach(function (card) {
        var head = card.querySelector(".card-head"); if (!head || head.querySelector(".hk-qc")) return;
        var id = idDe(card), it = S.items.filter(function (i) { return i.id === id; })[0]; if (!it) return;
        var d = it.data, h = "";
        if (d.usuario) h += '<button type="button" class="hk-qc-b" data-act="copy" data-id="' + esc(id) + '" data-key="usuario" title="Copiar usuario"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg><span>Usuario</span></button>';
        if (d.pass) h += '<button type="button" class="hk-qc-b k" data-act="copy" data-id="' + esc(id) + '" data-key="pass" title="Copiar contraseña"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M14 9l2 2"/></svg><span>Clave</span></button>';
        if (!h) return;
        var s = document.createElement("span"); s.className = "hk-qc"; s.innerHTML = h;
        var ref = head.querySelector(".hk-fila-acs") || head.querySelector(".hk-fila-btn"); if (ref) head.insertBefore(s, ref); else head.appendChild(s);
      });
    });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".hk-qc-b"); if (!b) return;
    b.classList.remove("hk-ok"); void b.offsetWidth; b.classList.add("hk-ok");
    setTimeout(function () { b.classList.remove("hk-ok"); }, 1400);
  }, true);

  function todoV142() { aplicarVistas(); copiaRapida(); }
  safe(function () { var r3 = render; render = function () { var o = r3.apply(this, arguments); todoV142(); return o; }; });
  if (view) new MutationObserver(function () { requestAnimationFrame(todoV142); }).observe(view, { childList: true, subtree: true });

  // ================= V143 =================
  // ---- Modo ligero para equipos antiguos: sin video en movimiento, sin desenfoques, sin animaciones ni transiciones ----
  var LITE_KEY = "mdz_lite";
  var liteGuardado = function () { return safe(function () { return localStorage.getItem(LITE_KEY); }, null); };
  var liteAuto = function () {
    var n = navigator, mem = n.deviceMemory || 8, cores = n.hardwareConcurrency || 8;
    return (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) || mem <= 4 && cores <= 4 || cores <= 2 || !!(n.connection && n.connection.saveData);
  };
  function aplicarLite(on) {
    root.classList.toggle("hk-lite", !!on);
    if (body) body.classList.toggle("lite", !!on);
    safe(function () { if (typeof prefs === "object" && prefs) { prefs.perf = on ? "lite" : "full"; if (typeof savePrefs === "function") savePrefs(); } });
    var v = document.querySelector("#hkStage video");
    if (v) safe(function () { if (on) { v.pause(); v.removeAttribute("autoplay"); } else { v.setAttribute("autoplay", ""); var p = v.play(); if (p && p.catch) p.catch(function () {}); } });
    [].forEach.call(document.querySelectorAll("[data-hk-lite]"), function (b) { b.setAttribute("aria-pressed", String((b.getAttribute("data-hk-lite") === "1") === !!on)); });
  }
  var liteOn = function () { var g = liteGuardado(); return g === "1" ? true : g === "0" ? false : liteAuto(); };
  safe(function () {
    var m = document.getElementById("hkMenu"); if (!m || m.querySelector("[data-hk-lite]")) return;
    var acts = m.querySelector(".hk-menu-acts");
    var html = '<h4>Rendimiento</h4><div class="hk-seg hk-seg-lite"><button type="button" data-hk-lite="0">Completo</button><button type="button" data-hk-lite="1">Ligero</button></div>';
    if (acts) acts.insertAdjacentHTML("beforebegin", html); else m.insertAdjacentHTML("beforeend", html);
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-hk-lite]"); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var on = b.getAttribute("data-hk-lite") === "1";
    safe(function () { localStorage.setItem(LITE_KEY, on ? "1" : "0"); });
    aplicarLite(on);
    if (typeof showToast === "function") showToast(on ? "Modo ligero activado en este equipo." : "Efectos completos activados.");
  }, true);
  aplicarLite(liteOn());
  // si nadie eligió y el equipo va lento (menos de ~24 cuadros por segundo), se activa solo y avisa
  safe(function () {
    if (liteGuardado() !== null || root.classList.contains("hk-lite")) return;
    setTimeout(function () {
      if (document.hidden) return;
      var n = 0, t0 = performance.now();
      (function f() { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else if (n / 3 < 24 && !root.classList.contains("hk-lite")) { aplicarLite(true); if (typeof showToast === "function") showToast("Este equipo iba lento: activé el modo ligero. Puedes cambiarlo en el menú MDZ."); } })();
    }, 4000);
  });
  // el video vuelve a moverse si el sistema lo reinicia (p. ej. al volver a la pestaña) en modo ligero: se detiene otra vez
  document.addEventListener("play", function (e) { if (root.classList.contains("hk-lite") && e.target && e.target.closest && e.target.closest("#hkStage")) e.target.pause(); }, true);

  new MutationObserver(alCambiar).observe(body, { attributes: true, attributeFilter: ["class"] });
  alCambiar();
})();
// MDZ_V111: vuelve a medir cuando la página terminó de cargar (algunos navegadores informan mal la altura al inicio)
addEventListener("load", function () { setTimeout(function () { dispatchEvent(new Event("mdz-remedir")); }, 120); });
