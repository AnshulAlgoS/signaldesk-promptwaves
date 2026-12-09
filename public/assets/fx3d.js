/* 3D hero (Three.js): a wall of real mosaic tiles (same tesserae textures as the DOM tiles) floating in perspective,
   plus small tumbling tiles. Mouse parallax + scroll-driven rotation. Needs Tiles from tiles.js. */
(function () {
  const cv = document.getElementById("gl");
  if (!cv || !window.THREE || !window.Tiles) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({canvas: cv, antialias: true, alpha: true}); } catch (e) { return; }
  renderer.setPixelRatio(1); renderer.setClearColor(0x000000, 0); renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 100); cam.position.set(0, 0, 11);
  scene.add(new THREE.AmbientLight(0xffffff, .7));
  const dl = new THREE.DirectionalLight(0xfff1c8, .55); dl.position.set(4, 6, 8); scene.add(dl);
  

  const edge = new THREE.MeshLambertMaterial({color: 0x33334a});
  const tex = {};
  const T = t => tex[t] || (tex[t] = Object.assign(new THREE.CanvasTexture(Tiles.draw(t, 256)), {anisotropy: 1, encoding: THREE.sRGBEncoding}));
  const mk = (type, s) => {
    const front = new THREE.MeshLambertMaterial({map: T(type)});
    const m = new THREE.Mesh(new THREE.BoxGeometry(s, s, s * .14), [edge, edge, edge, edge, front, front]); return m;
  };

  const wall = new THREE.Group(); scene.add(wall);
  const S = 1.55, G = 1.62;
  const layout = [[1, 0, "diamond"], [0, 1, "butterfly"], [1, 1, "circle"], [1, 2, "star"], [0, 3, "diamond"], [1, 3, "butterfly"], [2, 1, "starOrange"], [2, 2, "butterfly"], [0, 2, "starOrange"]];
  const tiles = layout.map(([c, r, type], i) => {
    const m = mk(type, S); m.position.set((c - .5) * G, (1.5 - r) * G, 0); m.userData = {ph: i * .9, base: m.position.clone()}; wall.add(m); return m;
  });
  const bits = []; // tumbling small tiles in depth
  for (let i = 0; i < 6; i++) {
    const m = mk(Tiles.TYPES[i % 5], .5 + Math.random() * .35);
    m.position.set((Math.random() - .5) * 13, (Math.random() - .5) * 8, -2 - Math.random() * 6);
    m.userData = {sp: [Math.random() * .6 + .1, Math.random() * .6 + .1], ph: Math.random() * 6, y0: m.position.y}; scene.add(m); bits.push(m);
  }

  let mx = 0, my = 0, tx = 0, ty = 0, sy = 0;
  addEventListener("pointermove", e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; });
  addEventListener("scroll", () => { sy = scrollY; }, {passive: true});
  function size() {
    const w = cv.clientWidth, h = cv.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h;
    const narrow = innerWidth < 900; cam.position.z = narrow ? 17 : w < 1200 ? 14 : 11.5; wall.position.set(narrow ? 0 : w < 1200 ? 5.6 : 5.0, narrow ? 3.4 : 0, 0);
    wall.scale.setScalar(narrow ? .75 : w < 1200 ? .85 : 1); cv.style.opacity = narrow ? .25 : 1; cam.updateProjectionMatrix();
  }
  addEventListener("resize", size); size();
  let visible = true; new IntersectionObserver(en => { visible = en[0].isIntersecting; }).observe(cv);
  const clock = new THREE.Clock(); let frozen = false;
  let acc = 0, cnt = 0, last = performance.now();
  function frame() {
    requestAnimationFrame(frame); if (!visible) { last = performance.now(); return; }
    const now = performance.now(), dt = now - last; last = now; if (dt > 250 || document.hidden) return; acc += dt; cnt++;
    if (cnt === 90) { if (acc / cnt > 26) { renderer.render(scene, cam); cv.dataset.frozen = "1"; frozen = true; } acc = 0; cnt = 0; }
    if (frozen) return;
    const t = clock.getElapsedTime(), k = Math.min(sy / innerHeight, 1.5);
    tx += (mx - tx) * .05; ty += (my - ty) * .05;
    wall.rotation.y = -.42 + tx * .35 + k * 1.1; wall.rotation.x = .12 + ty * .2 - k * .2;
    tiles.forEach(m => { const u = m.userData; m.position.z = Math.sin(t * .9 + u.ph) * .22; m.position.y = u.base.y + Math.sin(t * .7 + u.ph) * .06; m.rotation.z = Math.sin(t * .5 + u.ph) * .04; });
    bits.forEach(m => { const u = m.userData; m.rotation.x += u.sp[0] * .01; m.rotation.y += u.sp[1] * .01; m.position.y = u.y0 + Math.sin(t * .5 + u.ph) * .5; });
    cam.position.x = tx * .6; cam.position.y = -ty * .4; cam.lookAt(wall.position.x * .5, wall.position.y * .3, 0);
    renderer.render(scene, cam);
  }
  if (reduce) { renderer.render(scene, cam); } else frame();
})();
