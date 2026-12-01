// Interações da página da coleção Educação para a Vida (Way Maker × BRITTO* GROUP).
import { LIVROS, FOLHAS } from './data.js';

const gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const pad = n => String(n).padStart(2, '0');

// ---------- logo Way Maker (SVG vetorizado) ----------
fetch('assets/waymaker.svg').then(r => r.text()).then(svg => {
  $$('[data-logo]').forEach(s => { s.innerHTML = svg; s.querySelector('svg').setAttribute('aria-label', 'Editora Way Maker'); s.querySelector('svg').setAttribute('role', 'img'); });
});

// ---------- rolagem suave ----------
gsap.registerPlugin(ScrollTrigger);
let lenis = null;
if (!reduced && window.Lenis) {
  lenis = new window.Lenis({ duration: 1.15, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
}
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = document.getElementById(a.getAttribute('href').slice(1)); if (!t) return;
  e.preventDefault(); lenis ? lenis.scrollTo(t, { duration: 1.6 }) : t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
}));

// ---------- cursor, ímã, inclinação ----------
if (fine && !reduced) {
  document.body.classList.add('has-cursor');
  const cur = $('.cursor'), dot = $('i', cur), ring = $('b', cur);
  const p = { x: innerWidth / 2, y: innerHeight / 2 }, r = { ...p };
  addEventListener('pointermove', e => { p.x = e.clientX; p.y = e.clientY; gsap.set(dot, { x: p.x, y: p.y }); }, { passive: true });
  gsap.ticker.add(() => { r.x += (p.x - r.x) * .18; r.y += (p.y - r.y) * .18; gsap.set(ring, { x: r.x, y: r.y }); });
  document.addEventListener('pointerover', e => {
    cur.classList.toggle('hover', !!e.target.closest('a, button, .tilt, .leaf, .mq-in img'));
    cur.classList.toggle('drag', !!e.target.closest('canvas'));
  });
  document.addEventListener('pointerdown', () => {});
}
function magnet(root = document) {
  if (!fine || reduced) return;
  $$('.magnetic', root).forEach(m => {
    m.addEventListener('pointermove', e => { const b = m.getBoundingClientRect(); gsap.to(m, { x: (e.clientX - b.left - b.width / 2) * .25, y: (e.clientY - b.top - b.height / 2) * .35, duration: .4 }); });
    m.addEventListener('pointerleave', () => gsap.to(m, { x: 0, y: 0, duration: .7, ease: 'elastic.out(1,.4)' }));
  });
}
function tilt(t, max = 6) {
  if (!fine || reduced) return;
  t.addEventListener('pointermove', e => {
    const b = t.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
    gsap.to(t, { rotateY: (x - .5) * max * 2, rotateX: (.5 - y) * max * 2, duration: .5, transformPerspective: 900 });
  });
  t.addEventListener('pointerleave', () => gsap.to(t, { rotateX: 0, rotateY: 0, duration: .8 }));
}

// ---------- navegação e progresso ----------
const nav = $('#nav'); let lastY = 0;
ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => {
  const y = s.scroll(); nav.classList.toggle('solid', y > 60);
  nav.classList.toggle('hide', y > 400 && y > lastY + 4); if (y < lastY - 4) nav.classList.remove('hide'); lastY = y;
  $('#progressBar').style.transform = `scaleX(${s.progress})`;
} });
$$('.nav ul a').forEach(a => {
  const sec = document.getElementById(a.getAttribute('href').slice(1)); if (!sec) return;
  ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', onToggle: s => a.classList.toggle('on', s.isActive) });
});

// ---------- CAPA: carrossel 3D ----------
const hero = $('#capa');
const pick = $('#heroPick');
LIVROS.forEach((b, i) => {
  const btn = el('button', 'pick', `<img src="assets/capas/${b.id}.webp" alt="" loading="lazy"><span>${b.curto}</span>`);
  btn.type = 'button'; btn.setAttribute('role', 'tab'); btn.style.setProperty('--pc', b.cor);
  btn.addEventListener('click', () => books && books.go(i));
  pick.appendChild(btn);
});
function setHero(i) {
  const b = LIVROS[i];
  hero.style.setProperty('--c', b.cor); hero.style.setProperty('--c2', b.cor2);
  $('#heroN').textContent = `${b.n} / ${pad(LIVROS.length)}`;
  $('#heroT').textContent = b.titulo; $('#heroTema').textContent = b.tema;
  $$('.pick', pick).forEach((p, k) => p.setAttribute('aria-selected', k === i));
  if (!reduced) gsap.fromTo(['#heroT', '#heroTema'], { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .06, ease: 'power3.out', overwrite: true });
}
setHero(0);
let books = null, auto;
import('./books3d.js').then(({ initBooks }) => {
  try {
    books = initBooks($('#books3d'), LIVROS, { onChange: setHero });
    ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom top', onUpdate: s => books.setScroll(s.progress) });
    const restart = () => { clearInterval(auto); if (!reduced) auto = setInterval(() => { if (document.visibilityState === 'visible' && hero.getBoundingClientRect().bottom > 0) books.next(1); }, 5200); };
    restart();
    $('#books3d').addEventListener('pointerdown', restart);
    $('#prevBook').onclick = () => { books.next(-1); restart(); };
    $('#nextBook').onclick = () => { books.next(1); restart(); };
    pick.addEventListener('click', restart);
  } catch (err) { console.warn('3D indisponível', err); }
});

