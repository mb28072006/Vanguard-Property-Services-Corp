/* ==========================================================
   PRICING — single source of truth for the website + portal.
   Change a number here and every quote updates automatically.
   ========================================================== */
window.PRICING = {
  currency: "CAD",
  rugs: {
    synthetic: { label: "Synthetic rug", price: 60 },
    natural:   { label: "Natural fiber rug (wool, silk, jute, cotton)", price: 80 }
  },
  // Add-ons are charged PER RUG when ADDON_PER_RUG is true,
  // or once per order when false.
  ADDON_PER_RUG: true,
  addons: {
    stain:       { label: "Stain treatment",          price: 30, note: "Targeted spot & stain removal" },
    pee:         { label: "Pet urine treatment",      price: 30, note: "Enzyme flush for pet accidents" },
    odor:        { label: "Odour removal",            price: 30, note: "Deep deodorizing treatment" },
    scotchgard:  { label: "Scotchgard protection",    price: 30, note: "Repels future spills & stains" }
  },
  services: {
    pickup: { label: "Pickup & delivery", price: 100, note: "Door-to-door, flat rate" }
  },
  taxNote: "Plus applicable taxes"
};

/* Calculate a quote.
   input = { synthetic: n, natural: n, addons: ['stain', ...], pickup: bool } */
window.calcQuote = function (input) {
  const P = window.PRICING;
  const s = Math.max(0, parseInt(input.synthetic, 10) || 0);
  const n = Math.max(0, parseInt(input.natural, 10) || 0);
  const rugCount = s + n;
  const lines = [];

  if (s) lines.push({ label: `${s} × ${P.rugs.synthetic.label}`, amount: s * P.rugs.synthetic.price });
  if (n) lines.push({ label: `${n} × Natural fiber rug`, amount: n * P.rugs.natural.price });

  (input.addons || []).forEach((key) => {
    const a = P.addons[key];
    if (!a) return;
    const qty = P.ADDON_PER_RUG ? rugCount : 1;
    if (qty) lines.push({ label: P.ADDON_PER_RUG ? `${a.label} × ${qty}` : a.label, amount: qty * a.price });
  });

  if (input.pickup) lines.push({ label: P.services.pickup.label, amount: P.services.pickup.price });

  const total = lines.reduce((t, l) => t + l.amount, 0);
  return { lines, total, rugCount };
};

window.money = (v) => "$" + v.toLocaleString("en-CA", { minimumFractionDigits: 0 });
