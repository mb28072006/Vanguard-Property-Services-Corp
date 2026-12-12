/* ================= In-store client check-in portal =================
   DEMO STORAGE: submissions are kept in this browser's localStorage.
   On the real site, replace saveCheckin() with a POST to your backend
   (e.g. Formspree, a serverless function, or your booking system).
   ==================================================================== */
const P = window.PRICING;
const form = document.getElementById("checkin");
const stages = [...form.querySelectorAll(".stage")];
const bars = [...form.querySelectorAll(".progress i")];
const errEl = document.getElementById("err");
const nextBtn = document.getElementById("next"), backBtn = document.getElementById("back");
let step = 0;

// Order state, optionally prefilled from the website quote (?s=1&n=2&a=stain,odor&p=1)
const qs = new URLSearchParams(location.search);
const order = {
  synthetic: +qs.get("s") || 0,
  natural: +qs.get("n") || 0,
  addons: (qs.get("a") || "").split(",").filter((k) => P.addons[k]),
  pickup: qs.get("p") === "1"
};

/* ---- Add-on checklist ---- */
const addonBox = document.getElementById("addonChecks");
addonBox.innerHTML = Object.entries(P.addons).map(([k, a]) =>
  `<label class="check"><input type="checkbox" value="${k}" ${order.addons.includes(k) ? "checked" : ""}><span class="box"></span><span class="t">${a.label}<small>${a.note} · +${money(a.price)}${P.ADDON_PER_RUG ? " / rug" : ""}</small></span></label>`
).join("") +
  `<label class="check wide"><input type="checkbox" value="pickup" ${order.pickup ? "checked" : ""}><span class="box"></span><span class="t">${P.services.pickup.label}<small>${P.services.pickup.note} · +${money(P.services.pickup.price)}</small></span></label>`;

addonBox.addEventListener("change", () => {
  order.addons = [...addonBox.querySelectorAll("input:checked")].map((i) => i.value).filter((v) => v !== "pickup");
  order.pickup = !!addonBox.querySelector('input[value="pickup"]:checked');
  render();
});

form.addEventListener("click", (e) => {
  const b = e.target.closest("[data-step]"); if (!b) return;
  const k = b.dataset.key; order[k] = Math.max(0, Math.min(50, order[k] + +b.dataset.step)); render();
});

function render() {
  form.querySelectorAll("[data-out]").forEach((o) => (o.textContent = order[o.dataset.out]));
  const r = calcQuote(order);
  const linesHtml = r.lines.length
    ? r.lines.map((l) => `<div class="line"><span>${l.label}</span><span>${money(l.amount)}</span></div>`).join("")
    : `<div class="line"><span>No rugs added yet</span></div>`;
  document.getElementById("sideSummary").innerHTML = linesHtml;
  document.getElementById("reviewSummary").innerHTML = linesHtml;
  document.getElementById("sideTotal").textContent = money(r.total);
  document.querySelectorAll(".runTotal").forEach((el) => (el.textContent = money(r.total)));
  return r;
}

