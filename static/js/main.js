// Video galleries, lazy playback, tabs, lightbox and BibTeX copy.
(function () {
  const range = (n) => Array.from({ length: n }, (_, i) => String(i + 1).padStart(2, '0'));
  const SECTIONS = {
    'long':        range(5).map((i) => `long/${i}`),
    'tempo':       range(6).map((i) => `tempo/${i}`),
    'transfer':    range(5).map((i) => `transfer/${i}`),
    'td':          range(5).map((i) => `td/${i}`),
    'tok-physiq':  range(5).map((i) => `tok/physics_iq_${i}`),
    'tok-vbench':  range(7).map((i) => `tok/vbench_i2v_${i}`),
  };

  const DIMS = {"long/01":[720,972],"long/02":[720,972],"long/03":[720,972],"long/04":[720,972],"long/05":[720,972],"td/01":[720,1230],"td/02":[720,1230],"td/03":[720,1230],"td/04":[720,1230],"td/05":[720,1230],"tempo/01":[720,926],"tempo/02":[720,982],"tempo/03":[720,982],"tempo/04":[720,982],"tempo/05":[720,982],"tempo/06":[720,982],"tok/physics_iq_01":[720,1308],"tok/physics_iq_02":[720,1308],"tok/physics_iq_03":[720,1308],"tok/physics_iq_04":[720,1308],"tok/physics_iq_05":[720,1308],"tok/vbench_i2v_01":[720,910],"tok/vbench_i2v_02":[720,910],"tok/vbench_i2v_03":[720,910],"tok/vbench_i2v_04":[720,928],"tok/vbench_i2v_05":[720,910],"tok/vbench_i2v_06":[720,910],"tok/vbench_i2v_07":[720,910],"transfer/01":[720,910],"transfer/02":[720,910],"transfer/03":[720,910],"transfer/04":[720,910],"transfer/05":[720,910]};

  // Build the video cards.
  document.querySelectorAll('.grid[data-section]').forEach((grid) => {
    (SECTIONS[grid.dataset.section] || []).forEach((name) => {
      const card = document.createElement('div');
      card.className = 'vcard';
      const v = document.createElement('video');
      v.muted = true; v.loop = true; v.playsInline = true;
      v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
      v.preload = 'none';
      if (DIMS[name]) { v.width = DIMS[name][0]; v.height = DIMS[name][1]; v.style.aspectRatio = `${DIMS[name][0]} / ${DIMS[name][1]}`; }
      v.poster = `static/posters/${name}.jpg`;
      v.dataset.src = `static/videos/${name}.mp4`;
      const zoom = document.createElement('button');
      zoom.className = 'zoom'; zoom.type = 'button'; zoom.title = 'Enlarge';
      zoom.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
      zoom.addEventListener('click', () => openLightbox(v.dataset.src));
      v.addEventListener('click', () => openLightbox(v.dataset.src));
      card.append(v, zoom);
      grid.append(card);
    });
  });

  // Wrap each gallery in a strip with previous/next buttons.
  const arrow = (d) => `<svg viewBox="0 0 24 24"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  document.querySelectorAll('.grid[data-section]').forEach((grid) => {
    const strip = document.createElement('div'); strip.className = 'strip';
    grid.parentNode.insertBefore(strip, grid); strip.append(grid);
    const prev = document.createElement('button'); prev.className = 'nav prev'; prev.type = 'button'; prev.innerHTML = arrow('M15 5l-7 7 7 7');
    const next = document.createElement('button'); next.className = 'nav next'; next.type = 'button'; next.innerHTML = arrow('M9 5l7 7-7 7');
    strip.append(prev, next);
    const step = () => Math.max(grid.clientWidth * 0.8, 300);
    prev.addEventListener('click', () => grid.scrollBy({ left: -step() }));
    next.addEventListener('click', () => grid.scrollBy({ left: step() }));
    const update = () => {
      prev.disabled = grid.scrollLeft < 8;
      next.disabled = grid.scrollLeft + grid.clientWidth > grid.scrollWidth - 8;
    };
    grid.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    grid.querySelectorAll('video').forEach((v) => v.addEventListener('loadedmetadata', update));
    setTimeout(update, 300);
  });

  // Load and play videos only while they are on screen.
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const v = e.target;
      if (e.isIntersecting) {
        if (!v.src) v.src = v.dataset.src;
        const p = v.play(); if (p && p.catch) p.catch(() => {});
      } else if (!v.paused) {
        v.pause();
      }
    });
  }, { rootMargin: '200px 400px', threshold: 0.15 });
  document.querySelectorAll('.vcard video').forEach((v) => io.observe(v));

  // Tabs in the analysis section.
  document.querySelectorAll('.tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.tabpane').forEach((p) => p.classList.toggle('active', p.id === `pane-${btn.dataset.target}`));
    });
  });

  // Lightbox.
  const lb = document.getElementById('lightbox');
  const lbv = document.getElementById('lbvideo');
  function openLightbox(src) {
    lbv.src = src; lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false');
    const p = lbv.play(); if (p && p.catch) p.catch(() => {});
  }
  function closeLightbox() {
    lbv.pause(); lbv.removeAttribute('src'); lbv.load();
    lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true');
  }
  document.getElementById('lbclose').addEventListener('click', closeLightbox);
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLightbox(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });

  // Disabled buttons until the links exist.
  document.querySelectorAll('.btn[aria-disabled="true"]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));

  // Copy BibTeX.
  const copy = document.getElementById('copybib');
  copy.addEventListener('click', () => {
    const t = document.getElementById('bibtext').innerText;
    const done = () => { copy.textContent = 'Copied'; setTimeout(() => (copy.textContent = 'Copy'), 1500); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, done); else done();
  });

  // Navigation shadow on scroll and active link highlight.
  const nav = document.getElementById('topnav');
  const links = [...document.querySelectorAll('.navlinks a')];
  const targets = links.map((a) => document.querySelector(a.getAttribute('href')));
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 20);
    let cur = -1;
    targets.forEach((t, i) => { if (t && t.getBoundingClientRect().top < 140) cur = i; });
    links.forEach((a, i) => a.classList.toggle('active', i === cur));
  }, { passive: true });
})();
