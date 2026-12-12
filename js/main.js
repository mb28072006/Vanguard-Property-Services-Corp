/* ================= Site interactions ================= */

/* ---- Nav ---- */
const nav = document.querySelector(".nav");
addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 40), { passive: true });
document.querySelector(".burger")?.addEventListener("click", () => nav.classList.toggle("open"));
document.querySelectorAll(".nav-links a").forEach((a) => a.addEventListener("click", () => nav.classList.remove("open")));

/* ---- Reveal on scroll ---- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

/* ---- Hero video: fades in only if the file exists ---- */
const heroVid = document.querySelector(".hero-media video");
heroVid?.addEventListener("canplay", () => heroVid.classList.add("ready"));

/* ---- Film tiles: show video if present, otherwise elegant placeholder ---- */
document.querySelectorAll(".film").forEach((f) => {
  const v = f.querySelector("video");
  v.addEventListener("loadeddata", () => f.querySelector(".placeholder")?.remove());
  f.addEventListener("mouseenter", () => v.play().catch(() => {}));
  f.addEventListener("mouseleave", () => v.pause());
  f.addEventListener("click", () => { v.muted = false; v.controls = true; v.play().catch(() => {}); });
});

/* ---- Price list (rendered from PRICING) ---- */
const P = window.PRICING;
const list = document.getElementById("priceList");
if (list) {
  const row = (name, note, amt, suffix = "") =>
    `<div class="price-row"><div class="name">${name}${note ? `<small>${note}</small>` : ""}</div><div class="amt">${money(amt)}${suffix}</div></div>`;
  list.innerHTML =
    `<div class="price-group">Rug cleaning · per rug</div>` +
    row("Synthetic", "Polypropylene, nylon, polyester, viscose blends", P.rugs.synthetic.price) +
    row("Natural fiber", "Wool, silk, jute, sisal, cotton, hand-knotted", P.rugs.natural.price) +
    `<div class="price-group">Add-ons · ${P.ADDON_PER_RUG ? "per rug" : "per order"}</div>` +
    Object.values(P.addons).map((a) => row(a.label, a.note, a.price)).join("") +
    `<div class="price-group">Convenience</div>` +
    row(P.services.pickup.label, P.services.pickup.note, P.services.pickup.price);
}

/* ---- Instant quote ---- */
const q = { synthetic: 1, natural: 0, addons: [], pickup: false };
const quoteEl = document.getElementById("quote");
if (quoteEl) {
  // build add-on checks
  const checks = quoteEl.querySelector(".checks");
  checks.innerHTML = Object.entries(P.addons).map(([k, a]) =>
    `<label class="check"><input type="checkbox" value="${k}"><span class="box"></span><span class="t">${a.label.replace(" treatment", "").replace(" protection", "")}<small>+${money(a.price)}${P.ADDON_PER_RUG ? " / rug" : ""}</small></span></label>`
  ).join("") +
    `<label class="check wide"><input type="checkbox" value="pickup"><span class="box"></span><span class="t">${P.services.pickup.label}<small>+${money(P.services.pickup.price)} flat · we collect & return</small></span></label>`;

  quoteEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-step]"); if (!b) return;
    const key = b.dataset.key; q[key] = Math.max(0, Math.min(50, q[key] + +b.dataset.step)); render();
  });
  quoteEl.addEventListener("change", () => {
    q.addons = [...quoteEl.querySelectorAll(".checks input:checked")].map((i) => i.value).filter((v) => v !== "pickup");
    q.pickup = !!quoteEl.querySelector('input[value="pickup"]:checked'); render();
  });
  function render() {
    quoteEl.querySelector('[data-out="synthetic"]').textContent = q.synthetic;
    quoteEl.querySelector('[data-out="natural"]').textContent = q.natural;
    const r = calcQuote(q);
    quoteEl.querySelector(".summary").innerHTML = r.lines.length
      ? r.lines.map((l) => `<div class="line"><span>${l.label}</span><span>${money(l.amount)}</span></div>`).join("")
      : `<div class="line"><span>Add a rug to begin</span></div>`;
    const t = quoteEl.querySelector(".total strong");
    animateNum(t, r.total);
    const book = quoteEl.querySelector(".btn");
    const params = new URLSearchParams({ s: q.synthetic, n: q.natural, a: q.addons.join(","), p: q.pickup ? 1 : 0 });
    book.href = "portal.html?" + params;
  }
  render();
}
function animateNum(el, to) {
  const from = +el.dataset.v || 0; el.dataset.v = to;
  const start = performance.now();
  (function tick(now) {
    const k = Math.min(1, (now - start) / 500), e = 1 - Math.pow(1 - k, 3);
    el.textContent = money(Math.round(from + (to - from) * e));
    if (k < 1) requestAnimationFrame(tick);
  })(start);
}

/* ---- Reviews: two marquees, opposite directions ---- */
/* SAMPLE REVIEWS — replace with real Google reviews before going live. */
const REVIEWS = [
  ["Sarah M.", "Our wool rug came back softer than the day we bought it. Pickup and delivery made it effortless."],
  ["Daniel K.", "The pet stain I'd given up on is completely gone. No odour at all. Genuinely impressed."],
  ["Priya R.", "Professional from the first call. They explained everything and the price was exactly as quoted."],
  ["James T.", "Antique Persian handled with real care. The colours are vibrant again."],
  ["Emily L.", "Booked online in two minutes, rug was back in a few days, wrapped beautifully."],
  ["Marc D.", "Scotchgard was worth it — already survived a red-wine spill."],
  ["Olivia S.", "They came to our office and cleaned on site. Zero disruption, spotless result."],
  ["Ahmed H.", "Transparent pricing, no surprises. The jute rug I thought was ruined looks new."],
  ["Chloe B.", "Third time using them. Consistent, friendly and the rugs smell incredible."],
  ["Ryan P.", "Kids + dog = disaster rug. Now it's the nicest thing in the living room again."]
];
const card = ([n, t]) =>
  `<article class="review"><div class="stars">★★★★★</div><p>“${t}”</p><div class="who"><span class="av">${n.split(" ").map((x) => x[0]).join("")}</span><span><b>${n}</b>Verified client</span></div></article>`;
function fillMarquee(el, items) {
  const html = items.map(card).join("");
  el.innerHTML = `<div class="track">${html}</div><div class="track" aria-hidden="true">${html}</div>`;
}
const m1 = document.getElementById("marqueeA"), m2 = document.getElementById("marqueeB");
if (m1) fillMarquee(m1, REVIEWS.slice(0, 5).concat(REVIEWS.slice(0, 5)));
if (m2) fillMarquee(m2, REVIEWS.slice(5).concat(REVIEWS.slice(5)));

document.getElementById("year") && (document.getElementById("year").textContent = new Date().getFullYear());
