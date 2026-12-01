// Video galleries, lazy playback, tabs, lightbox and BibTeX copy.
(function () {
  const DIMS = {"long/01":[720,972],"long/02":[720,972],"long/03":[720,972],"long/04":[720,972],"long/05":[720,972],"td/01":[720,1230],"td/02":[720,1230],"td/03":[720,1230],"td/04":[720,1230],"td/05":[720,1230],"tempo/01":[720,926],"tempo/02":[720,982],"tempo/03":[720,982],"tempo/04":[720,982],"tempo/05":[720,982],"tempo/06":[720,982],"tok/physics_iq_01":[720,1308],"tok/physics_iq_02":[720,1308],"tok/physics_iq_03":[720,1308],"tok/physics_iq_04":[720,1308],"tok/physics_iq_05":[720,1308],"tok/vbench_i2v_01":[720,910],"tok/vbench_i2v_02":[720,910],"tok/vbench_i2v_03":[720,910],"tok/vbench_i2v_04":[720,928],"tok/vbench_i2v_05":[720,910],"tok/vbench_i2v_06":[720,910],"tok/vbench_i2v_07":[720,910],"transfer/01":[720,910],"transfer/02":[720,910],"transfer/03":[720,910],"transfer/04":[720,910],"transfer/05":[720,910]};
  const CAPS = {"long": ["A bear climbing a tree","A bird building a nest from twigs and leaves","A dog enjoying a peaceful walk","This is how I do makeup in the morning","A cat eating food out of a bowl"],"tempo": ["A child jumps with a strong movement at the first second","A cat appears in the second half","An umbrella appears in the second half","A puppy appears in the second half","A phone appears in the second half","A backpack appears in the second half"],"transfer": ["Person to person","Person to dog","Person to dog","Person to astronaut","Person to astronaut"]};
  const range = (n) => Array.from({ length: n }, (_, i) => String(i + 1).padStart(2, '0'));
  const SECTIONS = {
    'long':       range(5).map((i) => `long/${i}`),
    'tempo':      range(6).map((i) => `tempo/${i}`),
    'transfer':   range(5).map((i) => `transfer/${i}`),
    'td':         range(5).map((i) => `td/${i}`),
    'tok-physiq': range(5).map((i) => `tok/physics_iq_${i}`),
    'tok-vbench': range(7).map((i) => `tok/vbench_i2v_${i}`),
  };

  document.querySelectorAll('.vgrid[data-section]').forEach((grid) => {
    const sec = grid.dataset.section;
    (SECTIONS[sec] || []).forEach((name, k) => {
      const fig = document.createElement('figure'); fig.className = 'vitem';
      const box = document.createElement('div'); box.className = 'vbox';
      const v = document.createElement('video');
      v.muted = true; v.loop = true; v.playsInline = true;
      v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
      v.preload = 'none';
      v.poster = `static/posters/${name}.jpg`;
      v.dataset.src = `static/videos/${name}.mp4`;
      if (DIMS[name]) { v.width = DIMS[name][0]; v.height = DIMS[name][1]; }
      const ex = document.createElement('span'); ex.className = 'expand'; ex.innerHTML = '<i class="fas fa-expand"></i>';
      box.append(v, ex);
      fig.append(box);
      const cap = (CAPS[sec] || [])[k];
      if (cap) { const c = document.createElement('figcaption'); c.textContent = cap; fig.append(c); }
      box.addEventListener('click', () => openLightbox(v.dataset.src, cap || ''));
      grid.append(fig);
    });
  });

  // Previous/next buttons for galleries that scroll sideways.
  document.querySelectorAll('.vscroll-wrap').forEach((wrap) => {
    const g = wrap.querySelector('.vscroll');
    const mk = (cls, icon) => { const b = document.createElement('button'); b.type = 'button'; b.className = `snav ${cls}`; b.innerHTML = `<i class="fas fa-chevron-${icon}"></i>`; wrap.append(b); return b; };
    const prev = mk('prev', 'left'), next = mk('next', 'right');
    const step = () => g.clientWidth * 0.6;
    prev.addEventListener('click', () => g.scrollBy({ left: -step() }));
    next.addEventListener('click', () => g.scrollBy({ left: step() }));
    const update = () => { prev.disabled = g.scrollLeft < 6; next.disabled = g.scrollLeft + g.clientWidth > g.scrollWidth - 6; };
    g.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    setTimeout(update, 200);
  });

  // Load and play only what is on screen.
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const v = e.target;
      if (e.isIntersecting) {
        if (!v.src) v.src = v.dataset.src;
        const p = v.play(); if (p && p.catch) p.catch(() => {});
      } else if (!v.paused) v.pause();
    });
  }, { rootMargin: '150px 0px', threshold: 0.1 });
  document.querySelectorAll('.vbox video').forEach((v) => io.observe(v));

  // Time badges on the opening reel: show the current second of each video.
  document.querySelectorAll('video.timed').forEach((v) => {
    const badge = v.parentElement.querySelector('.t-badge');
    const update = () => { badge.textContent = `t = ${Math.floor(v.currentTime)} s`; };
    v.addEventListener('timeupdate', update);
    v.addEventListener('seeked', update);
    v.addEventListener('play', update);
    v.addEventListener('loadedmetadata', update);
  });

  // Tabs.
  document.querySelectorAll('.tabs li').forEach((li) => {
    li.addEventListener('click', () => {
      document.querySelectorAll('.tabs li').forEach((x) => x.classList.toggle('is-active', x === li));
      document.querySelectorAll('.tabpane').forEach((p) => p.classList.toggle('is-active', p.id === `pane-${li.dataset.target}`));
    });
  });

  // Lightbox.
  const lb = document.getElementById('lightbox');
  const lbv = document.getElementById('lbvideo');
  const lbc = document.getElementById('lbcap');
  function openLightbox(src, cap) {
    lbv.src = src; lbc.textContent = cap; lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false');
    const p = lbv.play(); if (p && p.catch) p.catch(() => {});
  }
  function closeLightbox() {
    lbv.pause(); lbv.removeAttribute('src'); lbv.load();
    lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true');
  }
  document.getElementById('lbclose').addEventListener('click', closeLightbox);
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLightbox(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });

  // Links that are not available yet.
  document.querySelectorAll('.is-disabled-link').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));

  // Copy BibTeX.
  const copy = document.getElementById('copybib');
  copy.addEventListener('click', () => {
    const t = document.getElementById('bibtext').innerText;
    const done = () => { copy.textContent = 'Copied'; setTimeout(() => (copy.textContent = 'Copy'), 1500); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, done); else done();
  });
})();
