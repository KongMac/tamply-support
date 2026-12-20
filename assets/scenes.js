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

// With no script all three recipes remain readable.
(() => {
  const options = document.querySelector('.drinks');
  if (!options) return;
  function choose(selected) {
    for (const button of options.children) {
      const method = document.getElementById(button.getAttribute('aria-controls'));
      method.hidden = button !== selected;
      button.setAttribute('aria-pressed', String(button === selected));
    }
  }
  for (const button of options.children) {
    button.addEventListener('click', () => choose(button));
  }
  choose(options.firstElementChild);
  options.hidden = false;
})();

// Use the recording as the only clock. Native text stays sharp and
// reflows independently of the screen capture on either orientation.
(() => {
  'use strict';
  const hero = document.getElementById('theater');
  if (!hero) return;
  const movie = hero.querySelector('video');
  const motion = hero.querySelector('.motion');
  const playLabel = motion.getAttribute('aria-label');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cues = hero.querySelectorAll('.cue');
  const cuts = Array.from(cues, cue => Number(cue.dataset.at));
  let visible = !window.IntersectionObserver;
  let paused = reduced.matches;
  let retry, retried = false;
  let current = 0;

  function show(t) {
    // Return to the opening composition before the file loops.
    let index = t >= movie.duration - 1 ? 0 : cuts.length - 1;
    while (index && t < cuts[index]) index--;
    if (index === current) return;
    cues[current].classList.remove('current');
    current = index;
    hero.dataset.shot = cues[index].dataset.scene;
    cues[index].classList.add('current');
  }
  function still() {
    hero.classList.remove('live', 'running');
    show(0);
    motion.setAttribute('aria-label', playLabel);
  }
  function sync() {
    clearTimeout(retry);
    if (!visible || document.hidden || paused) {
      movie.autoplay = false;
      movie.pause();
      return;
    }
    if (!movie.hasAttribute('src') || movie.error) {
      still();
      movie.muted = true;
      movie.src = movie.dataset.src;
    }
    movie.play().catch(error => {
      if (error.name === 'AbortError' || movie.error) return;
      paused = true;
      still();
    });
  }
  movie.addEventListener('playing', () => {
    if (!visible || document.hidden || paused) return movie.pause();
    retried = false;
    hero.classList.add('live', 'running');
    show(movie.currentTime);
    motion.setAttribute('aria-label', motion.dataset.pause);
  });
  movie.addEventListener('timeupdate', () => {
    if (hero.classList.contains('live')) show(movie.currentTime);
  });
  movie.addEventListener('pause', () => {
    hero.classList.remove('running');
    motion.setAttribute('aria-label', playLabel);
  });
  movie.addEventListener('error', () => {
    // WebKit may still report paused=false after a failed media request.
    movie.pause();
    still();
    if (!retried && !paused && visible) {
      retried = true;
      retry = setTimeout(sync, 1600);
    }
  });
  motion.hidden = false;
  motion.addEventListener('click', () => {
    paused = !movie.error && !movie.paused;
    sync();
  });
  reduced.addEventListener('change', () => {
    paused = reduced.matches;
    if (paused) still();
    sync();
  });
  window.addEventListener('online', () => {
    if (movie.error) sync();
  });
  document.addEventListener('visibilitychange', sync);
  if (window.IntersectionObserver) {
    new IntersectionObserver(entries => {
      visible = entries[entries.length - 1].isIntersecting;
      sync();
    }).observe(hero);
  } else sync();
})();
