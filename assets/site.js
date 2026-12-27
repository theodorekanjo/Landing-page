/* The light in the room, titles that rise, one wide picture that parts into clips, and the demo. Taken from Moltiplaya's own front page. */
(() => {
"use strict";
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];

/* the light: small pictures, drawn once (see site.css) */
function canvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; }
function spots(g, w, h, list) {
  for (const [x, y, r, col, a] of list) { const k = g.createRadialGradient(x * w, y * h, 0, x * w, y * h, r * w); k.addColorStop(0, `rgba(${col},${a})`); k.addColorStop(1, `rgba(${col},0)`); g.fillStyle = k; g.fillRect(0, 0, w, h); }
}
for (const el of $$(".lacq")) {
  const [c, g] = canvas(64, 64); c.className = "silk"; g.fillStyle = "#123024"; g.fillRect(0, 0, 64, 64);
  spots(g, 64, 64, [[.31, .28, .41, "34,86,63", 1], [.72, .69, .37, "22,67,47", 1], [.66, .31, .28, "214,197,154", .2]]);
  el.prepend(c);
}
{ const [c, g] = canvas(96, 60);
  g.fillStyle = "#1B2E26"; g.fillRect(0, 0, 96, 60); spots(g, 96, 60, [[.64, .36, .3, "120,142,126", .8], [.86, .7, .26, "30,90,67", 1], [.24, .8, .26, "214,197,154", .26]]);
  let k = g.createRadialGradient(80, 8, 0, 80, 8, 84); k.addColorStop(0, "rgba(12,26,20,.3)"); k.addColorStop(1, "rgba(12,22,18,.72)"); g.fillStyle = k; g.fillRect(0, 0, 96, 60);
  k = g.createLinearGradient(0, 0, 96, 0); k.addColorStop(0, "rgba(10,29,21,.62)"); k.addColorStop(1, "rgba(10,29,21,.28)"); g.fillStyle = k; g.fillRect(0, 0, 96, 60);
  $(".air").append(c); }
let t = 0;
addEventListener("scroll", () => { if (!t) document.body.classList.add("moving"); clearTimeout(t); t = setTimeout(() => { t = 0; document.body.classList.remove("moving"); }, 180); }, { passive: true });

/* titles rise word by word; a green <em> keeps its colour */
if (!matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
  for (const h of $$("[data-rise]")) {
    let n = 0;
    const split = (node) => { for (const c of [...node.childNodes]) {
      if (c.nodeType === 1) { split(c); continue; }
      const f = document.createDocumentFragment();
      for (const w of c.textContent.split(/(\s+)/)) {
        if (!w.trim()) { if (w) f.append(" "); continue; }
        const s = document.createElement("span"), i = document.createElement("i"); s.className = "up"; s.style.setProperty("--w", n++); i.textContent = w; s.append(i); f.append(s);
      }
      c.replaceWith(f);
    } };
    split(h); h.classList.add("pre");
  }
  $$(".part").forEach(e => e.classList.add("pre"));
  const seen = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; seen.unobserve(e.target);
    if (e.target.classList.contains("part")) setTimeout(() => e.target.classList.add("go5"), 900); else e.target.classList.add("seen"); }), { threshold: .15 });
  $$(".pre").forEach(e => seen.observe(e));
}

/* the demo: nothing is asked of YouTube until the person presses play */
const demo = $(".demo");
demo.addEventListener("click", () => { const f = document.createElement("iframe"); f.src = `https://www.youtube.com/embed/${demo.dataset.youtube}?autoplay=1&rel=0`; f.title = "Moltiplaya demo"; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true; const d = document.createElement("div"); d.className = "demo"; d.append(f); demo.replaceWith(d); f.focus(); }, { once: true });   /* a player inside a button takes no clicks in some browsers, so it gets its own box */

/* the waitlist: sent to Theo's n8n, which adds one row to a Google Sheet. "Saved" is said only when that row is in */
const form = $("#waitlist"), opener = $("[aria-controls=waitlist]"), told = $(".said-so");
const tell = (words, kind) => { told.className = "said-so " + (kind || ""); told.textContent = words; };
opener.addEventListener("click", () => { form.hidden = !form.hidden; opener.setAttribute("aria-expanded", !form.hidden); if (!form.hidden) form.elements.name.focus(); });
form.addEventListener("input", (e) => { e.target.removeAttribute("aria-invalid"); if (told.classList.contains("bad")) tell(""); });
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const { name, email } = form.elements, send = form.querySelector(".cta");
  if (send.disabled) return;
  const wrong = !name.value.trim() ? [name, "Please add your name."] : !email.value.trim() || !email.validity.valid ? [email, "Please check your email address."] : null;
  if (wrong) { wrong[0].setAttribute("aria-invalid", "true"); wrong[0].focus(); return tell(wrong[1], "bad"); }
  send.disabled = true; tell("Saving your place…");
  let out = {};
  try {
    const stop = new AbortController(), wait = setTimeout(() => stop.abort(), 25000);
    const r = await fetch(form.action, { method: "POST", body: new URLSearchParams(new FormData(form)), signal: stop.signal });
    out = await r.json(); clearTimeout(wait);
  } catch { out = {}; }
  send.disabled = false;
  if (out.ok === true) { form.hidden = true; opener.hidden = true; form.reset(); tell("You are on the list.", "good"); told.focus(); }
  else { tell(out.message || "That did not save. Please write to theo@oneway-systems.com and Theo will add you.", "bad"); told.scrollIntoView({ block: "center" }); }
});
})();
