// Ícone 3D da capa: o C que vira seta, extrudado do logo vetorizado, com feixes de luz laranja.
import * as THREE from 'three';
import { SVGLoader } from '../../vendor/SVGLoader.js';
import { RoomEnvironment } from '../../vendor/RoomEnvironment.js';
import { ICON, ICON_ALT } from './allin-data.js';

export function iconGeometry(mark = ICON, { depth = 140, bevel = 22 } = {}) {
  const data = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="${mark.d}"/></svg>`);
  const shapes = data.paths.flatMap(p => SVGLoader.createShapes(p));
  const geo = new THREE.ExtrudeGeometry(shapes, { depth, curveSegments: 24, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * .6, bevelSegments: 6 });
  geo.center();
  geo.scale(1, -1, -1); // SVG tem y para baixo; espelha y e z para manter as faces voltadas para fora
  geo.computeBoundingBox();
  const h = geo.boundingBox.max.y - geo.boundingBox.min.y;
  geo.scale(1 / h, 1 / h, 1 / h);
  geo.computeVertexNormals();
  return geo;
}

export const MATERIALS = {
  laranja: () => new THREE.MeshPhysicalMaterial({ color: 0xED5500, roughness: .28, metalness: .15, clearcoat: 1, clearcoatRoughness: .1, emissive: 0x2a0800, emissiveIntensity: .2 }),
  metal: () => new THREE.MeshPhysicalMaterial({ color: 0xF7781E, roughness: .22, metalness: .9, clearcoat: .6 }),
  preto: () => new THREE.MeshPhysicalMaterial({ color: 0x111214, roughness: .35, metalness: .3, clearcoat: 1, clearcoatRoughness: .15 }),
  gelo: () => new THREE.MeshPhysicalMaterial({ color: 0xF2F2F2, roughness: .4, metalness: 0, clearcoat: .5 }),
  vidro: () => new THREE.MeshPhysicalMaterial({ color: 0xF7781E, roughness: .08, transmission: .7, thickness: .8, ior: 1.45, attenuationColor: new THREE.Color(0xED5500), attenuationDistance: .6 })
};

function beamTexture() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 512;
  const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 64, 0);
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
  const v = g.createLinearGradient(0, 0, 0, 512); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(.6, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.9)');
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = v; g.fillRect(0, 0, 64, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function initHero(canvas, { reduced = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .72;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(renderer), .04).texture;
  scene.environmentIntensity = .6;
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 100); camera.position.set(0, 0, 7);

  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(2, 3, 5); scene.add(key);
  const rim = new THREE.PointLight(0xF7781E, 60, 14); rim.position.set(-3, 1, -2); scene.add(rim);
  const follow = new THREE.PointLight(0xffb37a, 22, 9); follow.position.set(0, 0, 3); scene.add(follow);

  const group = new THREE.Group(); scene.add(group);
  const mesh = new THREE.Mesh(iconGeometry(), MATERIALS.laranja()); group.add(mesh);

  // feixes verticais de luz, em três profundidades
  const tex = beamTexture(), beams = [];
  for (let i = 0; i < 26; i++) {
    const z = -2 - Math.random() * 5, w = .15 + Math.random() * .5;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 9), new THREE.MeshBasicMaterial({ map: tex, color: i % 3 ? 0xED5500 : 0xF7781E, transparent: true, opacity: .25 + Math.random() * .35, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.position.set((Math.random() - .5) * 16, 0, z); m.userData = { sp: .2 + Math.random() * .6, ph: Math.random() * 6 };
    scene.add(m); beams.push(m);
  }

  const mouse = { x: 0, y: 0 }, tilt = { x: 0, y: 0 };
  let spin = 0, vel = 0, dragging = false, lastX = 0, scrollP = 0, pulse = 0;
  addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1; mouse.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    if (dragging) { vel = (e.clientX - lastX) * .005; spin += vel; lastX = e.clientX; }
  }, { passive: true });
  canvas.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; pulse = 1; canvas.setPointerCapture(e.pointerId); canvas.classList.add('grabbing'); });
  const up = () => { dragging = false; canvas.classList.remove('grabbing'); };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);

  let wide = true;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    wide = w > 900; group.position.set(wide ? 1.75 : 0, wide ? -.1 : 1.6, 0);
    camera.position.z = wide ? 7 : 10; // no celular a câmera recua para o ícone caber na largura
  }
  new ResizeObserver(resize).observe(canvas); resize();
  let visible = true; new IntersectionObserver(([en]) => visible = en.isIntersecting).observe(canvas);

  const clock = new THREE.Clock();
  (function frame() {
    requestAnimationFrame(frame); if (!visible) return;
    const t = clock.getElapsedTime();
    tilt.x += (mouse.y * .35 - tilt.x) * .06; tilt.y += (mouse.x * .55 - tilt.y) * .06;
    if (!dragging) { vel *= .95; spin += vel; }
    pulse *= .9;
    group.rotation.x = tilt.x + scrollP * .5;
    group.rotation.y = tilt.y + spin + (reduced ? 0 : Math.sin(t * .5) * .25) + scrollP * 1.4;
    group.position.z = -scrollP * 2.5;
    // a seta "avança": leve impulso para a direita, como no conceito da marca
    mesh.position.x = reduced ? 0 : Math.max(0, Math.sin(t * 1.6)) ** 6 * .12;
    mesh.scale.setScalar((wide ? 1.7 : 1.0) * (1 + pulse * .08));
    follow.position.set(mouse.x * 3, mouse.y * 2, 3);
    beams.forEach((b, i) => {
      b.material.opacity = (.2 + .25 * (1 + Math.sin(t * b.userData.sp + b.userData.ph)) / 2);
      b.position.x += reduced ? 0 : Math.sin(t * .2 + i) * .0015;
      b.position.y = -mouse.y * .2 * (b.position.z / -4) + scrollP * 2;
    });
    renderer.render(scene, camera);
  })();
  return { setScroll(p) { scrollP = p; }, setMaterial(n) { mesh.material = MATERIALS[n](); } };
}
