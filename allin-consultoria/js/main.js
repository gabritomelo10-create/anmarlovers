// Interações e animações de scroll da página ALL IN Consultoria.
import { C, ICON, ICON_ALT, LOGO_H, LOGO_V, LOGO_ULTRA, markSVG } from './brand.js';

const gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const MARKS = { ICON, ICON_ALT, LOGO_H, LOGO_V, LOGO_ULTRA };

$$('[data-mark]').forEach(el => el.appendChild(markSVG(MARKS[el.dataset.mark])));

const toastEl = $('#toast'); let tt;
const toast = m => { toastEl.textContent = m; toastEl.hidden = false; clearTimeout(tt); tt = setTimeout(() => toastEl.hidden = true, 1800); };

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
    cur.classList.toggle('hover', !!e.target.closest('a, button, .tilt, .swatch, .seg-path'));
    cur.classList.toggle('drag', !!e.target.closest('canvas'));
  });
  $$('.magnetic').forEach(el => {
    el.addEventListener('pointermove', e => { const b = el.getBoundingClientRect(); gsap.to(el, { x: (e.clientX - b.left - b.width / 2) * .25, y: (e.clientY - b.top - b.height / 2) * .35, duration: .4 }); });
    el.addEventListener('pointerleave', () => gsap.to(el, { x: 0, y: 0, duration: .7, ease: 'elastic.out(1,.4)' }));
  });
}
function tilt(el, max = 7) {
  el.addEventListener('pointermove', e => {
    const b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
    el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%');
    if (!reduced && fine) gsap.to(el, { rotateY: (x - .5) * max * 2, rotateX: (.5 - y) * max * 2, duration: .5, transformPerspective: 900 });
  });
  el.addEventListener('pointerleave', () => gsap.to(el, { rotateX: 0, rotateY: 0, duration: .8 }));
}
$$('.tilt').forEach(el => tilt(el));

