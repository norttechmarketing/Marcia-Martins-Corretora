// Animações de entrada e movimento contínuo em todas as seções
(() => {
  const red = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = document.createElement('style');
  css.textContent = `
  .rv{opacity:0;transform:translateY(34px);transition:opacity .9s cubic-bezier(.16,1,.3,1),transform .9s cubic-bezier(.16,1,.3,1)}
  .rv.l{transform:translateX(-40px)}.rv.r{transform:translateX(40px)}.rv.z{transform:scale(.92)}
  .rv.in{opacity:1;transform:none}
  .blob-host{position:relative;overflow:hidden}body{overflow-x:hidden}.blob-host>*:not(.blob){position:relative;z-index:1}
  .blob{position:absolute;border-radius:50%;filter:blur(60px);opacity:.35;pointer-events:none;z-index:0;animation:bf 18s ease-in-out infinite alternate}
  .blob.a{width:380px;height:380px;background:#e8141b;top:-120px;right:-100px;opacity:.12}.blob.b{width:460px;height:460px;background:#3a4bbf;bottom:-180px;left:-140px;opacity:.13;animation-duration:24s;animation-delay:-6s}
  @keyframes bf{0%{transform:translate(0,0) scale(1)}50%{transform:translate(60px,40px) scale(1.15)}100%{transform:translate(-40px,-30px) scale(.95)}}
  .tilt{transition:transform .35s cubic-bezier(.16,1,.3,1),box-shadow .35s}.tilt:hover{box-shadow:0 26px 50px rgba(18,26,77,.16)}
  .kick,.kick2{display:inline-block;position:relative}.kick.in:after,.kick2.in:after{content:"";position:absolute;left:0;bottom:-6px;height:2px;background:#e8141b;animation:ln 1s .3s cubic-bezier(.16,1,.3,1) both}
  @keyframes ln{from{width:0}to{width:42px}}
  .btn{position:relative;overflow:hidden}.btn:after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.35) 50%,transparent 70%);transform:translateX(-120%);animation:sh 4.5s ease-in-out infinite}
  @keyframes sh{0%,70%{transform:translateX(-120%)}100%{transform:translateX(120%)}}
  .g-it img{will-change:transform}
  .floaty{animation:fl 6s ease-in-out infinite}@keyframes fl{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
  ${red ? '.rv{opacity:1!important;transform:none!important}.blob,.btn:after,.floaty{animation:none!important}' : ''}`;
  document.head.appendChild(css);
  // seções com fundo animado
  document.querySelectorAll('.blk,.ben-stick').forEach((s, i) => {
    if (s.closest('.blob-host') && s !== s.closest('.blob-host')) return;
    s.classList.add('blob-host'); const a = document.createElement('i'); a.className = 'blob ' + (i % 2 ? 'b' : 'a'); s.prepend(a);
    if (i % 3 === 0) { const b = document.createElement('i'); b.className = 'blob ' + (i % 2 ? 'a' : 'b'); s.prepend(b); }
  });
  // elementos que entram ao rolar
  const sel = 'h1,h2,.h2,.lead,.lead2,.kick,.kick2,.svc,.card,.g-it,.steps>div,.steps2>div,.vals>div,.stats>div,.stats2>div,.box,details,.frm,.ct li,.ph-m,.quadro3d,.cta,.filters,.note,form label,.about>div:last-child>.btn';
  const els = [...document.querySelectorAll(sel)].filter(e => !e.closest('.cap,.ben-list,header,.nav,footer,.lb'));
  els.forEach(e => {
    e.classList.add('rv');
    if (e.matches('.ph-m,.quadro3d')) e.classList.add('l'); else if (e.matches('.frm,.box:nth-child(2)')) e.classList.add('r'); else if (e.matches('.g-it,.svc')) e.classList.add('z');
    const sib = e.parentElement ? [...e.parentElement.children].filter(x => x.classList.contains('rv')) : [];
    e.style.transitionDelay = Math.min(sib.indexOf(e), 6) * 90 + 'ms';
  });
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); countUp(x.target); } }), { threshold: .15, rootMargin: '0px 0px -40px 0px' });
  els.forEach(e => io.observe(e));
  // contador nos números
  function countUp(el) {
    const b = el.querySelector && el.querySelector('b'); if (!b || !el.matches('.stats>div,.stats2>div')) return;
    const n = parseInt(b.textContent, 10); if (!n || isNaN(n) || red) return;
    const t0 = performance.now(), d = 1400; const step = t => { const p = Math.min(1, (t - t0) / d); b.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
  }
  // inclinação 3D nos cartões
  if (!red && matchMedia('(hover:hover)').matches) document.querySelectorAll('.svc,.card,.steps>div,.steps2>div,.vals>div').forEach(c => {
    c.classList.add('tilt');
    c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`; });
    c.addEventListener('pointerleave', () => c.style.transform = '');
  });
  // galeria com leve parallax
  const gi = [...document.querySelectorAll('.g-it img')];
  if (!red && gi.length) { const f = () => { const h = innerHeight; gi.forEach(im => { const r = im.getBoundingClientRect(); if (r.bottom < 0 || r.top > h) return; const p = (r.top + r.height / 2 - h / 2) / h; im.style.transform = `scale(1.12) translateY(${p * -18}px)`; }); }; addEventListener('scroll', f, { passive: true }); f(); }
  document.querySelectorAll('.ph-m img').forEach(i => i.classList.add('floaty'));
})();

// ===== Scroll personalizado: rolagem suave, barra lateral da marca, progresso e "voltar ao topo" =====
(() => {
  const red = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const st = document.createElement('style');
  st.textContent = `
  html{scrollbar-width:thin;scrollbar-color:#e8141b #eceef5}
  ::-webkit-scrollbar{width:10px}::-webkit-scrollbar-track{background:#eceef5}
  ::-webkit-scrollbar-thumb{background:linear-gradient(#e8141b,#121a4d);border-radius:10px;border:2px solid #eceef5}
  ::-webkit-scrollbar-thumb:hover{background:linear-gradient(#ff2a31,#1c2672)}
  html.lenis,html.lenis body{height:auto}.lenis.lenis-smooth{scroll-behavior:auto!important}.lenis.lenis-stopped{overflow:hidden}
  .sc-prog{position:fixed;top:0;left:0;height:3px;width:100%;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,#e8141b,#ff6b70);z-index:100;pointer-events:none}
  .sc-top{position:fixed;right:20px;bottom:20px;z-index:90;width:52px;height:52px;border-radius:50%;border:0;cursor:pointer;background:#121a4d;color:#fff;font-size:20px;display:grid;place-items:center;box-shadow:0 12px 30px rgba(18,26,77,.3);opacity:0;transform:translateY(16px) scale(.9);transition:opacity .35s,transform .35s;pointer-events:none}
  .sc-top.on{opacity:1;transform:none;pointer-events:auto}.sc-top:hover{background:#e8141b}
  .sc-top svg{position:absolute;inset:-4px;width:60px;height:60px;transform:rotate(-90deg)}.sc-top circle{fill:none;stroke:#e8141b;stroke-width:3;stroke-dasharray:170;stroke-dashoffset:170;stroke-linecap:round}`;
  document.head.appendChild(st);
  const bar = document.createElement('div'); bar.className = 'sc-prog'; document.body.appendChild(bar);
  const top = document.createElement('button'); top.className = 'sc-top'; top.setAttribute('aria-label', 'Voltar ao topo');
  top.innerHTML = '<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="27"/></svg>↑'; document.body.appendChild(top);
  const ring = top.querySelector('circle');
  let lenis = null;
  const upd = () => { const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? scrollY / max : 0;
    bar.style.transform = `scaleX(${p})`; ring.style.strokeDashoffset = 170 - 170 * p; top.classList.toggle('on', scrollY > innerHeight * .8); };
  addEventListener('scroll', upd, { passive: true }); upd();
  top.onclick = () => lenis ? lenis.scrollTo(0, { duration: 1.6 }) : scrollTo({ top: 0, behavior: 'smooth' });
  if (red || matchMedia('(pointer:coarse)').matches) return; // no celular mantém a rolagem nativa
  const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js';
  s.onload = () => {
    lenis = new Lenis({ duration: 1.25, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), wheelMultiplier: .9, smoothWheel: true });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
    document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const id = a.getAttribute('href'); if (id.length < 2) return; const el = document.querySelector(id); if (!el) return; e.preventDefault(); lenis.scrollTo(el, { offset: -20, duration: 1.6 }); }));
    const lb = document.querySelector('.lb'); if (lb) new MutationObserver(() => lb.hidden ? lenis.start() : lenis.stop()).observe(lb, { attributes: true, attributeFilter: ['hidden'] });
  };
  document.head.appendChild(s);
})();
