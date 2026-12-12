/* ---- Animated water (canvas caustics) — fallback/underlay for hero video ---- */
function water(canvas, opts = {}) {
  const ctx = canvas.getContext("2d");
  const blobs = Array.from({ length: opts.count || 9 }, (_, i) => ({
    x: Math.random(), y: Math.random(), r: 0.25 + Math.random() * 0.35,
    sx: (Math.random() - 0.5) * 0.00025, sy: (Math.random() - 0.5) * 0.00025,
    hue: i % 3
  }));
  const colors = ["rgba(95,224,220,", "rgba(27,122,140,", "rgba(11,58,82,"];
  let w, h, dpr;
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = canvas.width = canvas.clientWidth * dpr;
    h = canvas.height = canvas.clientHeight * dpr;
  };
  size(); addEventListener("resize", size);
  let t = 0;
  (function frame() {
    t += 1;
    ctx.fillStyle = "#03111c"; ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    blobs.forEach((b, i) => {
      b.x += b.sx + Math.sin(t / 400 + i) * 0.0002; b.y += b.sy + Math.cos(t / 500 + i) * 0.0002;
      if (b.x < -0.2 || b.x > 1.2) b.sx *= -1; if (b.y < -0.2 || b.y > 1.2) b.sy *= -1;
      const R = b.r * Math.max(w, h);
      const g = ctx.createRadialGradient(b.x * w, b.y * h, 0, b.x * w, b.y * h, R);
      g.addColorStop(0, colors[b.hue] + (b.hue === 0 ? 0.18 : 0.35) + ")");
      g.addColorStop(1, colors[b.hue] + "0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x * w, b.y * h, R, 0, 7); ctx.fill();
    });
    // caustic light lines
    ctx.strokeStyle = "rgba(160,255,250,0.045)"; ctx.lineWidth = 1.2 * dpr;
    for (let k = 0; k < 14; k++) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 24 * dpr) {
        const y = (k / 14) * h + Math.sin(x / (120 * dpr) + t / 90 + k) * 22 * dpr + Math.sin(x / (47 * dpr) - t / 60) * 8 * dpr;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalCompositeOperation = "source-over";
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) requestAnimationFrame(frame);
  })();
}
document.querySelectorAll("canvas[data-water]").forEach((c) => water(c));

