/* 3D hero (Three.js): a glossy gold "signal" knot, drifting white "noise" particles that get pulled toward it,
   a perspective grid floor, mouse parallax and scroll-driven motion. Falls back to nothing if WebGL is unavailable. */
(function () {
  const cv = document.getElementById("gl");
  if (!cv || !window.THREE) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({canvas: cv, antialias: true, alpha: true}); } catch (e) { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x050506, 0.045);
  const cam = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
  cam.position.set(0, 0.6, 9);

  scene.add(new THREE.AmbientLight(0xffffff, 0.35));
  const l1 = new THREE.PointLight(0xffc455, 2.4, 40); l1.position.set(5, 4, 6); scene.add(l1);
  const l2 = new THREE.PointLight(0x6fa8ff, 2.2, 40); l2.position.set(-6, -2, 4); scene.add(l2);
  const l3 = new THREE.PointLight(0xff5a4e, 1.2, 30); l3.position.set(0, 5, -4); scene.add(l3);

  // signal: glossy torus knot
  const group = new THREE.Group(); scene.add(group);
  const knot = new THREE.Mesh(
    new THREE.TorusKnotGeometry(1.5, 0.42, 280, 40, 2, 3),
    new THREE.MeshPhysicalMaterial({color: 0xf5b83d, metalness: .85, roughness: .18, clearcoat: 1, clearcoatRoughness: .08, emissive: 0x3a2506, emissiveIntensity: .6})
  );
  group.add(knot);
  // wireframe shell = the "noise" layer around the signal
  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(2.9, 2), new THREE.MeshBasicMaterial({color: 0xf5b83d, wireframe: true, transparent: true, opacity: .09}));
  group.add(shell);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.5, .008, 8, 160), new THREE.MeshBasicMaterial({color: 0x9ab8ff, transparent: true, opacity: .5}));
  ring.rotation.x = Math.PI / 2.4; group.add(ring);
  const ring2 = ring.clone(); ring2.scale.setScalar(1.25); ring2.rotation.set(Math.PI / 1.9, .5, 0); ring2.material = ring.material.clone(); ring2.material.color.set(0xf5b83d); ring2.material.opacity = .35; group.add(ring2);

  // particles: noise (white) drifting inward, signal (gold) orbiting
  const P = 1400, pos = new Float32Array(P * 3), col = new Float32Array(P * 3), vel = [];
  for (let i = 0; i < P; i++) {
    const r = 3 + Math.random() * 7, th = Math.random() * 6.283, ph = Math.acos(2 * Math.random() - 1);
    pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * .7, r * Math.sin(ph) * Math.sin(th)], i * 3);
    const gold = Math.random() < .18; col.set(gold ? [1, .72, .24] : [.8, .82, .9], i * 3); vel.push(.1 + Math.random() * .4);
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute("position", new THREE.BufferAttribute(pos, 3)); pg.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({size: .045, vertexColors: true, transparent: true, opacity: .85, depthWrite: false, blending: THREE.AdditiveBlending}));
  scene.add(pts);

  // grid floor
  const grid = new THREE.GridHelper(80, 80, 0xf5b83d, 0x3a3a44); grid.position.y = -3.2;
  grid.material.transparent = true; grid.material.opacity = .28; scene.add(grid);

  let mx = 0, my = 0, tx = 0, ty = 0, sy = 0;
  addEventListener("pointermove", e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; });
  addEventListener("scroll", () => { sy = scrollY; }, {passive: true});
  function size() {
    const w = cv.clientWidth, h = cv.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h;
    cam.position.z = w < 760 ? 13 : w < 1100 ? 12 : 9.5; group.position.x = w < 760 ? 0 : w < 1100 ? 3.9 : 3; group.position.y = w < 760 ? 2.2 : 0; cam.updateProjectionMatrix();
  }
  addEventListener("resize", size); size();

  const clock = new THREE.Clock(); let visible = true;
  new IntersectionObserver(en => { visible = en[0].isIntersecting; }, {threshold: 0}).observe(cv);
  function frame() {
    requestAnimationFrame(frame); if (!visible) return;
    const t = clock.getElapsedTime(), k = Math.min(sy / innerHeight, 1.4);
    tx += (mx - tx) * .05; ty += (my - ty) * .05;
    knot.rotation.set(t * .22 + ty * .5, t * .3 + tx * .7, 0);
    shell.rotation.y = -t * .1; shell.rotation.x = t * .06; ring.rotation.z = t * .3; ring2.rotation.z = -t * .22;
    group.rotation.y = k * 1.4; group.scale.setScalar(1 - k * .25);
    cam.position.x = tx * .8; cam.position.y = .6 - ty * .5 + k * 1.2; cam.lookAt(group.position.x * .4, 0, 0);
    l1.position.x = 5 * Math.cos(t * .6); l2.position.z = 4 + 3 * Math.sin(t * .5);
    grid.position.z = (t * .8) % 1;
    const a = pg.attributes.position.array;
    for (let i = 0; i < P; i++) {
      const x = a[i * 3], y = a[i * 3 + 1], z = a[i * 3 + 2], d = Math.hypot(x - group.position.x, y, z), s = vel[i] * .004;
      // swirl around the knot and slowly spiral inward; respawn far away when absorbed ("filtered")
      a[i * 3] = x * Math.cos(s * 2) - z * Math.sin(s * 2); a[i * 3 + 2] = x * Math.sin(s * 2) + z * Math.cos(s * 2);
      if (d < 1.9) { const r = 9 + Math.random() * 3, th = Math.random() * 6.283; a[i * 3] = r * Math.cos(th) + group.position.x; a[i * 3 + 2] = r * Math.sin(th); a[i * 3 + 1] = (Math.random() - .5) * 5; }
      else { a[i * 3] -= (x - group.position.x) * s * .12; a[i * 3 + 1] -= y * s * .12; a[i * 3 + 2] -= z * s * .12; }
    }
    pg.attributes.position.needsUpdate = true;
    renderer.render(scene, cam);
  }
  if (reduce) { renderer.render(scene, cam); } else frame();
})();
