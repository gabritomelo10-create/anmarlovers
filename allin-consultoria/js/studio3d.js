// Estúdio 3D da ALL IN: peças das aplicações do guia, montadas com o logo vetorizado (1 unidade = 100 mm).
import * as THREE from 'three';
import { RoomEnvironment } from '../../vendor/RoomEnvironment.js';
import { C, ICON, LOGO_H, LOGO_V, draw, drawCentered, iconPattern } from './brand.js';
import { iconGeometry, MATERIALS } from './hero3d.js';

const CW = {
  preto:   { base: C.preto,   ink: C.laranja, alt: C.laranja, altInk: C.preto, pat: '#1C1D1F', inner: C.laranja, mat: 'laranja' },
  laranja: { base: C.laranja, ink: C.preto,   alt: C.preto,   altInk: C.laranja, pat: '#F7781E', inner: C.preto, mat: 'preto' },
  gelo:    { base: C.gelo,    ink: C.laranja, alt: C.preto,   altInk: C.laranja, pat: '#E2E2E2', inner: C.laranja, mat: 'metal' }
};

function tex(cv, rep) {
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); }
  return t;
}
function canvasOf(w, h, bg) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } return [c, g]; }
function spaced(g, text, x, y, size, color, track = .3, weight = 600, font = 'Sora') {
  g.font = `${weight} ${size}px ${font}, sans-serif`; g.fillStyle = color; g.textBaseline = 'middle';
  const ch = [...text], ws = ch.map(c => g.measureText(c).width + size * track);
  let cx = x - ws.reduce((a, b) => a + b, 0) / 2 + size * track / 2;
  ch.forEach((c, i) => { g.textAlign = 'left'; g.fillText(c, cx - g.measureText(c).width / 2, y); cx += ws[i]; });
}
const paper = (map, r = .55) => new THREE.MeshStandardMaterial({ map, roughness: r });
const plain = (color, r = .6) => new THREE.MeshStandardMaterial({ color, roughness: r });

function makeCup(cw) {
  const g = new THREE.Group();
  // rótulo: pattern de ícones com o logo vertical numa faixa
  const [c, ctx] = canvasOf(2048, 1024, cw.base);
  ctx.drawImage(iconPattern(cw.pat === '#1C1D1F' ? '#26282B' : cw.pat, null, 200, 4, 2), 0, 0, 2048, 1024);
  ctx.fillStyle = cw.base; ctx.fillRect(700, 0, 650, 1024);
  draw(ctx, LOGO_V, 760, 260, 530, cw.ink);
  const side = paper(tex(c), .4);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.85, .62, 2.1, 72, 1, true), side);
  body.position.y = 1.05; body.rotation.y = Math.PI * 1.2; body.castShadow = true; g.add(body); // faixa do logo voltada para a câmera
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(.84, .61, 2.08, 72, 1, true), new THREE.MeshStandardMaterial({ color: 0xf4f4f4, roughness: .7, side: THREE.BackSide }));
  inner.position.y = 1.06; g.add(inner);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.85, .025, 12, 72), plain(0xf4f4f4)); rim.rotation.x = Math.PI / 2; rim.position.y = 2.1; g.add(rim);
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(.62, 48), plain(cw.base)); bottom.rotation.x = -Math.PI / 2; bottom.position.y = .01; g.add(bottom);
  g.userData = { frame: [6, 1.1], title: 'Copo', size: 'Brinde e café', note: 'Pattern de ícones com o logo vertical em destaque.' };
  return g;
}

function makeCard(cw) {
  const g = new THREE.Group();
  const [fc, f] = canvasOf(1700, 1100, cw.base);
  drawCentered(f, ICON, 850, 550, 520, cw.ink);
  const [bc, b] = canvasOf(1700, 1100, cw.alt);
  draw(b, LOGO_H, 120, 110, 620, cw.altInk);
  b.fillStyle = cw.altInk; b.font = '700 92px "Chakra Petch", sans-serif'; b.textBaseline = 'alphabetic';
  b.fillText('ÍCARO GASPAR', 120, 760); b.font = '500 52px Sora, sans-serif'; b.fillText('CEO', 120, 840);
  b.font = '500 46px "Space Mono", monospace'; b.fillText('a solução está ALL IN', 120, 980);
  const edge = plain(cw.base);
  const card = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.75, .025), [edge, edge, edge, edge, paper(tex(fc), .45), paper(tex(bc), .45)]);
  card.position.y = 1.15; card.castShadow = true; g.add(card);
  const st = { target: 0 };
  g.userData = { frame: [5.2, 1.15], title: 'Cartão de visita', size: '85 × 55 mm', note: 'Frente com o ícone, verso com a assinatura. Clique para virar.', action: () => { st.target += Math.PI; } };
  g.userData.tick = () => { card.rotation.y += (st.target - card.rotation.y) * .09; };
  return g;
}

