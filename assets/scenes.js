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

})();

// With no script all three recipes remain readable.
(() => {
  const options = document.querySelector('.drinks');
  if (!options) return;
  function choose(selected) {
    for (const button of options.children) {
      const method = document.getElementById(button.getAttribute('aria-controls'));
      // Keep the tallest recipe in the layout so the controls stay put.
      method.toggleAttribute('inert', button !== selected);
      button.setAttribute('aria-pressed', String(button === selected));
    }
  }
  for (const button of options.children) {
    button.addEventListener('click', () => choose(button));
  }
  choose(options.firstElementChild);
  options.hidden = false;
})();

// Use the same model list for brand lookup and the complete, script-free index.
(() => {
  const finder = document.querySelector('.finder');
  const index = document.querySelector('.models details');
  const result = document.getElementById('brand-match');
  if (!finder || !index || !result) return;
  const rows = [...index.querySelectorAll('dl > div')];
  const zh = document.documentElement.lang.startsWith('zh');
  let active;
  function clear() {
    active?.setAttribute('aria-pressed', 'false');
    active = null;
    result.replaceChildren();
  }
  for (const item of finder.querySelectorAll('li')) {
    const brand = item.querySelector('span').textContent;
    const matches = rows.filter(row =>
      (row.dataset.sharedWith || row.querySelector('dt').textContent) === brand);
    if (!matches.length) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-controls', result.id);
    button.setAttribute('aria-pressed', 'false');
    const label = brand + ' ' + item.querySelector('b').textContent;
    button.setAttribute('aria-label', label + (zh ? '，查看同品牌练习机型' : ', show practice models from this brand'));
    button.append(...item.children);
    item.append(button);
    button.addEventListener('click', () => {
      const deselect = button === active;
      clear();
      if (deselect) return;
      index.open = false;
      active = button;
      button.setAttribute('aria-pressed', 'true');
      const list = document.createElement('dl');
      list.append(...matches.map(row => row.cloneNode(true)));
      result.append(list);
      if (list.textContent.includes('*')) result.append(index.querySelector('p').cloneNode(true));
      result.scrollIntoView({block: 'nearest'});
    });
  }
  index.addEventListener('toggle', () => { if (index.open) clear(); });
  finder.querySelector('.finder-prompt').hidden = false;
})();

// On the cover the video itself fills the stage. The second player, for the
// walkthrough, stays detached from the network until expressly opened.
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const portrait = matchMedia('(max-aspect-ratio: 9/10)');

  function player(stage, source, captions) {
    const video = stage.querySelector('video');
    const control = stage.querySelector('.motion');
    const playLabel = control.getAttribute('aria-label');
    let visible = !window.IntersectionObserver;
    let paused = reduced.matches;
    let timer, retried = false;

    function poster() {
      stage.classList.remove('running', 'live');
      captions?.(0);
      control.setAttribute('aria-label', playLabel);
    }
    function sync() {
      clearTimeout(timer);
      if (document.hidden || !visible || paused || stage.closest('[hidden]')) {
        video.autoplay = false;
        video.pause();
        return;
      }
      const src = source(video);
      if (video.getAttribute('src') !== src || video.error) {
        poster();
        video.muted = true;
        video.src = src;
      }
      video.play().catch(error => {
        if (error.name === 'AbortError' || video.error) return;
        paused = true;
        poster();
      });
    }
    video.addEventListener('playing', () => {
      if (!visible || document.hidden || paused) return video.pause();
      retried = false;
      stage.classList.add('live', 'running');
      captions?.(video.currentTime);
      control.setAttribute('aria-label', control.dataset.pause);
    });
    if (captions) {
      video.addEventListener('timeupdate', () => {
        if (stage.classList.contains('live')) captions(video.currentTime);
      });
    }
    video.addEventListener('pause', () => {
      stage.classList.remove('running');
      control.setAttribute('aria-label', playLabel);
    });
    video.addEventListener('error', () => {
      video.pause();
      poster();
      if (!retried && !paused && visible) {
        retried = true;
        timer = setTimeout(sync, 1600);
      }
    });
    control.hidden = false;
    control.addEventListener('click', () => {
      paused = !video.error && !video.paused;
      sync();
    });
    reduced.addEventListener('change', () => {
      paused = reduced.matches;
      if (paused) poster();
      sync();
    });
    window.addEventListener('online', () => {
      if (video.error) sync();
    });
    document.addEventListener('visibilitychange', sync);
    if (window.IntersectionObserver) {
      new IntersectionObserver(entries => {
        visible = entries[entries.length - 1].isIntersecting;
        sync();
      }).observe(stage);
    } else sync();
    return {sync, setPaused(value) { paused = value; sync(); }};
  }

  const cover = player(document.getElementById('theater'),
    video => portrait.matches ? video.dataset.tall : video.dataset.wide);
  portrait.addEventListener('change', cover.sync);

  const toggle = document.querySelector('.lesson-toggle');
  const panel = document.getElementById('walkthrough');
  const lesson = document.getElementById('lesson');
  const cues = [...lesson.querySelectorAll('.cue')];
  const openLabel = toggle.textContent;
  let current = 0;
  const guide = player(lesson, video => video.dataset.src, time => {
    let index = time >= 49 ? 0 : cues.length - 1;
    while (index && time < Number(cues[index].dataset.at)) index--;
    if (index === current) return;
    cues[current].classList.remove('current');
    current = index;
    lesson.dataset.shot = cues[index].dataset.scene;
    cues[index].classList.add('current');
  });
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', panel.id);
  toggle.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    panel.hidden = !panel.hidden;
    toggle.setAttribute('aria-expanded', String(!panel.hidden));
    toggle.textContent = panel.hidden ? openLabel : toggle.dataset.close;
    guide.setPaused(panel.hidden);
    if (!panel.hidden) {
      panel.scrollIntoView({block:'center', behavior: reduced.matches ? 'instant' : 'smooth'});
    }
  });
})();
