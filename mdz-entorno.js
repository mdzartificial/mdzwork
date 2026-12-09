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
  var PALABRA_CORTA = "MDZ";     // letras en celular y tablet (4 columnas)
  var KEY = "mdz_hk_color";
  var PALETAS = [
    { id: "menta",   nombre: "Menta",   a: "#5eff88", b: "#daf4eb" },
    { id: "cian",    nombre: "Cian",    a: "#4fe8ff", b: "#def3f6" },
    { id: "lavanda", nombre: "Lavanda", a: "#b9a0ff", b: "#ece8fb" },
    { id: "rosa",    nombre: "Rosa",    a: "#ff7eb6", b: "#fbe8f0" },
    { id: "ambar",   nombre: "Ámbar",   a: "#ffc35a", b: "#fbf2df" },
    { id: "noche",   nombre: "Noche",   a: "#5eff88", b: "#0b1b1e" }
  ];
  var root = document.documentElement, body = document.body;
  var $id = function (x) { return document.getElementById(x); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  function safe(fn, fb) { try { return fn(); } catch (e) { console.warn("MDZ entorno:", e); return fb; } }

  // ---------------- MEDIDAS DE LA MATRIZ ----------------
  function ancho() { return root.clientWidth || innerWidth; }
  function cols() { return ancho() >= 1200 ? 7 : 4; }
  function medidas() {
    var C = cols(), w = ancho() / C, h = C === 7 ? w * 0.9 : w;
    root.style.setProperty("--hk-cols", C);
    root.style.setProperty("--hk-w", w + "px");
    root.style.setProperty("--hk-h", h + "px");
    // la persona ocupa 5 filas en escritorio (0 a 4) y 4 en el teléfono (1 a 4): se ve completa con hombros
    root.style.setProperty("--hk-vtop", (C === 7 ? 0 : h) + "px");
    root.style.setProperty("--hk-vh", (C === 7 ? 5 * h : 4 * h) + "px");
    return { C: C, w: w, h: h };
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
    if (!PALETAS.some(function (p) { return p.id === id; })) id = "menta";
    root.setAttribute("data-hk", id);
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
    var m = medidas(), C = m.C, R = Math.ceil(innerHeight / m.h) + 1;
    var word = C === 7 ? PALABRA : PALABRA_CORTA, html = "";
    var codigo = '<div class="hk-c hk-code"><em>def acceso_seguro()</em><pre>for(cada_ingreso) {\n  verificar\n    .usuario()\n    .contrasena()\n    .codigo_2fa()\n  descifrar\n    .boveda()\n}\nwe_are {\n  .mdzcorp()\n}</pre></div>';
    for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
      if (r === 0 && c === 0) html += '<div class="hk-c hk-hi"' + (C === 7 ? "" : ' style="grid-column:span 4"') + '><span>Hola,<br>soy MDZ.</span><span>Tu bóveda<br>personal</span></div>';
      else if (r === 0 && C !== 7) continue;
      else if (C === 7 && r === 3 && c === 1) html += codigo;
      else if (r === (C === 7 ? 2 : 3) && word.charAt(c)) html += '<div class="hk-c"><span class="hk-l">' + word.charAt(c) + "</span></div>";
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
  // la persona gira hacia ambos lados: cada vuelta del video se refleja, con un pequeño "glitch"
  var ultimoT = 0, espejo = false;
  video.addEventListener("timeupdate", function () {
    var t = video.currentTime;
    if (t + 0.2 < ultimoT && !quieto.matches) {
      espejo = !espejo;
      stage.classList.add("hk-glitch");
      setTimeout(function () { stage.classList.toggle("hk-espejo", espejo); }, 90);
      setTimeout(function () { stage.classList.remove("hk-glitch"); }, 380);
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
      cards.push(html.replace("__AREA__", area(r, c, rs, cs)));
    }
    function conArea(el, extra) { el.classList.add("hk-card"); if (extra) extra.split(" ").forEach(function (k) { el.classList.add(k); }); el.style.gridArea = "__AREA__"; return el.outerHTML.replace(/__AREA__/, "__AREA__"); }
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
      for (var c = 0; c < 7; c++) letras.push([2, c, PALABRA.charAt(c)]);
      ponerSi(W.gastos, 4, 0);
      ponerSi(W.codigo, 3, 1);
      if (rapido) poner(conArea(rapido, "hk-panel hk-quick"), 5, 0, 1, 2);
      var slots = [[3, 0], [3, 6], [3, 5], [4, 1], [4, 6], [4, 5], [5, 5], [5, 6], [6, 0], [6, 1], [6, 5], [6, 6]];
      kpiHTML.forEach(function (h) { var s = slots.filter(function (p) { return libre(p[0], p[1]); })[0]; if (s) poner(h, s[0], s[1]); });
      maxR = Math.max(maxR, 4);
    } else {
      // teléfono: saludo arriba, la persona en las filas 1 a 4, datos debajo
      poner(saludoHTML, 0, 0, 1, 4);
      for (var i = 0; i < 3; i++) letras.push([3, i, PALABRA_CORTA.charAt(i)]);
      poner(W.marca, 3, 3);
      var r = 5;
      poner(buscarHTML, r, 0, 1, 4); r++;
      if (W.balance || W.vault) { ponerSi(W.balance, r, 0, 1, 2); ponerSi(W.vault, r, W.balance ? 2 : 0, 1, 2); r++; }
      if (W.cal || W.prox) { ponerSi(W.cal, r, 0, 2, 2); ponerSi(W.prox, r, W.cal ? 2 : 0, 2, 2); r += 2; }
      var g = (W.pend ? [W.pend] : []).concat(kpiHTML), cpos = 0;
      while (g.length) { var ancho = (g.length === 1 && cpos === 0) ? 4 : 2; poner(g.shift(), r, cpos, 1, ancho); cpos += ancho; if (cpos >= 4) { cpos = 0; r++; } }
      if (cpos) r++;
      if (W.gastos || W.codigo) { ponerSi(W.gastos, r, 0, 2, 2); ponerSi(W.codigo, r, W.gastos ? 2 : 0, 2, 2); r += 2; }
      if (rapido) { poner(conArea(rapido, "hk-panel hk-quick"), r, 0, 2, 4); r += 2; }
      maxR = Math.max(maxR, 4);
    }
    var R = maxR + 2, celdas = "";
    letras.forEach(function (l) { ocupado[l[0] + "," + l[1]] = "L" + l[2]; });
    for (var y = 0; y < R; y++) for (var x = 0; x < C; x++) {
      var o = ocupado[y + "," + x];
      if (o === true) continue;
      var a = area(y, x, 1, 1);
      celdas += typeof o === "string" ? '<div class="hk-c" style="grid-area:' + a + '"><span class="hk-l">' + esc(o.slice(1)) + "</span></div>" : '<div class="hk-c" style="grid-area:' + a + '"></div>';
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
  }
  // ---------------- VEHÍCULO: TARJETA DE ABASTECIMIENTO ----------------
  var ICONO_GRIFO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16"/><path d="M3 21h13"/><path d="M7 7h5v4H7z"/><path d="M15 10h1.5a1.5 1.5 0 0 1 1.5 1.5V16a1.5 1.5 0 0 0 3 0V8.5L18 6"/></svg>';
  function vehiculoCard() {
    return safe(function () {
      var m = modById("coche"); if (!m) return "";
      var items = itemsOf("coche"), pend = items.filter(function (i) { return !isDone(m, i); });
      var deuda = pend.reduce(function (a, i) { return a + (Number(i.data.monto) || 0); }, 0);
      var pc = items.length ? Math.round((items.length - pend.length) / items.length * 100) : 100;
      var f = safe(function () { return tieneMod("combustible") ? fuelStats() : null; }, null);
      var hoy = new Date(); hoy.setHours(0, 0, 0, 0);
      var prox = pend.map(function (i) { var d = i.data.vence ? new Date(i.data.vence + "T00:00") : null; return { i: i, d: d }; })
        .filter(function (x) { return x.d && !isNaN(x.d); }).sort(function (a, b) { return a.d - b.d; })[0];
      var kmAviso = null;
      if (f && f.lastKm) items.forEach(function (i) { var pk = Number(i.data.proximo_km) || 0; if (pk > f.lastKm && (!kmAviso || pk - f.lastKm < kmAviso.n)) kmAviso = { n: pk - f.lastKm, t: titleOf(m, i) }; });
      function dias(d) { var n = Math.round((d - hoy) / 864e5); return n < 0 ? "vencido hace " + (-n) + " d" : n === 0 ? "hoy" : "en " + n + " días"; }
      var ult = f && f.last ? f.last : null, ultD = ult && ult.fecha ? new Date(ult.fecha + "T00:00") : null;
      var hace = ultD ? Math.max(0, Math.round((hoy - ultD) / 864e5)) : null;
      var stat = function (k, v, s) { return '<div class="hk-vs"><small>' + esc(k) + '</small><b>' + v + '</b>' + (s ? '<span>' + esc(s) + '</span>' : "") + '</div>'; };
      return '<section class="hk-veh" aria-label="Abastecimiento y estado del vehículo">' +
        '<header><span class="hk-veh-ico">' + ICONO_GRIFO + '</span><div><small>Abastecimiento</small><strong>Estado del vehículo</strong></div><em>' + (pend.length ? pend.length + " por atender" : "Al día") + '</em></header>' +
        '<div class="hk-veh-in">' +
          '<div class="hk-tanque" style="--p:' + pc + '"><i></i><span><b>' + pc + '%</b><small>al día</small></span></div>' +
          '<div class="hk-veh-g">' +
            stat("Por pagar", esc(dinero(deuda)), pend.length + " pendiente(s)") +
            stat("Próximo vencimiento", prox ? esc(dias(prox.d)) : "—", prox ? titleOf(m, prox.i) : "Sin fechas") +
            stat("Último abastecimiento", ult ? esc(dinero(ult.imp)) : "—", ult ? (ult.gal ? ult.gal + " gal · " : "") + (hace === null ? "" : hace === 0 ? "hoy" : "hace " + hace + " días") : "Registra tus cargas en Combustible") +
            stat("Rendimiento", f && f.kmgal ? esc(f.kmgal.toFixed(1)) + " <i>km/gal</i>" : "—", kmAviso ? kmAviso.t + " en " + kmAviso.n.toLocaleString("es-PE") + " km" : (f && f.monthImp ? "Este mes " + dinero(f.monthImp) : "")) +
          '</div></div></section>';
    }, "");
  }
  function ponerVehiculo() {
    safe(function () {
      if (body.dataset.route !== "coche" || S.query) return;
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
    '<div class="hk-menu-head"><span class="hk-logo"></span><b>MDZ</b><small>Sanctuary</small></div>' +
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
  }
  if (dock) new MutationObserver(prepararBarra).observe(dock, { childList: true });
  prepararBarra();

  // ---------------- 6. AJUSTES › APARIENCIA ----------------
  function ponerEnAjustes() {
    if (!view || view.querySelector(".hk-set")) return;
    var est = view.querySelector("[data-th10]"); if (!est) return;
    var fila = est.closest(".set-row") || est.parentElement; if (!fila) return;
    fila.insertAdjacentHTML("afterend", '<div class="set-row hk-set" style="display:block"><div class="t"><b>Color</b><small>También lo cambias tocando “MDZ” en la barra de abajo.</small></div><div class="hk-pal-grid">' + swatches() + "</div></div>");
    aplicarColor(root.getAttribute("data-hk"));
  }

  // ---------------- 7. CAMBIOS DE TAMAÑO ----------------
  var C0 = cols(), W0 = innerWidth, H0 = innerHeight;
  addEventListener("resize", function () {
    medidas();
    if (innerWidth !== W0) cerrarMenu();
    var C1 = cols();
    if (C1 !== C0 || innerWidth !== W0 || Math.abs(innerHeight - H0) > 120) { construirFondo(); W0 = innerWidth; H0 = innerHeight; }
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
    if (ahora === dentro) return; dentro = ahora; cerrarMenu(); marcar(); aplicarEstilo();
    if (ahora) safe(function () { if (typeof Spider !== "undefined") Spider.setMode("app"); });
  }
  new MutationObserver(alCambiar).observe(body, { attributes: true, attributeFilter: ["class"] });
  alCambiar();
})();