function makeBadge(cw) {
  const g = new THREE.Group();
  const [c, ctx] = canvasOf(1080, 1720, C.preto);
  const gr = ctx.createLinearGradient(0, 1720, 0, 900); gr.addColorStop(0, C.laranja); gr.addColorStop(1, 'rgba(237,85,0,0)');
  ctx.fillStyle = gr; ctx.fillRect(0, 900, 1080, 820);
  drawCentered(ctx, ICON, 540, 520, 380, cw === CW.gelo ? C.gelo : C.laranja);
  ctx.fillStyle = C.gelo; ctx.textAlign = 'center';
  ctx.font = '700 104px "Chakra Petch", sans-serif'; ctx.fillText('ÍCARO', 540, 1020); ctx.fillText('GASPAR', 540, 1130);
  ctx.font = '500 60px Sora, sans-serif'; ctx.fillText('CEO', 540, 1230);
  const front = paper(tex(c), .3), edge = plain(C.preto);
  const card = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.4, .03), [edge, edge, edge, edge, front, front]);
  card.position.y = 1.4; card.castShadow = true; g.add(card);
  const holder = new THREE.Mesh(new THREE.BoxGeometry(1.62, 2.55, .06), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .05, transmission: .9, thickness: .05, transparent: true, opacity: .35 }));
  holder.position.y = 1.4; g.add(holder);
  const strap = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-.2, 2.7, 0), new THREE.Vector3(-.5, 3.6, -.3), new THREE.Vector3(0, 4.3, -.5), new THREE.Vector3(.5, 3.6, -.3), new THREE.Vector3(.2, 2.7, 0)]), 60, .045, 8), plain(cw.base === C.preto ? C.laranja : cw.base));
  g.add(strap);
  g.userData = { frame: [6.6, 2], title: 'Crachá', size: '54 × 86 mm', note: 'Preto com o ícone e degradê laranja na base.' };
  g.userData.tick = t => { g.rotation.z = Math.sin(t * 1.2) * .03; };
  return g;
}

function makeBox(cw) {
  const g = new THREE.Group();
  const outer = plain(C.preto, .45);
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, .7, 1.9), [outer, outer, plain(cw.inner === C.preto ? C.laranja : cw.inner), outer, outer, outer]);
  base.position.y = .35; base.castShadow = true; g.add(base);
  const [lc, l] = canvasOf(1400, 1024, C.preto);
  drawCentered(l, ICON, 700, 512, 300, '#1E1F22');
  const top = paper(tex(lc), .35);
  const hinge = new THREE.Group(); hinge.position.set(0, .7, -.96); g.add(hinge);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(2.66, .2, 1.96), [outer, outer, top, outer, outer, outer]);
  lid.position.set(0, .05, .98); lid.castShadow = true; hinge.add(lid);
  // mensagem dentro da tampa
  const [mc, m] = canvasOf(1400, 1024, C.preto);
  drawCentered(m, ICON, 700, 200, 150, C.laranja);
  m.fillStyle = C.laranja; m.textAlign = 'center'; m.font = '700 64px "Chakra Petch", sans-serif'; m.fillText('PARABÉNS PELA ESCOLHA!', 700, 400);
  m.font = '400 44px Sora, sans-serif'; m.fillText('A partir de hoje, seu crescimento tem', 700, 520); m.fillText('método, ritmo e direção.', 700, 590);
  m.fillText('Estamos ALL IN no seu resultado.', 700, 700);
  const msg = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.83), paper(tex(mc), .6));
  msg.rotation.x = Math.PI / 2; msg.position.set(0, -.105, 0); lid.add(msg); // face interna da tampa
  g.userData = { frame: [6.4, .7], title: 'Kit de boas-vindas', size: 'Caixa rígida', note: 'Preta com o ícone em relevo. Clique para abrir e ler a mensagem.', action: open => { hinge.userData.t = open ? -1.95 : 0; } };
  g.userData.tick = () => { hinge.rotation.x += ((hinge.userData.t || 0) - hinge.rotation.x) * .08; };
  return g;
}

