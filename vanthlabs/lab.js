/* lab.js — the lab's illustration of the text-to-motion model.
   A mannequin gestures with a phrase. The training slider blends noise with the right gesture: with little
   training the body moves at random and ignores the words; with full training it follows them.
   Illustrative only: the poses are keyframed by hand and the loss curve is drawn; nothing here is model output.
   three.js r160 is vendored in ./vendor (MIT), so the page makes no third-party requests. */
import * as THREE from './vendor/three.module.min.js';

/* Each phrase: words with their start time (s), a duration, and pose keyframes [time, pose]. */
const PHRASES = [
  { words: [['Hola,', 0], ['¿cómo', 0.95], ['estás?', 1.3]], dur: 2.6,
    keys: [[0, 'rest'], [0.25, 'wave'], [1.9, 'wave'], [2.45, 'rest']], beats: [] },
  { words: [['Aquí', 0], ['está', 0.32], ['GitHub,', 0.62], ['a', 1.35], ['tu', 1.5], ['derecha.', 1.68]], dur: 3.0,
    keys: [[0, 'rest'], [0.55, 'point'], [2.4, 'point'], [2.9, 'rest']], beats: [0.62] },
  { words: [['Ordené', 0], ['tus', 0.5], ['archivos', 0.68], ['por', 1.3], ['tipo.', 1.48]], dur: 2.8,
    keys: [[0, 'rest'], [0.2, 'present'], [2.2, 'present'], [2.7, 'rest']], beats: [0.68, 1.48] }
];
const GAP = 0.9;

/* Joint rotations [x, y, z] in radians. The figure faces the camera; its left side is +x. */
const POSES = {
  rest:    { spine: [0, 0, 0], chest: [0, 0, 0], neck: [0, 0, 0], lSh: [0, 0, 0.1], lEl: [-0.12, 0, 0], lWr: [0, 0, 0], rSh: [0, 0, -0.1], rEl: [-0.12, 0, 0], rWr: [0, 0, 0] },
  wave:    { spine: [0, 0, 0.03], chest: [0, -0.08, 0], neck: [0, -0.1, 0.08], lSh: [0, 0, 0.12], lEl: [-0.15, 0, 0], lWr: [0, 0, 0], rSh: [-0.15, 0, -2.25], rEl: [0, 0, -0.55], rWr: [0, 0, 0] },
  point:   { spine: [0, 0.12, 0], chest: [0, 0.18, 0], neck: [0, 0.42, 0], lSh: [-0.3, 0, 1.42], lEl: [-0.08, 0, 0.06], lWr: [0, 0, 0], rSh: [0, 0, -0.12], rEl: [-0.2, 0, 0], rWr: [0, 0, 0] },
  present: { spine: [0.04, 0, 0], chest: [-0.06, 0, 0], neck: [0.08, 0, 0], lSh: [-0.75, 0, 0.42], lEl: [-0.85, 0, 0], lWr: [0, 0.6, 0], rSh: [-0.75, 0, -0.42], rEl: [-0.85, 0, 0], rWr: [0, -0.6, 0] }
};
const JOINTS = Object.keys(POSES.rest);
/* how much an untrained model shakes each joint */
const NOISE_AMP = { spine: 0.22, chest: 0.3, neck: 0.4, lSh: 1.0, lEl: 0.9, lWr: 0.5, rSh: 1.0, rEl: 0.9, rWr: 0.5 };

