<script>
(function(){
  const deck = document.getElementById('deck');
  const slides = Array.from(deck.querySelectorAll('.slide'));
  const total = slides.length;
  const groups = [
    ['Abertura',[1,2]],['Contexto',[3,4,5,6]],['Dilema',[7]],
    ['Análise',[8,9,10]],['Recomendação',[11,12]],['Decisão',[13]]
  ];
  const logo = '<span class="logo" role="img" aria-label="Opus">Opus<span class="mark" aria-hidden="true"><i></i><i></i><i></i><i></i></span></span>';
  const bgmark = '<svg class="bgmark" data-gen="1" viewBox="0 0 800 800" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1"><circle cx="250" cy="250" r="150"/><circle cx="550" cy="250" r="150"/><circle cx="250" cy="550" r="150"/><circle cx="550" cy="550" r="150"/><circle cx="400" cy="400" r="380" stroke-dasharray="2 9"/><circle cx="400" cy="400" r="300"/><path d="M0 400H800M400 0V800M117 117 683 683M683 117 117 683"/></g></svg>';
  const pad = n => String(n).padStart(2,'0');

  slides.forEach((s, idx) => {
    const n = idx + 1;
    const rail = document.createElement('aside');
    rail.className = 'rail';
    rail.dataset.gen = '1';
    if (s.dataset.cover) {
      rail.classList.add('coverrail');
      rail.innerHTML = '<div class="logo-wrap">' + logo + '</div>' +
        '<div class="meta"><span>Apresentação executiva</span><strong>Mês de AAAA</strong></div>';
    } else {
      const g = groups.find(x => x[1].includes(n));
      rail.innerHTML = '<div class="logo-wrap">' + logo + '</div>' +
        '<div class="rail-sec"><span class="rail-num r" style="--i:0">' + pad(n) + '</span><span class="rail-rule r fade" style="--i:1"></span><span class="rail-name r" style="--i:1">' + s.dataset.name + '</span></div>' +
        '<ol class="agenda">' + groups.map(x => '<li' + (x === g ? ' class="on"' : '') + '>' + x[0] + '</li>').join('') + '</ol>' +
        '<div class="rail-foot">Nome da apresentação</div>';
    }
    s.insertBefore(rail, s.firstChild);
    const main = s.querySelector('.main');
    main.insertAdjacentHTML('afterbegin', bgmark);
  });

  let cur = -1;
  const count = document.getElementById('count');
  const bar = document.querySelector('#progress i');

  function go(n){
    n = Math.max(0, Math.min(total - 1, n));
    if (n === cur) return;
    if (cur >= 0) slides[cur].classList.remove('active');
    slides[n].classList.add('active');
    cur = n;
    count.innerHTML = '<b>' + pad(n + 1) + '</b> / ' + pad(total);
    bar.style.width = ((n + 1) / total * 100) + '%';
    try { history.replaceState(null, '', '#' + (n + 1)); } catch (e) {}
  }
  const next = () => go(cur + 1), prev = () => go(cur - 1);

  function fit(){
    const s = Math.min(window.innerWidth / 1600, window.innerHeight / 900);
    deck.style.transform = 'translate(-50%,-50%) scale(' + s + ')';
  }
  function fullscreen(){
    if (!document.fullscreenElement) { (document.documentElement.requestFullscreen || function(){}).call(document.documentElement); }
    else { document.exitFullscreen && document.exitFullscreen(); }
  }

  /* ---------- edição de textos ---------- */
  const EDIT_SEL = 'h1,h2,h3,h4,p,li,.eyebrow,.chip,.k,.v,.n,.num,.sn,.cap,.signature,.quote,.tx,.mc.crit>div,.letter,.tl-note,.vs,.dial strong,.dial span,.who2,.bigc';
  const btnEdit = document.getElementById('edit');
  const btnCancel = document.getElementById('cancel');
  const btnPrev = document.getElementById('prev');
  const btnNext = document.getElementById('next');
  const hint = document.getElementById('hint');
  const toastEl = document.getElementById('toast');
  let editing = false, snapshot = null, fileHandle = null, toastTimer = null;

  function toast(msg, ms){
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), ms || 3200);
  }
  function editTargets(){
    const main = slides[cur].querySelector('.main');
    const all = Array.from(main.querySelectorAll(EDIT_SEL)).filter(el => !el.closest('svg') && !el.closest('[data-gen]'));
    return all.filter(el => !all.some(o => o !== el && o.contains(el)));
  }
  function setEditUI(on){
    editing = on;
    deck.classList.toggle('editing', on);
    btnEdit.classList.toggle('on', on);
    btnEdit.innerHTML = '<svg class="ic"><use href="#' + (on ? 'i-save' : 'i-pencil') + '"/></svg>';
    btnEdit.setAttribute('aria-label', on ? 'Salvar alterações' : 'Editar textos deste slide');
    btnEdit.title = on ? 'Salvar (Ctrl+S)' : 'Editar textos deste slide (E)';
    btnCancel.hidden = !on;
    btnPrev.disabled = on; btnNext.disabled = on;
    hint.textContent = on ? 'Editando · Esc cancela' : 'F · tela cheia';
  }
  function startEdit(){
    const main = slides[cur].querySelector('.main');
    snapshot = main.innerHTML;
    editTargets().forEach(el => el.setAttribute('contenteditable', 'true'));
    setEditUI(true);
    toast('Clique em um texto para editar. Salve no botão ✓ ou com Ctrl+S.');
  }
  function stopEditAttrs(){
    deck.querySelectorAll('[contenteditable]').forEach(el => el.removeAttribute('contenteditable'));
  }
  function cancelEdit(){
    const main = slides[cur].querySelector('.main');
    stopEditAttrs();
    if (snapshot !== null) main.innerHTML = snapshot;
    snapshot = null;
    setEditUI(false);
    toast('Edição cancelada.');
  }
  async function saveEdit(){
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    stopEditAttrs();
    snapshot = null;
    setEditUI(false);
    await persist();
  }
  function buildHTML(){
    const root = document.documentElement.cloneNode(true);
    root.querySelectorAll('[data-gen]').forEach(n => n.remove());
    root.querySelectorAll('[contenteditable]').forEach(n => n.removeAttribute('contenteditable'));
    root.querySelectorAll('.slide.active').forEach(n => n.classList.remove('active'));
    const d = root.querySelector('#deck'); d.removeAttribute('style'); d.classList.remove('editing');
    root.querySelector('#count').innerHTML = '';
    root.querySelector('#progress i').removeAttribute('style');
    const t = root.querySelector('#toast'); t.textContent = ''; t.classList.remove('show');
    return '<!doctype html>\n' + root.outerHTML + '\n';
  }
  function idb(mode, fn){
    return new Promise((resolve, reject) => {
      const req = indexedDB.open('apresentacao-edicao', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('kv');
      req.onerror = () => reject(req.error);
      req.onsuccess = () => {
        const tx = req.result.transaction('kv', mode);
        const r = fn(tx.objectStore('kv'));
        tx.oncomplete = () => resolve(r && r.result);
        tx.onerror = () => reject(tx.error);
      };
    });
  }
  const fileName = decodeURIComponent((location.pathname.split('/').pop()) || 'modelo-referencia.html');
  async function getHandle(){
    if (!fileHandle) { try { fileHandle = await idb('readonly', s => s.get('handle')); } catch (e) {} }
    if (fileHandle) {
      try {
        let p = await fileHandle.queryPermission({mode: 'readwrite'});
        if (p !== 'granted') p = await fileHandle.requestPermission({mode: 'readwrite'});
        if (p === 'granted') return fileHandle;
      } catch (e) {}
      fileHandle = null;
    }
    toast('Selecione o arquivo da apresentação (' + fileName + ') para substituí-lo.', 5000);
    fileHandle = await window.showSaveFilePicker({
      suggestedName: fileName,
      types: [{description: 'Apresentação HTML', accept: {'text/html': ['.html']}}]
    });
    try { await idb('readwrite', s => s.put(fileHandle, 'handle')); } catch (e) {}
    return fileHandle;
  }
  async function persist(){
    const html = buildHTML();
    if (window.showSaveFilePicker) {
      try {
        const h = await getHandle();
        const w = await h.createWritable();
        await w.write(html);
        await w.close();
        toast('Alterações salvas em ' + h.name + '.');
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') { toast('Salvamento cancelado. As alterações continuam na tela; clique no lápis e salve de novo.', 5000); return; }
      }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([html], {type: 'text/html'}));
    a.download = fileName;
    document.body.appendChild(a); a.click(); a.remove();
    toast('Este navegador não grava direto no arquivo: a versão editada foi baixada. Substitua o arquivo original por ela.', 6500);
  }
  btnEdit.addEventListener('click', e => { e.stopPropagation(); editing ? saveEdit() : startEdit(); });
  btnCancel.addEventListener('click', e => { e.stopPropagation(); cancelEdit(); });
  deck.addEventListener('paste', e => {
    if (!editing) return;
    e.preventDefault();
    document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain'));
  });

  document.addEventListener('keydown', e => {
    if (editing) {
      if (e.key === 'Escape') { e.preventDefault(); cancelEdit(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); saveEdit(); }
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    switch (e.key) {
      case 'ArrowRight': case 'ArrowDown': case 'PageDown': case ' ': case 'Enter': e.preventDefault(); next(); break;
      case 'ArrowLeft': case 'ArrowUp': case 'PageUp': case 'Backspace': e.preventDefault(); prev(); break;
      case 'Home': go(0); break;
      case 'End': go(total - 1); break;
      case 'f': case 'F': fullscreen(); break;
      case 'e': case 'E': startEdit(); break;
    }
  });
  btnNext.addEventListener('click', e => { e.stopPropagation(); next(); });
  btnPrev.addEventListener('click', e => { e.stopPropagation(); prev(); });
  deck.addEventListener('click', e => {
    if (editing || e.target.closest('button, a, #hud')) return;
    const r = deck.getBoundingClientRect();
    ((e.clientX - r.left) / r.width < 0.22) ? prev() : next();
  });
  let tx = null;
  deck.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, {passive:true});
  deck.addEventListener('touchend', e => {
    if (tx === null || editing) { tx = null; return; }
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
    tx = null;
  });

  window.addEventListener('resize', fit);
  fit();
  const start = parseInt((location.hash || '').replace('#', ''), 10);
  go(isNaN(start) ? 0 : start - 1);
})();
</script>
