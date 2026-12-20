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

// The cover and film share one in-page section. No modal or scroll lock.
(() => {
  'use strict';
  const film = document.querySelector('#theater');
  const link = document.querySelector('#watch');
  if (!film || !link) return;
  const cover = film.closest('.opening');
  const screen = film.querySelector('.screen');
  const video = film.querySelector('video');
  const backdrop = film.querySelector('canvas');
  const status = film.querySelector('[role="status"]');
  const back = film.querySelector('.return');
  const toggle = film.querySelector('.toggle');
  const sound = film.querySelector('.sound');
  const progress = film.querySelector('input');
  const elapsed = film.querySelector('.elapsed');
  const loading = status.textContent;
  const playLabel = toggle.getAttribute('aria-label');
  const muteLabel = sound.getAttribute('aria-label');
  const retry = document.createElement('button');
  retry.type = 'button';
  retry.textContent = status.dataset.retry;
  let pending, idle, session = 0, nativePlayback = false;
  video.controls = false;
  function wake() {
    clearTimeout(idle);
    film.classList.remove('quiet');
    if (!video.paused && !film.hidden && !progress.matches(':active')) {
      idle = setTimeout(() => film.classList.add('quiet'), 2000);
    }
  }
  function clock(t) {
    return Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  }
  // In landscape only, extend the edge colours of the current frame to
  // the margins. The actual film stays at its authored 16:9 aspect ratio.
  function extendEdges() {
    if (film.hidden || video.readyState < 2 || !screen.classList.contains('wide')) return;
    const ctx = backdrop.getContext('2d');
    if (!ctx) return;
    const width = Math.round(160 * video.clientWidth / screen.clientWidth);
    const left = Math.floor((160 - width) / 2);
    ctx.drawImage(video, left, 0, width, 90);
    ctx.drawImage(video, 0, 0, 2, video.videoHeight, 0, 0, left, 90);
    ctx.drawImage(video, video.videoWidth-2, 0, 2, video.videoHeight, left+width, 0, 160-left-width, 90);
  }
  function fit() {
    if (film.hidden) return;
    screen.classList.toggle('wide', screen.clientWidth - screen.clientHeight * (16 / 9) > 1);
    extendEdges();
  }
  if (window.ResizeObserver) new ResizeObserver(fit).observe(screen);
  else window.addEventListener('resize', fit);
  function updateTime() {
    const current = video.currentTime || 0;
    const length = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 24;
    progress.max = length;
    progress.value = current;
    progress.style.setProperty('--played', (current / length * 100) + '%');
    elapsed.textContent = clock(current);
    progress.setAttribute('aria-valuetext', clock(current) + ' / ' + clock(length));
    extendEdges();
  }
  function updatePlayback() {
    film.classList.toggle('running', !video.paused);
    toggle.setAttribute('aria-label', video.paused ? playLabel : toggle.dataset.pause);
    wake();
  }
  function play() {
    const rect = screen.getBoundingClientRect();
    if (document.hidden || rect.bottom <= 0 || rect.top >= innerHeight) {
      updatePlayback();
      return;
    }
    // Keep the play button available if a browser needs a second gesture.
    video.play().catch(updatePlayback);
  }
  function togglePlay() {
    if (film.hidden || pending) return;
    if (video.paused) play();
    else video.pause();
  }
  function stop() {
    if (film.hidden) return;
    ++session;
    pending?.abort();
    pending = undefined;
    clearTimeout(idle);
    if (!video.paused) video.pause();
    if (video.src.startsWith('blob:')) video.currentTime = 0;
    else if (nativePlayback) video.load();
    nativePlayback = false;
    // WebKit can focus the nearest focusable ancestor after a tap.
    const active = document.activeElement;
    const restoreFocus = film.contains(active) || active?.contains(film);
    const nearCover = cover.getBoundingClientRect().bottom > 0;
    const atFilm = screen.getBoundingClientRect().top >= -1;
    retry.remove();
    status.hidden = true;
    film.classList.remove('quiet', 'loading', 'running');
    film.hidden = true;
    cover.classList.remove('watching');
    if (nearCover && restoreFocus) link.focus({preventScroll: true});
    if (atFilm && nearCover) window.scrollTo({top: 0, behavior:'instant'});
  }
  // On a host without byte ranges, use one reusable seekable copy after
  // the viewer presses play. Keep the original source for native fallback.
  async function loadFilm() {
    const currentSession = ++session;
    const resume = video.ended ? 0 : video.currentTime;
    retry.remove();
    if (location.protocol !== 'file:' && !video.src.startsWith('blob:')) {
      if (!video.paused) video.pause();
      status.hidden = false;
      film.classList.add('loading');
      for (let attempt = 0; attempt < 2; attempt++) {
        status.textContent = attempt ? status.dataset.retrying : loading;
        const request = new AbortController();
        pending = request;
        const timer = setTimeout(() => request.abort(), 14000);
        try {
          const res = await fetch(link.href, {mode: 'same-origin', credentials: 'omit', redirect: 'error', signal: request.signal});
          if (res.status !== 200) throw new Error('Film unavailable');
          const movie = await res.blob();
          if (currentSession !== session) return;
          if (!movie.size || !movie.type.startsWith('video/mp4')) throw new Error('Bad film');
          video.src = URL.createObjectURL(movie);
          if (resume) video.currentTime = resume;
          break;
        } catch {
          if (currentSession !== session) return;
        } finally {
          clearTimeout(timer);
        }
      }
      pending = undefined;
      film.classList.remove('loading');
      status.hidden = video.src.startsWith('blob:');
      if (!status.hidden) {
        status.textContent = status.dataset.fallback;
        status.after(retry);
      }
    }
    updateTime();
    nativePlayback = !video.src.startsWith('blob:');
    if (nativePlayback && video.error) video.load();
    play();
  }
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    cover.classList.add('watching');
    film.hidden = false;
    fit();
    // Align the entire film even in a short landscape viewport.
    // Using the precise position avoids the page's anchor scroll padding.
    const rect = screen.getBoundingClientRect();
    const top = window.scrollY + rect.top;
    window.scrollTo({top: top + rect.height > innerHeight ? top : 0, behavior:'instant'});
    back.focus({preventScroll:true});
    loadFilm();
  });
  retry.addEventListener('click', () => {
    back.focus({preventScroll:true});
    loadFilm();
  });
  video.addEventListener('timeupdate', updateTime);
  video.addEventListener('loadeddata', updateTime);
  video.addEventListener('playing', updatePlayback);
  video.addEventListener('pause', updatePlayback);
  video.addEventListener('ended', stop);
  video.addEventListener('error', () => {
    if (film.hidden || pending) return;
    status.hidden = false;
    status.textContent = document.documentElement.lang.startsWith('zh') ? '短片暂时无法播放' : 'Film unavailable';
    status.after(retry);
    wake();
  });
  progress.addEventListener('input', () => {
    if (video.readyState > 0) video.currentTime = Number(progress.value);
    updateTime();
    wake();
  });
  sound.addEventListener('click', () => {
    video.muted = !video.muted;
    sound.setAttribute('aria-label', video.muted ? sound.dataset.unmute : muteLabel);
    film.classList.toggle('muted', video.muted);
  });
  back.addEventListener('click', stop);
  toggle.addEventListener('click', togglePlay);
  video.addEventListener('click', togglePlay);
  for (const name of ['pointermove', 'pointerup', 'focusin']) film.addEventListener(name, wake);
  document.addEventListener('keydown', e => {
    if (film.hidden || e.defaultPrevented || document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape') stop();
    else if (film.contains(e.target) && !e.metaKey && !e.altKey && !e.ctrlKey) {
      wake();
      if (e.key === 'k' || (e.code === 'Space' && e.target === progress)) {
        e.preventDefault();
        togglePlay();
      }
    }
  });
  if (window.IntersectionObserver) {
    new IntersectionObserver(entries => {
      if (!film.hidden && !entries[entries.length-1].isIntersecting && !video.paused) video.pause();
    }).observe(screen);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !video.paused) video.pause();
  });
})();
