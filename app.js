(() => {
  const { evento, proyectos, participantes } = window.LL;
  const SITE = "https://jairoamayac.github.io/legacy-ledger-ganadores/";
  const $ = (s) => document.querySelector(s);
  const avatar = (u, s = 200) => `https://avatars.githubusercontent.com/${u}?s=${s}`;
  const ord = (n) => `${n}.º`;

  // Índice por usuario (sin distinguir mayúsculas).
  const people = {};
  proyectos.forEach((p) => {
    const totalEquipo = Object.values(p.equipo).reduce((a, b) => a + b, 0);
    Object.entries(p.equipo).forEach(([u, c]) => {
      people[u.toLowerCase()] = { user: u, commits: c, pct: Math.round((c / totalEquipo) * 100), teamCommits: totalEquipo, equipo: Object.keys(p.equipo).length, p };
    });
  });
  Object.entries(participantes).forEach(([u, c]) => (people[u.toLowerCase()] = { user: u, commits: c, p: null }));

  const chip = (u, c) =>
    `<button class="p" data-u="${u}"><img src="${avatar(u, 60)}" alt="" loading="lazy">@${u}<small>${c}</small></button>`;

  // Ganadores
  $("#win").innerHTML = proyectos
    .filter((p) => p.puesto === 1)
    .map((p) => `<div class="card"><span class="prize">1.er lugar · ${evento.premio}</span><div class="tr">Track ${p.track}</div>
      <h4>${p.nombre}</h4><p>${p.logro}</p>
      <div class="people">${Object.entries(p.equipo).map(([u, c]) => chip(u, c)).join("")}</div></div>`)
    .join("");

  // Tabla por track
  const tracks = [...new Set(proyectos.map((p) => p.track))];
  $("#tabla").innerHTML = tracks
    .map((t) => `<div class="tk">${t.toUpperCase()}</div>` +
      '<div class="teams">' + proyectos.filter((p) => p.track === t).sort((a, b) => a.puesto - b.puesto)
        .map((p) => `<div class="team ${p.puesto === 1 ? "first" : ""}"><div class="n">${p.puesto}</div>
          <div><a href="https://github.com/${p.repo}" target="_blank" rel="noopener">${p.nombre}</a>
          <div class="people">${Object.entries(p.equipo).map(([u, c]) => chip(u, c)).join("")}</div></div>
          <div class="t">${Object.values(p.equipo).reduce((a, b) => a + b, 0)}<small>commits</small></div></div>`).join("") + "</div>")
    .join("");

  document.addEventListener("click", (e) => {
    const b = e.target.closest(".p");
    if (b) show(b.dataset.u, false);
  });

  // ---------- Tarjeta ----------
  const cv = $("#c"), ctx = cv.getContext("2d");
  const FMT = { li: { w: 1080, h: 1350, name: "linkedin" }, story: { w: 1080, h: 1920, name: "historia-ig" } };
  let fmt = "li", W = 1080, H = 1350, lastName = null;
  const load = (src, cors) => new Promise((ok) => {
    const i = new Image();
    if (cors) i.crossOrigin = "anonymous";
    i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src;
  });
  const stellar = load("assets/stellar.png");
  const avCache = {};
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function lines(text, maxW) {
    const out = []; let line = "";
    for (const w of text.split(" ")) { const t = line ? line + " " + w : w; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }
    out.push(line); return out;
  }
  function rand(seed) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); }

  async function draw(d, nombre) {
    if (nombre) lastName = nombre;
    await document.fonts.ready;
    ({ w: W, h: H } = FMT[fmt]); cv.width = W; cv.height = H;
    const S = fmt === "story", win = d.p && d.p.puesto === 1, cx = W / 2;
    const LIGHT = "#AFC0FF", INK = "#F2F2F0", GOLD = "#F2C94C";

    // Fondo
    ctx.fillStyle = "#040B24"; ctx.fillRect(0, 0, W, H);
    let g = ctx.createRadialGradient(cx, H * .2, 0, cx, H * .2, W * .9);
    g.addColorStop(0, win ? "rgba(56,99,231,.95)" : "rgba(30,66,216,.8)"); g.addColorStop(1, "rgba(30,66,216,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    g = ctx.createRadialGradient(cx, H, 0, cx, H, W * .8);
    g.addColorStop(0, "rgba(30,66,216,.35)"); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // Retícula suave
    ctx.strokeStyle = "rgba(255,255,255,.035)"; ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    // Nieve fija (misma en cada dibujo)
    const R = rand(d.user.length * 7919 + 13);
    for (let i = 0; i < (S ? 120 : 90); i++) { ctx.globalAlpha = R() * .55 + .1; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(R() * W, R() * H, R() * 2.2 + .4, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;

    ctx.textAlign = "center";
    let y = S ? 190 : 70;

    // Logos
    const st = await stellar;
    ctx.font = "800 44px Manrope"; const tww = ctx.measureText("truway").width;
    const lw = tww + 50 + 150, lx = cx - lw / 2;
    ctx.textAlign = "left"; ctx.fillStyle = INK; ctx.fillText("truway", lx, y + 34);
    ctx.globalAlpha = .45; ctx.font = "500 28px Manrope"; ctx.fillText("×", lx + tww + 14, y + 30); ctx.globalAlpha = 1;
    if (st) ctx.drawImage(st, lx + tww + 50, y + 2, 150, 37.5);
    ctx.textAlign = "center";
    y += S ? 120 : 92;

    // Insignia
    const badge = !d.p ? "PARTICIPANTE" : win ? `🏆  GANADOR · ${d.p.track.toUpperCase()}` : `${ord(d.p.puesto)} LUGAR · ${d.p.track.toUpperCase()}`;
    ctx.font = "800 24px Manrope"; const bw = ctx.measureText(badge).width + 56;
    rr(cx - bw / 2, y, bw, 58, 29); ctx.fillStyle = win ? GOLD : "rgba(255,255,255,.1)"; ctx.fill();
    if (!win) { ctx.strokeStyle = "rgba(175,192,255,.5)"; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.fillStyle = win ? "#1A1400" : INK; ctx.fillText(badge, cx, y + 38);
    y += S ? 110 : 92;

    // Avatar con anillo
    const as = S ? 260 : 190, ar = as / 2, ay = y + ar;
    const av = avCache[d.user] || (avCache[d.user] = await load(avatar(d.user, 460), true));
    const ring = ctx.createLinearGradient(cx - ar, ay - ar, cx + ar, ay + ar);
    if (win) { ring.addColorStop(0, GOLD); ring.addColorStop(1, "#FFF3C4"); } else { ring.addColorStop(0, "#1E42D8"); ring.addColorStop(1, LIGHT); }
    ctx.beginPath(); ctx.arc(cx, ay, ar + 12, 0, 7); ctx.fillStyle = ring; ctx.fill();
    ctx.beginPath(); ctx.arc(cx, ay, ar + 4, 0, 7); ctx.fillStyle = "#040B24"; ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, ay, ar, 0, 7); ctx.clip();
    if (av) ctx.drawImage(av, cx - ar, ay - ar, as, as);
    else { ctx.fillStyle = "#1E42D8"; ctx.fillRect(cx - ar, ay - ar, as, as); ctx.fillStyle = "#fff"; ctx.font = `800 ${as * .45}px Manrope`; ctx.fillText(d.user[0].toUpperCase(), cx, ay + as * .16); }
    ctx.restore();
    y += as + (S ? 90 : 64);

    // Nombre
    ctx.fillStyle = INK; ctx.font = `800 ${S ? 64 : 54}px Manrope`;
    let nm = lastName || "@" + d.user; while (ctx.measureText(nm).width > W - 160) nm = nm.slice(0, -2);
    ctx.fillText(nm, cx, y);
    y += S ? 52 : 44;
    ctx.fillStyle = "rgba(242,242,240,.55)"; ctx.font = `500 ${S ? 30 : 26}px ui-monospace, Menlo, monospace`; ctx.fillText("github.com/" + d.user, cx, y);
    y += S ? 130 : 98;

    // Titular
    ctx.fillStyle = INK; ctx.font = `800 ${S ? 96 : 78}px Manrope`;
    ctx.fillText(win ? "Ganó" : d.p ? `Quedó ${ord(d.p.puesto)} en` : "Construyó en", cx, y);
    y += S ? 120 : 92;
    ctx.fillStyle = win ? GOLD : LIGHT; ctx.font = `italic 400 ${S ? 150 : 124}px 'Instrument Serif'`; ctx.fillText("Legacy Ledger", cx, y);
    y += S ? 80 : 54;

    // Proyecto
    if (d.p) {
      ctx.font = `700 ${S ? 32 : 27}px Manrope`;
      const ls = lines(`con ${d.p.nombre}`, W - 220);
      ctx.fillStyle = "rgba(242,242,240,.85)";
      ls.slice(0, 2).forEach((l) => { ctx.fillText(l, cx, y); y += S ? 44 : 38; });
    }
    y += S ? 50 : 20;

    // Métricas en 2x2
    const m = d.p
      ? [[d.commits, "commits propios"], [d.pct + "%", "del equipo"], [d.teamCommits, "commits del equipo"], [ord(d.p.puesto), "de " + proyectos.filter((x) => x.track === d.p.track).length + " equipos"]]
      : [[d.commits, "commits propios"], [evento.totalCommits.toLocaleString("es-CO"), "commits del evento"], ["4", "días"], ["2", "tracks"]];
    const gap = 18, cw = (W - 160 - gap) / 2, ch = S ? 180 : 132;
    m.forEach(([v, l], i) => {
      const x = 80 + (i % 2) * (cw + gap), yy = y + Math.floor(i / 2) * (ch + gap);
      rr(x, yy, cw, ch, 28); ctx.fillStyle = "rgba(255,255,255,.06)"; ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.12)"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = i === 0 ? (win ? GOLD : LIGHT) : INK; ctx.font = `800 ${S ? 84 : 64}px Manrope`; ctx.fillText(String(v), x + cw / 2, yy + ch * .55);
      ctx.fillStyle = "rgba(242,242,240,.65)"; ctx.font = `700 ${S ? 26 : 22}px Manrope`; ctx.fillText(l, x + cw / 2, yy + ch * .82);
    });
    y += ch * 2 + gap + (S ? 100 : 62);

    // Causa
    const cause = "♥  Código con causa para una ONG colombiana";
    ctx.font = `800 ${S ? 30 : 25}px Manrope`; const cwid = ctx.measureText(cause).width + 64;
    rr(cx - cwid / 2, y - (S ? 46 : 40), cwid, S ? 72 : 62, 36); ctx.fillStyle = "#1E42D8"; ctx.fill();
    ctx.fillStyle = "#fff"; ctx.fillText(cause, cx, y + (S ? 2 : 1));

    // Pie
    ctx.fillStyle = "rgba(242,242,240,.5)"; ctx.font = `600 ${S ? 26 : 22}px Manrope`;
    ctx.fillText(`${evento.fechas} · ${evento.lugar}`, cx, Math.min(H - 40, y + (S ? 90 : 66)));
    ctx.textAlign = "left";
  }

  document.querySelectorAll(".fmt button").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll(".fmt button").forEach((x) => x.classList.toggle("on", x === b));
    fmt = b.dataset.f; $(".prev").classList.toggle("tall", fmt === "story");
    if (current) draw(current);
  }));

  function postText(d) {
    const url = SITE + "?u=" + d.user, tags = "#Stellar #Blockchain #Hackathon #Truway #Soroban #Bogotá";
    if (!d.p) return `Participé en Legacy Ledger, el hackathon de Truway × Comunidad JaveBlockchain en la Escuela de Caballería (Bogotá), construyendo sobre Stellar.\n\nAprendí a trabajar con contratos Soroban y estándares del ecosistema Stellar con equipos increíbles.\n\nMi tarjeta: ${url}\n\n${tags}`;
    const p = d.p, win = p.puesto === 1;
    return `${win ? `🏆 Ganamos el track ${p.track} de Legacy Ledger` : `Quedamos en ${ord(p.puesto)} lugar del track ${p.track} en Legacy Ledger`}, el hackathon de Truway × Comunidad JaveBlockchain sobre Stellar.\n\nNuestro proyecto: ${p.nombre}.\n${p.logro}\n\nAporté ${d.commits} commits (${d.pct}% del equipo) en 4 días. Todo el código es público: github.com/${p.repo}\n\nGracias a mi equipo y a Truway por el reto.\n\nMi tarjeta: ${url}\n\n${tags}`;
  }

  let current = null;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const screen = (id) => { ["s-in", "s-wait", "s-res"].forEach((s) => ($("#" + s).hidden = s !== id)); window.scrollTo({ top: 0, behavior: "instant" }); };
  const find = (u) => people[(u || "").trim().replace(/^@/, "").replace(/^https?:\/\/github\.com\//, "").replace(/\/$/, "").toLowerCase()];

  function fill(d) {
    const win = d.p && d.p.puesto === 1;
    $("#r-k").textContent = d.p ? `Track ${d.p.track} · ${d.p.nombre}` : "Legacy Ledger 2026";
    $("#mi-t").innerHTML = win ? "¡Ganaron! 🏆" : d.p ? `Quedaron en <em>${ord(d.p.puesto)} lugar</em>` : "Gracias por <em>construir</em>";
    $("#r-s").textContent = win
      ? `${d.p.nombre} es el primer lugar del track ${d.p.track} y se lleva ${evento.premio}. Felicitaciones, @${d.user}.`
      : d.p
        ? `Esta vez el primer puesto fue para otro equipo, pero lo que construyeron con ${d.p.nombre} ya es código abierto que una fundación puede usar. Gran trabajo, @${d.user}.`
        : `Tus commits quedaron en el registro del evento. Gracias por sumarte, @${d.user}.`;
    $("#ong-p").textContent = `Tus ${d.commits} commits sumaron. Entre todos los equipos escribieron ${evento.totalCommits.toLocaleString("es-CO")} commits y superaron la meta social del evento. Ese esfuerzo se convierte en ayuda para una fundación en Colombia.`;
    $("#stats").innerHTML = d.p
      ? `<div><b>${d.commits}</b>commits propios</div><div><b>${d.pct}%</b>del equipo</div><div><b>${d.teamCommits}</b>commits del equipo</div><div><b>${ord(d.p.puesto)}</b>lugar en ${d.p.track}</div>`
      : `<div><b>${d.commits}</b>commits propios</div><div><b>Participante</b>Legacy Ledger 2026</div>`;
    $("#txt").value = postText(d);
    const url = SITE + "?u=" + d.user;
    const certName = d.p ? (win ? `Ganador, track ${d.p.track} · Hackathon Legacy Ledger` : `${ord(d.p.puesto)} lugar, track ${d.p.track} · Hackathon Legacy Ledger`) : "Participante · Hackathon Legacy Ledger";
    $("#cert").href = "https://www.linkedin.com/profile/add?" + new URLSearchParams({ startTask: "CERTIFICATION_NAME", name: certName, organizationName: "Truway", issueYear: "2026", issueMonth: "12", certUrl: url, certId: "LL2026-" + d.user });
    $("#share").href = "https://www.linkedin.com/sharing/share-offsite/?url=" + encodeURIComponent(url);
  }

  async function suspense(d) {
    screen("s-wait");
    $("#w-ava").src = avatar(d.user, 240);
    $("#w-user").textContent = "@" + d.user;
    const steps = ["Buscando tus commits en GitHub…", `Encontramos ${d.commits} commits tuyos…`, "Revisando el veredicto del jurado…", "Abriendo el sobre…"];
    const bar = $("#w-bar"); bar.style.width = "0%";
    for (let k = 0; k < steps.length; k++) {
      const m = $("#w-msg"); m.classList.remove("in"); await sleep(120);
      m.textContent = steps[k]; m.classList.add("in");
      bar.style.width = ((k + 1) / steps.length) * 100 + "%";
      await sleep(k === steps.length - 1 ? 1700 : 1300);
    }
  }

  async function show(u, drama) {
    const d = find(u);
    $("#err").textContent = "";
    if (!d) { $("#err").textContent = "No encontramos ese usuario entre los equipos. Revisa que sea el GitHub con el que hiciste commits."; return; }
    current = d; lastName = null;
    history.replaceState(null, "", "?u=" + d.user);
    fill(d);
    const drawing = draw(d);
    if (drama) await suspense(d);
    await drawing;
    screen("s-res");
    $("#s-res").classList.remove("pop"); void $("#s-res").offsetWidth; $("#s-res").classList.add("pop");
    if (d.p && d.p.puesto === 1) confetti(); else if (drama) confetti(true);
    fetch("https://api.github.com/users/" + d.user).then((r) => r.ok && r.json()).then((j) => { if (j && j.name && current === d) draw(d, j.name); }).catch(() => {});
  }

  function confetti(soft) {
    const c = $("#confetti"), x = c.getContext("2d");
    c.width = innerWidth; c.height = innerHeight;
    const cols = ["#1E42D8", "#3863E7", "#AFC0FF", "#FFFFFF", "#F2C94C"];
    const ps = Array.from({ length: soft ? 60 : 220 }, () => ({ x: c.width / 2 + (Math.random() - .5) * 200, y: c.height * .35, vx: (Math.random() - .5) * 16, vy: Math.random() * -16 - 4, r: Math.random() * 6 + 4, a: Math.random() * 6, va: (Math.random() - .5) * .3, col: cols[(Math.random() * cols.length) | 0] }));
    let t = 0;
    (function f() {
      x.clearRect(0, 0, c.width, c.height);
      ps.forEach((p) => { p.x += p.vx; p.y += p.vy; p.vy += .35; p.vx *= .99; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.col; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); });
      if (++t < 220) requestAnimationFrame(f); else x.clearRect(0, 0, c.width, c.height);
    })();
  }

  $("#f").addEventListener("submit", (e) => { e.preventDefault(); show($("#u").value, true); });
  $("#again").addEventListener("click", () => { history.replaceState(null, "", location.pathname); $("#u").value = ""; screen("s-in"); $("#u").focus(); });
  $("#dl").addEventListener("click", () => {
    try {
      const a = document.createElement("a");
      a.download = `legacy-ledger-${current.user}-${FMT[fmt].name}.png`; a.href = cv.toDataURL("image/png"); a.click();
    } catch { alert("No se pudo generar la imagen. Toma una captura de la tarjeta."); }
  });
  $("#cp").addEventListener("click", (e) => { navigator.clipboard.writeText($("#txt").value); e.target.textContent = "¡Copiado!"; setTimeout(() => (e.target.textContent = "Copiar"), 1500); });

  const q = new URLSearchParams(location.search).get("u");
  if (q) show(q, false);
})();
