"use strict";
const B = document.body, de = document.documentElement.lang === "de", $ = (s, w = document) => [...w.querySelectorAll(s)];
const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Event: Countdown, danach "läuft", danach weg */
let versatz = 0;
if (location.hostname === "localhost" && new URLSearchParams(location.search).get("jetzt")) versatz = Date.parse(new URLSearchParams(location.search).get("jetzt")) - Date.now();
const probe = versatz !== 0;
if (B.dataset.beginn) {
  const beginn = Date.parse(B.dataset.beginn), ende = Date.parse(B.dataset.ende), z2 = (n) => String(n).padStart(2, "0");
  let lief = null;
  const takt = () => {
    const jetzt = Date.now() + versatz, laeuft = jetzt >= beginn, rest = Math.max(0, Math.ceil(((laeuft ? ende : beginn) - jetzt) / 1000));
    if (jetzt >= ende) { $("[data-event]").forEach((e) => (e.hidden = true)); return; }
    const w = { t: Math.floor(rest / 86400), h: Math.floor(rest / 3600) % 24, m: Math.floor(rest / 60) % 60, s: rest % 60 };
    for (const [k, n] of Object.entries(w)) $(`[data-teil="${k}"]`).forEach((e) => { e.firstChild.textContent = k === "t" ? n : z2(n); if (k === "t") e.hidden = !n; });
    $("[data-kurz]").forEach((e) => (e.textContent = (w.t ? w.t + (de ? (w.t > 1 ? " Tagen " : " Tag ") : w.t > 1 ? " days " : " day ") : "") + `${z2(w.h)}:${z2(w.m)}:${z2(w.s)}`));
    if (laeuft !== lief) {
      $("[data-vorher]").forEach((e) => (e.hidden = laeuft)); $("[data-laeuft]").forEach((e) => (e.hidden = !laeuft));
      if (laeuft && "feuerwerk" in B.dataset && B.classList.contains("start")) feuerwerk();
      lief = laeuft;
    }
    setTimeout(takt, 1000 - ((Date.now() + versatz) % 1000) + 5);
  };
  takt();
  $("[data-deine]").forEach((e) => { e.lastElementChild.textContent = new Intl.DateTimeFormat(de ? "de-DE" : "en-GB", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(beginn) + (de ? " bis " : " to ") + new Intl.DateTimeFormat(de ? "de-DE" : "en-GB", { hour: "2-digit", minute: "2-digit" }).format(ende); e.hidden = false; });
}

function feuerwerk() {
  if (ruhig) return;
  const c = document.createElement("canvas"), g = c.getContext("2d"), held = document.querySelector(".held"); c.className = "feuerwerk"; held.append(c); held.classList.add("nachts");
  let f = [], n = 0, letzte = performance.now(); const start = letzte, farben = ["#E0B775", "#F2CF94", "#C93A3D", "#FBF6EA", "#8FB4D6"];
  const mass = () => { c.width = held.clientWidth; c.height = held.clientHeight; }; mass(); addEventListener("resize", mass);
  const bild = (t) => {
    const d = Math.min(0.05, (t - letzte) / 1000); letzte = t;
    if (t - start < 45000 && t > n) { n = t + 350 + Math.random() * 700; const x = c.width * (0.08 + Math.random() * 0.84), y = c.height * (0.08 + Math.random() * 0.4), farbe = farben[(Math.random() * farben.length) | 0], v = 160 + Math.random() * 220;
      for (let i = 0; i < 110; i++) { const a = Math.random() * 6.283, s = v * Math.sqrt(Math.random()); f.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 1.2 + Math.random() * 0.9, farbe }); } }
    g.clearRect(0, 0, c.width, c.height);
    f = f.filter((p) => (p.l -= d) > 0);
    for (const p of f) { p.vx *= 1 - 1.3 * d; p.vy = p.vy * (1 - 1.3 * d) + 70 * d; const x = p.x, y = p.y; p.x += p.vx * d; p.y += p.vy * d; g.globalAlpha = Math.min(1, p.l); g.strokeStyle = p.farbe; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - p.vx * 0.03, y - p.vy * 0.03); g.lineTo(p.x, p.y); g.stroke(); }
    if (f.length || t - start < 45000) requestAnimationFrame(bild); else { c.remove(); held.classList.remove("nachts"); }
  };
  requestAnimationFrame(bild);
}