// entrada da capa
if (!reduced) {
  gsap.from('.hero-title .ln > span', { yPercent: 110, duration: 1.2, stagger: .12, ease: 'power4.out', delay: .2 });
  gsap.from(['.hero .eyebrow', '.hero-lead', '.hero-credit', '.hero-now', '.pick'], { y: 24, opacity: 0, duration: 1, stagger: .06, ease: 'power3.out', delay: .5 });
  gsap.from('#books3d', { opacity: 0, scale: 1.05, duration: 1.6, ease: 'power2.out' });
  gsap.to('.hero-in', { yPercent: -18, opacity: 0, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
}

// ---------- MANIFESTO: palavras acendem com a rolagem ----------
const bw = $('#bigWords');
bw.innerHTML = bw.textContent.split(' ').map(w => `<span class="w">${w}</span>`).join(' ');
if (!reduced) {
  gsap.to($$('.w', bw), { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: bw, start: 'top 80%', end: 'bottom 40%', scrub: true } });
  $$('.w', bw).forEach(w => { if (/plataforma|livro\./i.test(w.textContent)) w.style.color = 'var(--laranja)'; });
  [['.fp1', -140], ['.fp2', -260], ['.fp3', -90], ['.fp4', -200]].forEach(([s, y]) =>
    gsap.to(s, { y, rotate: '+=8', ease: 'none', scrollTrigger: { trigger: '#manifesto', start: 'top bottom', end: 'bottom top', scrub: true } }));
  gsap.from('.pillar', { y: 60, opacity: 0, duration: 1, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: '.pillars', start: 'top 85%' } });
} else $$('.w', bw).forEach(w => w.style.opacity = 1);

// ---------- COLEÇÃO ----------
const track = $('#colTrack');
if (!fine) $('.col-head .sec-lead').textContent = 'Toque no livro para virá-lo e ver o verso.';
LIVROS.forEach(b => {
  const p = el('article', 'cpanel');
  p.style.setProperty('--c', b.cor); p.style.setProperty('--c2', b.cor2);
  p.innerHTML = `
    <div class="cp-bg" aria-hidden="true"><img src="assets/capas/${b.id}-aberta.webp" alt="" loading="lazy"></div>
    <div class="wrap cp-in">
      <div class="cp-book">
        <button type="button" class="cbook" aria-label="Girar o livro ${b.titulo} para ver o verso">
          <span class="cb-face cb-front"><img src="assets/capas/${b.id}.webp" alt="Capa de ${b.titulo}" loading="lazy"></span>
          <span class="cb-face cb-back"><img src="assets/capas/${b.id}-verso.webp" alt="Contracapa de ${b.titulo}" loading="lazy"></span>
          <span class="cb-spine"><span>${b.titulo}</span></span>
          <span class="cb-pages"></span><span class="cb-top"></span>
          <span class="cb-shadow"></span>
        </button>
      </div>
      <div class="cp-copy">
        <div class="cp-n" aria-hidden="true">${b.n}</div>
        <span class="cp-tema">${b.tema}</span>
        <h3>${b.titulo}</h3>
        <p class="cp-tag">${b.tagline}</p>
        <p class="cp-sin">${b.sinopse}</p>
        <blockquote class="cp-quote">“${b.frase}”</blockquote>
        <ul class="chips">${b.recursos.map(r => `<li>${r}</li>`).join('')}</ul>
      </div>
    </div>`;
  const cb = $('.cbook', p);
  cb.addEventListener('click', () => cb.classList.toggle('flip'));
  if (fine) cb.addEventListener('pointermove', e => { const r = cb.getBoundingClientRect(); cb.style.setProperty('--gl', ((e.clientX - r.left) / r.width * 100) + '%'); });
  track.appendChild(p);
});
const mm = gsap.matchMedia();
mm.add('(min-width: 901px)', () => {
  if (reduced) return;
  const sec = $('#colecao'); sec.classList.add('h');
  const panels = $$('.cpanel', track);
  const dist = () => track.scrollWidth - innerWidth;
  const tw = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: sec, pin: true, start: 'top top', end: () => '+=' + dist(), scrub: .8, invalidateOnRefresh: true, anticipatePin: 1 } });
  panels.forEach(p => {
    gsap.fromTo($('.cp-bg', p), { xPercent: -8 }, { xPercent: 8, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } });
    gsap.from($('.cp-book', p), { x: -120, scale: .85, y: 60, opacity: 0, ease: 'power2.out', scrollTrigger: { trigger: p, containerAnimation: tw, start: 'left 85%', end: 'left 25%', scrub: true } });
    gsap.from($$('.cp-copy > *', p), { x: 120, opacity: 0, stagger: .05, ease: 'power2.out', scrollTrigger: { trigger: p, containerAnimation: tw, start: 'left 70%', end: 'left 10%', scrub: true } });
  });
  return () => sec.classList.remove('h');
});
mm.add('(max-width: 900px)', () => {
  if (reduced) return;
  $$('.cpanel', track).forEach(p => {
    gsap.from($('.cp-book', p), { scale: .85, y: 60, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: p, start: 'top 75%' } });
    gsap.from($$('.cp-copy > *', p), { y: 30, opacity: 0, duration: .8, stagger: .06, ease: 'power3.out', scrollTrigger: { trigger: $('.cp-copy', p), start: 'top 85%' } });
  });
});

