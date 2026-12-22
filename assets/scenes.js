// The screenshots and their captions remain available without scripting.
(() => {
  const picker = document.querySelector('.view-picker');
  const gallery = document.querySelector('.view-plates');
  if (!picker || !gallery) return;
  const options = Array.from(picker.querySelectorAll('button[aria-controls]'));
  const panels = options.map(button => document.getElementById(button.getAttribute('aria-controls')));
  if (!panels.length || panels.some(panel => !gallery.contains(panel))) return;
  const show = active => {
    options.forEach((button, index) => {
      const current = index === active;
      button.setAttribute('aria-pressed', String(current));
      const item = panels[index];
      item.inert = !current;
      if (current) item.removeAttribute('aria-hidden');
      else item.setAttribute('aria-hidden', 'true');
    });
  };
  const fromLink = () => {
    const i = panels.findIndex(panel => '#' + panel.id === location.hash);
    if (i < 0) return;
    show(i);
    document.getElementById('views').scrollIntoView({block: 'start'});
  };
  options.forEach((button, i) => button.addEventListener('click', () => {
    show(i);
    if (location.protocol !== 'file:') history.replaceState(null, '', '#' + panels[i].id);
  }));
  show(0);
  gallery.classList.add('enhanced');
  picker.hidden = false;
  window.addEventListener('hashchange', fromLink);
  window.addEventListener('load', fromLink, {once: true});
  fromLink();
})();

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

// One portrait recording stays aligned to the photographed phone on rotation.
// Browsers that block playback keep the poster and an explicit play control.
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function player(stage, render, autoplay) {
    const video = stage.querySelector('video');
    const control = stage.querySelector('.motion');
    const playLabel = control.getAttribute('aria-label');
    let visible = !window.IntersectionObserver;
    let paused = !autoplay || reduced.matches;
    let optedOut = false;
    let pending = null, frame, timer, retried = false;
    const allowed = () => !document.hidden && visible && !paused && !stage.closest('[hidden]');
    function update() {
      cancelAnimationFrame(frame);
      render(pending ?? video.currentTime);
      if (!video.paused && !video.seeking) frame = requestAnimationFrame(update);
    }
    function stopped() {
      stage.classList.remove('running');
      control.setAttribute('aria-label', playLabel);
      cancelAnimationFrame(frame);
    }
    function seek() {
      if (pending === null || !video.readyState) return;
      video.currentTime = pending;
      pending = null;
    }
    function sync() {
      clearTimeout(timer);
      if (!allowed()) {
        video.pause();
        return;
      }
      if (!video.hasAttribute('src') || video.error) {
        video.muted = true;
        video.src = video.dataset.src;
      }
      seek();
      video.play().catch(error => {
        // Media errors go through the retry handler, including a rejected
        // play promise that settles after the failed source has been reset.
        if (error.name !== 'NotAllowedError') return;
        paused = true;
        stopped();
      });
    }
    video.addEventListener('loadedmetadata', seek);
    video.addEventListener('playing', () => {
      if (!allowed()) return video.pause();
      retried = false;
      stage.classList.add('running');
      control.setAttribute('aria-label', control.dataset.pause);
      update();
    });
    video.addEventListener('pause', stopped);
    video.addEventListener('seeked', update);
    video.addEventListener('error', () => {
      video.pause();
      stopped();
      video.removeAttribute('src');
      video.load();
      if (!retried && allowed()) {
        retried = true;
        timer = setTimeout(sync, 1600);
      }
    });
    control.hidden = false;
    control.addEventListener('click', () => {
      optedOut = paused = !video.error && !video.paused;
      sync();
    });
    reduced.addEventListener('change', () => {
      if (reduced.matches) paused = true;
      else if (autoplay && !optedOut) paused = false;
      sync();
    });
    window.addEventListener('online', () => {
      if ((!video.hasAttribute('src') || video.error) && allowed()) sync();
    });
    document.addEventListener('visibilitychange', sync);
    if (window.IntersectionObserver) {
      new IntersectionObserver(entries => {
        visible = entries[entries.length - 1].isIntersecting;
        sync();
      }).observe(stage);
    } else sync();
    return {
      setPaused(value) { paused = value; sync(); },
      jump(time) {
        pending = time;
        render(time);
        if (!video.hasAttribute('src') || video.error) paused = false;
        seek();
        sync();
      }
    };
  }

  const hero = document.getElementById('theater');
  const tabs = [...hero.querySelectorAll('.tab')];
  const copies = [...hero.querySelectorAll('.copy')];
  let current = 0;
  const chapter = 7;
  function show(time) {
    const index = Math.min(tabs.length - 1, Math.floor(time / chapter));
    if (current !== index) {
      tabs[current].setAttribute('aria-pressed', 'false');
      tabs[current].style.removeProperty('--played');
      copies[current].hidden = true;
      current = index;
      tabs[index].setAttribute('aria-pressed', 'true');
      copies[index].hidden = false;
      copies[index].classList.add('fresh');
    }
    tabs[index].style.setProperty('--played', time / chapter - index);
  }
  const cover = player(hero, show, true);
  hero.querySelector('.controls').hidden = false;
  tabs.forEach((tab, n) => tab.addEventListener('click', () => cover.jump(chapter * n + .04)));
  for (const link of document.querySelectorAll('[data-preview]')) {
    link.hidden = false;
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      cover.jump((link.dataset.preview === 'profile' ? 3 : 1) * chapter + .04);
    });
  }

  const toggle = document.querySelector('.lesson-toggle');
  const panel = document.getElementById('walkthrough');
  const lesson = document.getElementById('lesson');
  const cues = [...lesson.querySelectorAll('.cue')];
  const slider = lesson.querySelector('input');
  const clock = lesson.querySelector('.elapsed');
  const openLabel = toggle.textContent;
  let active = 0, lastTick = -1;
  const guide = player(lesson, time => {
    const tick = Math.floor(time * 10);
    if (lastTick === tick) return;
    lastTick = tick;
    slider.value = time;
    clock.textContent = '0:' + String(Math.floor(time)).padStart(2, '0');
    let index = cues.length - 1;
    while (index && time < Number(cues[index].dataset.at)) index--;
    if (index === active) return;
    cues[active].hidden = true;
    active = index;
    cues[active].hidden = false;
  }, false);
  slider.addEventListener('input', () => guide.jump(Math.min(43.95, Number(slider.value))));
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', panel.id);
  toggle.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    panel.hidden = !panel.hidden;
    toggle.setAttribute('aria-expanded', String(!panel.hidden));
    toggle.textContent = panel.hidden ? openLabel : toggle.dataset.close;
    guide.setPaused(panel.hidden);
    if (!panel.hidden) panel.scrollIntoView({block:'center', behavior: reduced.matches ? 'instant' : 'smooth'});
  });
})();
