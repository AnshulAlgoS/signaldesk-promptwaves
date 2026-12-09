/* Light motion layer (no GSAP/Lenis, native scroll): 3D flip reveals, rotating tile-wall strips, stat count-up. */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // 3D flip-in reveals
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), {rootMargin: "0px 0px -8% 0px", threshold: .05});
  function reveal(root) {
    $$(".pipe li, .fc, .card, .eyebrow, h2, .sub, .seg, .disclosure, .tab", root).forEach(el => {
      if (el.classList.contains("rv") || el.closest(".hero")) return;
      const sib = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
      el.classList.add("rv"); el.style.transitionDelay = Math.min(sib, 8) * 60 + "ms"; io.observe(el);
    });
  }
  if (!reduce) {
    reveal(document);
    new MutationObserver(() => reveal(document.getElementById("forecasts"))).observe(document.getElementById("forecasts"), {childList: true});
  }

  // rotating 3D tile-wall strips between sections
  const strips = [];
  if (window.Tiles) $$("main > section.wrap").slice(1).forEach(sec => {
    const s = document.createElement("div"); s.className = "strip"; s.setAttribute("aria-hidden", "true");
    const n = Math.ceil(innerWidth / 92) + 1, cells = [];
    for (let i = 0; i < n; i++) {
      const c = document.createElement("div"); c.className = "cell";
      const a = document.createElement("i"), b = document.createElement("i"); a.className = "face"; b.className = "face b";
      a.style.backgroundImage = `url(${Tiles.url(Tiles.TYPES[i % 5])})`; b.style.backgroundImage = `url(${Tiles.url(Tiles.TYPES[(i + 2) % 5])})`;
      c.append(a, b); s.appendChild(c); cells.push(c);
    }
    sec.before(s); strips.push({s, cells});
  });
  let tick = false;
  function update() {
    tick = false; const vh = innerHeight;
    for (const {s, cells} of strips) {
      const r = s.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) continue;
      const p = r.top / vh;
      cells.forEach((c, i) => { c.style.transform = `rotateY(${((1 - p) * 540 + i * 24) % 360}deg)`; });
    }
  }
  if (!reduce && strips.length) { addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(update); } }, {passive: true}); update(); }

  // hero stat count-up
  new MutationObserver(() => {
    $$("#heroStats dt:not(.cu)").forEach(dt => {
      dt.classList.add("cu"); const m = dt.textContent.match(/^([\d.]+)(%?)$/); if (!m || reduce) return;
      const end = parseFloat(m[1]), dec = (m[1].split(".")[1] || "").length, t0 = performance.now();
      (function step(t) { const k = Math.min((t - t0) / 1400, 1); dt.textContent = (end * (1 - Math.pow(1 - k, 3))).toFixed(dec) + m[2]; if (k < 1) requestAnimationFrame(step); })(t0);
    });
  }).observe(document.getElementById("heroStats"), {childList: true});
})();