// ---------- FOLHEAR ----------
const fb = $('#flipbook');
const leaves = FOLHAS.map(([f, b], i) => {
  const lf = el('div', 'leaf' + (i === 0 ? ' cover' : ''));
  lf.innerHTML = `<div class="face front"><img src="assets/paginas/det-${pad(f)}.webp" alt="Página ${f}" loading="lazy" draggable="false"></div>
    <div class="face back"><img src="assets/paginas/det-${pad(b)}.webp" alt="Página ${b}" loading="lazy" draggable="false"></div>`;
  fb.appendChild(lf); return lf;
});
let page = 0; // folhas viradas
function renderFb() {
  const n = leaves.length;
  leaves.forEach((lf, i) => {
    const fl = i < page; lf.classList.toggle('flipped', fl);
    lf.style.zIndex = fl ? i + 1 : n - i + 1;
  });
  fb.classList.toggle('closed', page === 0); fb.classList.toggle('end', page === n);
  $('#fbBar').style.transform = `scaleX(${page / n})`;
  $('#fbNum').textContent = page === 0 ? 'Capa' : page === n ? 'Fim' : `${FOLHAS[page - 1][1]}–${FOLHAS[page][0]}`;
}
function flip(d) {
  const np = Math.max(0, Math.min(leaves.length, page + d)); if (np === page) return;
  const lf = leaves[d > 0 ? page : page - 1];
  lf.style.zIndex = 99; page = np;
  requestAnimationFrame(() => { lf.classList.toggle('flipped', d > 0); setTimeout(renderFb, 1000); });
  fb.classList.toggle('closed', page === 0); fb.classList.toggle('end', page === leaves.length);
  $('#fbBar').style.transform = `scaleX(${page / leaves.length})`;
  $('#fbNum').textContent = page === 0 ? 'Capa' : page === leaves.length ? 'Fim' : `${FOLHAS[page - 1][1]}–${FOLHAS[page][0]}`;
}
renderFb();
leaves.forEach((lf, i) => lf.addEventListener('click', () => flip(i < page ? -1 : 1)));
$('#fbPrev').onclick = () => flip(-1); $('#fbNext').onclick = () => flip(1);
fb.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { flip(1); e.preventDefault(); } if (e.key === 'ArrowLeft') { flip(-1); e.preventDefault(); } });
let sx = null;
fb.addEventListener('pointerdown', e => sx = e.clientX);
fb.addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) flip(dx < 0 ? 1 : -1); });
// dica de canto na capa
if (!reduced) gsap.from('.fb-stage', { y: 80, rotateX: 18, opacity: 0, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: '.fb-stage', start: 'top 85%' } });

