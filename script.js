/* ==========================================================
   Distribuciones Cocodrilo · script.js
   Vanilla JS + anime.js 3.2.2 (opcional: la página se ve completa sin él)
   ========================================================== */

// Único lugar donde vive el número de WhatsApp (formato 52 + 10 dígitos).
const WHATSAPP_NUMBER = "529614539418";

(() => {
  "use strict";

  /* ---------- utilidades ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const mqDesk = matchMedia("(min-width: 1024px)");
  const mqPed = matchMedia("(min-width: 1100px)");
  let vw = innerWidth, vh = innerHeight;
  const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const waUrl = (t) => WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(t)}` : "#contacto";

  /* ---------- catálogo (nombres literales del catálogo del cliente) ---------- */
  const CATS = {
    abarrotes: { n: "Abarrotes, sueros y aguas", c: "Abarrotes", dot: "#8BC53F" },
    aceites: { n: "Aceites y lociones", c: "Aceites", dot: "#FFC933" },
    farmacia: { n: "Farmacia general", c: "Farmacia", dot: "#2F6B1E" },
    jarabes: { n: "Jarabes", c: "Jarabes", dot: "#E8A400" },
    panales: { n: "Pañales y cuidado", c: "Pañales", dot: "#5FA8A0" },
    hogar: { n: "Hogar y ferretería", c: "Hogar", dot: "#0E1A0B" },
    medicamentos: { n: "Medicamentos", c: "Medicamento", dot: "#1E7B6B" } // lista completa del Excel del cliente (catalogo.js, carga diferida)
  };
  const RAW = {
    abarrotes: ["ELECTROLIT COCO 625 ML", "ELECTROLIT FRESA 625 ML", "ELECTROLIT MORA AZUL 625ML", "ELECTROLIT UVA 625 ML", "ELECTROLIT 0 AZUCAR 625ML", "GATORADE SURTIDO C/12 1LT", "SPORADE 500ML C/12", "AGUA 1.5 LTS C/15", "AGUA 500ML C/28", "AGUA BONAFONT 500ML C/24", "AGUA MINERAL PEÑAFIEL C/12 600ML", "JUGO ADES 1LT C/6", "JUGO V8 C/6", "JUMEX C/24 SURTIDO 200ML", "BEBIDA ARIZONA SABOR 460 ML", "JABON ZOTE 400", "JABON VIVA 4.5KG", "ARIEL PODER Y CUIDADO 4KG", "HEAD SHOULDERS 650ML", "SAVILE SHAMPOO 700ML", "COLGATE TRIPLE ACCION 75ML", "COMINO BOLSA", "LIBRETAS CUADROS 90 HOJAS", "GLOBO #9 C/100"],
    aceites: ["7 ESPIRITU 120 ML", "ACEITE BEBE 120 ML JALOMA", "ACEITE DE ALMENDRA 55 ML", "ACEITE DE COCO 55 ML", "ACEITE DE OLIVO 120 ML", "ACEITE DE RICINO 55 ML", "ACEITE ROSADO 55 ML", "ACEITE MENNEN 100ML", "ACETONA 60 ML JALOMA", "BALSAMO NEGRO 55 ML", "BRILLANTINA PALMOLIVE 115ML", "LOCION FAISAN 120 ML", "LOCION VERDE 120 ML", "GOICOCHEA CREMA 400 ML"],
    farmacia: ["BEPANTHEN 30G", "BIOMEVIT CAPS C/30", "COMPLEJO B C/30 TAB", "COLAGENO C/30 TAB", "CENTRUM PERFORMANCE C/30 TAB", "CITRATO DE MAGNESIO C/30", "CARBON ACTIVADO GEL 75G", "CICATRICURE GEL 30 ML", "BLOQUEADOR SOLAR CREMA", "PROTECTOR SOLAR (SERRAL) FPS 50+", "GASA ESTERILIZADA 10X10CM C/10", "CINTA ADHESIVA C/1", "PRUEBA DE EMBARAZO C/1", "BAÑO COLOIDE 90G", "ACTINE GEL LIMPIADOR 140G", "PROTECTOR LACTANCIA EVENFLO C/30+6"],
    jarabes: ["ADEVIT 260ML", "ANIMALIN HIERRO 240 ML", "ANIMALIN ADC 30 ML GOTAS", "AFLUSIL 120 ML JARABE", "ADVIL SUSPENSION 100ML", "ANTIFLU DES JR", "ANTIFLU DES PEDIATRICO", "PULMO BRON 240ML", "PULMO CALCIO 240 ML", "PULMO KING 240 ML", "PULMO NIÑO 240 ML", "PULMOVIT 240ML", "PROSEDAL JARABE FCO. 120 ML"],
    panales: ["DIAPRO PAÑAL ADULTO MEDIANO C/10 PZS", "PAÑAL SUAVELASTIC C/40 ETAPA 7", "PAÑAL XG C/30", "PAÑAL MEDIANO ADULTO TIPO ROPA INTERIOR", "PALMOLIVE CLASICO 100G", "PASTILLA AROMATIZANTE BAÑO", "CORTA UÑA GRANDE C/12", "LIGA PARA CABELLO", "HEAD SHOULDERS C/24 SOBRE 10ML", "COLGATE TOTAL 12 50ML C/12", "GEL EGO 200G SURTIDO C/12", "JABON LIQUIDO EQUATE 500ML"],
    hogar: ["FOCO AHORRADOR 10W C/10", "FOCO AKSI SENSOR 9W ILUMINA 60W", "FOCO LED 60 WATS", "LAMPARA EMERGENCIA 12WATS", "LAMPARA TIGRE 2 PILA", "EXTENSION BLANCO IGOTO 6 MTS", "MULTI CONTACTO 6 ENTRADA", "CLAVIJA REFORZADO", "CINTA YUREX C/50", "CINTA TRANSPARENTE C/12", "CUTER GRANDE C/12", "DISCO DE CORTE METAL 4", "FLEXOMETRO 5 MTS", "MANGUERA DE CORRER NIVEL 10MTS", "PEGAMENTO BARRA C/24", "PISTOLA SILICON NORMAL", "LAPICERO TINTA GEL C/10", "PINZA PARA ROPA C/14", "HILO DE TENDER ROPA 10 MTS", "PARAGUAS DOBLE FORRO MEDIANO"]
  };
  const PRODUCTOS = [];
  (() => { // intercalado por categoría para que «Todo» se vea variado
    const cols = Object.keys(RAW).map((cat) => RAW[cat].map((nombre, i) => ({ id: cat + "-" + i, cat, nombre })));
    const max = Math.max(...cols.map((c) => c.length));
    for (let i = 0; i < max; i++) cols.forEach((c) => { if (c[i]) PRODUCTOS.push(c[i]); });
  })();
  const PMAP = Object.fromEntries(PRODUCTOS.map((p) => [p.id, p]));

  /* ---------- WhatsApp: enlaces y modo sin número ---------- */
  if (!WHATSAPP_NUMBER) root.classList.add("no-wa");
  $$("[data-wa]").forEach((a) => {
    if (!WHATSAPP_NUMBER || !a.dataset.wa) return;
    a.href = waUrl(a.dataset.wa); a.target = "_blank"; a.rel = "noopener";
  });

  /* ---------- revelado a prueba de fallos ---------- */
  const pendientes = [];
  let ioReveal = null;
  function inView(el, f = 0.92) { const r = el.getBoundingClientRect(); return r.top < vh * f && r.bottom > 0; }
  function watch(el, cb) {
    if (!el) return;
    const item = { el, cb, done: false };
    const fire = () => { if (item.done) return; item.done = true; cb(el); };
    item.fire = fire;
    pendientes.push(item);
    if ("IntersectionObserver" in window) {
      if (!ioReveal) ioReveal = new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) { const it = pendientes.find((p) => p.el === e.target && !p.done); if (it) it.fire(); ioReveal.unobserve(e.target); }
      }), { threshold: 0.12 });
      ioReveal.observe(el);
    }
  }
  function geoReveal() { pendientes.forEach((p) => { if (!p.done && inView(p.el)) p.fire(); }); }
  $$(".reveal").forEach((el) => watch(el, (e) => e.classList.add("in")));
  watch($("#form"), (e) => e.classList.add("in"));

  /* ---------- visibilidad (para pausar lo pesado) ---------- */
  const vis = { hero: true, car: false, tel: false, bento: false, cintas: true };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { vis[e.target.dataset.v] = e.isIntersecting; }), { rootMargin: "80px" });
    [["#inicio", "hero"], ["#car", "car"], ["#tel", "tel"], [".cintas", "cintas"], ["#bento", "bento"]].forEach(([s, k]) => { const el = $(s); if (el) { el.dataset.v = k; io.observe(el); } });
  } else { Object.keys(vis).forEach((k) => (vis[k] = true)); }

  /* ---------- cargador ---------- */
  function runLoader() {
    const L = $("#loader"), num = $("#lcount"), msg = $("#lmsg"), fill = $("#lfill");
    if (!L) { root.classList.add("ready", "hero-go"); return; }
    const msgs = ["ACOMODANDO ABARROTES", "CONTANDO SUEROS", "REVISANDO JARABES", "CERRANDO CAJA…"];
    let mi = 0, ended = false;
    const timer = setInterval(() => { mi = (mi + 1) % msgs.length; msg.textContent = msgs[mi]; }, 350);
    const paint = (v) => {
      num.textContent = String(Math.round(v)).padStart(3, "0") + " %";
      fill.style.clipPath = "inset(" + (100 - v) + "% 0 0 0)";
    };
    const finish = () => {
      if (ended) return; ended = true; clearInterval(timer);
      paint(100); msg.textContent = "LISTO";
      root.classList.add("ready");
      L.classList.add("out");
      setTimeout(() => root.classList.add("hero-go"), 450);
      setTimeout(() => L.classList.add("gone"), 1200);
    };
    if (reduce) { paint(100); setTimeout(finish, 250); return; }
    const DUR = 1300;
    if (window.anime) {
      const o = { v: 0 };
      window.anime({ targets: o, v: 100, duration: DUR, easing: "easeInOutCubic", update: () => paint(o.v), complete: finish });
    } else {
      const t0 = performance.now();
      const step = (now) => { const p = clamp((now - t0) / DUR); paint((p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2) * 100); if (p < 1) requestAnimationFrame(step); else finish(); };
      requestAnimationFrame(step);
    }
    setTimeout(finish, 2100); // tope de seguridad (< 2.5 s)
  }
  runLoader();

  /* ---------- h1: letras de «un solo pedido» ---------- */
  (() => {
    const hl = $(".hl"); if (!hl) return;
    const txt = hl.textContent; hl.textContent = ""; hl.setAttribute("aria-label", txt);
    let i = 0;
    txt.split(" ").forEach((w, wi, arr) => {
      const pal = document.createElement("span"); pal.className = "pal"; pal.setAttribute("aria-hidden", "true");
      Array.from(w).forEach((c) => { const s = document.createElement("span"); s.className = "ch"; s.style.setProperty("--i", i++); s.textContent = c; pal.appendChild(s); });
      hl.appendChild(pal);
      if (wi < arr.length - 1) hl.appendChild(document.createTextNode(" "));
    });
    if (window.anime && !reduce) root.classList.add("an");
    const go = () => {
      if (window.anime && !reduce) {
        window.anime({ targets: ".hl .ch", translateY: ["60%", "0%"], opacity: [0, 1], rotate: [8, 0], delay: window.anime.stagger(38, { start: 250 }), duration: 900, easing: "easeOutExpo", complete: () => { root.classList.add("an-done"); } });
        setTimeout(() => root.classList.add("an-done"), 4500);
      }
    };
    if (root.classList.contains("hero-go")) go();
    else { const mo = new MutationObserver(() => { if (root.classList.contains("hero-go")) { mo.disconnect(); go(); } }); mo.observe(root, { attributes: true, attributeFilter: ["class"] }); }
  })();

  /* ---------- hero: carriles de etiquetas ---------- */
  (() => {
    const rack = $("#rack"); if (!rack) return;
    const rnd = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = (Math.sin(i * 12.9898 + b.length) * 43758.5453 % 1 + 1) % 1 * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
    const variantes = ["", "", "", "eti--lima", "", "", "eti--ink", "", "eti--yel", ""];
    for (let l = 0; l < 7; l++) {
      const sel = rnd(PRODUCTOS).slice(l * 9, l * 9 + 10);
      let html = "";
      sel.forEach((p, k) => { html += `<span class="eti ${variantes[(k + l * 3) % variantes.length]}" style="--pt:${CATS[p.cat].dot}"><i></i>${p.nombre}</span>`; });
      const c = document.createElement("div"); c.className = "carril";
      const p = document.createElement("div"); p.className = "pista-c";
      p.style.animationDuration = (32 + (l * 4) % 24) + "s"; p.style.animationDelay = (-l * 5) + "s";
      p.innerHTML = html + html;
      c.appendChild(p); rack.appendChild(c);
    }
  })();

  /* ---------- cintas diagonales ---------- */
  const cintas = [];
  (() => {
    const palabras = ["ABARROTES", "SUEROS Y AGUAS", "ACEITES Y LOCIONES", "FARMACIA GENERAL", "JARABES", "PAÑALES", "HOGAR Y FERRETERÍA", "PAPELERÍA"];
    const glifos = ["✚", "■", "●"];
    let h = "";
    for (let r = 0; r < 2; r++) palabras.forEach((p, i) => { h += `<span>${p}</span><i>${glifos[i % 3]}</i>`; });
    $$(".pista").forEach((p) => {
      $$(".grp", p).forEach((g) => (g.innerHTML = h));
      cintas.push({ el: p, dir: +p.dataset.dir, pos: 0, w: 0 });
    });
  })();
  function medirCintas() { cintas.forEach((c) => { c.w = c.el.firstElementChild.offsetWidth || 1; }); }

  /* ---------- partículas del hero ---------- */
  const hero = $("#inicio");
  const cv = $("#particulas");
  const ptr = { x: -999, y: -999, on: false };
  let parts = [], cw = 0, ch = 0, ctx = null, dpr = 1;
  function initParticulas() {
    if (!cv) return;
    ctx = cv.getContext("2d");
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = hero.clientWidth; ch = hero.clientHeight;
    cv.width = cw * dpr; cv.height = ch * dpr;
    const n = vw < 700 ? 14 : 40;
    parts = Array.from({ length: n }, (_, i) => ({
      x: Math.random() * cw, y: Math.random() * ch, t: i % 3, s: 8 + Math.random() * 14,
      vy: -(0.15 + Math.random() * 0.4), vx: (Math.random() - .5) * .2, a: Math.random() * 6.28, va: (Math.random() - .5) * .01,
      c: i % 2 ? "47,107,30" : "139,197,63", o: .12 + Math.random() * .13
    }));
    if (reduce) drawParts(0);
  }
  function drawParts() {
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    parts.forEach((p) => {
      if (!reduce) {
        p.x += p.vx; p.y += p.vy; p.a += p.va;
        const dx = p.x - ptr.x, dy = p.y - ptr.y, d2 = dx * dx + dy * dy;
        if (ptr.on && d2 < 14000) { const d = Math.sqrt(d2) || 1, f = (1 - d / 118) * 2.2; p.x += dx / d * f; p.y += dy / d * f; }
        if (p.y < -30) { p.y = ch + 30; p.x = Math.random() * cw; }
        if (p.x < -30) p.x = cw + 30; if (p.x > cw + 30) p.x = -30;
      }
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a);
      ctx.fillStyle = `rgba(${p.c},${p.o})`; ctx.strokeStyle = ctx.fillStyle;
      const s = p.s;
      if (p.t === 0) { ctx.beginPath(); ctx.moveTo(-s, -s / 2.2); ctx.arc(-s, 0, s / 2.2, -Math.PI / 2, Math.PI / 2, true); ctx.lineTo(s, s / 2.2); ctx.arc(s, 0, s / 2.2, Math.PI / 2, -Math.PI / 2, true); ctx.closePath(); ctx.fill(); }
      else if (p.t === 1) { ctx.lineWidth = s / 3.5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-s / 1.5, 0); ctx.lineTo(s / 1.5, 0); ctx.moveTo(0, -s / 1.5); ctx.lineTo(0, s / 1.5); ctx.stroke(); }
      else ctx.fillRect(-s / 3, -s / 3, s / 1.5, s / 1.5);
      ctx.restore();
    });
  }

  /* ---------- hero: puntero / lissajous ---------- */
  const hs = { mx: .5, my: .4, tx: 0, ty: 0, ttx: 0, tty: 0, usado: false };
  if (hero && fine) {
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      hs.usado = true; hs.mx = x / r.width; hs.my = y / r.height;
      ptr.x = x; ptr.y = y; ptr.on = true;
      hs.ttx = (hs.my - .5) * -8; hs.tty = (hs.mx - .5) * 8;
    });
    hero.addEventListener("pointerleave", () => { ptr.on = false; hs.ttx = 0; hs.tty = 0; });
  }
  function tickHero(t) {
    if (!hero) return;
    if (!hs.usado && !reduce) {
      hs.mx = .5 + .32 * Math.sin(t / 2300); hs.my = .45 + .3 * Math.sin(t / 1700 + 1);
      hs.ttx = (hs.my - .5) * -6; hs.tty = (hs.mx - .5) * 6;
    }
    hs.tx += (hs.ttx - hs.tx) * .06; hs.ty += (hs.tty - hs.ty) * .06;
    hero.style.setProperty("--mx", (hs.mx * 100).toFixed(1) + "%");
    hero.style.setProperty("--my", (hs.my * 100).toFixed(1) + "%");
    hero.style.setProperty("--tx", hs.tx.toFixed(2));
    hero.style.setProperty("--ty", hs.ty.toFixed(2));
  }

  /* ---------- manifiesto: palabras que se encienden ---------- */
  const manif = $("#manifTxt");
  let words = [], marks = [];
  if (manif) {
    (function walk(node) {
      Array.from(node.childNodes).forEach((ch) => {
        if (ch.nodeType === 3) {
          const frag = document.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) frag.appendChild(document.createTextNode(p));
            else { const s = document.createElement("span"); s.className = "w"; s.textContent = p; frag.appendChild(s); words.push(s); }
          });
          ch.replaceWith(frag);
        } else if (ch.nodeType === 1) walk(ch);
      });
    })(manif);
    marks = $$(".mk", manif).map((m) => ({ el: m, ws: $$(".w", m) }));
  }
  function updManif() {
    if (!manif || !words.length) return;
    const sec = manif.closest("section"), r = sec.getBoundingClientRect();
    const p = reduce ? 1 : clamp((vh * .78 - r.top) / (r.height * .78));
    const n = words.length;
    words.forEach((w, i) => w.classList.toggle("on", p * (n + 1) > i + 1));
    marks.forEach((m) => m.el.classList.toggle("on", m.ws.every((w) => w.classList.contains("on"))));
  }

  /* ---------- departamentos: tarjetas apiladas ---------- */
  const deptCards = $$(".dept");
  function updStack() {
    if (reduce) return;
    deptCards.forEach((c, i) => {
      const n = deptCards[i + 1]; if (!n) return;
      const r = c.getBoundingClientRect(), rn = n.getBoundingClientRect(), h = c.offsetHeight;
      const p = clamp((r.top + h - rn.top) / Math.max(1, h - 12));
      c.style.setProperty("--s", (1 - p * .06).toFixed(4));
      c.style.setProperty("--b", (p * .3).toFixed(3));
    });
  }
  function irAPedido(cat, q) {
    setCat(cat || "todo", true); qIn.value = q || ""; filtro.q = q || ""; qClear.hidden = !q; pedirMed(); render();
    const sec = $("#pedido");
    if (sec) sec.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }
  deptCards.forEach((c) => {
    $$("[data-q]", c).forEach((b) => b.addEventListener("click", () => irAPedido("todo", b.dataset.q)));
    const bc = $("[data-cat]", c); if (bc) bc.addEventListener("click", () => irAPedido(bc.dataset.cat, ""));
  });

  /* ---------- carrusel 3D ---------- */
  const car = $("#car"), anillo = $("#anillo");
  let rot = 0, vel = 0, drag = false, lastX = 0;
  if (car && anillo) {
    car.addEventListener("pointerdown", (e) => { drag = true; lastX = e.clientX; vel = 0; try { car.setPointerCapture(e.pointerId); } catch (_) {} });
    car.addEventListener("pointermove", (e) => { if (!drag) return; const dx = e.clientX - lastX; lastX = e.clientX; rot += dx * .35; vel = dx * .35; });
    const up = () => { drag = false; };
    car.addEventListener("pointerup", up); car.addEventListener("pointercancel", up);
  }
  function tickAnillo(dy) {
    if (!anillo || !vis.car || reduce) return;
    if (!drag) { rot += .12 + vel + dy * .1; vel *= .95; }
    anillo.style.setProperty("--rot", rot.toFixed(2) + "deg");
  }
  if (anillo) { anillo.style.setProperty("--rot", "0deg"); }

  /* ---------- marco cinematográfico + ruta ---------- */
  const exp = $("#almacen"), ruta = $("#rutaPath"), camion = $("#camion");
  let rutaLen = 0;
  if (ruta) { try { rutaLen = ruta.getTotalLength(); } catch (_) { rutaLen = 0; } }
  function setRuta(r) {
    if (!ruta || !rutaLen) return;
    ruta.setAttribute("opacity", "0"); // el trazo visible es el clon continuo que se dibuja con el scroll
    let tr = ruta._tr;
    if (!tr) {
      tr = ruta.cloneNode(); tr.removeAttribute("id"); tr.setAttribute("stroke-dasharray", rutaLen + " " + rutaLen); tr.setAttribute("stroke-width", "5"); tr.setAttribute("opacity", ".25");
      ruta.parentNode.insertBefore(tr, ruta.nextSibling); ruta._tr = tr;
    }
    ruta.style.strokeDasharray = "2 12";
    const l = rutaLen * r;
    ruta.setAttribute("stroke-dasharray", "2 12");
    // el punteado lima se muestra solo hasta «l» con una máscara de trazo continuo
    tr.style.strokeDasharray = l + " " + (rutaLen + 10);
    tr.setAttribute("stroke", "#8BC53F"); tr.setAttribute("opacity", ".9");
    const a = ruta.getPointAtLength(l), b = ruta.getPointAtLength(Math.min(rutaLen, l + 2));
    const ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
    camion.setAttribute("transform", `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${ang.toFixed(1)})`);
  }
  function updExp() {
    if (!exp) return;
    if (reduce) { exp.style.setProperty("--e", 1); exp.classList.add("on"); setRuta(1); return; }
    const r = exp.getBoundingClientRect(), total = r.height - vh;
    const p = clamp(-r.top / Math.max(1, total));
    const e = clamp(p / .55);
    exp.style.setProperty("--e", e.toFixed(4));
    exp.classList.toggle("on", p >= .5);
    setRuta(clamp((p - .55) / .45));
  }

  /* ---------- cómo pedir ---------- */
  const pasos = $$(".paso"), pasosBox = $("#pasos"), chatEls = $$("#chat .gl");
  function setChat(k, typing) {
    chatEls.forEach((g) => {
      const n = parseInt(g.dataset.n, 10), isT = /t$/.test(g.dataset.n);
      g.classList.toggle("show", isT ? typing === n : n <= k);
    });
  }
  let stepAct = 0;
  function updComo() {
    if (!pasosBox) return;
    const r = pasosBox.getBoundingClientRect();
    pasosBox.style.setProperty("--lp", clamp((vh * .5 - r.top) / Math.max(1, r.height)).toFixed(3));
    let best = 0, bd = 1e9;
    pasos.forEach((p, i) => { const q = p.getBoundingClientRect(); const d = Math.abs(q.top + q.height / 2 - vh * .5); if (d < bd) { bd = d; best = i; } });
    pasos.forEach((p, i) => p.classList.toggle("act", i === best));
    if (mqDesk.matches && best + 1 !== stepAct) { stepAct = best + 1; setChat(stepAct, 0); }
  }
  let cs = 0;
  const secuencia = [[0, 0], [1, 0], [2, 0], [2, 3], [3, 0], [3, 4], [4, 0], [4, 0], [4, 0]];
  setInterval(() => {
    if (mqDesk.matches || !vis.tel) return;
    const s = secuencia[cs % secuencia.length]; setChat(s[0], s[1]); cs++;
  }, 1200);
  if (!chatEls.length || reduce) { /* sin JS/animación: todo visible por CSS */ }
  setChat(1, 0);

  /* ---------- bento ---------- */
  const bento = $("#bento"), tiles = $$(".tile");
  const mostrarTiles = () => {
    if (window.anime && !reduce) {
      tiles.forEach((t) => (t.style.transition = "none"));
      window.anime({ targets: tiles, translateY: [40, 0], opacity: [0, 1], delay: window.anime.stagger(80), duration: 900, easing: "easeOutExpo",
        complete: () => tiles.forEach((t) => { t.classList.remove("pre"); t.style.opacity = ""; t.style.transform = ""; t.style.transition = ""; }) });
    } else {
      tiles.forEach((t) => t.classList.add("enter"));
      requestAnimationFrame(() => tiles.forEach((t) => t.classList.remove("pre")));
      setTimeout(() => tiles.forEach((t) => t.classList.remove("enter")), 1800);
    }
  };
  if (bento) watch(bento, mostrarTiles);
  else tiles.forEach((t) => t.classList.remove("pre"));
  if (reduce) tiles.forEach((t) => t.classList.remove("pre"));
  // seguro final: si pasados 6 s el bento sigue oculto estando en pantalla, se muestra
  setTimeout(() => { if (bento && inView(bento, 1)) tiles.forEach((t) => { if (t.classList.contains("pre")) { t.classList.remove("pre"); t.style.opacity = ""; t.style.transform = ""; } }); }, 6000);
  if (fine && !reduce) tiles.forEach((t) => {
    t.addEventListener("pointermove", (e) => {
      const r = t.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      t.style.setProperty("--ry", ((px - .5) * 12).toFixed(2) + "deg"); t.style.setProperty("--rx", ((.5 - py) * 12).toFixed(2) + "deg");
      t.style.setProperty("--tmx", (px * 100).toFixed(1) + "%"); t.style.setProperty("--tmy", (py * 100).toFixed(1) + "%");
    });
    t.addEventListener("pointerleave", () => { t.style.setProperty("--rx", "0deg"); t.style.setProperty("--ry", "0deg"); });
  });
  // pila de etiquetas que se reordena
  const pila = $$("#pila span"); let pk = 0;
  const posPila = () => pila.forEach((s, i) => s.style.setProperty("--d", ((i - pk) % pila.length + pila.length) % pila.length));
  posPila();
  if (!reduce) setInterval(() => { if (!vis.bento) return; pk = (pk + 1) % pila.length; posPila(); }, 1700);
  // foco de luz de la sección «por qué»
  const porque = $("#cocodrilo");
  if (porque && fine) porque.addEventListener("pointermove", (e) => {
    const r = porque.getBoundingClientRect();
    porque.style.setProperty("--mx", (e.clientX - r.left) + "px"); porque.style.setProperty("--my", (e.clientY - r.top) + "px");
  });

  /* ---------- FAQ animado ---------- */
  $$("details").forEach((d) => {
    const s = $("summary", d);
    s.addEventListener("click", (e) => {
      if (reduce) return;
      e.preventDefault();
      if (d.open) {
        d.classList.remove("opened");
        const fb = $(".fb", d); let done = false;
        const end = () => { if (done) return; done = true; d.open = false; };
        fb.addEventListener("transitionend", end, { once: true }); setTimeout(end, 600);
      } else {
        d.open = true; requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add("opened")));
      }
    });
    if (d.open) d.classList.add("opened");
  });

  /* ---------- menú móvil ---------- */
  const btnMenu = $("#btnMenu"), menu = $("#menu");
  function toggleMenu(open) {
    root.classList.toggle("menu-open", open);
    btnMenu.setAttribute("aria-expanded", String(open));
    btnMenu.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    menu.setAttribute("aria-hidden", String(!open));
  }
  if (btnMenu) {
    btnMenu.addEventListener("click", () => toggleMenu(!root.classList.contains("menu-open")));
    $$("a", menu).forEach((a) => a.addEventListener("click", () => toggleMenu(false)));
    addEventListener("keydown", (e) => { if (e.key === "Escape") { if (root.classList.contains("menu-open")) toggleMenu(false); closeSheet(); } });
  }

  /* ---------- toast ---------- */
  const toast = $("#toast"); let tt;
  function aviso(t) { toast.textContent = t; toast.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove("show"), 2600); }

  /* =========================================================
     ARMA TU PEDIDO
     ========================================================= */
  const KEY = "cocodrilo-pedido-v1";
  const cart = new Map();
  const PAGE = 60; // tarjetas por tanda: la lista completa trae miles de productos
  const filtro = { cat: "todo", q: "", lim: PAGE };
  const grid = $("#gridProd"), qIn = $("#q"), qClear = $("#qClear"), tabs = $$("#tabs button"), mas = $("#mas");
  const resCount = $("#resCount"), vacio = $("#vacio"), inyPanel = $("#inyPanel"), vacioWa = $("#vacioWa");
  const mp = $("#mp"), mpList = $("#mpList"), mpVacio = $("#mpVacio"), mpSend = $("#mpSend"), mpAyuda = $("#mpAyuda"), notas = $("#notas");
  const sheetBk = $("#sheetBk"), barraPed = $("#barraPed"), chipPed = $("#chipPed");

  try {
    const o = JSON.parse(localStorage.getItem(KEY) || "{}");
    Object.keys(o).forEach((id) => {
      // los medicamentos llevan su nombre en el id («med|NOMBRE|LAB»): se restauran sin esperar a catalogo.js
      if (!PMAP[id] && id.startsWith("med|")) { const a = id.split("|"); PMAP[id] = { id, cat: "medicamentos", nombre: a.slice(1, -1).join("|"), lab: a[a.length - 1] }; }
      if (PMAP[id]) cart.set(id, clamp(parseInt(o[id], 10) || 1, 1, 999));
    });
  } catch (_) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(cart))); } catch (_) {} };

  function setCat(cat, silent) {
    filtro.cat = cat;
    tabs.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cat === cat)));
    const act = tabs.find((b) => b.dataset.cat === cat);
    if (act && !silent) act.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }
  function esc(s) { return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
  /* lista completa de medicamentos (catalogo.js): se descarga solo cuando el visitante se acerca a «Arma tu pedido» */
  const MED = [];
  let TODO = PRODUCTOS, medEstado = 0; // 0 sin pedir · 1 cargando · 2 lista · 3 error
  const medCbs = [];
  function cargarMedicamentos(cb) {
    if (cb && !medCbs.includes(cb)) medCbs.push(cb);
    if (medEstado === 3) medEstado = 0;
    if (medEstado === 2) { medCbs.splice(0).forEach((f) => f()); return; }
    if (medEstado === 1) return;
    medEstado = 1;
    const s = document.createElement("script");
    s.src = "catalogo.js"; s.async = true;
    s.onload = () => {
      const c = window.CATALOGO_MED;
      if (!c || !Array.isArray(c.p)) { medEstado = 3; medCbs.splice(0).forEach((f) => f()); return; }
      c.p.forEach((x) => {
        const p = { id: "med|" + x[0] + "|" + c.labs[x[2]], cat: "medicamentos", nombre: x[0], sus: c.sus[x[1]], lab: c.labs[x[2]] };
        p.h = norm(p.nombre + " " + p.sus + " " + p.lab);
        MED.push(p); PMAP[p.id] = p;
      });
      TODO = PRODUCTOS.concat(MED);
      medEstado = 2; medCbs.splice(0).forEach((f) => f());
    };
    s.onerror = () => { medEstado = 3; s.remove(); medCbs.splice(0).forEach((f) => f()); };
    document.head.appendChild(s);
  }
  function medListo() {
    if (filtro.cat === "medicamentos" || filtro.q.trim()) render("keep"); // cambian los resultados
    else render("pie"); // «Todo» sin búsqueda: las primeras tarjetas son las mismas; solo se actualiza el contador
  }
  function pedirMed() { cargarMedicamentos(medListo); }

  let vista = [];
  const haystack = (p) => p.h || (p.h = norm(p.nombre + " " + CATS[p.cat].n));
  function filtrar() {
    const toks = norm(filtro.q.trim()).split(/\s+/).filter(Boolean);
    const base = filtro.cat === "medicamentos" ? MED : filtro.cat === "todo" ? TODO : PRODUCTOS.filter((p) => p.cat === filtro.cat);
    return toks.length ? base.filter((p) => { const h = haystack(p); return toks.every((t) => h.includes(t)); }) : base;
  }
  const cardHTML = (p, i) => `<article class="prod" data-id="${esc(p.id)}" style="--i:${i};--dot:${CATS[p.cat].dot}">
      <div class="prod__top"><i></i><span class="prod__cat">${CATS[p.cat].c}</span>${p.lab ? `<span class="prod__lab">${esc(p.lab)}</span>` : ""}</div>
      <p class="prod__n">${esc(p.nombre)}${p.sus ? `<span class="prod__s">${esc(p.sus)}</span>` : ""}</p>
      <div class="prod__act"><div class="qty"><button type="button" data-act="menos" aria-label="Menos">−</button><output>1</output><button type="button" data-act="mas" aria-label="Más">+</button></div><button type="button" class="add" data-act="add">Agregar</button></div>
    </article>`;
  function pieLista() {
    const n = vista.length, f = n.toLocaleString("es-MX"), q = filtro.q.trim();
    let t = "";
    if (!n) t = "";
    else if (q) t = f + (n === 1 ? " resultado" : " resultados");
    else if (filtro.cat === "medicamentos") t = f + " productos en la lista completa";
    else if (filtro.cat === "todo" && medEstado === 2) t = f + " productos";
    else t = f + (n === 1 ? " producto en la muestra" : " productos en la muestra");
    resCount.textContent = t;
    const resto = n - grid.children.length;
    mas.hidden = resto <= 0;
    if (resto > 0) mas.textContent = "Mostrar " + Math.min(PAGE, resto).toLocaleString("es-MX") + " más · quedan " + resto.toLocaleString("es-MX");
  }
  function render(modo) { // sin modo: reinicia la lista · "keep": conserva lo ya mostrado · "pie": solo contador y botón
    if (!grid) return;
    if (modo !== "keep" && modo !== "pie") filtro.lim = PAGE;
    inyPanel.hidden = filtro.cat !== "inyecciones";
    mas.hidden = true;
    if (filtro.cat === "inyecciones") { grid.innerHTML = ""; vacio.hidden = true; resCount.textContent = ""; return; }
    if (filtro.cat === "medicamentos" && medEstado !== 2) {
      grid.innerHTML = ""; vacio.hidden = true;
      resCount.textContent = medEstado === 3 ? "No se pudo cargar la lista. Intenta de nuevo o escríbenos por WhatsApp." : "Cargando la lista de medicamentos…";
      return;
    }
    vista = filtrar();
    const lista = vista;
    if (modo !== "pie") grid.innerHTML = lista.slice(0, filtro.lim).map(cardHTML).join("");
    pieLista();
    vacio.hidden = lista.length > 0;
    if (!lista.length && vacioWa) {
      const t = filtro.q.trim();
      const msg = t ? `Hola, ¿tienen ${t}?` : "Hola, quiero consultar un producto";
      vacioWa.dataset.wa = msg;
      if (WHATSAPP_NUMBER) { vacioWa.href = waUrl(msg); vacioWa.target = "_blank"; vacioWa.rel = "noopener"; }
    }
  }
  function counterTarget() {
    const cands = [$("#cntPanel"), $("#cntBar"), chipPed];
    for (const c of cands) { if (!c || c.hidden) continue; const r = c.getBoundingClientRect(); if (r.width > 0 && r.bottom > 0 && r.top < vh) return c; }
    return null;
  }
  function bota(el) { if (!el) return; el.classList.remove("bota"); void el.offsetWidth; el.classList.add("bota"); }
  function volar(desde, qty) {
    const t = counterTarget(); if (!t || reduce || !desde.animate) return;
    const a = desde.getBoundingClientRect(), b = t.getBoundingClientRect();
    const chip = document.createElement("div"); chip.className = "vuelo"; chip.textContent = "+" + qty;
    chip.style.left = a.left + a.width / 2 - 20 + "px"; chip.style.top = a.top + "px";
    document.body.appendChild(chip);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - a.top;
    const an = chip.animate([
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * .45}px,${Math.min(dy, 0) - 110}px) scale(1.15)`, opacity: 1, offset: .5 },
      { transform: `translate(${dx}px,${dy}px) scale(.4)`, opacity: .3 }
    ], { duration: 720, easing: "cubic-bezier(.4,0,.2,1)" });
    an.onfinish = () => { chip.remove(); $$("[data-n]").length && bota($("#cntPanel")); bota($("#cntBar")); bota(chipPed); };
    an.oncancel = () => chip.remove();
  }
  function lineas() { return Array.from(cart, ([id, q]) => `• ${q} × ${PMAP[id].nombre}${PMAP[id].lab ? " (" + PMAP[id].lab + ")" : ""}`); }
  function renderCart() {
    const n = cart.size;
    $$("[data-n]").forEach((e) => (e.textContent = n));
    chipPed.hidden = n === 0;
    mpVacio.hidden = n > 0;
    mpList.innerHTML = Array.from(cart, ([id, q]) => `<li data-id="${id}"><span class="mp__n">${esc(PMAP[id].nombre)}</span><div class="qty"><button type="button" data-act="dec" aria-label="Menos">−</button><output>${q}</output><button type="button" data-act="inc" aria-label="Más">+</button></div><button type="button" class="mp__li-x" data-act="del" aria-label="Quitar">×</button></li>`).join("");
    mpSend.disabled = n === 0;
    mpAyuda.hidden = n > 0 ? true : false;
    const nl = $("#notaLista"), fm = $("#fMsg");
    if (nl) { nl.hidden = n === 0; nl.textContent = n ? `Incluimos tu lista de ${n} ${n === 1 ? "producto" : "productos"}.` : ""; }
    if (fm) fm.required = n === 0;
    save();
  }
  grid && grid.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-act]"); if (!b) return;
    const card = b.closest(".prod"), out = $("output", card);
    let q = parseInt(out.textContent, 10) || 1;
    if (b.dataset.act === "menos") out.textContent = Math.max(1, q - 1);
    else if (b.dataset.act === "mas") out.textContent = Math.min(99, q + 1);
    else {
      const id = card.dataset.id;
      cart.set(id, Math.min(999, (cart.get(id) || 0) + q));
      renderCart(); volar(b, q);
      b.textContent = "✓ En tu lista"; b.classList.add("ok");
      clearTimeout(b._t); b._t = setTimeout(() => { b.textContent = "Agregar"; b.classList.remove("ok"); }, 2200);
      out.textContent = "1";
    }
  });
  mpList && mpList.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-act]"); if (!b) return;
    const id = b.closest("li").dataset.id, q = cart.get(id) || 1;
    if (b.dataset.act === "inc") cart.set(id, Math.min(999, q + 1));
    else if (b.dataset.act === "dec") { if (q > 1) cart.set(id, q - 1); else cart.delete(id); }
    else cart.delete(id);
    renderCart();
  });
  qIn && qIn.addEventListener("input", () => { filtro.q = qIn.value; qClear.hidden = !qIn.value; pedirMed(); render(); });
  qClear && qClear.addEventListener("click", () => { qIn.value = ""; filtro.q = ""; qClear.hidden = true; render(); qIn.focus(); });
  tabs.forEach((b) => b.addEventListener("click", () => { setCat(b.dataset.cat); if (b.dataset.cat === "medicamentos") pedirMed(); render(); }));
  mas && mas.addEventListener("click", () => {
    const desde = grid.children.length; // lo que ya está en pantalla
    filtro.lim = desde + PAGE;
    grid.insertAdjacentHTML("beforeend", vista.slice(desde, filtro.lim).map((p, i) => cardHTML(p, i)).join(""));
    pieLista();
  });
  (() => { // descarga la lista completa un poco antes de que el visitante llegue a «Arma tu pedido»
    const sec = $("#pedido"); if (!sec) return;
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); pedirMed(); } }, { rootMargin: "1200px 0px" });
      io.observe(sec);
    } else addEventListener("load", () => setTimeout(pedirMed, 1500));
  })();
  mpSend && mpSend.addEventListener("click", () => {
    if (!cart.size || !WHATSAPP_NUMBER) return;
    let m = "Hola Distribuciones Cocodrilo 👋 Quiero hacer este pedido:\n" + lineas().join("\n");
    if (notas.value.trim()) m += "\nNotas: " + notas.value.trim();
    m += "\n(Enviado desde la página web)";
    aviso("Abriendo WhatsApp…");
    window.open(waUrl(m), "_blank", "noopener");
  });
  /* hoja inferior */
  function syncSheet() { if (!mp) return; const abierto = mp.classList.contains("open"); mp.inert = !mqPed.matches && !abierto; }
  function openSheet() { mp.classList.add("open"); sheetBk.classList.add("open"); syncSheet(); }
  function closeSheet() { if (!mp) return; mp.classList.remove("open"); sheetBk && sheetBk.classList.remove("open"); syncSheet(); }
  barraPed && barraPed.addEventListener("click", openSheet);
  $("#mpClose") && $("#mpClose").addEventListener("click", closeSheet);
  sheetBk && sheetBk.addEventListener("click", closeSheet);
  chipPed && chipPed.addEventListener("click", (e) => { if (!mqPed.matches) { e.preventDefault(); openSheet(); } });
  (() => {
    const grip = $("#mpGrip"); if (!grip) return;
    let y0 = null;
    grip.addEventListener("pointerdown", (e) => { y0 = e.clientY; try { grip.setPointerCapture(e.pointerId); } catch (_) {} mp.style.transition = "none"; });
    grip.addEventListener("pointermove", (e) => { if (y0 == null) return; const dy = Math.max(0, e.clientY - y0); mp.style.transform = `translateY(${dy}px)`; });
    const fin = (e) => { if (y0 == null) return; const dy = e.clientY - y0; y0 = null; mp.style.transition = ""; mp.style.transform = ""; if (dy > 80) closeSheet(); };
    grip.addEventListener("pointerup", fin); grip.addEventListener("pointercancel", fin);
  })();
  mqPed.addEventListener ? mqPed.addEventListener("change", syncSheet) : null;
  render(); renderCart(); syncSheet();

  /* ---------- formulario de contacto ---------- */
  const form = $("#form");
  if (form) {
    const f = { n: $("#fNombre"), t: $("#fTipo"), m: $("#fMsg") }, e = { n: $("#eNombre"), t: $("#eTipo"), m: $("#eMsg") };
    const chk = (k, ok, msg) => { f[k].setAttribute("aria-invalid", String(!ok)); e[k].textContent = ok ? "" : msg; return ok; };
    const val = () => {
      const a = chk("n", f.n.value.trim().length > 1, "Escribe tu nombre");
      const b = chk("t", !!f.t.value, "Elige el tipo de negocio");
      const c = chk("m", cart.size > 0 || f.m.value.trim().length > 2, "Cuéntanos qué necesitas surtir");
      return a && b && c;
    };
    ["n", "t", "m"].forEach((k) => f[k].addEventListener("input", () => { if (f[k].getAttribute("aria-invalid") === "true") val(); }));
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      if (!val()) { const bad = form.querySelector('[aria-invalid="true"]'); bad && bad.focus(); return; }
      if (!WHATSAPP_NUMBER) { aviso("Pronto habilitaremos el envío por WhatsApp."); return; }
      let m = `Hola Distribuciones Cocodrilo 👋 Soy ${f.n.value.trim()}, tengo un negocio tipo ${f.t.value}.`;
      if (f.m.value.trim()) m += " " + f.m.value.trim();
      if (cart.size) m += "\nMi pedido:\n" + lineas().join("\n");
      m += "\n(Enviado desde la página web)";
      aviso("Abriendo WhatsApp…");
      window.open(waUrl(m), "_blank", "noopener");
    });
  }

  /* ---------- botón flotante ---------- */
  const fabTip = $("#fabTip");
  setTimeout(() => { fabTip && fabTip.classList.add("show"); setTimeout(() => fabTip && fabTip.classList.remove("show"), 5000); }, 6000);

  /* ---------- botones magnéticos y cursor ---------- */
  if (fine && !reduce) {
    $$(".btn").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.setProperty("--bx", clamp((e.clientX - r.left - r.width / 2) / r.width * 16, -8, 8).toFixed(1) + "px");
        b.style.setProperty("--by", clamp((e.clientY - r.top - r.height / 2) / r.height * 16, -8, 8).toFixed(1) + "px");
      });
      b.addEventListener("pointerleave", () => { b.style.setProperty("--bx", "0px"); b.style.setProperty("--by", "0px"); });
    });
    const cur = $("#cursor");
    if (cur) {
      addEventListener("pointermove", (e) => { cur.classList.add("on"); cur.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`; }, { passive: true });
      document.addEventListener("pointerover", (e) => { cur.classList.toggle("grow", !!e.target.closest("a,button,.dept,.tile,.prod,summary,.car")); });
      document.addEventListener("mouseleave", () => cur.classList.remove("on"));
    }
  }

  /* =========================================================
     BUCLE ÚNICO (rAF): scroll → variables CSS + animaciones continuas
     ========================================================= */
  const hdr = $("#hdr"), barra = $("#barra"), fab = $("#fab"), footPal = $("#footPal"), monoG = $("#monoG");
  const navLinks = $$(".hdr__nav a"), secciones = navLinks.map((a) => $(a.getAttribute("href")));
  const contacto = $("#contacto"), pedidoSec = $("#pedido");
  let sy = -1, lastSy = -2, sVel = 0, dirty = true, heroH = vh;

  function onScrollTick() {
    const max = Math.max(1, root.scrollHeight - vh);
    barra.style.setProperty("--prog", clamp(sy / max).toFixed(4));
    hdr.classList.toggle("solido", sy > 40);
    if (hero) hero.style.setProperty("--hp", clamp(sy / (heroH * .9)).toFixed(3));
    updManif(); updStack(); updExp(); updComo();
    // pie
    if (footPal) { const r = footPal.getBoundingClientRect(); footPal.style.setProperty("--f", reduce ? 1 : clamp((vh * .95 - r.top) / (vh * .5)).toFixed(3)); }
    // monograma del contacto
    if (monoG && contacto) { const r = contacto.getBoundingClientRect(); monoG.style.setProperty("--mp", (reduce ? 0 : (r.top + r.height / 2 - vh / 2) * -.12).toFixed(1)); }
    // flotante y barra del pedido
    if (contacto && fab) { const r = contacto.getBoundingClientRect(); fab.classList.toggle("bajo", r.top < vh * .55 && r.bottom > vh * .3); }
    if (pedidoSec && barraPed) { const r = pedidoSec.getBoundingClientRect(); barraPed.classList.toggle("vis", r.top < vh * .6 && r.bottom > vh * .35 && !mp.classList.contains("open")); }
    // scrollspy
    let act = -1;
    secciones.forEach((s, i) => { if (!s) return; const r = s.getBoundingClientRect(); if (r.top <= vh * .35 && r.bottom > vh * .35) act = i; });
    navLinks.forEach((a, i) => a.classList.toggle("activo", i === act));
    geoReveal();
  }

  function loop(t) {
    requestAnimationFrame(loop);
    if (document.hidden) return;
    sy = window.scrollY || window.pageYOffset;
    const dy = lastSy < 0 ? 0 : sy - lastSy;
    sVel = sVel * .88 + dy * .12;
    if (sy !== lastSy || dirty) { onScrollTick(); lastSy = sy; dirty = false; }
    if (!reduce) {
      if (vis.hero) { tickHero(t); drawParts(); }
      if (vis.cintas) {
        const boost = Math.min(Math.abs(sVel) * .5, 16);
        cintas.forEach((c) => {
          c.pos = (c.pos + (.7 + boost)) % (c.w || 1);
          c.el.style.transform = `translate3d(${c.dir > 0 ? -c.pos : c.pos - c.w}px,0,0)`;
        });
      }
      tickAnillo(dy);
    } else if (!tickHero.hecho) { tickHero(0); tickHero.hecho = true; }
  }

  function medir() {
    vw = innerWidth; vh = innerHeight; heroH = hero ? hero.offsetHeight : vh;
    medirCintas(); initParticulas(); dirty = true; syncSheet();
  }
  let rz;
  addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(medir, 150); dirty = true; }, { passive: true });
  addEventListener("scroll", () => { /* el bucle detecta el cambio; esto asegura un tick si el rAF estaba en pausa */ dirty = true; }, { passive: true });
  addEventListener("load", () => { medir(); setTimeout(() => { geoReveal(); onScrollTick(); }, 2000); });
  document.addEventListener("visibilitychange", () => { dirty = true; });

  medir();
  if (reduce) { words.forEach((w) => w.classList.add("on")); marks.forEach((m) => m.el.classList.add("on")); }
  requestAnimationFrame(loop);
  setTimeout(geoReveal, 2000);
  /* Respaldo final: si a los 5 s nadie ha hecho scroll (captura completa, lector sin scroll,
     observadores que no disparan), se muestra todo el contenido para que nunca haya huecos en blanco. */
  setTimeout(() => {
    pendientes.forEach((p) => { if (!p.done) p.fire(); });
    $$(".expande .rv").forEach((el) => { el.style.opacity = "1"; el.style.transform = "none"; });
    $$(".tile.pre").forEach((t) => { t.classList.remove("pre"); t.style.opacity = ""; t.style.transform = ""; });
    $$(".ch").forEach((el) => { el.style.opacity = "1"; el.style.transform = "none"; });
    $$(".gl").forEach((g) => g.classList.add("show"));
  }, 4000);
})();
