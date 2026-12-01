// Estante 3D da capa: os seis livros da coleção em um carrossel com luz de cor por título.
import * as THREE from 'three';
import { RoomEnvironment } from '../../vendor/RoomEnvironment.js';

const W = 1.4, H = 1.4 * 1754 / 1240, D = .17, T = .016;

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const pageEdge = (vertical) => canvasTex(vertical ? 64 : 512, vertical ? 512 : 64, (g, w, h) => {
  g.fillStyle = '#f4ead8'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) {
    g.strokeStyle = `rgba(120,90,60,${.05 + Math.random() * .12})`; g.lineWidth = 1;
    const p = (i + .5) / 70 * (vertical ? w : h);
    g.beginPath(); vertical ? (g.moveTo(p, 0), g.lineTo(p, h)) : (g.moveTo(0, p), g.lineTo(w, p)); g.stroke();
  }
});
function spineTex(b) {
  return canvasTex(96, 1024, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, b.cor2); gr.addColorStop(.5, b.cor); gr.addColorStop(1, b.cor2);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(w * .48, 0, 2, h);
    g.save(); g.translate(w / 2, h * .08); g.rotate(Math.PI / 2);
    g.fillStyle = '#fff'; g.font = '800 44px "Bricolage Grotesque", system-ui, sans-serif'; g.textBaseline = 'middle';
    g.fillText(b.titulo.toUpperCase(), 0, 0);
    g.restore();
    g.fillStyle = '#fff'; g.font = '700 22px "Space Mono", monospace'; g.textAlign = 'center'; g.fillText(b.n, w / 2, h - 50);
  });
}
const shadowTex = () => canvasTex(256, 256, (g, w) => {
  const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w);
});

function makeBook(b, loader, aniso, edgeV, edgeH) {
  const g = new THREE.Group();
  const load = src => { const t = loader.load(src); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t; };
  const tint = new THREE.Color(1, 1, 1);
  const board = new THREE.MeshPhysicalMaterial({ color: b.cor2, roughness: .5, clearcoat: .5 });
  const front = new THREE.MeshPhysicalMaterial({ map: load(`assets/capas/${b.id}.webp`), roughness: .42, clearcoat: .8, clearcoatRoughness: .25 });
  const back = new THREE.MeshPhysicalMaterial({ map: load(`assets/capas/${b.id}-verso.webp`), roughness: .42, clearcoat: .8, clearcoatRoughness: .25 });
  const spine = new THREE.MeshPhysicalMaterial({ map: spineTex(b), roughness: .45, clearcoat: .6 });
  const pagesR = new THREE.MeshStandardMaterial({ map: edgeV, roughness: .9 });
  const pagesH = new THREE.MeshStandardMaterial({ map: edgeH, roughness: .9 });
  const plain = new THREE.MeshStandardMaterial({ color: '#f4ead8', roughness: .9 });
  const all = [board, front, back, spine, pagesR, pagesH, plain];

  const pages = new THREE.Mesh(new THREE.BoxGeometry(W - .05, H - .05, D - T * 2), [pagesR, plain, pagesH, pagesH, plain, plain]);
  pages.position.x = .02;
  const fb = new THREE.Mesh(new THREE.BoxGeometry(W, H, T), [board, board, board, board, front, board]);
  fb.position.z = D / 2 - T / 2;
  const bb = new THREE.Mesh(new THREE.BoxGeometry(W, H, T), [board, board, board, board, board, back]);
  bb.position.z = -D / 2 + T / 2;
  const sp = new THREE.Mesh(new THREE.BoxGeometry(T, H, D), [board, spine, board, board, board, board]);
  sp.position.x = -W / 2 + T / 2;
  g.add(pages, fb, bb, sp);
  g.traverse(o => { if (o.isMesh) o.userData.book = g; });
  g.userData = { mats: all, base: all.map(m => m.color.clone()), tint };
  return g;
}