// ---------- REALIDADE AUMENTADA ----------
const phone = $('#phone'), scene = $('#raScene');
if (!reduced) {
  gsap.fromTo(phone, { y: 120, rotateX: 40, rotateZ: -8 }, { y: 0, rotateX: 12, rotateZ: 4, ease: 'none', scrollTrigger: { trigger: scene, start: 'top bottom', end: 'center center', scrub: true } });
  gsap.from('.ra-beam', { opacity: 0, scaleY: .3, transformOrigin: '50% 0', ease: 'none', scrollTrigger: { trigger: scene, start: 'top 70%', end: 'center center', scrub: true } });
  if (fine) {
    scene.addEventListener('pointermove', e => {
      const b = scene.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
      gsap.to(phone, { x: x * 80, rotateY: x * 24, rotateX: 12 - y * 14, duration: .8 });
      gsap.to('.ra-table', { x: -x * 20, duration: 1 });
    });
    scene.addEventListener('pointerleave', () => gsap.to(phone, { x: 0, rotateY: 0, rotateX: 12, duration: 1 }));
  }
}

// vídeos tocam só quando visíveis
const vio = new IntersectionObserver(es => es.forEach(en => {
  const v = en.target;
  if (en.isIntersecting) { v.preload = 'auto'; if (!reduced) v.play().catch(() => {}); } else v.pause();
}), { threshold: .25 });
$$('video').forEach(v => vio.observe(v));
$$('.tilt').forEach(t => tilt(t));

// ---------- UNIVERSO: faixas de páginas ----------
const PGS = [6, 7, 10, 11, 12, 13, 14, 15, 16, 17, 22, 23, 24, 25, 26, 27, 28];
const half = Math.ceil(PGS.length / 2);
[[$('#mq1'), PGS.slice(0, half)], [$('#mq2'), PGS.slice(half).concat(PGS.slice(0, 2))]].forEach(([row, list]) => {
  const html = list.map(n => `<img src="assets/paginas/det-${pad(n)}.webp" alt="Página ${n} de Detetives do Dinheiro" loading="lazy">`).join('');
  row.innerHTML = html + html;
});
const lb = $('#lightbox');
$$('.mq-in img').forEach(img => img.addEventListener('click', () => { $('#lbImg').src = img.src; $('#lbImg').alt = img.alt; lb.hidden = false; }));
$('#lbClose').onclick = () => lb.hidden = true;
lb.addEventListener('click', e => { if (e.target === lb) lb.hidden = true; });
addEventListener('keydown', e => { if (e.key === 'Escape') lb.hidden = true; });
if (!reduced) {
  const rows = $$('.marquee').map(m => ({ el: $('.mq-in', m), dir: +m.dataset.dir, x: 0 }));
  let vel = 0;
  ScrollTrigger.create({ trigger: '#universo', start: 'top bottom', end: 'bottom top', onUpdate: s => vel = s.getVelocity() / 300 });
  gsap.ticker.add((t, dt) => {
    vel *= .92;
    rows.forEach(r => {
      const w = r.el.scrollWidth / 2; if (!w) return;
      r.x -= r.dir * (0.6 + Math.abs(vel)) * dt / 16;
      if (r.x <= -w) r.x += w; if (r.x > 0) r.x -= w;
      r.el.style.transform = `translate3d(${r.x}px,0,0) skewX(${gsap.utils.clamp(-6, 6, -vel * r.dir)}deg)`;
    });
  });
}

// ---------- IMPACTO: contadores ----------
$$('[data-count]').forEach(n => {
  const end = +n.dataset.count, pre = n.dataset.prefix || '';
  const fmt = v => pre + Math.round(v).toLocaleString('pt-BR');
  if (reduced) { n.textContent = fmt(end); return; }
  const o = { v: 0 };
  ScrollTrigger.create({ trigger: n, start: 'top 88%', once: true, onEnter: () => gsap.to(o, { v: end, duration: 2.2, ease: 'power3.out', onUpdate: () => n.textContent = fmt(o.v) }) });
});
if (!reduced) {
  gsap.from('.num', { y: 50, opacity: 0, duration: 1, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '.nums', start: 'top 85%' } });
  gsap.from('.day', { y: 60, opacity: 0, duration: 1, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: '.days', start: 'top 85%' } });
  gsap.from('.foot-britto', { y: 80, opacity: 0, duration: 1.4, ease: 'power4.out', scrollTrigger: { trigger: '.footer', start: 'top 70%' } });
  $$('.sec-title').forEach(t => gsap.from(t, { y: 50, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: t, start: 'top 88%' } }));
}
magnet();
addEventListener('load', () => ScrollTrigger.refresh());