// ---------- navegação e progresso ----------
const nav = $('#nav'); let lastY = 0;
ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => {
  const y = s.scroll(); nav.classList.toggle('solid', y > 60);
  nav.classList.toggle('hide', y > 400 && y > lastY + 4); if (y < lastY - 4) nav.classList.remove('hide'); lastY = y;
  $('#progressBar').style.transform = `scaleX(${s.progress})`;
}});
const navLinks = $$('.nav ul a');
navLinks.forEach(a => { const sec = document.getElementById(a.getAttribute('href').slice(1)); if (sec) ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', onToggle: s => { if (s.isActive) { navLinks.forEach(l => l.classList.remove('on')); a.classList.add('on'); } } }); });

// ---------- texto ----------
function splitWords(el) { const w = el.textContent.trim().split(/\s+/); el.innerHTML = w.map(x => `<span class="w">${x}</span>`).join(' '); return $$('.w', el); }
function splitChars(el) {
  const out = [];
  [...el.childNodes].forEach(n => {
    if (n.nodeType === 3) { const f = document.createDocumentFragment(); [...n.textContent].forEach(ch => { const s = document.createElement('span'); s.style.display = 'inline-block'; s.textContent = ch === ' ' ? ' ' : ch; f.appendChild(s); out.push(s); }); n.replaceWith(f); }
    else if (n.nodeType === 1 && n.tagName !== 'BR') out.push(...splitChars(n));
  });
  return out;
}

// ---------- capa ----------
let hero = null;
import('./hero3d.js').then(({ initHero }) => { try { hero = initHero($('#heroCanvas'), { reduced }); } catch (e) { console.warn('WebGL indisponível', e); $('#heroCanvas').hidden = true; } });
if (!reduced) {
  gsap.from(splitChars($('.hero-title')), { yPercent: 110, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .025, delay: .2 });
  gsap.from('.hero-kicker, .hero-sub, .hero-actions, .hero-credit, .hero-foot', { y: 30, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .1, delay: .7 });
  gsap.to('.hero-in', { yPercent: -22, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-bg', { yPercent: 18, scale: 1.1, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
}
ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom top', onUpdate: s => hero?.setScroll(s.progress) });

// ---------- revelações ----------
if (!reduced) {
  $$('.h2, .lead, section .kicker:not(.hero-kicker), .sub-h').forEach(el => {
    if (el.closest('.build') || el.closest('.colors-head') || el.closest('.shots-head')) return;
    gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  $$('[data-words]').forEach(el => gsap.fromTo(splitWords(el), { opacity: .12 }, { opacity: 1, stagger: .08, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true } }));
}

// ---------- por quê / como / o quê ----------
(function golden() {
  const G = [
    ['Por quê', 'Acreditamos que o mundo evolui quando pessoas e empresas alcançam seu potencial máximo. Guiamos negócios rumo à liberdade com crescimento estruturado, inteligente e sustentável.'],
    ['Como', 'Aplicamos a Metodologia 360° (finanças, processos e pessoas), estruturamos a base para crescer de forma sustentável e operamos em alta frequência, formando lideranças que agem como donas.'],
    ['O quê', 'Uma consultoria de crescimento e gestão estratégica para empresários que querem escapar do operacional, estruturar a empresa e atingir liberdade com lucro.']
  ];
  const box = $('#goldenText');
  const show = i => { box.innerHTML = `<h3>${G[i][0]}</h3><p>${G[i][1]}</p>`; $$('#golden .ring').forEach(r => r.setAttribute('aria-selected', String(+r.dataset.i === i))); if (!reduced) gsap.from(box.children, { y: 20, opacity: 0, stagger: .08, duration: .6, ease: 'expo.out' }); };
  $$('#golden .ring').forEach(r => { r.addEventListener('click', e => { e.stopPropagation(); show(+r.dataset.i); }); r.addEventListener('pointerenter', () => fine && show(+r.dataset.i)); });
  show(0);
  if (!reduced) gsap.from('#golden .ring', { scale: .6, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .12, scrollTrigger: { trigger: '#golden', start: 'top 85%' } });
})();

// ---------- construção do logo ----------
(function build() {
  const host = $('#buildLogo'), stage = $('#buildStage');
  const svg = markSVG(LOGO_H, { label: 'Logo ALL IN Consultoria sendo construído' }); host.appendChild(svg);
  const NS = 'http://www.w3.org/2000/svg';
  const icon = $('.part-icon', svg), iconPath = $('path', icon), box = $('.part-box', svg), word = $('.part-word', svg), sub = $('.part-sub', svg);
  // guias: círculo do C, retas de corte e vetor da seta (coordenadas do logo, 2400 × 802)
  const guides = document.createElementNS(NS, 'g');
  guides.innerHTML = `<circle class="guide g-c" cx="1700" cy="401" r="401" stroke-dasharray="2520" stroke-dashoffset="2520"/>
    <line class="guide g-l" x1="1300" y1="101" x2="2398" y2="101" stroke-dasharray="1100" stroke-dashoffset="1100"/><line class="guide g-l" x1="1300" y1="702" x2="2398" y2="702" stroke-dasharray="1100" stroke-dashoffset="1100"/>
    <line class="guide g-l" x1="2000" y1="0" x2="2398" y2="401" stroke-dasharray="570" stroke-dashoffset="570"/><line class="guide g-l" x1="2000" y1="802" x2="2398" y2="401" stroke-dasharray="570" stroke-dashoffset="570"/>
    <path class="guide g-a" d="M1650 401 H2330 M2260 340 L2330 401 L2260 462" stroke-dasharray="820" stroke-dashoffset="820"/>
    <text class="guide-t g-tc" x="1700" y="-30" text-anchor="middle">ciclo</text><text class="guide-t g-tl" x="2398" y="80" text-anchor="end">método</text><text class="guide-t g-ta" x="2398" y="860" text-anchor="end">direção</text>`;
  icon.appendChild(guides); // as guias acompanham o ícone enquanto ele se move
  const steps = $$('#buildSteps li'), setStep = i => steps.forEach((s, j) => s.classList.toggle('on', j === i));
  if (reduced) { steps.forEach(s => s.classList.add('on')); guides.style.display = 'none'; return; }

  const len = 9000;
  iconPath.setAttribute('stroke', 'currentColor'); iconPath.setAttribute('stroke-width', '6');
  gsap.set(iconPath, { attr: { 'stroke-dasharray': len, 'stroke-dashoffset': len }, fillOpacity: 0 });
  gsap.set(icon, { x: -700, scale: 1.5, transformOrigin: '50% 50%' });
  gsap.set([box, word, sub], { opacity: 0 });
  gsap.set(word, { y: 40 }); gsap.set(sub, { letterSpacing: 0, y: 20 });
  gsap.set($$('text', guides), { opacity: 0 });

  const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, scrollTrigger: {
    trigger: '.build-pin', pin: true, start: 'top top', end: '+=480%', scrub: 1,
    onUpdate: s => { setStep(Math.min(4, Math.floor(s.progress * 5))); $('#buildBar').style.transform = `scaleX(${s.progress})`; }
  }});
  // 1. C: contorno e círculo
  tl.to($('.g-c', guides), { attr: { 'stroke-dashoffset': 0 }, duration: .8 })
    .to($('.g-tc', guides), { opacity: 1, duration: .3 }, '<.3')
    .to(iconPath, { attr: { 'stroke-dashoffset': 0 }, duration: 1 }, '<')
  // 2. retas
    .to($$('.g-l', guides), { attr: { 'stroke-dashoffset': 0 }, duration: .8, stagger: .1 })
    .to($('.g-tl', guides), { opacity: 1, duration: .3 }, '<.3')
    .to(iconPath, { fillOpacity: 1, duration: .6 })
  // 3. seta
    .to($('.g-a', guides), { attr: { 'stroke-dashoffset': 0 }, duration: .7 })
    .to($('.g-ta', guides), { opacity: 1, duration: .3 }, '<.2')
    .to(icon, { x: -640, duration: .25, yoyo: true, repeat: 1, ease: 'power1.inOut' })
  // 4. assinatura
    .to(guides, { opacity: 0, duration: .4 })
    .to(icon, { x: 0, scale: 1, duration: 1 }, '<.1')
    .to(box, { opacity: 1, duration: .5 }, '-=.4')
    .to(word, { opacity: 1, y: 0, duration: .6, ease: 'expo.out' }, '-=.2')
    .to(sub, { opacity: 1, y: 0, duration: .6, ease: 'expo.out' }, '-=.3')
    .to(iconPath, { attr: { 'stroke-width': 0 }, duration: .3 }, '<')
  // 5. cor
    .to(stage, { backgroundColor: C.laranja, duration: .4 }, '+=.2').to(host, { color: C.preto, duration: .4 }, '<')
    .to('.build-beams', { opacity: .0, duration: .1 }, '<')
    .to(stage, { backgroundColor: C.gelo, duration: .4 }, '+=.2').to(host, { color: C.laranja, duration: .4 }, '<')
    .to(stage, { backgroundColor: C.preto, duration: .4 }, '+=.2').to(host, { color: C.gelo, duration: .4 }, '<')
    .to('.build-beams', { opacity: .5, duration: .4 }, '<')
    .to({}, { duration: .2 });
})();

// ---------- valores ----------
(function values() {
  const V = [
    ['Vibramos em alta frequência', 'Energia, otimismo e proatividade. A paixão e o entusiasmo são contagiantes e essenciais para inovar, superar desafios e criar um ambiente positivo, dentro do time e com os clientes.'],
    ['A pressão é um privilégio', 'Os momentos de maior exigência são sinal de relevância. Em vez de recuar, vemos a pressão como convite à superação e catalisador da inovação e do aprimoramento contínuo.'],
    ['Disciplina gera liberdade', 'Organização, consistência e processos bem definidos. A liberdade para inovar e crescer não vem do caos, vem da estrutura.'],
    ['Juntos vamos mais rápido & mais longe', 'O sucesso duradouro é uma construção compartilhada. Com o time e com os clientes, atuamos como aliados estratégicos e cocriamos o resultado.'],
    ['Alcançamos eficiência pela inovação', 'Inovação e disrupção em cada desafio. AI First: dados como bússola para analisar cenários, prever tendências e implementar soluções que redefinem mercados.']
  ];
  const box = $('#vals');
  V.forEach(([t, d], i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'val' + (i === 0 ? ' on' : '');
    b.innerHTML = `<span class="val-n">0${i + 1}</span><span><h3>${t}</h3><p>${d}</p></span>`;
    const act = () => { $$('.val', box).forEach(x => x.classList.toggle('on', x === b)); };
    b.addEventListener('pointerenter', () => fine && act()); b.addEventListener('click', act); b.addEventListener('focus', act);
    box.appendChild(b);
  });
  if (!reduced) gsap.from('.val', { y: 80, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: box, start: 'top 85%' } });
})();

// ---------- promessa ----------
(function promise() {
  const words = $$('#rotator span'); let i = 0;
  if (reduced) return;
  gsap.set(words.slice(1), { yPercent: 100, opacity: 0 });
  setInterval(() => {
    const a = words[i], b = words[(i + 1) % words.length]; i = (i + 1) % words.length;
    gsap.to(a, { yPercent: -100, opacity: 0, duration: .7, ease: 'expo.in' });
    gsap.fromTo(b, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .9, ease: 'expo.out', delay: .5 });
  }, 2600);
  gsap.fromTo('.promise-beams', { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: '.promise', start: 'top bottom', end: 'bottom top', scrub: true } });
})();