const smooth = (x) => x * x * (3 - 2 * x);
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export function start({ canvas, chips, said, slider, out, loss }) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' }); }
  catch (e) { return false; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);

  scene.add(new THREE.HemisphereLight(0xd9c2ff, 0x1a0b0e, 1.15));
  const key = new THREE.DirectionalLight(0xffe4d2, 2.3); key.position.set(-2, 3, 3); scene.add(key);
  const rim = new THREE.DirectionalLight(0xb266ff, 2.6); rim.position.set(2.5, 2, -3); scene.add(rim);

  const world = new THREE.Group(); scene.add(world);

  /* the floor: a capture-studio disc with rings */
  const ft = document.createElement('canvas'); ft.width = ft.height = 512;
  const fx = ft.getContext('2d');
  const grd = fx.createRadialGradient(256, 256, 0, 256, 256, 256);
  grd.addColorStop(0, 'rgba(178,102,255,0.38)'); grd.addColorStop(0.6, 'rgba(178,102,255,0.10)'); grd.addColorStop(1, 'rgba(178,102,255,0)');
  fx.fillStyle = grd; fx.fillRect(0, 0, 512, 512);
  fx.strokeStyle = 'rgba(244,236,228,0.16)'; fx.lineWidth = 2;
  for (let r = 60; r < 256; r += 48) { fx.beginPath(); fx.arc(256, 256, r, 0, Math.PI * 2); fx.stroke(); }
  fx.strokeStyle = 'rgba(244,236,228,0.08)';
  fx.beginPath(); fx.moveTo(256, 20); fx.lineTo(256, 492); fx.moveTo(20, 256); fx.lineTo(492, 256); fx.stroke();
  const floorTex = new THREE.CanvasTexture(ft); floorTex.colorSpace = THREE.SRGBColorSpace;
  const floor = new THREE.Mesh(new THREE.CircleGeometry(1.4, 64), new THREE.MeshBasicMaterial({ map: floorTex, transparent: true, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2; world.add(floor);
  const st = document.createElement('canvas'); st.width = st.height = 128;
  const sx = st.getContext('2d'); const sg = sx.createRadialGradient(64, 64, 0, 64, 64, 64);
  sg.addColorStop(0, 'rgba(10,6,12,0.55)'); sg.addColorStop(1, 'rgba(10,6,12,0)'); sx.fillStyle = sg; sx.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(st), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.003; world.add(shadow);

  /* the mannequin */
  const skin = new THREE.MeshStandardMaterial({ color: 0xeee2d9, roughness: 0.5, metalness: 0 });
  const dotGeo = new THREE.SphereGeometry(0.024, 12, 8);
  const dotMat = new THREE.MeshBasicMaterial({ color: 0xff7a5c, depthTest: false, transparent: true, opacity: 0.95 });
  const J = {};
  function group(parent, x, y, z, name, dot) {
    const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
    if (name) J[name] = g;
    if (dot) { const d = new THREE.Mesh(dotGeo, dotMat); d.renderOrder = 10; g.add(d); }
    return g;
  }
  function capsule(parent, r, len, opts = {}) {
    const g = new THREE.CapsuleGeometry(r, len, 6, 16);
    if (!opts.centered) g.translate(0, -len / 2, 0);
    const m = new THREE.Mesh(g, skin); parent.add(m); return m;
  }
  const hips = group(world, 0, 0.98, 0, 'hips');
  const pelvis = capsule(hips, 0.11, 0.16, { centered: true }); pelvis.rotation.z = Math.PI / 2; pelvis.position.y = 0.02;
  const spine = group(hips, 0, 0.06, 0, 'spine');
  const torso = capsule(spine, 0.15, 0.24, { centered: true }); torso.position.y = 0.2; torso.scale.set(1, 1, 0.72);
  const chest = group(spine, 0, 0.34, 0, 'chest');
  const yoke = capsule(chest, 0.075, 0.28, { centered: true }); yoke.rotation.z = Math.PI / 2; yoke.position.y = 0.03; yoke.scale.set(1, 1, 0.8);
  const neck = group(chest, 0, 0.1, 0, 'neck', true);
  const nk = capsule(neck, 0.045, 0.05, { centered: true }); nk.position.y = 0.04;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 32, 24), skin); head.position.y = 0.17; head.scale.set(0.92, 1.08, 1); neck.add(head);
  function arm(side, p) {
    const sh = group(chest, side * 0.2, 0.04, 0, p + 'Sh', true);
    capsule(sh, 0.052, 0.24);
    const el = group(sh, 0, -0.3, 0, p + 'El', true);
    capsule(el, 0.045, 0.22);
    const wr = group(el, 0, -0.27, 0, p + 'Wr', true);
    const hand = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.06, 4, 10), skin); hand.position.y = -0.07; hand.scale.set(1.15, 1, 0.6); wr.add(hand);
    return wr;
  }
  const lWr = arm(1, 'l'), rWr = arm(-1, 'r');
  function leg(side) {
    const hp = group(hips, side * 0.095, -0.02, 0, null, true);
    capsule(hp, 0.07, 0.36);
    const kn = group(hp, 0, -0.44, 0, null, true);
    capsule(kn, 0.058, 0.36);
    const an = group(kn, 0, -0.43, 0, null, true);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 0.22), skin); foot.position.set(0, -0.03, 0.05); an.add(foot);
  }
  leg(1); leg(-1);

  /* wrist trails: a fading string of points behind each hand */
  const TRAIL = 42;
  const trailGeo = new THREE.SphereGeometry(0.017, 8, 6);
  const trailMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false });
  const trails = [lWr, rWr].map((wr) => {
    const mesh = new THREE.InstancedMesh(trailGeo, trailMat, TRAIL);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    world.add(mesh);
    return { wr, mesh, pts: [] };
  });
  const cHead = new THREE.Color(0xff6a4d), cTail = new THREE.Color(0xb266ff), tmpC = new THREE.Color();
  const tmpV = new THREE.Vector3(), tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpS = new THREE.Vector3();
  function updateTrails(show) {
    trails.forEach((tr) => {
      tr.wr.getWorldPosition(tmpV); world.worldToLocal(tmpV);
      tr.pts.unshift(tmpV.clone()); if (tr.pts.length > TRAIL) tr.pts.pop();
      for (let i = 0; i < TRAIL; i++) {
        const p = tr.pts[Math.min(i, tr.pts.length - 1)];
        const a = 1 - i / TRAIL, s = show ? 0.25 + 0.75 * a : 0;
        tmpS.set(s, s, s); tmpM.compose(p, tmpQ, tmpS); tr.mesh.setMatrixAt(i, tmpM);
        tmpC.copy(cTail).lerp(cHead, a); tr.mesh.setColorAt(i, tmpC);
      }
      tr.mesh.instanceMatrix.needsUpdate = true; if (tr.mesh.instanceColor) tr.mesh.instanceColor.needsUpdate = true;
    });
  }

  /* untrained motion: smooth random curves per joint and axis, plus a fast jitter */
  const r = rng(7), NZ = {};
  JOINTS.forEach((j) => { NZ[j] = [0, 1, 2].map(() => [0.8 + r() * 2.2, r() * 6.28, 1.6 + r() * 3, r() * 6.28, 5 + r() * 4, r() * 6.28]); });
  const noise = (j, ax, t) => { const n = NZ[j][ax]; return 0.55 * Math.sin(n[0] * t + n[1]) + 0.3 * Math.sin(n[2] * t + n[3]) + 0.15 * Math.sin(n[4] * t * 2 + n[5]); };

  /* state */
  let phrase = 0, pt = 0, clock = 0, epoch = +slider.value, yaw = -0.35, yawT = -0.35, pitch = 0, visible = false, running = false, last = performance.now();
  const still = () => reduced.matches;

  function setWords() {
    said.innerHTML = PHRASES[phrase].words.map((w) => '<span>' + w[0] + '</span>').join(' ');
  }
  function poseAt(t) {
    const k = PHRASES[phrase].keys;
    let a = k[0], b = k[k.length - 1];
    for (let i = 0; i < k.length - 1; i++) if (t >= k[i][0] && t < k[i + 1][0]) { a = k[i]; b = k[i + 1]; break; }
    if (t >= k[k.length - 1][0]) { a = b = k[k.length - 1]; }
    const u = a === b ? 1 : smooth(Math.min(1, Math.max(0, (t - a[0]) / Math.max(0.2, Math.min(0.45, b[0] - a[0])))));
    return { from: POSES[a[1]], to: POSES[b[1]], u, names: [a[1], b[1]] };
  }
  function apply(t, nt) {
    const P = PHRASES[phrase], { from, to, u, names } = poseAt(t);
    const k = smooth(epoch / 100), wild = Math.pow(1 - k, 1.2);
    const waveW = (names[0] === 'wave' ? 1 - u : 0) + (names[1] === 'wave' ? u : 0);
    const presentW = (names[0] === 'present' ? 1 - u : 0) + (names[1] === 'present' ? u : 0);
    let beat = 0; P.beats.forEach((b) => { beat += Math.exp(-Math.pow((t - b) / 0.09, 2)); });
    JOINTS.forEach((j) => {
      const g = J[j], rest = POSES.rest[j];
      for (let ax = 0; ax < 3; ax++) {
        const target = from[j][ax] + (to[j][ax] - from[j][ax]) * u;
        let v = rest[ax] + (target - rest[ax]) * k + noise(j, ax, nt) * NOISE_AMP[j] * wild;
        if (j === 'rEl' && ax === 2) v += waveW * 0.38 * Math.sin(t * 9) * k;
        if (j === 'rWr' && ax === 2) v += waveW * 0.25 * Math.sin(t * 9 + 0.6) * k;
        if ((j === 'lEl' || j === 'rEl') && ax === 0) v += 0.28 * beat * (presentW + 0.5) * k;
        if (j === 'chest' && ax === 0) v += 0.02 * Math.sin(nt * 1.6) - 0.05 * beat * k;
        g.rotation.set(ax === 0 ? v : g.rotation.x, ax === 1 ? v : g.rotation.y, ax === 2 ? v : g.rotation.z);
      }
    });
    J.hips.position.y = 0.98 + 0.006 * Math.sin(nt * 1.6);
    J.hips.rotation.z = 0.015 * Math.sin(nt * 0.7);
    shadow.position.x = J.hips.position.x;
    /* the words light up as they are said */
    const spans = said.children;
    for (let i = 0; i < spans.length; i++) spans[i].classList.toggle('on', t >= P.words[i][1] && t < P.dur + 0.4);
  }

  /* the loss curve: drawn, not measured */
  const L = (e) => 0.05 + 0.95 * Math.exp(-e / 17) + 0.03 * Math.sin(e * 1.7) * Math.exp(-e / 40);
  const xy = (e) => [e * 3, 60 - L(e) * 54];
  let d = 'M' + xy(0).join(' ');
  for (let e = 1; e <= 100; e++) d += 'L' + xy(e).map((v) => v.toFixed(1)).join(' ');
  loss.querySelector('.loss-line').setAttribute('d', d);
  loss.querySelector('.loss-area').setAttribute('d', d + 'L300 64L0 64Z');
  const mark = loss.querySelector('.loss-mark');
  function setEpoch(v) {
    epoch = v; out.textContent = v + ' %';
    const [x, y] = xy(v); mark.setAttribute('d', 'M' + x.toFixed(1) + ' 0V64M' + (x - 5).toFixed(1) + ' ' + y.toFixed(1) + 'H' + (x + 5).toFixed(1));
    if (still()) frame(0);
  }

  /* camera and size */
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    const dist = camera.aspect < 0.85 ? 4.9 : 3.9;
    camera.position.set(0, 1.2, dist); camera.lookAt(0, 1.0, 0); camera.updateProjectionMatrix();
    if (still()) frame(0);
  }

  function frame(dt) {
    if (still()) { pt = PHRASES[phrase].keys[1][0] + 0.5; clock = 4; }
    else { pt += dt; clock += dt; if (pt > PHRASES[phrase].dur + GAP) pt = 0; }
    yaw += (yawT - yaw) * 0.12; world.rotation.y = yaw; world.rotation.x = pitch;
    apply(Math.min(pt, PHRASES[phrase].dur), clock);
    updateTrails(!still());
    renderer.render(scene, camera);
  }
  function loop(now) {
    if (!visible || document.hidden || still()) { running = false; return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    frame(dt); requestAnimationFrame(loop);
  }
  function kick() { if (!running && visible && !still()) { running = true; last = performance.now(); requestAnimationFrame(loop); } else if (still()) frame(0); }

  /* interaction: drag or arrow keys turn the figure */
  let dragging = false, px = 0;
  canvas.addEventListener('pointerdown', (e) => { dragging = true; px = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (!dragging) return; yawT += (e.clientX - px) * 0.01; px = e.clientX; if (still()) frame(0); });
  const stop = () => { dragging = false; };
  canvas.addEventListener('pointerup', stop); canvas.addEventListener('pointercancel', stop);
  canvas.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { yawT -= 0.35; e.preventDefault(); }
    if (e.key === 'ArrowRight') { yawT += 0.35; e.preventDefault(); }
    if (still()) frame(0);
  });
  chips.forEach((c) => c.addEventListener('click', () => {
    phrase = +c.getAttribute('data-phrase'); pt = 0;
    chips.forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
    setWords(); trails.forEach((tr) => { tr.pts.length = 0; });
    if (still()) frame(0);
  }));
  slider.addEventListener('input', () => setEpoch(+slider.value));

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; kick(); }, { threshold: 0.05 }).observe(canvas);
  document.addEventListener('visibilitychange', kick);
  if (reduced.addEventListener) reduced.addEventListener('change', kick);

  setWords(); setEpoch(epoch); resize(); frame(0);
  return true;
}
