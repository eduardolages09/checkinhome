/* site-fabrica · composição «anel» (CheckinHome): topo, entradas, anel que gira com o scroll, números, procura com calendário,
   catálogo com mapa que se aproxima de cada zona, cartões com fotos, álbum por divisão + visor, simulador de rendimento, formulários. */
(function () {
  "use strict";
  var D = document, R = D.documentElement;
  R.classList.add("js");
  var $ = function (s, c) { return (c || D).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || D).querySelectorAll(s)); };
  var reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  var MES3 = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  var eur = function (v) { return Math.round(v).toLocaleString("pt-PT").replace(/ | /g, " ") + " €"; };

  /* ---------- topo ---------- */
  var topo = $(".topo"), hero = $(".hero");
  function topoSolido() {
    if (!topo) return;
    var lim = hero ? hero.offsetHeight - 90 : 10;
    topo.classList.toggle("solido", window.scrollY > lim);
  }
  var gav = $(".gaveta");
  $$("[data-abre-gaveta]").forEach(function (b) { b.addEventListener("click", function () { gav.classList.add("aberta"); }); });
  $$("[data-fecha-gaveta]").forEach(function (b) { b.addEventListener("click", function () { gav.classList.remove("aberta"); }); });

  /* ---------- entradas ---------- */
  if ("IntersectionObserver" in window && !reduz) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("vis"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    $$(".ap, .ap-foto").forEach(function (el) { io.observe(el); });
  } else $$(".ap, .ap-foto").forEach(function (el) { el.classList.add("vis"); });

  /* ---------- números que contam ---------- */
  function conta(el) {
    var alvo = +el.dataset.n, t0 = null, dur = 1600;
    function passo(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), v = Math.round(alvo * (1 - Math.pow(1 - p, 3)));
      el.textContent = v.toLocaleString("pt-PT").replace(/ | /g, " ");
      if (p < 1) requestAnimationFrame(passo);
    }
    requestAnimationFrame(passo);
  }
  if ("IntersectionObserver" in window && !reduz) {
    var ioN = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { conta(e.target); ioN.unobserve(e.target); } });
    }, { threshold: .6 });
    $$(".conta").forEach(function (el) { el.textContent = "0"; ioN.observe(el); });
  }

  /* ---------- o anel gira com o scroll (cada camada à sua velocidade) ---------- */
  var aneis = $$("[data-gira]").map(function (svg) { return { svg: svg, gs: $$("g", svg), f: +svg.dataset.gira || 1 }; });
  var heroFoto = $(".hero-foto");
  function emScroll() {
    topoSolido();
    var y = window.scrollY, vh = window.innerHeight;
    if (!reduz) {
      aneis.forEach(function (a) {
        var r = a.svg.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        var p = (r.top + r.height / 2 - vh / 2) / vh;   // -1 … 1 à volta do centro do ecrã
        a.gs.forEach(function (g, i) { g.style.transform = "rotate(" + (p * a.f * (i % 2 ? -1 : 1) * (i * 2.6)).toFixed(2) + "deg)"; });
      });
      if (heroFoto && y < vh * 1.2) heroFoto.style.transform = "translate3d(0," + (y * .22).toFixed(1) + "px,0)";
    }
    var barra = $(".barra-tm"), rod = $(".rodape");
    if (barra && rod) barra.classList.toggle("fora", rod.getBoundingClientRect().top < vh || (hero && hero.getBoundingClientRect().bottom > vh * .35));
  }
  window.addEventListener("scroll", emScroll, { passive: true });
  window.addEventListener("resize", emScroll);
  emScroll();

  /* ---------- procura: zona, datas, pessoas ---------- */
  function hoje() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function deIso(s) { if (!s) return null; var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function curta(d) { return d ? d.getDate() + " " + MES3[d.getMonth()] : ""; }
  var P = new URLSearchParams(location.search);

  $$(".procura").forEach(function (f) {
    var ent = deIso(P.get("ent")), sai = deIso(P.get("sai")), pessoas = +(P.get("p") || f.dataset.pessoas || 2);
    var vEnt = $("[data-v=ent]", f), vSai = $("[data-v=sai]", f), vP = $("[data-v=p]", f), cal = $(".cal", f), sel = $("select", f);
    var max = +(f.dataset.max || 16), base = hoje(), mes0 = new Date(base.getFullYear(), base.getMonth(), 1), aMarcar = "ent";
    if (sel && P.get("zona")) sel.value = P.get("zona");
    if (f.closest(".hero, .cat-cab") === null && f.closest(".reserva") === null) cal.classList.add("baixo");
    if (f.closest(".cat-cab") || f.closest(".reserva")) cal.classList.add("baixo");
    function mostra() {
      vEnt.textContent = ent ? curta(ent) : "Escolher"; vEnt.classList.toggle("vazio", !ent);
      vSai.textContent = sai ? curta(sai) : "Escolher"; vSai.classList.toggle("vazio", !sai);
      vP.textContent = pessoas + (pessoas === 1 ? " pessoa" : " pessoas");
      f.dataset.ent = ent ? iso(ent) : ""; f.dataset.sai = sai ? iso(sai) : ""; f.dataset.p = pessoas;
      f.dispatchEvent(new CustomEvent("muda", { bubbles: true }));
    }
    function desenha() {
      var h = '<div class="cal-nav"><button type="button" data-m="-1" aria-label="Mês anterior">‹</button><button type="button" data-m="1" aria-label="Mês seguinte">›</button></div><div class="cal-meses">';
      for (var k = 0; k < 2; k++) {
        var m = new Date(mes0.getFullYear(), mes0.getMonth() + k, 1), dias = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(), pad = (m.getDay() + 6) % 7;
        h += '<div class="cal-mes"><h4>' + MESES[m.getMonth()] + " " + m.getFullYear() + '</h4><div class="cal-dias">';
        ["S", "T", "Q", "Q", "S", "S", "D"].forEach(function (s) { h += '<span class="sem">' + s + "</span>"; });
        for (var i = 0; i < pad; i++) h += "<span></span>";
        for (var d = 1; d <= dias; d++) {
          var dt = new Date(m.getFullYear(), m.getMonth(), d), c = "";
          if (ent && +dt === +ent) c = "ini"; else if (sai && +dt === +sai) c = "fim"; else if (ent && sai && dt > ent && dt < sai) c = "entre";
          h += '<button type="button" class="' + c + '" data-d="' + iso(dt) + '"' + (dt < base ? " disabled" : "") + ">" + d + "</button>";
        }
        h += "</div></div>";
      }
      h += '</div><div class="cal-pe"><span>' + (aMarcar === "ent" ? "Escolha o dia de chegada" : "Escolha o dia de saída") + '</span><button type="button" data-limpa>Limpar datas</button></div>';
      cal.innerHTML = h;
    }
    function abre(qual) { aMarcar = qual; desenha(); cal.classList.add("aberto"); $$(".campo", f).forEach(function (c) { c.classList.toggle("ativo", c.dataset.c === qual); }); }
    function fecha() { cal.classList.remove("aberto"); $$(".campo", f).forEach(function (c) { c.classList.remove("ativo"); }); }
    $$("[data-c=ent], [data-c=sai]", f).forEach(function (c) {
      c.addEventListener("click", function (e) { e.stopPropagation(); if (cal.classList.contains("aberto") && aMarcar === c.dataset.c) fecha(); else abre(c.dataset.c); });
    });
    cal.addEventListener("click", function (e) {
      e.stopPropagation();
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.m) { mes0 = new Date(mes0.getFullYear(), mes0.getMonth() + +b.dataset.m, 1); if (mes0 < new Date(base.getFullYear(), base.getMonth(), 1)) mes0 = new Date(base.getFullYear(), base.getMonth(), 1); desenha(); return; }
      if (b.hasAttribute("data-limpa")) { ent = sai = null; aMarcar = "ent"; desenha(); mostra(); return; }
      var d = deIso(b.dataset.d);
      if (aMarcar === "ent" || !ent || d <= ent) { ent = d; sai = null; aMarcar = "sai"; desenha(); mostra(); }
      else { sai = d; mostra(); fecha(); }
    });
    D.addEventListener("click", function (e) { if (!f.contains(e.target)) fecha(); });
    D.addEventListener("keydown", function (e) { if (e.key === "Escape") fecha(); });
    $$("[data-p]", f).forEach(function (b) {
      if (b.tagName !== "BUTTON") return;
      b.addEventListener("click", function () { pessoas = Math.max(1, Math.min(max, pessoas + +b.dataset.p)); mostra(); });
    });
    if (sel) sel.addEventListener("change", mostra);
    // página de uma casa: vai direto à página de reserva do motor (AvaiBook) com as datas; sem datas, abre o calendário
    f.reserva = function () {
      if (!ent || !sai) { f.scrollIntoView({ block: "center", behavior: "smooth" }); abre(ent ? "sai" : "ent"); return; }
      window.open(f.dataset.destino + "&f_ini=" + iso(ent) + "&f_fin=" + iso(sai) + "&adults=" + pessoas, "_blank", "noopener");
    };
    f.addEventListener("submit", function (e) {
      if (f.dataset.destino) { e.preventDefault(); f.reserva(); return; }
      if (f.dataset.local === "1") { e.preventDefault(); mostra(); return; }
    });
    mostra();
  });

  $$("[data-reserva]").forEach(function (a) {   // «Ver disponibilidade» (coluna e barra do telemóvel) passam pela barra de datas
    a.addEventListener("click", function (e) { var f = $(".reserva .procura"); if (!f || !f.reserva) return; e.preventDefault(); e.stopPropagation(); f.reserva(); });
  });

  /* ---------- cartões com várias fotos ---------- */
  $$(".cartao-fotos[data-n]").forEach(function (c) {
    var n = +c.dataset.n, i = 0, fita = $(".fita", c), pts = $$(".pontinhos i", c);
    function vai(k) { i = (k + n) % n; fita.style.transform = "translateX(" + (-100 * i) + "%)"; pts.forEach(function (p, j) { p.classList.toggle("on", j === i); }); }
    $$(".seta-c", c).forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); vai(i + (b.classList.contains("seg") ? 1 : -1)); }); });
    var x0 = null;
    c.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    c.addEventListener("touchend", function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) vai(i + (dx < 0 ? 1 : -1)); x0 = null; });
  });

  /* ---------- mapa: aproximar de um conjunto de pinos ----------
     O plano tem sempre a proporção do desenho (1600×763) e cobre a moldura; a vista mede-se em px.
     Com mais aproximação aparecem mais nomes (.v2 a partir de 1,5×, .v3 a partir de 2,6×). */
  function Mapa(el) {
    this.el = el; this.plano = $(".mapa-plano", el); this.pinos = $$(".pino", el);
    var svg = $("svg", el), vb = svg ? svg.viewBox.baseVal : null;
    this.ar = vb && vb.width ? vb.width / vb.height : 2.097;
  }
  Mapa.prototype.foca = function (pinos, max, folga) {
    var W = this.el.clientWidth, H = this.el.clientHeight; if (!W || !H) return;
    var bw = Math.max(W, H * this.ar), bh = bw / this.ar;
    this.plano.style.width = bw + "px"; this.plano.style.height = bh + "px";
    var xs = [], ys = [];
    pinos.forEach(function (p) { xs.push(+p.dataset.x / 100 * bw); ys.push(+p.dataset.y / 100 * bh); });
    if (xs.length >= 4) {   /* uma casa isolada (ex. no Cabo da Roca) não pode impedir a aproximação à zona */
      var med = function (a) { var b = a.slice().sort(function (u, v) { return u - v; }); return b[Math.floor(b.length / 2)]; };
      var mx = med(xs), my = med(ys), ds = xs.map(function (x, k) { return Math.hypot(x - mx, ys[k] - my); }), dm = med(ds) || 1;
      var ks = ds.map(function (d, k) { return d <= Math.max(dm * 2.4, 60) ? k : -1; }).filter(function (k) { return k >= 0; });
      xs = ks.map(function (k) { return xs[k]; }); ys = ks.map(function (k) { return ys[k]; });
    }
    var s = 1, cx = bw / 2, cy = bh / 2;
    if (xs.length) {
      var x0 = Math.min.apply(0, xs), x1 = Math.max.apply(0, xs), y0 = Math.min.apply(0, ys), y1 = Math.max.apply(0, ys);
      var f = folga || .7;
      s = Math.min(max || 4.2, f * W / Math.max(x1 - x0, 40), f * .9 * H / Math.max(y1 - y0, 40));
      s = Math.max(1, s);
      cx = (x0 + x1) / 2; cy = (y0 + y1) / 2;
    }
    var tx = Math.min(0, Math.max(W - bw * s, W / 2 - cx * s)), ty = Math.min(0, Math.max(H - bh * s, H * .54 - cy * s));
    this.plano.style.transform = "translate(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px) scale(" + s.toFixed(3) + ")";
    this.el.style.setProperty("--inv", (1 / s).toFixed(4));
    this.el.classList.toggle("perto", s >= 1.5);
    this.el.classList.toggle("muito-perto", s >= 2.6);
  };

  /* ---------- catálogo ---------- */
  var cat = $("[data-catalogo]");
  if (cat) {
    var mapaEl = $(".mapa-cat"), M = mapaEl ? new Mapa(mapaEl) : null, cartoes = $$(".cartao", cat), total = $("[data-total]");
    var estado = { zona: P.get("zona") || "", p: +(P.get("p") || 1), tipo: "" };
    var pinoDe = {};
    if (M) M.pinos.forEach(function (p) { pinoDe[p.dataset.id] = p; });
    function aplica(focar) {
      var n = 0, vis = [];
      cartoes.forEach(function (c) {
        var ok = (!estado.zona || c.dataset.zona === estado.zona) && (+c.dataset.hosp || 99) >= estado.p && (!estado.tipo || c.dataset.tipo === estado.tipo);
        c.classList.toggle("escondido", !ok);
        if (ok) { n++; if (pinoDe[c.dataset.id]) vis.push(pinoDe[c.dataset.id]); }
        if (pinoDe[c.dataset.id]) pinoDe[c.dataset.id].style.display = ok ? "" : "none";
      });
      $$(".cat-grupo").forEach(function (g) { g.style.display = $$(".cartao:not(.escondido)", g).length ? "" : "none"; });
      total.innerHTML = "<b>" + n + "</b> " + (n === 1 ? "casa" : "casas");
      $(".vazio-msg").style.display = n ? "none" : "block";
      $$("[data-zona-chip]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.zonaChip === estado.zona)); });
      $$("[data-tipo-chip]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.tipoChip === estado.tipo)); });
      $$("[data-v-hosp]").forEach(function (o) { o.textContent = estado.p + "+"; });
      if (M && focar !== false) M.foca(estado.zona ? vis : M.pinos, estado.zona ? 3.2 : 1);
      var u = new URLSearchParams(location.search);
      estado.zona ? u.set("zona", estado.zona) : u.delete("zona");
      history.replaceState(null, "", location.pathname + (u.toString() ? "?" + u : ""));
    }
    $$("[data-zona-chip]").forEach(function (b) { b.addEventListener("click", function () { estado.zona = b.dataset.zonaChip; aplica(); }); });
    $$("[data-tipo-chip]").forEach(function (b) { b.addEventListener("click", function () { estado.tipo = b.dataset.tipoChip; aplica(false); }); });
    $$("[data-hosp]").forEach(function (b) { if (b.tagName === "BUTTON") b.addEventListener("click", function () { estado.p = Math.max(1, Math.min(8, estado.p + +b.dataset.hosp)); aplica(false); }); });
    var fp = $(".cat-cab .procura");
    if (fp) fp.addEventListener("muda", function () {
      var z = $("select", fp).value, p = +fp.dataset.p;
      var mudou = z !== estado.zona || p !== estado.p; estado.zona = z; estado.p = p; if (mudou) aplica();
    });
    if (fp) fp.addEventListener("submit", function () { var c = $(".filtros"); if (c) window.scrollTo({ top: c.getBoundingClientRect().top + window.scrollY - 70, behavior: "smooth" }); });
    cartoes.forEach(function (c) {
      var p = pinoDe[c.dataset.id]; if (!p) return;
      c.addEventListener("mouseenter", function () { p.classList.add("on"); });
      c.addEventListener("mouseleave", function () { p.classList.remove("on"); });
      $("button", p).addEventListener("click", function () {
        cartoes.forEach(function (o) { o.classList.remove("foco"); }); c.classList.add("foco");
        window.scrollTo({ top: c.getBoundingClientRect().top + window.scrollY - 160, behavior: "smooth" });
        setTimeout(function () { c.classList.remove("foco"); }, 2600);
      });
    });
    aplica();
    window.addEventListener("resize", function () { aplica(); });
  }
  /* mapa da página de uma casa: aproximado da casa */
  /* (ronda 2: menos aproximado, para se perceber a zona: as vilas à volta, as estradas, a linha do comboio) */
  $$(".mapa-cat[data-foca]").forEach(function (el) { var m = new Mapa(el); var p = m.pinos.filter(function (x) { return x.dataset.id === el.dataset.foca; }); var vai = function () { m.foca(p, 1.7); }; vai(); window.addEventListener("resize", vai); });

  /* ---------- álbum por divisão + visor ---------- */
  var album = $(".album"), visor = $(".visor");
  var lista = [], atual = 0;
  function fotosDe(div) { return $$('[data-fotos="' + div + '"] [data-src]').map(function (b) { return { src: b.dataset.src, alt: b.dataset.alt || "", min: (b.querySelector("img") || {}).src }; }); }
  function abreVisor(fs, i, nome) {
    lista = fs; atual = i;
    $(".visor-nome", visor).textContent = nome || "";
    $(".visor-minis", visor).innerHTML = fs.map(function (f, k) { return '<button type="button" data-k="' + k + '" aria-label="Fotografia ' + (k + 1) + '"><img src="' + (f.min || f.src) + '" alt="" loading="lazy"></button>'; }).join("");
    mostraV(); visor.classList.add("aberto"); R.style.overflow = "hidden";
  }
  function mostraV() {
    var f = lista[atual], img = $(".visor-palco img", visor);
    img.src = f.src; img.alt = f.alt;
    $(".visor-conta", visor).textContent = (atual + 1) + " / " + lista.length;
    $$(".visor-minis button", visor).forEach(function (b, k) { b.classList.toggle("on", k === atual); if (k === atual) b.scrollIntoView({ block: "nearest", inline: "center" }); });
  }
  function fechaV() { visor.classList.remove("aberto"); if (!album || !album.classList.contains("aberto")) R.style.overflow = ""; }
  if (visor) {
    $(".visor .fechar").addEventListener("click", fechaV);
    $(".visor .ant").addEventListener("click", function () { atual = (atual - 1 + lista.length) % lista.length; mostraV(); });
    $(".visor .seg").addEventListener("click", function () { atual = (atual + 1) % lista.length; mostraV(); });
    $(".visor-minis", visor).addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { atual = +b.dataset.k; mostraV(); } });
    D.addEventListener("keydown", function (e) {
      if (!visor.classList.contains("aberto")) { if (e.key === "Escape" && album) { album.classList.remove("aberto"); R.style.overflow = ""; } return; }
      if (e.key === "Escape") fechaV(); if (e.key === "ArrowLeft") $(".visor .ant").click(); if (e.key === "ArrowRight") $(".visor .seg").click();
    });
    var vx = null;
    visor.addEventListener("touchstart", function (e) { vx = e.touches[0].clientX; }, { passive: true });
    visor.addEventListener("touchend", function (e) { if (vx === null) return; var dx = e.changedTouches[0].clientX - vx; if (Math.abs(dx) > 50) $(dx < 0 ? ".visor .seg" : ".visor .ant").click(); vx = null; });
    D.addEventListener("click", function (e) {
      var b = e.target.closest("[data-src]"); if (!b || b.closest(".visor")) return;
      var g = b.closest("[data-fotos]"); if (!g) return;
      e.preventDefault();
      var fs = fotosDe(g.dataset.fotos), i = $$("[data-src]", g).indexOf(b);
      abreVisor(fs, Math.max(0, i), g.dataset.nome);
    });
  }
  $$("[data-abre-album]").forEach(function (b) {
    b.addEventListener("click", function (e) { e.preventDefault(); album.classList.add("aberto"); album.scrollTop = 0; R.style.overflow = "hidden"; var alvo = b.dataset.abreAlbum; if (alvo) { var s = D.getElementById(alvo); if (s) setTimeout(function () { album.scrollTo({ top: s.offsetTop - 80 }); }, 30); } });
  });
  if (album) {
    $(".album .fechar").addEventListener("click", function () { album.classList.remove("aberto"); R.style.overflow = ""; });
    $$(".album-topo nav a").forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); var s = D.getElementById(a.getAttribute("href").slice(1)); album.scrollTo({ top: s.offsetTop - 80, behavior: "smooth" }); }); });
  }

  /* ---------- separadores da galeria ---------- */
  $$("[data-separadores]").forEach(function (sep) {
    var bs = $$(".chip", sep), ps = $$(".galeria-painel", sep.parentNode);
    bs.forEach(function (b, i) { b.addEventListener("click", function () { bs.forEach(function (o, j) { o.setAttribute("aria-pressed", String(i === j)); }); ps.forEach(function (p, j) { p.classList.toggle("on", i === j); }); }); });
  });

  /* ---------- simulador ----------
     Nenhum plano escolhido à partida; o resultado é um intervalo e só aparece depois do contacto (a porta),
     que segue pelo Netlify Forms («simulador») com as respostas todas. Na página inicial, o simulador curto só tapa o valor. */
  var SIMd = $("#sim-dados");
  if (SIMd) {
    var S = JSON.parse(SIMd.textContent);
    var cem = function (v) { return Math.round(v / 100) * 100; };
    var faixa = function (a, b) { return eur(cem(a)).replace(" €", "") + " – " + eur(cem(b)); };
    $$("[data-sim]").forEach(function (sim) {
      var st = { zona: S.zonas[2][0], tipo: "t2", extras: {}, plano: null, registo: "", estadia: "" };
      var sz = $("[name=zona]", sim), stp = $("[name=tipo]", sim), porta = $(".sim-porta", sim);
      var aberto = !porta || sessionStorage.getItem("sim-aberto") === "1";
      if (sz) { sz.value = st.zona; sz.addEventListener("change", function () { st.zona = sz.value; calc(); }); }
      if (stp) { stp.value = st.tipo; stp.addEventListener("change", function () { st.tipo = stp.value; calc(); }); }
      $$("[data-extra]", sim).forEach(function (b) { b.addEventListener("click", function () { var k = b.dataset.extra; st.extras[k] = !st.extras[k]; b.setAttribute("aria-pressed", String(!!st.extras[k])); calc(); }); });
      $$("[data-plano]", sim).forEach(function (b) { b.addEventListener("click", function () { st.plano = st.plano === b.dataset.plano ? null : b.dataset.plano; $$("[data-plano]", sim).forEach(function (o) { o.setAttribute("aria-pressed", String(o.dataset.plano === st.plano)); }); calc(); }); });
      $$("[data-q]", sim).forEach(function (b) { b.addEventListener("click", function () { var q = b.dataset.q; st[q] = st[q] === b.dataset.v ? "" : b.dataset.v; $$("[data-q=" + q + "]", sim).forEach(function (o) { o.setAttribute("aria-pressed", String(o.dataset.v === st[q])); }); calc(); }); });
      function calc() {
        var z = S.zonas.filter(function (x) { return x[0] === st.zona; })[0], t = S.tipos.filter(function (x) { return x[0] === st.tipo; })[0];
        var f = 1; S.extras.forEach(function (e) { if (st.extras[e[0]]) f += e[2]; });
        var adr = z[2] * t[2] * f, meses = [], bruto = 0, noites = 0;
        S.sazonal.forEach(function (s, m) {
          var dias = new Date(2026, m + 1, 0).getDate(), oc = Math.min(.95, z[3] * S.ocup_sazonal[m]), r = adr * s * oc * dias;
          meses.push(r); bruto += r; noites += oc * dias;
        });
        var pcts = S.planos.map(function (p) { return p.pct; }), pl = S.planos.filter(function (p) { return p.k === st.plano; })[0];
        var lo = bruto * (1 - (pl ? pl.pct : Math.max.apply(0, pcts)) / 100) * .88, hi = bruto * (1 - (pl ? pl.pct : Math.min.apply(0, pcts)) / 100) * 1.08;
        var set = function (k, v) { $$("[data-o=" + k + "]", sim).forEach(function (el) { el.textContent = v; }); };
        set("adr", eur(adr)); set("ocup", Math.round(noites / 365 * 100) + " %"); set("bruto", eur(cem(bruto))); set("faixa", faixa(lo, hi));
        set("graf", pl ? "Para si, mês a mês, com o plano " + pl.nome : "Receita de reservas, mês a mês");
        var mx = Math.max.apply(0, meses);
        $$(".barra", sim).forEach(function (b, m) { var h = (meses[m] / mx * 100).toFixed(1) + "%"; $("i", b).style.height = h; b.style.setProperty("--h", "calc(" + h + " - 30px)"); $("em", b).textContent = eur(cem(meses[m] * (pl ? 1 - pl.pct / 100 : 1))); });
        $$("[data-comp]", sim).forEach(function (tr) { var p = S.planos.filter(function (x) { return x.k === tr.dataset.comp; })[0], v = bruto * (1 - p.pct / 100); $(".v", tr).textContent = faixa(v * .88, v * 1.08); tr.classList.toggle("on", p.k === st.plano); });
        var lk = $("[data-sim-link]", sim); if (lk) lk.href = lk.dataset.base + "?zona=" + st.zona + "&tipo=" + st.tipo + "#simulador";
        if (porta) {   // as respostas vão com o contacto
          var nomeDe = function (lista, k) { var x = lista.filter(function (y) { return y[0] === k; })[0]; return x ? x[1] : ""; };
          var txt = function (q) { var b = $("[data-q=" + q + "][aria-pressed=true]", sim); return b ? b.textContent : ""; };
          var val = { zona: nomeDe(S.zonas, st.zona), tipologia: nomeDe(S.tipos, st.tipo), plano: pl ? pl.nome : "", registo: txt("registo"), estadia: txt("estadia"),
            extras: S.extras.filter(function (e) { return st.extras[e[0]]; }).map(function (e) { return e[1]; }).join(", "), estimativa: faixa(lo, hi) + " por ano" };
          Object.keys(val).forEach(function (k) { var i = $("input[name=" + k + "]", porta); if (i) i.value = val[k]; });
        }
      }
      function abre() { aberto = true; sim.classList.add("aberto"); }
      if (aberto) abre();
      // duas versões para mostrar ao cliente: resultado à vista ou só depois do contacto (fica guardada no browser)
      function poeVersao(v) {
        localStorage.setItem("sim-versao", v);
        sim.classList.toggle("livre", v === "livre");
        $$("[data-versao]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.versao === v)); });
        if (porta) return;
        $$("[data-o=faixa]", sim).forEach(function (el) { el.classList.toggle("tapado", v !== "livre"); el.setAttribute("aria-hidden", String(v !== "livre")); });
        var lk = $("[data-sim-link]", sim), nt = $(".nota", sim);
        if (lk) lk.firstChild.textContent = v === "livre" ? "Ver o simulador completo " : "Ver a minha estimativa ";
        if (nt) nt.textContent = v === "livre" ? "Mais três perguntas e afinamos o intervalo para a sua casa." : "Mais três perguntas e mostramos o intervalo para a sua casa.";
      }
      $$("[data-versao]").forEach(function (b) { b.addEventListener("click", function () { poeVersao(b.dataset.versao); }); });
      poeVersao(localStorage.getItem("sim-versao") || "contacto");
      if (porta) porta.addEventListener("submit", function (e) {
        e.preventDefault(); calc();
        var corpo = new URLSearchParams(new FormData(porta)).toString();
        fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: corpo }).catch(function () {});
        sessionStorage.setItem("sim-aberto", "1"); abre();
        var ok = $(".porta-ok", sim); if (ok) ok.hidden = false;
      });
      var q = new URLSearchParams(location.search);
      if (q.get("zona") && sz && S.zonas.some(function (x) { return x[0] === q.get("zona"); })) { st.zona = q.get("zona"); sz.value = st.zona; }
      if (q.get("tipo") && stp) { st.tipo = q.get("tipo"); stp.value = st.tipo; }
      calc();
    });
  }

  /* ---------- formulários (demonstração: abre o e-mail já escrito) ---------- */
  $$("form[data-mail]").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var linhas = $$("input, select, textarea", f).filter(function (i) { return i.name && i.type !== "checkbox" && i.value; }).map(function (i) { return i.dataset.rot + ": " + i.value; });
      window.location.href = "mailto:" + f.dataset.mail + "?subject=" + encodeURIComponent(f.dataset.assunto || "Pedido pelo site") + "&body=" + encodeURIComponent(linhas.join("\n"));
      var ok = $(".form-ok", f.parentNode); if (ok) ok.style.display = "block";
    });
  });
})();