/* Heldenfilm: aus bei "weniger Bewegung" */
$(".held-film").forEach((v) => { if (ruhig) { v.removeAttribute("autoplay"); v.pause(); } });

/* Orte wechseln */
$("[data-orte]").forEach((o) => {
  const k = $("button", o), t = $(".orte-text", o), b = o.querySelector("img");
  k.forEach((x, i) => x.addEventListener("click", () => { k.forEach((y) => y.setAttribute("aria-pressed", y === x)); t.forEach((y, j) => (y.hidden = i !== j)); b.srcset = x.dataset.bild.replace(".webp", "-k.webp") + " 800w, " + x.dataset.bild + " 1600w"; b.src = x.dataset.bild; }));
});

/* Live vom Spielserver: Versionen, Neuigkeiten, Spielerzahl */
const el = (n, text, kinder = []) => { const e = document.createElement(n); if (text) e.textContent = text; e.append(...kinder); return e; };
async function stand() {
  let d;
  try { d = await (await fetch(B.dataset.serverAdresse + "/stand.json", { cache: "no-store", signal: AbortSignal.timeout(8000) })).json(); }
  catch { $("[data-fehlt]").forEach((e) => (e.hidden = false)); return; }
  $("[data-fehlt]").forEach((e) => (e.hidden = true));
  const schief = d.zeit * 1000 - Date.now(); if (!probe) versatz = Math.abs(schief) > 60000 ? schief : 0;
  $("[data-spiel]").forEach((e) => (e.textContent = d.spiel)); $("[data-launcher]").forEach((e) => (e.textContent = d.launcher.version)); $("[data-groesse]").forEach((e) => (e.textContent = Math.round(d.launcher.groesse / 1048576))); $("[data-summe]").forEach((e) => (e.textContent = d.launcher.sha256));
  $("[data-server]").forEach((u) => u.replaceChildren(...d.server.map((s) => {
    const an = s.zustand === "online", li = el("li", "", [el("strong", s.name), " ", el("span", an ? (de ? `online, ${s.spieler} von ${s.slots} Spielern` : `online, ${s.spieler} of ${s.slots} players`) : s.zustand === "coming soon" ? (s.hinweis === "next month" ? (de ? "kommt nächsten Monat" : "coming next month") : de ? "kommt bald" : "coming soon") : de ? "gerade nicht erreichbar" : "currently offline")]); if (an) li.className = "an"; return li; })));
  $("[data-neues]").forEach((w) => { const n = +w.dataset.neues; w.replaceChildren(...d.verlauf.filter((v) => n > 1 || v.teil !== "launcher").slice(0, n).map((v) => {
    const zeit = el("time", new Intl.DateTimeFormat(de ? "de-DE" : "en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(v.datum))), p = el("p", "", [zeit]); zeit.dateTime = v.datum; p.className = "klein";
    return el("article", "", [el("h3", (v.teil === "launcher" ? "Launcher " : "Last Crusade ") + v.version), p, el("ul", "", (v.texte[de ? "de" : "en"] || "").split("\n").filter(Boolean).map((z) => el("li", z)))]); })); });
}
if ($("[data-launcher], [data-server], [data-neues]").length || B.dataset.beginn) { stand(); setInterval(() => { if (!document.hidden) stand(); }, 60000); }

/* An- und Abmeldelinks aus früheren E-Mails */
$("[data-post]").forEach((w) => {
  const code = new URLSearchParams(location.search).get("token")?.trim(), k = w.querySelector("button"), m = w.querySelector("[data-meldung]");
  if (!code) { m.textContent = w.dataset.ungueltig; return; }
  k.hidden = false;
  k.addEventListener("click", async () => {
    k.disabled = true;
    try {
      const r = await fetch(B.dataset.postAdresse, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: w.dataset.post, token: code }) });
      m.textContent = r.ok ? w.dataset.fertig : r.status === 400 || r.status === 404 ? w.dataset.ungueltig : w.dataset.fehler; k.hidden = r.ok || r.status === 400 || r.status === 404;
    } catch { m.textContent = w.dataset.fehler; }
    k.disabled = false;
  });
});
