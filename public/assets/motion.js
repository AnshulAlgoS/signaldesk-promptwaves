/* Motion layer: Lenis smooth scroll, GSAP ScrollTrigger reveals, 3D tilt cards, cursor glow, glitch title, counters. */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // cursor glow + dot
  const glow = document.createElement("div"); glow.className = "cursor-glow"; document.body.appendChild(glow);
  addEventListener("pointermove", e => { glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; });

  // 3D tilt on any .tilt, also applied to elements added later (forecast cards etc.)
  document.addEventListener("pointermove", e => {
    const el = e.target.closest && e.target.closest(".tilt"); document.querySelectorAll(".tilt.hot").forEach(x => { if (x !== el) { x.classList.remove("hot"); x.style.transform = ""; } });
    if (!el || reduce) return; const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    el.classList.add("hot"); el.style.transform = `perspective(800px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg) translateZ(6px)`;
    el.style.setProperty("--mx", (x + .5) * 100 + "%"); el.style.setProperty("--my", (y + .5) * 100 + "%");
  });

  if (!window.gsap) return;
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis && !reduce) {
    const lenis = new Lenis({lerp: .09}); lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener("click", e => { const t = document.querySelector(a.getAttribute("href")); if (t) { e.preventDefault(); lenis.scrollTo(t, {offset: -60}); } }));
  }
  if (reduce) return;

  // hero intro
  gsap.from(".hero-copy .eyebrow, .hero-copy .lede, .hero-copy .cta, .hero-copy .stats", {y: 30, opacity: 0, duration: 1, stagger: .12, ease: "power3.out", delay: .2});
  gsap.from("h1 .w", {yPercent: 110, opacity: 0, rotateX: -50, duration: 1.1, stagger: .09, ease: "expo.out", delay: .1});
  gsap.to(".hero-copy", {yPercent: -12, opacity: .2, ease: "none", scrollTrigger: {trigger: ".hero", start: "top top", end: "bottom top", scrub: true}});

  // section reveals
  gsap.utils.toArray("section.wrap").forEach(sec => {
    gsap.from(sec.querySelectorAll(":scope > .eyebrow, :scope > h2, :scope > .sub"), {y: 40, opacity: 0, duration: .9, stagger: .1, ease: "power3.out", scrollTrigger: {trigger: sec, start: "top 80%"}});
  });
  gsap.from(".pipe li", {y: 60, opacity: 0, rotateX: -18, transformOrigin: "50% 100%", duration: .9, stagger: .08, ease: "power3.out", scrollTrigger: {trigger: ".pipe", start: "top 82%"}});
  gsap.utils.toArray(".grid2 > .card, .grid3 > .card, .card.live, .seg, .disclosure").forEach(el => gsap.from(el, {y: 50, opacity: 0, duration: .9, ease: "power3.out", scrollTrigger: {trigger: el, start: "top 88%"}}));
  // forecast cards animate in once they are rendered
  const mo = new MutationObserver(() => { const fcs = document.querySelectorAll(".fc:not(.in)"); if (!fcs.length) return;
    fcs.forEach((el, i) => { el.classList.add("in"); gsap.from(el, {x: i % 2 ? 60 : -60, opacity: 0, duration: .8, ease: "power3.out", scrollTrigger: {trigger: el, start: "top 92%"}}); }); });
  mo.observe(document.getElementById("forecasts"), {childList: true});

  // marquee speeds up with scroll velocity
  const mq = document.querySelector(".marquee-track");
  if (mq) ScrollTrigger.create({onUpdate: s => { mq.style.animationDuration = Math.max(8, 30 - Math.abs(s.getVelocity()) / 120) + "s"; }});

  // count-up for hero stats once they are rendered
  const so = new MutationObserver(() => {
    document.querySelectorAll("#heroStats dt:not(.cu)").forEach(dt => {
      dt.classList.add("cu"); const m = dt.textContent.match(/^([\d.]+)(%?)$/); if (!m) return; const end = parseFloat(m[1]), dec = (m[1].split(".")[1] || "").length, o = {v: 0};
      gsap.to(o, {v: end, duration: 1.8, ease: "power2.out", delay: .5, onUpdate: () => { dt.textContent = o.v.toFixed(dec) + m[2]; }});
    });
  });
  so.observe(document.getElementById("heroStats"), {childList: true});
})();
