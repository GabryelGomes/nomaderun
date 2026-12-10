<script>
/* telas vivas: corrida, resumo e feed animados em loop enquanto o slide está ativo */
(function(){
  const deck = document.getElementById('deck');
  const lives = Array.from(document.querySelectorAll('[data-live]'));
  const ZONA = [85, -228];            // centro da zona disputada (metros)
  const KM = 2.02, SEG = 668, RP = 260; // dados de demonstração (5'31"/km)
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mmss = s => { s = Math.round(s); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const km = v => v.toFixed(2).replace('.', ',');

  lives.forEach(el => {
    el.querySelectorAll('.rota-anim').forEach(p => {
      const L = p.getTotalLength();
      p.style.strokeDasharray = L + ' ' + L;
      p._L = L;
    });
    const p = el.querySelector('.rota-anim');
    if (el.dataset.live === 'corrida' && p) {
      let best = 0, dmin = 1e9;
      for (let i = 0; i <= 400; i++) {
        const q = p.getPointAtLength(p._L * i / 400);
        const d = Math.hypot(q.x - ZONA[0], q.y - ZONA[1]);
        if (d < dmin) { dmin = d; best = i / 400; }
      }
      el._zona = best;
    }
  });

  function setDraw(el, f){
    el.querySelectorAll('.rota-anim').forEach(p => { p.style.strokeDashoffset = p._L * (1 - f); });
  }
  function q(el, s){ return el.querySelector(s); }

  const render = {
    corrida(el, p){
      const f = clamp(p / 0.84, 0, 1);
      setDraw(el, f);
      const path = q(el, '.rota-anim');
      const pt = path.getPointAtLength(path._L * f);
      const r = q(el, '.runner'); if (r) r.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ')');
      q(el, '[data-v=km]').textContent = km(KM * f);
      q(el, '[data-v=tempo]').textContent = mmss(SEG * f);
      q(el, '[data-v=rp]').textContent = Math.round(RP * f);
      const z = el._zona || .4;
      q(el, '.zone-conq').classList.toggle('on', f >= z);
      q(el, '.toast2').classList.toggle('on', f >= z && f < z + 0.3);
      const wrap = el.closest('.slide');
      if (wrap) wrap.querySelectorAll('.steps .card[data-at]').forEach(c => {
        const [a, b] = c.dataset.at.split('-').map(Number);
        c.classList.toggle('on', p >= a && p < b);
      });
    },
    resumo(el, p){
      setDraw(el, clamp(p / 0.32, 0, 1));
      const g = clamp((p - 0.28) / 0.3, 0, 1);
      const e = 1 - Math.pow(1 - g, 3);
      q(el, '[data-v=rp]').textContent = Math.round(RP * e);
      el.querySelectorAll('.mults span').forEach((s, i) => s.classList.toggle('on', p > 0.34 + i * 0.07));
    },
    feed(el, p){
      setDraw(el, clamp(p / 0.35, 0, 1));
      const b = q(el, '.bora'), on = p > 0.5;
      if (on !== b.classList.contains('on')) {
        b.classList.toggle('on', on);
        if (on) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
      }
      q(el, '[data-v=bora]').textContent = on ? '13 deram Bora!' : '12 deram Bora!';
    }
  };

  function frame(now){
    const still = deck.classList.contains('still');
    lives.forEach(el => {
      const active = el.closest('.slide').classList.contains('active');
      if (!active && !still && window.__P == null) { el._t0 = null; return; }
      let p;
      if (window.__P != null) p = window.__P;
      else if (still) p = parseFloat(el.dataset.still || '0.99');
      else {
        if (el._t0 == null) el._t0 = now;
        const P = parseFloat(el.dataset.period || '12000');
        p = ((now - el._t0) % P) / P;
      }
      render[el.dataset.live](el, p);
    });
    requestAnimationFrame(frame);
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    lives.forEach(el => render[el.dataset.live](el, parseFloat(el.dataset.still || '0.99')));
  } else requestAnimationFrame(frame);
})();
</script>