// ---------- cores ----------
(function colors() {
  const L = [['Laranja ALL IN', '#ED5500', C.preto, 'Cor principal', 'Energia e alta frequência'], ['Laranja luz', '#F7781E', C.preto, 'Apoio luminoso', 'Brilho, feixes e destaques'], ['Preto', '#0B0C0D', C.laranja, 'Base', 'Método, foco e sofisticação'], ['Gelo', '#F2F2F2', C.preto, 'Respiro', 'Clareza e leitura']];
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const track = $('#colorsTrack');
  L.forEach(([n, hex, fg, use, mean], i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'swatch' + (hex === '#F2F2F2' ? ' light' : '');
    b.style.setProperty('--sw', hex); b.style.setProperty('--sw-fg', fg); b.setAttribute('aria-label', `Copiar ${n} ${hex}`);
    b.innerHTML = `<span class="swatch-top"><span>0${i + 1}</span><span>${use}</span></span><span><span class="swatch-name">${n}</span><span class="swatch-use">${mean}</span><dl><dt>HEX</dt><dd>${hex}</dd><dt>RGB</dt><dd>${rgb(hex).join(' ')}</dd></dl></span><span class="copied">Copiado</span>`;
    b.prepend(markSVG(ICON, { cls: 'swatch-icon' }));
    b.addEventListener('click', () => { const done = () => { b.classList.add('done'); setTimeout(() => b.classList.remove('done'), 1100); }; try { navigator.clipboard.writeText(hex).then(done, () => toast(hex)); } catch { toast(hex); } });
    track.appendChild(b);
  });
  gsap.matchMedia().add('(min-width: 760px) and (prefers-reduced-motion: no-preference)', () => {
    const dist = () => Math.max(0, track.scrollWidth - innerWidth + 48);
    const tw = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.colors-pin', pin: true, start: 'top top', end: () => '+=' + Math.max(innerHeight * .8, dist()), scrub: 1, invalidateOnRefresh: true } });
    $$('.swatch-icon', track).forEach(s => gsap.fromTo(s, { xPercent: 25, rotate: -10 }, { xPercent: -25, rotate: 10, ease: 'none', scrollTrigger: { trigger: s.parentElement, containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } }));
    gsap.from('.colors-head > *', { y: 40, opacity: 0, stagger: .1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.colors', start: 'top 70%' } });
  });
})();

// ---------- tipografia ----------
(function type() {
  const k = $('#kinetic'), letters = splitChars(k);
  if (reduced) return;
  gsap.from(letters, { yPercent: 100, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .05, scrollTrigger: { trigger: k, start: 'top 85%' } });
  if (fine) {
    const sec = $('#tipografia');
    sec.addEventListener('pointermove', e => letters.forEach(l => {
      const b = l.getBoundingClientRect(), d = Math.hypot(e.clientX - (b.left + b.width / 2), e.clientY - (b.top + b.height / 2)), f = Math.max(0, 1 - d / 420);
      gsap.to(l, { scaleY: 1 + f * .3, skewX: -f * 10, color: f > .5 ? C.laranja : C.preto, duration: .5 });
    }));
    sec.addEventListener('pointerleave', () => gsap.to(letters, { scaleY: 1, skewX: 0, color: C.preto, duration: .8 }));
  }
})();

// ---------- laboratório do logo ----------
(function logos() {
  const VERS = [['LOGO_H', 'Horizontal'], ['LOGO_V', 'Vertical'], ['LOGO_ULTRA', 'Ultra-horizontal'], ['ICON', 'Ícone principal'], ['ICON_ALT', 'Ícone alternativo']];
  const BGS = [['Preto', C.preto, C.gelo, C.laranja], ['Laranja', C.laranja, C.preto, C.preto], ['Gelo', C.gelo, C.preto, C.laranja]];
  let v = 0, bg = 0, colorful = true;
  const holder = $('#logoHolder'), stage = $('#logoStage');
  function render() {
    holder.innerHTML = ''; const m = MARKS[VERS[v][0]]; const svg = markSVG(m); holder.appendChild(svg);
    holder.classList.toggle('tall', m.h / m.w > .6);
    const [, b, mono, accent] = BGS[bg];
    stage.style.background = b; holder.style.color = mono;
    // versão colorida: ícone e moldura em laranja sobre preto ou gelo
    if (colorful && accent !== mono) $$('.part-icon, .part-box, .part-all', svg).forEach(p => p.style.color = accent);
    if (!reduced) gsap.from($$('g', svg), { opacity: 0, y: 20, stagger: .06, duration: .6, ease: 'expo.out' });
  }
  const mk = (box, items, cur, on) => items.forEach((it, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.setAttribute('aria-pressed', String(i === cur));
    b.innerHTML = it[1] && it[1].startsWith('#') ? `<span class="dot-c" style="background:${it[1]}"></span>${it[0]}` : it[1] || it[0];
    b.addEventListener('click', () => { $$('button', box).forEach(x => x.setAttribute('aria-pressed', String(x === b))); on(i); render(); });
    box.appendChild(b);
  });
  mk($('#verChips'), VERS.map(x => [x[1], x[1]]), 0, i => v = i);
  mk($('#bgChips'), BGS, 0, i => bg = i);
  render();
  const W = [['Não mudar a direção', 'transform: scaleX(-1)'], ['Não mudar a proporção', 'transform: scaleX(1.5) scaleY(.7)'], ['Não mudar a cor', 'color: #2F7BFF'], ['Não mudar a estrutura', 'transform: rotate(90deg)'], ['Não usar ícones separadamente', 'opacity: .35']];
  $('#wrong').innerHTML = W.map(([t]) => `<figure><div class="w-vis"></div><figcaption>${t}</figcaption></figure>`).join('');
  $$('#wrong .w-vis').forEach((el, i) => {
    const s = markSVG(i === 3 ? LOGO_H : i === 4 ? ICON : LOGO_H); s.style.cssText = W[i][1] + ';color:' + (i === 2 ? '#2F7BFF' : C.laranja); el.appendChild(s);
  });
})();

// ---------- posicionamento ----------
(function position() {
  const MAPS = [
    { t: 'Estratégico', b: 'Operacional', l: 'Tradicional', r: 'Inovadora', x: 80, y: 20 },
    { t: 'Contínuo', b: 'Pontual', l: 'Low ticket', r: 'High ticket', x: 82, y: 18 }
  ];
  const set = i => { const m = MAPS[i]; $('.ax-t').textContent = m.t; $('.ax-b').textContent = m.b; $('.ax-l').textContent = m.l; $('.ax-r').textContent = m.r; const d = $('#mapDot'); d.style.left = m.x + '%'; d.style.top = m.y + '%'; };
  $('#mapSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('#mapSeg button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); set(+b.dataset.m); });
  set(0);
  // anel 360°
  const S = [['Finanças', 'Caixa, margem e lucro sob controle.'], ['Comercial', 'Previsibilidade de vendas e metas claras.'], ['RH', 'Pessoas certas, lideranças que agem como donas.'], ['Estratégia', 'Direção, prioridades e decisões com dados.'], ['Cultura', 'Alta performance com propósito.']];
  const svg = $('#ring'), cx = 200, cy = 200, R = 190, r = 120, n = S.length, gap = .03;
  const pt = (a, rad) => [cx + rad * Math.cos(a), cy + rad * Math.sin(a)];
  S.forEach(([name], i) => {
    const a0 = -Math.PI / 2 + i * 2 * Math.PI / n + gap, a1 = -Math.PI / 2 + (i + 1) * 2 * Math.PI / n - gap;
    const [x0, y0] = pt(a0, R), [x1, y1] = pt(a1, R), [x2, y2] = pt(a1, r), [x3, y3] = pt(a0, r);
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', `M${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1} L${x2} ${y2} A${r} ${r} 0 0 0 ${x3} ${y3}Z`); p.setAttribute('class', 'seg-path'); p.dataset.i = i; p.setAttribute('tabindex', '0');
    svg.appendChild(p);
    const am = (a0 + a1) / 2, [tx, ty] = pt(am, (R + r) / 2);
    const t = document.createElementNS('http://www.w3.org/2000/svg', 'text'); t.setAttribute('x', tx); t.setAttribute('y', ty + 4); t.setAttribute('text-anchor', 'middle'); t.setAttribute('class', 'seg-t'); t.textContent = name; svg.appendChild(t);
  });
  const info = $('#ringInfo');
  const show = i => { $$('.seg-path', svg).forEach(p => p.classList.toggle('on', +p.dataset.i === i)); info.innerHTML = i < 0 ? '<b>360°</b><span>Visão completa do negócio</span>' : `<b>${S[i][0]}</b><span>${S[i][1]}</span>`; };
  $$('.seg-path', svg).forEach(p => { p.addEventListener('pointerenter', () => show(+p.dataset.i)); p.addEventListener('focus', () => show(+p.dataset.i)); p.addEventListener('click', () => show(+p.dataset.i)); });
  svg.addEventListener('pointerleave', () => show(-1)); show(-1);
  if (!reduced) gsap.from(svg, { rotate: -120, scale: .7, opacity: 0, duration: 1.6, ease: 'expo.out', transformOrigin: '50% 50%', scrollTrigger: { trigger: svg, start: 'top 85%' } });
  const A = [['Metodologia 360°', 'Finanças, comercial, RH, estratégia e cultura.'], ['Resultados comprovados', 'Até 5x de aumento de desempenho em clientes.'], ['AI First', 'Uso inteligente de dados e tecnologia nas decisões.'], ['Parceria contínua', 'Acompanhamento, não consultoria pontual.'], ['Crescimento & autonomia', 'Não cria dependência; forma líderes.'], ['Gestão & mindset', 'Cultura contagiante de alta performance.']];
  $('#atr').innerHTML = A.map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join('');
  if (!reduced) gsap.from('#atr div', { y: 40, opacity: 0, stagger: .06, duration: .9, ease: 'expo.out', scrollTrigger: { trigger: '#atr', start: 'top 90%' } });
})();

// ---------- estúdio 3D ----------
(async function studio() {
  await document.fonts.ready;
  let st;
  try { const { initStudio } = await import('./studio3d.js'); st = initStudio($('#studioCanvas'), { title: $('#stTitle'), size: $('#stSize'), note: $('#stNote') }, { reduced }); }
  catch (e) { console.warn('Estúdio 3D indisponível', e); $('.studio-hint').textContent = 'O 3D não abriu neste navegador.'; return; }
  $('#objTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('#objTabs button').forEach(x => x.setAttribute('aria-selected', String(x === b))); st.setObject(b.dataset.obj); });
  $('#cwTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('#cwTabs button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); st.setColorway(b.dataset.cw); });
  if (!reduced) gsap.from('.studio-view', { scale: .9, opacity: 0, y: 60, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.studio-view', start: 'top 85%' } });
})();

// ---------- aplicações ----------
(async function shots() {
  let items = [];
  try { const r = await fetch('assets/mockups/lista.json'); if (r.ok) items = await r.json(); } catch {}
  const sec = $('#aplicacoes'); if (!items.length) { sec.hidden = true; return; }
  const track = $('#shotsTrack'); $('#shotsCount').textContent = String(items.length).padStart(2, '0');
  items.forEach(({ arquivo, titulo, grupo, w, h }, i) => {
    const u = `assets/mockups/${encodeURIComponent(arquivo)}`, ar = Math.min(1.9, Math.max(.75, w / h));
    const b = document.createElement('button'); b.type = 'button'; b.className = 'shot'; b.style.setProperty('--ar', ar);
    b.innerHTML = `<span class="shot-frame"><img src="${u}" alt="${titulo}" loading="${i < 3 ? 'eager' : 'lazy'}" decoding="async"><span class="shot-sheen"></span></span><span class="shot-cap"><span class="shot-n">${String(i + 1).padStart(2, '0')}</span><span class="shot-t">${titulo}</span><span class="shot-g">${grupo}</span></span>`;
    b.addEventListener('click', () => { $('#lbImg').src = u; $('#lbImg').alt = titulo; $('#lbCap').textContent = titulo; $('#lightbox').hidden = false; });
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.setProperty('--mx', (e.clientX - r.left) / r.width * 100 + '%'); b.style.setProperty('--my', (e.clientY - r.top) / r.height * 100 + '%'); });
    track.appendChild(b);
  });
  const close = () => $('#lightbox').hidden = true;
  $('#lbClose').addEventListener('click', close); $('#lightbox').addEventListener('click', e => { if (e.target.id === 'lightbox') close(); }); addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  gsap.matchMedia().add('(min-width: 760px) and (prefers-reduced-motion: no-preference)', () => {
    const dist = () => track.scrollWidth - innerWidth;
    const tw = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.shots-pin', pin: true, start: 'top top', end: () => '+=' + dist() * 1.1, scrub: 1, invalidateOnRefresh: true, onUpdate: s => { $('#shotsBar').style.transform = `scaleX(${s.progress})`; } } });
    $$('.shot', track).forEach(sh => {
      gsap.fromTo($('img', sh), { xPercent: -10 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: sh, containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } });
      gsap.fromTo(sh, { rotateY: -14, scale: .9, opacity: .4 }, { rotateY: 0, scale: 1, opacity: 1, ease: 'power2.out', scrollTrigger: { trigger: sh, containerAnimation: tw, start: 'left 95%', end: 'left 45%', scrub: true } });
    });
  });
  if (!reduced) gsap.from('.shots-head > *', { y: 40, opacity: 0, stagger: .1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '#aplicacoes', start: 'top 70%' } });
  ScrollTrigger.refresh();
})();

// ---------- founders ----------
(function founders() {
  const F = [
    { id: 'icaro', name: 'Ícaro<br>Gaspar', role: 'CEO & Founder',
      bio: 'Empresário, mentor e CEO do ALL IN Hub, com soluções em consultoria, treinamentos, eventos corporativos e mentoria. Sua missão é impactar o mundo potencializando pessoas e negócios.',
      stats: [['23+', 'anos empreendendo'], ['R$ 2 bi+', 'em vendas lideradas']],
      list: ['Sócio de Flávio Augusto, Joel Jota e Caio Carneiro na Mentoring League Society', 'Mentor do ALL IN Club', 'Coautor do livro Empreender Nunca Foi Sorte', 'Gestão Comercial, MBA em Finanças Corporativas, M&A e Private Equity'] },
    { id: 'luis', name: 'Luís<br>Cunha', role: 'COO & Founder',
      bio: 'Referência em gestão, crescimento e alta performance. De analista a gerente nacional de contratos aos 26 anos, liderou projetos para Petrobras, Ipiranga, CSN e Kinross.',
      stats: [['100+', 'projetos liderados'], ['75%+', 'taxa de sucesso'], ['45%', 'crescimento médio dos clientes']],
      list: ['Mentor da Mentoring League Society', 'Coautor, com Joel Jota, do best-seller Influência', 'Diretor no Grupo Mudadores de Rua', 'Administração e Comércio Exterior (PUC-MG), pós em Negócios, Finanças e Gestão Estratégica (IPOG, FGV)'] },
    { id: 'roberta', name: 'Roberta<br>Gaspar', role: 'CX & Founder',
      bio: 'Traz a experiência do cliente como estratégia de crescimento: constrói jornadas que aumentam a percepção de valor, a retenção e a recorrência.',
      stats: [],
      list: ['Mentora da ALL IN', 'Sócia da Mentoring League Society, ao lado de Joel Jota, Flávio Augusto e Caio Carneiro', 'Experiência do cliente e cultura organizacional'] }
  ];
  const box = $('#founders-list');
  F.forEach((f, i) => {
    const b = document.createElement('article'); b.className = 'fd' + (i === 0 ? ' on' : ''); b.tabIndex = 0;
    b.innerHTML = `<div class="fd-photo"><img src="assets/founders/${f.id}.webp" alt="${f.name.replace('<br>', ' ')}" loading="lazy"></div>
      <div class="fd-head"><span class="fd-name">${f.name}</span><span class="fd-role">${f.role}</span></div>
      <div class="fd-body"><p>${f.bio}</p>${f.stats.length ? `<div class="fd-stats">${f.stats.map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`).join('')}</div>` : ''}<ul>${f.list.map(x => `<li>${x}</li>`).join('')}</ul></div>`;
    const act = () => { $$('.fd', box).forEach(x => x.classList.toggle('on', x === b)); };
    b.addEventListener('pointerenter', () => fine && act()); b.addEventListener('click', act); b.addEventListener('focus', act);
    box.appendChild(b);
  });
  if (reduced) return;
  gsap.from('.fd', { y: 90, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .12, scrollTrigger: { trigger: box, start: 'top 85%' } });
})();

// ---------- rodapé ----------
if (!reduced) gsap.from($$('.footer-logo g'), { opacity: 0, y: 60, duration: 1.2, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '.footer', start: 'top 75%' } });
addEventListener('load', () => ScrollTrigger.refresh());
document.fonts?.ready.then(() => ScrollTrigger.refresh());
