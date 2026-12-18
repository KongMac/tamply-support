// The ratio example only changes text on this page.
(() => {
  'use strict';
  const scale = document.querySelector('.ratio');
  if (!scale) return;
  const dose = scale.querySelector('#grams');
  const target = scale.querySelector('#yield');
  const status = scale.querySelector('[role="status"]');
  const steps = scale.querySelectorAll('button[data-step]');
  const zh = document.documentElement.lang.startsWith('zh');
  let grams = Number(dose.textContent);
  const update = () => {
    dose.textContent = grams;
    target.textContent = 2 * grams;
    status.textContent = zh ? `粉量 ${grams} 克，目标液重 ${2 * grams} 克` :
      `${grams} grams in, ${2 * grams} grams out`;
    for (const button of steps) {
      const next = grams + Number(button.dataset.step);
      button.disabled = next < 7 || next > 25;
    }
  };
  for (const button of steps) {
    button.hidden = false;
    button.addEventListener('click', () => {
      grams += Number(button.dataset.step);
      update();
    });
  }
})();


(() => {
  'use strict';
  const q = selector => document.querySelector(selector);
  const advance = (key) => {
    const radio = document.getElementById(key);
    if (radio && radio.matches('.choice')) radio.checked = true;
  };
  // The two hidden views would normally wait to load until after a tap.
  // Give the hero priority and warm the stills once the tour is near.
  const preview = q('.preview');
  const mobile = window.matchMedia('(max-width: 740px)');
  const screens = q('.options');
  // Only narrow layouts use tabs. The desktop gallery shows all three.
  function syncGroup() {
    screens?.setAttribute('role', mobile.matches ? 'radiogroup' : 'group');
  }
  syncGroup();
  mobile.addEventListener?.('change', syncGroup);
  if (preview && 'IntersectionObserver' in window) {
    const warm = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      warm.disconnect();
      for (const image of preview.querySelectorAll('.phone img')) image.loading = 'eager';
    }, {rootMargin: '800px 0px'});
    warm.observe(preview);
  }
  // Match a shared link, reload, or history navigation to the visible still.
  // Only explicit tab changes update the URL. Scrolling never writes history.
  const sceneIds = new Map([['#tour', 'studio'], ['#extraction', 'guide'], ['#daily-pick', 'daily']]);
  const selectFragment = () => {
    const key = sceneIds.get(location.hash);
    if (key) advance(key);
  };
  selectFragment();
  window.addEventListener('hashchange', selectFragment);
  // WebKit sometimes restores the top of the document on a fragment
  // reload. Correct only a missed navigation, never an existing scroll.
  window.addEventListener('pageshow', event => {
    if (event.persisted || !sceneIds.has(location.hash)) return;
    const original = location.hash;
    requestAnimationFrame(() => {
      if (original !== location.hash || window.scrollY > 1) return;
      const tour = q('#tour');
      if (tour && tour.getBoundingClientRect().top > 1) {
        tour.scrollIntoView({block:'start', behavior:'instant'});
      }
    });
  });
  for (const [fragment, id] of sceneIds) {
    document.getElementById(id)?.addEventListener('change', event => {
      if (event.target.checked && location.protocol !== 'file:') {
        history.replaceState(history.state, '', fragment);
      }
    });
  }
  for (const link of document.querySelectorAll('a[data-preview]')) {
    link.addEventListener('click', event => {
      if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) advance(link.dataset.preview);
    });
  }
  // Enhance each real screen only on browsers
  // with a modal top layer, leaving the unenhanced tour fully navigable.
  if (typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
    const zh = document.documentElement.lang.startsWith('zh');
    const viewer = document.createElement('dialog');
    viewer.className = 'still-viewer';
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = zh ? '关闭' : 'Close';
    close.autofocus = true;
    viewer.append(close);
    document.body.append(viewer);
    let opener;
    const dismiss = () => viewer.close();
    close.addEventListener('click', dismiss);
    viewer.addEventListener('click', e => {
      if (e.target === viewer) dismiss();
    });
    viewer.addEventListener('close', () => {
      viewer.querySelector('img')?.remove();
      opener?.focus({preventScroll:true});
    });
    for (const phone of document.querySelectorAll('.scene .phone')) {
      const img = phone.querySelector('img');
      const action = document.createElement('button');
      action.type = 'button';
      action.className = 'enlarge-still';
      action.setAttribute('aria-label', (zh ? '放大查看，' : 'Enlarge screenshot, ') + img.alt);
      action.setAttribute('aria-haspopup', 'dialog');
      action.addEventListener('click', () => {
        const still = img.cloneNode();
        still.loading = 'eager';
        opener = action;
        viewer.setAttribute('aria-label', img.alt);
        viewer.replaceChildren(close, still);
        viewer.showModal();
      });
      phone.append(action);
    }
  }

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add('entered');
        reveal.unobserve(entry.target);
      }
    }, {threshold: .12});
    for (const item of document.querySelectorAll('.exhibit')) reveal.observe(item);
  }
  const canvas = q('.exhibit canvas');
  if (!window.BrewPour || !canvas || !canvas.getContext('2d')) return;
  const film = window.BrewPour(canvas);
  if (!film) return;
  canvas.parentElement.classList.add('illustrated');
  let elapsed = 0, frame = 0, last = 0, visible = !('IntersectionObserver' in window);
  const length = 3800;
  function draw(now) {
    elapsed += last ? Math.min(now - last, 100) : 0;
    last = now;
    const t = Math.min(1, elapsed / length);
    film.set(.1 + .68 * (t * t * (3 - 2 * t)), t < 1);
    frame = t < 1 ? requestAnimationFrame(draw) : 0;
  }
  function sync() {
    if (frame) cancelAnimationFrame(frame);
    frame = last = 0;
    if (motion.matches) elapsed = length;
    if (visible && !document.hidden && elapsed < length) frame = requestAnimationFrame(draw);
    else film.set(.78, false);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .2;
      sync();
    }, {threshold: .2}).observe(canvas);
  }
  motion.addEventListener?.('change', sync);
  document.addEventListener('visibilitychange', sync);
  sync();
})();

