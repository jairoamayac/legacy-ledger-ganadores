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
  const cv = $("#c"), ctx = cv.getContext("2d"), W = 1200, H = 1200;
  const load = (src, cors) => new Promise((ok) => {
    const i = new Image();
    if (cors) i.crossOrigin = "anonymous";
    i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src;
  });
  const logos = Promise.all([null, load("assets/stellar.png")]);

  function wrap(text, x, y, maxW, lh, maxLines = 3) {
    const words = text.split(" "); let line = "", n = 0;
    for (const w of words) {
      const t = line ? line + " " + w : w;
      if (ctx.measureText(t).width > maxW && line) { ctx.fillText(line, x, y); y += lh; line = w; if (++n >= maxLines - 1) break; }
      else line = t;
    }
    ctx.fillText(line, x, y); return y;
  }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

  async function draw(d, nombre) {
    await document.fonts.ready;
    const win = d.p && d.p.puesto === 1, oro = "#AFC0FF";
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#040B24"; ctx.fillRect(0, 0, W, H);
    let g = ctx.createRadialGradient(1050, 80, 0, 1050, 80, 900);
    g.addColorStop(0, "rgba(30,66,216,.9)"); g.addColorStop(1, "rgba(30,66,216,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    g = ctx.createRadialGradient(0, H, 0, 0, H, 700);
    g.addColorStop(0, win ? "rgba(56,99,231,.55)" : "rgba(30,66,216,.35)"); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // L gigante
    ctx.fillStyle = "rgba(255,255,255,.05)"; ctx.font = "400 520px Manrope"; ctx.fillText("❄", 760, 620);
    for (let i = 0; i < 70; i++) { ctx.globalAlpha = Math.random() * .5 + .1; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(Math.random() * W, Math.random() * H, Math.random() * 2 + .5, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
    // Borde
    rr(24, 24, W - 48, H - 48, 40); ctx.strokeStyle = win ? "rgba(175,192,255,.55)" : "rgba(255,255,255,.14)"; ctx.lineWidth = 3; ctx.stroke();

    // Logos
    const [tw, st] = await logos;
    ctx.fillStyle = "#F2F2F0"; ctx.font = "800 46px Manrope"; ctx.fillText("truway", 80, 120);
    ctx.globalAlpha = .5; ctx.font = "500 30px Manrope"; ctx.fillText("×", 248, 116); ctx.globalAlpha = 1;
    if (st) ctx.drawImage(st, 284, 84, 168, 42);
    ctx.fillStyle = "rgba(242,242,240,.6)"; ctx.font = "700 22px Manrope"; ctx.textAlign = "right";
    ctx.fillText("BOGOTÁ · DICIEMBRE 2026", W - 80, 112); ctx.textAlign = "left";

    // Insignia
    const badge = !d.p ? "PARTICIPANTE" : win ? `🏆 GANADOR · TRACK ${d.p.track.toUpperCase()}` : `${ord(d.p.puesto)} LUGAR · TRACK ${d.p.track.toUpperCase()}`;
    ctx.font = "800 24px Manrope"; const bw = ctx.measureText(badge).width + 48;
    rr(80, 190, bw, 56, 28); ctx.fillStyle = win ? "#F2F2F0" : "#1E42D8"; ctx.fill();
    ctx.fillStyle = win ? "#040B24" : "#fff"; ctx.fillText(badge, 104, 227);

    // Avatar + nombre
    const av = await load(avatar(d.user, 320), true), ax = 80, ay = 300, as = 150;
    ctx.save(); ctx.beginPath(); ctx.arc(ax + as / 2, ay + as / 2, as / 2, 0, Math.PI * 2); ctx.clip();
    if (av) ctx.drawImage(av, ax, ay, as, as);
    else { ctx.fillStyle = "#1E42D8"; ctx.fillRect(ax, ay, as, as); ctx.fillStyle = "#fff"; ctx.font = "700 64px Manrope"; ctx.textAlign = "center"; ctx.fillText(d.user[0].toUpperCase(), ax + as / 2, ay + 98); ctx.textAlign = "left"; }
    ctx.restore();
    ctx.beginPath(); ctx.arc(ax + as / 2, ay + as / 2, as / 2 + 4, 0, Math.PI * 2); ctx.strokeStyle = win ? oro : "rgba(255,255,255,.3)"; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = "#F2F2F0"; ctx.font = "800 60px Manrope";
    let nm = nombre || "@" + d.user; while (ctx.measureText(nm).width > 820) nm = nm.slice(0, -2);
    ctx.fillText(nm, 262, 372);
    ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.font = "500 28px ui-monospace, Menlo, monospace"; ctx.fillText("github.com/" + d.user, 264, 420);

    // Titular
    ctx.fillStyle = "#F2F2F0"; ctx.font = "800 92px Manrope"; ctx.fillText(win ? "Ganó" : d.p ? "Construyó" : "Construyó en", 80, 590);
    ctx.fillStyle = oro; ctx.font = "italic 400 112px 'Instrument Serif'"; ctx.fillText("Legacy Ledger", 80, 696);
    ctx.fillStyle = "rgba(255,255,255,.82)"; ctx.font = "500 30px Manrope";
    const sub = d.p ? `con ${d.p.nombre}, un proyecto sobre Stellar para el reto de Truway.` : "el hackathon de Truway × Comunidad JaveBlockchain sobre Stellar.";
    const yEnd = wrap(sub, 80, 750, 1000, 42, 2);

    // Métricas
    const m = d.p
      ? [[d.commits, "commits propios"], [d.pct + "%", "del equipo"], [d.teamCommits, "commits del equipo"], [ord(d.p.puesto), "de " + proyectos.filter((x) => x.track === d.p.track).length + " equipos"]]
      : [[d.commits, "commits propios"], [evento.totalCommits.toLocaleString("es-CO"), "commits del evento"], ["4", "días"], ["2", "tracks"]];
    const top = Math.max(yEnd + 50, 830), cw = 236, gap = 18;
    m.forEach(([v, l], i) => {
      const x = 80 + i * (cw + gap);
      rr(x, top, cw, 170, 28); ctx.fillStyle = "rgba(255,255,255,.05)"; ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.12)"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = i === 0 ? oro : "#F2F2F0"; ctx.font = "800 62px Manrope"; ctx.fillText(String(v), x + 26, top + 92);
      ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.font = "600 22px Manrope"; ctx.fillText(l, x + 28, top + 138);
    });

    // Pie
    ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.font = "600 22px Manrope";
    ctx.fillText(`${evento.fechas} · ${evento.lugar}`, 80, H - 82);
    ctx.textAlign = "right"; ctx.fillStyle = oro; ctx.fillText("Código abierto para fundaciones", W - 80, H - 82); ctx.textAlign = "left";
  }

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
    current = d;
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
      a.download = `legacy-ledger-${current.user}.png`; a.href = cv.toDataURL("image/png"); a.click();
    } catch { alert("No se pudo generar la imagen. Toma una captura de la tarjeta."); }
  });
  $("#cp").addEventListener("click", (e) => { navigator.clipboard.writeText($("#txt").value); e.target.textContent = "¡Copiado!"; setTimeout(() => (e.target.textContent = "Copiar"), 1500); });

  const q = new URLSearchParams(location.search).get("u");
  if (q) show(q, false);
})();