export function initBooks(canvas, livros, { onChange } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(renderer), .04).texture;
  scene.environmentIntensity = .55;
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 60);

  const key = new THREE.DirectionalLight('#ffe2bf', 2.2); key.position.set(3, 4, 6); scene.add(key);
  const rim = new THREE.PointLight(livros[0].cor, 26, 12, 1.6); rim.position.set(-1.6, 1.2, -1.6); scene.add(rim);
  const rim2 = new THREE.PointLight(livros[0].cor2, 18, 12, 1.6); rim2.position.set(2, -1, -1.2); scene.add(rim2);
  scene.add(new THREE.AmbientLight('#ffd9b0', .25));

  const loader = new THREE.TextureLoader();
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const edgeV = pageEdge(false), edgeH = pageEdge(true);
  const stage = new THREE.Group(); scene.add(stage);
  const sTex = shadowTex();
  const books = livros.map((b, i) => {
    const bk = makeBook(b, loader, aniso, edgeV, edgeH);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.9, D * 6), new THREE.MeshBasicMaterial({ map: sTex, transparent: true, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = -H / 2 - .18;
    const holder = new THREE.Group(); holder.add(bk, sh); holder.userData = { book: bk, shadow: sh, i };
    stage.add(holder); return holder;
  });

  const N = livros.length;
  const state = { a: 0, target: 0, idx: 0, mx: 0, my: 0, sx: 0, sy: 0, scroll: 0, drag: null, mobile: false };
  const wrap = o => ((o % N) + N * 1.5) % N - N / 2;
  const cA = new THREE.Color(livros[0].cor), cB = new THREE.Color(livros[0].cor2);

  function go(i) {
    const cur = Math.round(state.target);
    let d = wrap(i - cur); state.target = cur + d;
  }
  function next(dir = 1) { state.target = Math.round(state.target) + dir; }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    state.mobile = w < 700;
    camera.fov = state.mobile ? 36 : 30; camera.updateProjectionMatrix();
  }
  resize(); new ResizeObserver(resize).observe(canvas);

  // arrastar / tocar
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  canvas.addEventListener('pointerdown', e => { state.drag = { x: e.clientX, t: state.target, moved: false }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    const b = canvas.getBoundingClientRect();
    state.mx = (e.clientX - b.left) / b.width * 2 - 1; state.my = (e.clientY - b.top) / b.height * 2 - 1;
    if (!state.drag) return;
    const dx = e.clientX - state.drag.x; if (Math.abs(dx) > 6) state.drag.moved = true;
    state.target = state.drag.t - dx / (b.width * (state.mobile ? .45 : .28));
  });
  const up = e => {
    if (!state.drag) return;
    if (!state.drag.moved) {
      const b = canvas.getBoundingClientRect();
      ndc.set((e.clientX - b.left) / b.width * 2 - 1, -((e.clientY - b.top) / b.height * 2 - 1));
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(stage.children, true).find(h => h.object.userData.book);
      if (hit) { const h = books.find(x => x.userData.book === hit.object.userData.book); go(h.userData.i); }
    }
    state.target = Math.round(state.target); state.drag = null;
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', () => { state.mx = 0; state.my = 0; });

  let visible = true; new IntersectionObserver(([en]) => visible = en.isIntersecting).observe(canvas);
  const clock = new THREE.Clock();
  const tmp = new THREE.Color();
  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
    state.a += (state.target - state.a) * (1 - Math.exp(-dt * 5));
    const idx = ((Math.round(state.a) % N) + N) % N;
    if (idx !== state.idx) { state.idx = idx; onChange && onChange(idx); }
    state.sx += (state.mx - state.sx) * .06; state.sy += (state.my - state.sy) * .06;

    const m = state.mobile, gap = m ? 1.1 : 1.6;
    books.forEach(h => {
      const o = wrap(h.userData.i - state.a), ao = Math.abs(o);
      const bk = h.userData.book;
      h.position.set(o * gap * (1 - Math.min(ao, 3) * .06), -ao * .06, -Math.pow(ao, 1.25) * (m ? 1.6 : 1.3));
      h.visible = ao < 3.2;
      const act = Math.max(0, 1 - ao);
      bk.rotation.y = -o * .55 + act * (Math.sin(t * .6) * .12 + state.sx * .45);
      bk.rotation.x = act * (state.sy * .18 + Math.sin(t * .8) * .03);
      bk.position.y = act * Math.sin(t * 1.1) * .05;
      const dim = THREE.MathUtils.clamp(1 - ao * .38, .25, 1);
      bk.userData.mats.forEach((mt, k) => mt.color.copy(bk.userData.base[k]).multiplyScalar(dim));
      h.userData.shadow.material.opacity = .5 + act * .5;
    });
    // luz da cor do livro ativo
    const L = livros[state.idx];
    cA.lerp(tmp.set(L.cor), .05); cB.lerp(tmp.set(L.cor2), .05);
    rim.color.copy(cA); rim2.color.copy(cB);

    const s = state.scroll;
    camera.position.set(state.sx * .35, .15 - state.sy * .15 + s * 1.2, (m ? 5.4 : 7) + s * 3);
    camera.lookAt(0, (m ? 0 : -.22) + s * .4, -.6);
    const halfW = Math.tan(camera.fov * Math.PI / 360) * camera.position.z * camera.aspect;
    stage.position.x = m ? 0 : halfW * .36;
    stage.rotation.z = s * .05;
    renderer.render(scene, camera);
  }
  frame();
  return { go, next, setScroll: v => state.scroll = v, get index() { return state.idx; } };
}