/* ---- Signature pad ---- */
const sig = document.getElementById("sig");
const sctx = sig.getContext("2d");
let drawing = false, signed = false, last = null;
function sizeSig() {
  const d = devicePixelRatio || 1;
  sig.width = sig.clientWidth * d; sig.height = sig.clientHeight * d;
  sctx.scale(d, d); sctx.lineWidth = 2.2; sctx.lineCap = "round"; sctx.lineJoin = "round"; sctx.strokeStyle = "#062235";
  signed = false;
}
const pos = (e) => { const r = sig.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
sig.addEventListener("pointerdown", (e) => { drawing = true; last = pos(e); sig.setPointerCapture(e.pointerId); });
sig.addEventListener("pointermove", (e) => {
  if (!drawing) return;
  const p = pos(e);
  sctx.beginPath(); sctx.moveTo(last.x, last.y);
  sctx.quadraticCurveTo(last.x, last.y, (p.x + last.x) / 2, (p.y + last.y) / 2); sctx.lineTo(p.x, p.y); sctx.stroke();
  last = p; signed = true;
});
["pointerup", "pointercancel", "pointerleave"].forEach((ev) => sig.addEventListener(ev, () => (drawing = false)));
document.getElementById("sigClear").addEventListener("click", () => { sctx.clearRect(0, 0, sig.width, sig.height); signed = false; });

/* ---- Wizard ---- */
function validate(i) {
  const f = form.elements;
  if (i === 0) {
    if (!f.name.value.trim()) return "Please enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(f.email.value.trim())) return "Please enter a valid email.";
  }
  if (i === 1 && order.synthetic + order.natural === 0) return "Please add at least one rug.";
  if (i === 2 && order.pickup && !f.address.value.trim()) return "Pickup & delivery selected — please go back and add your address.";
  if (i === 3) {
    if (!f.agree.checked) return "Please agree to the terms & conditions.";
    if (!signed) return "Please sign in the box.";
  }
  return "";
}
function go(i) {
  step = i;
  stages.forEach((s, k) => s.classList.toggle("active", k === i));
  bars.forEach((b, k) => b.classList.toggle("on", k <= i));
  backBtn.style.visibility = i > 0 && i < 4 ? "visible" : "hidden";
  document.getElementById("navBtns").style.display = i === 4 ? "none" : "flex";
  nextBtn.innerHTML = i === 3 ? "Complete check-in ✓" : 'Continue <span class="arrow">→</span>';
  errEl.textContent = "";
  if (i === 3) requestAnimationFrame(sizeSig);
  scrollTo({ top: 0, behavior: "smooth" });
}
nextBtn.addEventListener("click", () => {
  const msg = validate(step);
  if (msg) { errEl.textContent = msg; return; }
  if (step === 3) return submit();
  go(step + 1);
});
backBtn.addEventListener("click", () => go(Math.max(0, step - 1)));

/* ---- Submit ---- */
const KEY = "osrc_checkins";
const all = () => JSON.parse(localStorage.getItem(KEY) || "[]");
function saveCheckin(rec) { const list = all(); list.unshift(rec); localStorage.setItem(KEY, JSON.stringify(list)); }

function submit() {
  const f = form.elements, r = render();
  const rec = {
    ticket: "RC-" + Date.now().toString(36).slice(-5).toUpperCase(),
    time: new Date().toISOString(),
    name: f.name.value.trim(), email: f.email.value.trim(), phone: f.phone.value.trim(), address: f.address.value.trim(),
    notes: f.notes.value.trim(),
    synthetic: order.synthetic, natural: order.natural, addons: order.addons, pickup: order.pickup,
    lines: r.lines, total: r.total, agreed: true,
    signature: sig.toDataURL("image/png")
  };
  saveCheckin(rec);
  document.getElementById("doneName").textContent = rec.name.split(" ")[0];
  document.getElementById("ticket").textContent = rec.ticket;
  document.getElementById("receipt").innerHTML =
    `<div class="summary">${r.lines.map((l) => `<div class="line"><span>${l.label}</span><span>${money(l.amount)}</span></div>`).join("")}</div>
     <div class="total"><span>Total</span><strong>${money(r.total)}</strong></div><div class="tax">${P.taxNote}</div>
     <p style="margin-top:18px;font-size:.8rem;color:var(--muted)">Signed ${new Date(rec.time).toLocaleString("en-CA")} · ${rec.email}</p>
     <img src="${rec.signature}" alt="Signature" style="max-height:70px;background:#fff;border-radius:8px;margin-top:8px">`;
  go(4);
}

document.getElementById("nextClient").addEventListener("click", () => {
  form.reset();
  Object.assign(order, { synthetic: 0, natural: 0, addons: [], pickup: false });
  history.replaceState(null, "", location.pathname);
  render(); go(0);
});

/* ---- Staff view ---- */
const staff = document.getElementById("staff");
function showStaff(on) {
  form.style.display = on ? "none" : "block";
  staff.style.display = on ? "block" : "none";
  if (!on) return;
  const rows = all();
  document.getElementById("staffRows").innerHTML = rows.length ? rows.map((c) =>
    `<tr><td>${c.ticket}</td><td>${new Date(c.time).toLocaleString("en-CA", { dateStyle: "short", timeStyle: "short" })}</td>
     <td>${esc(c.name)}<br><small style="color:var(--muted)">${esc(c.email)}</small></td>
     <td>${c.synthetic} syn · ${c.natural} nat</td>
     <td>${[...c.addons, c.pickup ? "pickup" : ""].filter(Boolean).join(", ") || "—"}</td>
     <td>${money(c.total)}</td><td><img src="${c.signature}" alt="sig"></td></tr>`).join("")
    : `<tr><td colspan="7" style="color:var(--muted)">No check-ins yet.</td></tr>`;
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
addEventListener("hashchange", () => showStaff(location.hash === "#staff"));
document.getElementById("closeStaff").addEventListener("click", (e) => { e.preventDefault(); history.replaceState(null, "", location.pathname); showStaff(false); });
document.getElementById("exportCsv").addEventListener("click", () => {
  const cols = ["ticket", "time", "name", "email", "phone", "address", "synthetic", "natural", "addons", "pickup", "total", "notes"];
  const csv = [cols.join(",")].concat(all().map((c) => cols.map((k) => `"${String(Array.isArray(c[k]) ? c[k].join(" ") : c[k] ?? "").replace(/"/g, '""')}"`).join(","))).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "checkins.csv"; a.click();
});

render();
showStaff(location.hash === "#staff");