function makeIcon(cw) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(iconGeometry(), MATERIALS[cw.mat]()); m.scale.setScalar(2.2); m.position.y = 1.3; m.castShadow = true; g.add(m);
  g.userData = { frame: [6, 1.3], title: 'Ícone em volume', size: 'Peça conceitual', note: 'O C que vira seta, extrudado do logo. Arraste para girar.' };
  g.userData.tick = t => { m.position.y = 1.3 + Math.sin(t) * .05; };
  return g;
}

const MAKERS = { copo: makeCup, cartao: makeCard, cracha: makeBadge, kit: makeBox, icone: makeIcon };

export function initStudio(canvas, ui, { reduced = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .8;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(renderer), .04).texture;
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 100); camera.position.set(0, 2.6, 8);
  const spot = new THREE.SpotLight(0xffffff, 40, 20, .5, .7, 1.4); spot.position.set(2.5, 7, 4); spot.target.position.set(0, 1, 0);
  spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048); spot.shadow.radius = 6; spot.shadow.bias = -.0004; scene.add(spot, spot.target);
  const rim = new THREE.PointLight(0xF7781E, 40, 14); rim.position.set(-4, 3, -3); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x0B0C0D, .25));
  const floor = new THREE.Mesh(new THREE.CircleGeometry(7, 64), new THREE.ShadowMaterial({ opacity: .45 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const stage = new THREE.Group(); scene.add(stage);
  const look = new THREE.Vector3(0, 1, 0);
  let current = null, obj = 'copo', cw = 'preto', opened = false, appear = 0, narrow = false;
  function build() {
    if (current) { stage.remove(current); current.traverse(o => { o.geometry?.dispose(); [].concat(o.material || []).forEach(m => { m.map?.dispose(); m.dispose(); }); }); }
    current = MAKERS[obj](CW[cw]); stage.add(current); opened = false; appear = 0;
    ui.title.textContent = current.userData.title; ui.size.textContent = current.userData.size; ui.note.textContent = current.userData.note;
  }
  build();

  let drag = false, sx = 0, lx = 0, ly = 0, rotY = -.5, rotX = 0, velY = 0, idle = 0;
  canvas.addEventListener('pointerdown', e => { drag = true; sx = lx = e.clientX; ly = e.clientY; canvas.setPointerCapture(e.pointerId); canvas.classList.add('grabbing'); });
  canvas.addEventListener('pointermove', e => { if (!drag) return; velY = (e.clientX - lx) * .008; rotY += velY; rotX = Math.max(-.35, Math.min(.5, rotX + (e.clientY - ly) * .004)); lx = e.clientX; ly = e.clientY; idle = 0; });
  const end = e => { if (!drag) return; drag = false; canvas.classList.remove('grabbing'); if (Math.abs(e.clientX - sx) < 5 && current.userData.action) { opened = !opened; current.userData.action(opened); } };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);

  function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; narrow = w < 600; camera.updateProjectionMatrix(); }
  new ResizeObserver(resize).observe(canvas); resize();
  let visible = false; new IntersectionObserver(([en]) => visible = en.isIntersecting, { rootMargin: '200px' }).observe(canvas);
  const clock = new THREE.Clock();
  (function frame() {
    requestAnimationFrame(frame); if (!visible) return;
    const t = clock.getElapsedTime();
    if (!drag) { velY *= .94; rotY += velY + (reduced || ++idle < 90 ? 0 : .003); }
    stage.rotation.y = rotY; stage.rotation.x = rotX * .5;
    appear += (1 - appear) * .08; stage.scale.setScalar(.6 + .4 * (1 - Math.pow(1 - appear, 3))); stage.position.y = (1 - appear) * -.6;
    const [dist, ty] = current.userData.frame, d = dist * (narrow ? 1.25 : 1);
    camera.position.y += (ty + d * .28 - camera.position.y) * .06; camera.position.z += (d - camera.position.z) * .06;
    look.y += (ty - look.y) * .06; camera.lookAt(look);
    current.userData.tick?.(t);
    renderer.render(scene, camera);
  })();
  return { setObject(n) { obj = n; build(); }, setColorway(n) { cw = n; build(); } };
}
