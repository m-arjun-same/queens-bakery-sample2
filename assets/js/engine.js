/* Queen's Bakery sample 2 — scroll-driven 3D stage (own code, three.js).
   One continuous scene: falling box → bag burst → close-up → endless carousel. */
import * as THREE from '../lib/three.module.js';

const setName = document.body.dataset.set || 'all';
const items = QB_SETS[setName] || QB_PRODUCTS;
const N = items.length;
const heroIdx = Math.max(0, items.findIndex(p => p.hero));
const VH = () => window.innerHeight;
const INTRO_VH = 620, STEP_VH = 48, LOOPS = 6;
const totalVh = INTRO_VH + N * LOOPS * STEP_VH + 60;
document.getElementById('spacer').style.height = totalVh + 'vh';

const clamp01 = v => Math.min(1, Math.max(0, v));
const ss = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

/* keyframe pose sampler: keys = [{s, x,y,z, rx,ry,rz, sc}] sorted by s (scroll vh) */
function sample(keys, s) {
  if (s <= keys[0].s) return keys[0];
  for (let i = 1; i < keys.length; i++) {
    if (s <= keys[i].s) {
      const a = keys[i - 1], b = keys[i], t = ss(a.s, b.s, s);
      return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: lerp(a.z, b.z, t), rx: lerp(a.rx, b.rx, t), ry: lerp(a.ry, b.ry, t), rz: lerp(a.rz, b.rz, t), sc: lerp(a.sc, b.sc, t) };
    }
  }
  return keys[keys.length - 1];
}
const K = (s, x, y, z, rx, ry, rz, sc) => ({ s, x, y, z, rx, ry, rz, sc });