// Native media controls, Escape, focus restoration and a direct MP4 fallback.
(() => {
  'use strict';
  const theater = document.querySelector('#theater');
  const link = document.querySelector('#watch');
  if (!theater?.showModal || !link) return;
  const video = theater.querySelector('video');
  const status = theater.querySelector('[role="status"]');
  const close = theater.querySelector('button');
  const loading = status.textContent;
  const retry = document.createElement('button');
  retry.type = 'button';
  retry.textContent = status.dataset.retry;
  let pending, nativePlayback = false;
  // The static host can ignore Range requests. Keep one seekable local copy
  // after an explicit play request, with one bounded retry on a broken transfer.
  async function playFilm() {
    if (location.protocol !== 'file:' && !video.src.startsWith('blob:')) {
      pending?.abort();
      const resume = video.ended ? 0 : video.currentTime;
      if (!video.paused) video.pause();
      retry.remove();
      status.hidden = false;
      video.controls = false;
      for (let attempt = 0; attempt < 2; attempt++) {
        status.textContent = attempt ? status.dataset.retrying : loading;
        const request = new AbortController();
        pending = request;
        const timer = setTimeout(() => request.abort(), 14000);
        try {
          const res = await fetch(link.href, {mode: 'same-origin', credentials: 'omit', redirect: 'error', signal: request.signal});
          if (res.status !== 200) throw new Error('Film unavailable');
          const movie = await res.blob();
          if (pending !== request || !theater.open) return;
          if (!movie.size || !movie.type.startsWith('video/mp4')) throw new Error('Bad film');
          video.src = URL.createObjectURL(movie);
          break;
        } catch {
          if (pending !== request || !theater.open) return;
        } finally {
          clearTimeout(timer);
        }
      }
      pending = undefined;
      video.controls = true;
      if (video.src.startsWith('blob:')) {
        status.hidden = true;
        if (resume) video.currentTime = resume;
      } else {
        // Keep the original MP4 usable and offer the full player again.
        status.textContent = status.dataset.fallback;
        close.before(retry);
      }
    }
    nativePlayback = !video.src.startsWith('blob:');
    video.play().catch(() => { /* The viewer can use the standard play button. */ });
  }
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    theater.showModal();
    playFilm();
  });
  retry.addEventListener('click', () => {
    close.focus({preventScroll: true});
    playFilm();
  });
  close.addEventListener('click', () => theater.close());
  theater.addEventListener('click', event => {
    if (event.target !== theater) return;
    const b = theater.getBoundingClientRect();
    if (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom) theater.close();
  });
  theater.addEventListener('close', () => {
    if (theater.open) return;
    pending?.abort();
    pending = undefined;
    retry.remove();
    status.hidden = true;
    video.controls = true;
    // Calling pause() on a never-started preload=none video can itself
    // trigger an extra media request after a cancelled download.
    if (!video.paused) video.pause();
    if (video.src.startsWith('blob:')) video.currentTime = 0;
    else if (nativePlayback) video.load();
    nativePlayback = false;
    link.focus({preventScroll: true});
  });
})();