async function init() {
  try { await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2600))]); } catch (e) {}
  const wrap = document.getElementById('gl');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch (e) { document.getElementById('fallback').hidden = false; window.__qbReady = true; return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  wrap.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 100);
  cam.position.set(0, 0.15, 7.4);
  scene.add(new THREE.AmbientLight(0xfff2dd, 1.05));
  const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(3, 5, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xe9c767, 0.5); rim.position.set(-4, 2, -3); scene.add(rim);

  /* shadows */
  const shC = document.createElement('canvas'); shC.width = 256; shC.height = 128;
  const sg = shC.getContext('2d'), grad = sg.createRadialGradient(128, 64, 8, 128, 64, 120);
  grad.addColorStop(0, 'rgba(20,8,2,0.58)'); grad.addColorStop(1, 'rgba(20,8,2,0)');
  sg.fillStyle = grad; sg.fillRect(0, 0, 256, 128);
  const shTex = new THREE.CanvasTexture(shC);

  const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const geo = new THREE.BoxGeometry(1.15, 1.62, 0.3);
  const boxes = items.map((p, i) => {
    const plain = new THREE.MeshStandardMaterial({ color: new THREE.Color(p.colors[0]), roughness: 0.85 });
    const mats = [
      new THREE.MeshStandardMaterial({ map: tex(qbSpine(p)), roughness: 0.8 }),
      plain,
      new THREE.MeshStandardMaterial({ map: tex(qbTop(p)), roughness: 0.85 }),
      plain,
      new THREE.MeshStandardMaterial({ map: tex(qbFront(p)), roughness: 0.75 }),
      new THREE.MeshStandardMaterial({ map: tex(qbBack(p)), roughness: 0.8 }),
    ];
    const m = new THREE.Mesh(geo, mats);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.6), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = -0.92;
    const g = new THREE.Group(); g.add(m); g.add(sh); g.userData.mesh = m; g.userData.shadow = sh;
    scene.add(g); return g;
  });

  /* the bag */
  const bag = new THREE.Group();
  const bagMat = new THREE.MeshStandardMaterial({ color: 0xbba07c, roughness: 0.95, side: THREE.DoubleSide });
  const bodyBag = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 0.78, 1.5, 4, 1, true), bagMat);
  bodyBag.rotation.y = Math.PI / 4; bag.add(bodyBag);
  const mouth = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 1.42), new THREE.MeshStandardMaterial({ color: 0x6e573c, roughness: 1 }));
  mouth.rotation.x = -Math.PI / 2; mouth.rotation.z = Math.PI / 4; mouth.position.y = 0.745; bag.add(mouth);
  const rimBag = new THREE.Mesh(new THREE.CylinderGeometry(1.04, 1.04, 0.14, 4, 1, true), new THREE.MeshStandardMaterial({ color: 0x9a7f5c, roughness: 0.95, side: THREE.DoubleSide }));
  rimBag.rotation.y = Math.PI / 4; rimBag.position.y = 0.72; bag.add(rimBag);
  const hMat = new THREE.MeshStandardMaterial({ color: 0x8a6f4d, roughness: 0.9 });
  [-0.55, 0.55].forEach(x => {
    const h = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 8, 22, Math.PI), hMat);
    h.position.set(x, 0.86, 0); bag.add(h);
  });
  const bagShadow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.8), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false }));
  bagShadow.rotation.x = -Math.PI / 2; bagShadow.position.y = -1.32; bag.add(bagShadow);
  /* props in front of the bag: pastry chunks + berries */
  const propG = new THREE.Group();
  const cols = [0x7fae5a, 0xa31621, 0xe9c767, 0x774631];
  for (let i = 0; i < 12; i++) {
    const isCube = i % 3 === 0;
    const mm = new THREE.Mesh(isCube ? new THREE.BoxGeometry(0.17, 0.17, 0.17) : new THREE.SphereGeometry(0.095, 12, 10),
      new THREE.MeshStandardMaterial({ color: cols[i % 4], roughness: 0.6 }));
    mm.position.set(-0.85 + (i * 0.37) % 1.8, -0.92 + (i % 2) * 0.12, 1.02 + (i % 3) * 0.14);
    mm.rotation.set(i, i * 1.3, 0); propG.add(mm);
  }
  bag.add(propG); scene.add(bag);

  /* ---------- keyframes ---------- */
  const fanIdx = [...new Set([heroIdx, 0, 4, 6, N - 1])].slice(0, 5);
  const fanSlots = [[-1.3, 0.55, 0.05, 0, 0.35, -0.55], [-0.68, 0.85, 0.12, 0, 0.18, -0.28], [0, 1.12, 0.6, 0, 0, 0], [0.68, 0.85, 0.12, 0, -0.18, 0.28], [1.3, 0.55, 0.05, 0, -0.35, 0.55]];
  const fanPose = {};
  fanPose[heroIdx] = fanSlots[2];
  fanIdx.filter(i => i !== heroIdx).forEach((bi, k) => { fanPose[bi] = fanSlots[k < 2 ? k : k + 1]; });

  const heroKeys = [
    K(0,   0, 3.7, 0.6, -0.5, 0.5, 0.08, 1),
    K(88,  0, 0.05, 0.6, -0.15, 1.15, 0, 1),
    K(112, 0, 0.05, 0.6, -0.13, 1.3, 0, 1),
    K(165, 0, -4.4, 0.6, 0.3, 3.4, 0, 1),
    K(185, 0, -4.4, 0, 0, 0, 0, 0.001),
    K(200, 0, 0.35, 0.2, 0, 0, 0, 0.76),
    K(255, 0, 1.12, 0.6, 0, 0, 0, 0.82),
    K(282, 0, 1.12, 0.6, 0, 0, 0, 0.82),
    K(308, 0, -3.6, 0.6, 0, 0, 0, 0.76),
    K(312, 0, -4.4, 0, 0, 0, 0, 0.001),
    K(315, 0, 0.1, 1.7, 0, 3.4, 0, 2.05),
    K(430, 0, 0.1, 1.7, 0, 6.1, 0, 2.05),
    K(470, 0, 0.5, 1.9, 0, 6.28, 0, 1),
  ];
  const bagKeys = [
    K(0, 0, -3.6, 0, 0, 0, 0, 0.95), K(185, 0, -3.6, 0, 0, 0, 0, 0.95),
    K(230, 0, -0.42, 0, 0, 0, 0, 0.95), K(285, 0, -0.42, 0, 0, 0, 0, 0.95),
    K(320, 0, -3.8, 0, 0, 0, 0, 0.9), K(99999, 0, -3.8, 0, 0, 0, 0, 0.9),
  ];
  const keysFor = i => {
    if (i === heroIdx) return heroKeys;
    const hid = [K(0, 0, -5, 0, 0, 0, 0, 0.001), K(180, 0, -5, 0, 0, 0, 0, 0.001)];
    if (fanPose[i]) {
      const [fx, fy, fz, , fry, frz] = fanPose[i];
      const st = 195 + fanIdx.indexOf(i) * 9;
      hid.push(K(st, 0, 0.35, 0.2, 0, 0, 0, 0.76));
      hid.push(K(st + 55, fx, fy, fz, 0, fry, frz, 0.82));
      hid.push(K(282, fx, fy, fz, 0, fry, frz, 0.82));
      hid.push(K(318, fx, -3.6, fz, 0, fry, frz, 0.76));
      hid.push(K(340, 0, -5, 0, 0, 0, 0, 0.001));
    } else {
      hid.push(K(340, 0, -5, 0, 0, 0, 0, 0.001));
    }
    hid.push(K(470, 0, -5, 0, 0, 0, 0, 0.001));
    return hid;
  };
  const allKeys = boxes.map((_, i) => keysFor(i));
  const camKeys = [[0, 7.4], [200, 7.4], [260, 6.5], [330, 6.0], [440, 6.0], [480, 7.4], [99999, 7.4]];
  const camZ = s => { for (let i = 1; i < camKeys.length; i++) if (s <= camKeys[i][0]) return lerp(camKeys[i - 1][1], camKeys[i][1], ss(camKeys[i - 1][0], camKeys[i][0], s)); return 7.4; };

  /* ---------- name strip ---------- */
  const track = document.getElementById('stripTrack');
  const COPIES = 5;
  for (let c = 0; c < COPIES; c++) items.forEach((p, i) => {
    const el = document.createElement('span'); el.className = 'strip__item'; el.dataset.i = i; el.textContent = p.name;
    el.addEventListener('click', () => openProduct(i));
    track.appendChild(el);
  });
  /* clicking a bake: centre box opens its panel, side boxes spin the carousel to them */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let downX = 0, downY = 0;
  const goTo = idx => {
    const curStep = Math.round(idxCur);
    let target = idx + N * Math.round((curStep - idx) / N);
    window.scrollTo({ top: (460 + target * STEP_VH) * VH() / 100, behavior: 'smooth' });
  };
  renderer.domElement.addEventListener('pointerdown', e => { downX = e.clientX; downY = e.clientY; });
  const openProduct = idx => { location.href = 'product.html?p=' + items[idx].id + '&from=' + setName; };
  renderer.domElement.addEventListener('pointerup', e => {
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 8) return;
    const sNow = cur / VH() * 100;
    if (sNow < 440) return;
    ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const hits = ray.intersectObjects(boxes.filter(g => g.visible).map(g => g.userData.mesh));
    if (!hits.length) return;
    openProduct(boxes.findIndex(g => g.userData.mesh === hits[0].object));
  });
  /* arrow keys step the carousel, like the reference */
  addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const sNow = target / VH() * 100;
    if (sNow < 440) return;
    const dir = e.key === 'ArrowRight' ? 1 : -1;
    const step = Math.round((sNow - 460) / STEP_VH) + dir;
    window.scrollTo({ top: (460 + step * STEP_VH) * VH() / 100, behavior: 'smooth' });
  });

  const stripEl = document.getElementById('strip');
  /* measured centre of each item in the middle copy — names vary in width */
  let centers = [], allCenters = [];
  function measureStrip() {
    centers = items.map((_, i) => {
      const el = track.children[2 * N + i];
      return el ? el.offsetLeft + el.offsetWidth / 2 : 0;
    });
    allCenters = [...track.children].map(el => el.offsetLeft + el.offsetWidth / 2);
  }
  measureStrip(); setTimeout(measureStrip, 800);

  /* ---------- scroll + render loop ---------- */
  let target = 0, cur = 0, idxTarget = 0, idxCur = 0, lastScrollT = 0;
  addEventListener('scroll', () => { target = scrollY; lastScrollT = performance.now(); }, { passive: true });
  const mobile = innerWidth < 760;
  let first = true;
  const clock = new THREE.Clock();

  let lastT = performance.now();
  function frame() {
    requestAnimationFrame(frame);
    const t = clock.getElapsedTime();
    const now = performance.now(), dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    cur += (target - cur) * (1 - Math.exp(-7 * dt));
    const s = cur / VH() * 100; /* scroll position in vh */
    cam.position.z = camZ(s) + (mobile ? 1.3 : 0);

    /* carousel float */
    const carS = Math.max(0, s - 460);
    idxTarget = carS / STEP_VH;
    if (performance.now() - lastScrollT > 160 && s > 460) idxTarget = Math.round(idxTarget);
    idxCur += (idxTarget - idxCur) * (1 - Math.exp(-8 * dt));
    const blend = ss(455, 495, s); /* keys → carousel blend */

    boxes.forEach((g, i) => {
      const pose = sample(allKeys[i], s);
      let { x, y, z, rx, ry, rz, sc } = pose;
      if (mobile && s > 290 && s < 480 && blend < 1) sc *= 0.8;
      if (blend > 0) {
        const rel0 = ((i - idxCur) % N + N * 1.5) % N - N / 2;
        const vis = Math.abs(rel0) <= N / 2;
        const rel = vis ? rel0 : rel0 - Math.sign(rel0) * N;
        const cx = rel * 1.36, cz = 1.9 - Math.abs(rel) * 0.55;
        const cy = 0.12 + (1 - Math.min(1, Math.abs(rel))) * 0.38 + Math.sin(t * 1.4 + i) * 0.02;
        const csc = (1 - Math.min(0.3, Math.abs(rel) * 0.09)) * (1 + (1 - Math.min(1, Math.abs(rel))) * 0.14) * (mobile ? 0.92 : 1);
        x = lerp(x, cx, blend); y = lerp(y, cy, blend); z = lerp(z, cz, blend);
        rx = lerp(rx, 0, blend); ry = lerp(ry, -rel * 0.17, blend); rz = lerp(rz, 0, blend);
        sc = lerp(sc, csc, blend);
        if (Math.abs(rel) > 4.6) sc = lerp(sc, 0.001, blend);
      }
      g.position.set(x, y, z); g.rotation.set(rx, ry, rz); g.scale.setScalar(Math.max(0.001, sc));
      g.visible = sc > 0.01;
      const sh = g.userData.shadow;
      sh.material.opacity = 0.85 * Math.min(1, sc) * (y > 1.2 ? 0.35 : 1);
      sh.scale.setScalar(0.7 + Math.min(0.5, Math.max(0, (y + 1) * 0.12)));
    });

    const bp = sample(bagKeys, s);
    bag.position.set(bp.x, bp.y, bp.z); bag.scale.setScalar(bp.sc);
    bag.visible = s > 170 && s < 330;

    /* strip */
    const stripOn = s > 440;
    stripEl.style.opacity = stripOn ? String(ss(440, 480, s)) : '0';
    if (stripOn && centers.length === N) {
      const fl = Math.floor(idxCur), fr = idxCur - fl;
      const i0 = ((fl % N) + N) % N, i1 = (i0 + 1) % N;
      const c0 = centers[i0];
      const cNext = i1 === 0 ? track.children[3 * N].offsetLeft + track.children[3 * N].offsetWidth / 2 : centers[i1];
      const cx = lerp(c0, cNext, fr);
      const active = ((Math.round(idxCur) % N) + N) % N;
      track.style.transform = `translateX(${innerWidth / 2 - cx}px)`;
      /* only the copy nearest the centre lights up */
      let best = -1, bestD = 1e9;
      [...track.children].forEach((el, k) => { if (+el.dataset.i === active) { const d = Math.abs(allCenters[k] - cx); if (d < bestD) { bestD = d; best = k; } } });
      [...track.children].forEach((el, k) => el.classList.toggle('active', k === best));
    }
    renderer.render(scene, cam);
    if (first) { first = false; window.__qbReady = true; }
  }
  frame();

  addEventListener('resize', () => {
    cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    measureStrip();
  });
}
init();
