(function () {
  // Make sure the premium layer and mobile action bar exist on every page.
  if (!document.querySelector('link[href*="premium.css"]')) {
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'css/premium.css?v=9';
    document.head.appendChild(l);
  }

  if (!document.querySelector('.m-bar')) {
    var bar = document.createElement('div');
    bar.className = 'm-bar';
    bar.setAttribute('role', 'navigation');
    bar.setAttribute('aria-label', 'Quick contact');
    bar.innerHTML =
      '<a href="tel:0741008160" aria-label="Call us"><i class="fas fa-phone" aria-hidden="true"></i> Call</a>' +
      '<a class="m-wa" href="https://wa.me/94741008160?text=Hello%20Elegant%20Enterprises%2C%20I%20would%20like%20to%20make%20an%20inquiry." target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><i class="fab fa-whatsapp" aria-hidden="true"></i> Chat</a>' +
      '<a class="m-quote" href="contact.html">Get a quote</a>';
    document.body.appendChild(bar);

    // Hide the bar while scrolling down, show it when scrolling up.
    var lastY = window.scrollY;
    window.addEventListener('scroll', function () {
      var y = window.scrollY;
      if (Math.abs(y - lastY) < 8) return;
      bar.classList.toggle('is-hidden', y > lastY && y > 400);
      lastY = y;
    }, { passive: true });
  }
})();

(function () {
  const toggle = document.getElementById('menu-toggle');
  const menu = document.getElementById('mobile-menu');
  const backdrop = document.getElementById('menu-backdrop');
  const header = document.querySelector('header');

  if (!toggle || !menu) return;
  if (header) header.classList.add('relative');

  function setOpen(open) {
    menu.classList.toggle('open', open);
    menu.classList.toggle('hidden', !open);
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (backdrop) backdrop.classList.toggle('hidden', !open);
  }

  toggle.addEventListener('click', function () {
    setOpen(!menu.classList.contains('open'));
  });

  if (backdrop) {
    backdrop.addEventListener('click', function () {
      setOpen(false);
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setOpen(false);
  });

  menu.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      setOpen(false);
    });
  });
})();

(function () {
  const header = document.querySelector('header');
  if (header) {
    const onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  // Drop the reveal class afterwards so elements get their own hover transitions back.
  function settle(el) {
    el.addEventListener('transitionend', function done(e) {
      if (e.propertyName !== 'transform') return;
      el.classList.remove('reveal', 'is-visible');
      el.removeEventListener('transitionend', done);
    });
  }

  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    items.forEach(function (el) { el.classList.remove('reveal'); });
    return;
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      settle(entry.target);
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  items.forEach(function (el) { observer.observe(el); });
})();

(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('[data-slider]').forEach(function (slider) {
    const track = slider.querySelector('[data-slider-track]');
    const dotsWrap = slider.querySelector('[data-slider-dots]');
    const cards = Array.from(track.children);
    if (cards.length < 2) return;

    let pages = 1;
    let timer = null;
    let resumeTimer = null;
    let hovering = false;
    let focused = false;
    let touched = false;
    let onScreen = true;

    function step() { return cards[1].offsetLeft - cards[0].offsetLeft; }
    function perView() { return Math.max(1, Math.round(track.clientWidth / step())); }

    function current() {
      if (track.scrollLeft >= track.scrollWidth - track.clientWidth - 2) return pages - 1;
      return Math.min(pages - 1, Math.round(track.scrollLeft / step()));
    }

    function goTo(i) {
      if (i >= pages) i = 0;
      if (i < 0) i = pages - 1;
      track.scrollTo({ left: cards[i].offsetLeft - cards[0].offsetLeft, behavior: reduceMotion ? 'auto' : 'smooth' });
    }

    function updateDots() {
      const active = current();
      Array.from(dotsWrap.children).forEach(function (dot, i) {
        dot.setAttribute('aria-current', i === active ? 'true' : 'false');
      });
    }

    function buildDots() {
      pages = cards.length - perView() + 1;
      dotsWrap.innerHTML = '';
      for (let i = 0; i < pages; i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'range-slider__dot';
        dot.setAttribute('aria-label', 'Go to slide ' + (i + 1) + ' of ' + pages);
        dot.addEventListener('click', function () { goTo(i); restart(); });
        dotsWrap.appendChild(dot);
      }
      dotsWrap.hidden = pages < 2;
      updateDots();
    }

    function tick() {
      if (hovering || focused || touched || !onScreen || document.hidden) return;
      goTo(current() + 1);
    }

    function restart() {
      if (reduceMotion) return;
      clearInterval(timer);
      timer = setInterval(tick, 4500);
    }

    slider.querySelector('[data-slider-prev]').addEventListener('click', function () { goTo(current() - 1); restart(); });
    slider.querySelector('[data-slider-next]').addEventListener('click', function () { goTo(current() + 1); restart(); });

    let ticking = false;
    track.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { updateDots(); ticking = false; });
    }, { passive: true });

    slider.addEventListener('mouseenter', function () { hovering = true; });
    slider.addEventListener('mouseleave', function () { hovering = false; });
    slider.addEventListener('focusin', function () { focused = true; });
    slider.addEventListener('focusout', function (e) { if (!slider.contains(e.relatedTarget)) focused = false; });
    track.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') return;
      touched = true;
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(function () { touched = false; }, 8000);
    }, { passive: true });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) { onScreen = entries[0].isIntersecting; }, { threshold: 0.35 }).observe(slider);
    }

    let resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(buildDots, 150);
    });

    window.addEventListener('load', buildDots);
    buildDots();
    restart();
  });
})();

(function () {
  const boxes = document.querySelectorAll('[data-readmore]');
  if (!boxes.length) return;
  const phone = window.matchMedia('(max-width: 767px)');

  boxes.forEach(function (box, n) {
    if (!box.id) box.id = 'read-more-' + (n + 1);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'read-more__btn';
    btn.hidden = true;
    btn.setAttribute('aria-controls', box.id);
    btn.innerHTML = '<span>Read more</span><i class="fas fa-chevron-down" aria-hidden="true"></i>';
    const firstText = box.querySelector('p') || box;
    if (getComputedStyle(firstText).textAlign === 'center') btn.classList.add('read-more__btn--center');
    box.after(btn);

    function setOpen(open) {
      box.classList.toggle('is-collapsed', !open);
      box.style.maxHeight = open ? box.scrollHeight + 'px' : '';
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.firstElementChild.textContent = open ? 'Read less' : 'Read more';
    }

    function evaluate() {
      box.classList.remove('is-collapsible', 'is-collapsed');
      box.style.maxHeight = '';
      btn.hidden = true;
      if (!phone.matches) return;
      const limit = parseFloat(getComputedStyle(document.documentElement).fontSize) * 9.5;
      // only collapse when it hides at least a couple of lines
      if (box.scrollHeight <= limit + 48) return;
      box.classList.add('is-collapsible');
      btn.hidden = false;
      setOpen(false);
    }

    btn.addEventListener('click', function () {
      const opening = box.classList.contains('is-collapsed');
      setOpen(opening);
      if (!opening) {
        const top = box.getBoundingClientRect().top;
        if (top < 90) window.scrollBy({ top: top - 110 });
      }
    });

    box.addEventListener('focusin', function () {
      if (box.classList.contains('is-collapsed')) setOpen(true);
    });

    box._readMoreEvaluate = evaluate;
    evaluate();
  });

  function evaluateAll() { boxes.forEach(function (box) { box._readMoreEvaluate(); }); }

  // mobile browsers fire resize when the address bar hides, so react to width changes only
  let lastWidth = window.innerWidth;
  let resizeTimer;
  window.addEventListener('resize', function () {
    if (window.innerWidth === lastWidth) return;
    lastWidth = window.innerWidth;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(evaluateAll, 150);
  });
  window.addEventListener('load', evaluateAll);
})();

(function () {
  const floaters = document.querySelector('[data-hero-floaters]');
  if (!floaters) return;
  const hero = floaters.parentElement;
  const layers = Array.from(floaters.querySelectorAll('[data-depth]'));
  const stage = hero.querySelector('.product-stage');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      floaters.classList.toggle('is-paused', !entries[0].isIntersecting);
    }).observe(hero);
  }
  if (reduceMotion) return;

  let px = 0;
  let py = 0;
  let queued = false;

  function render() {
    queued = false;
    const scroll = Math.min(window.scrollY, hero.offsetHeight);
    layers.forEach(function (layer) {
      const depth = Number(layer.dataset.depth);
      layer.style.transform = 'translate3d(' + (-px * depth) + 'px,' + (-py * depth - scroll * depth / 120) + 'px,0)';
    });
    if (stage && finePointer) {
      stage.style.transform = 'perspective(1000px) rotateY(' + (px * 8) + 'deg) rotateX(' + (-py * 8) + 'deg)';
    }
  }

  function queue() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(render);
  }

  if (finePointer) {
    hero.addEventListener('pointermove', function (e) {
      const r = hero.getBoundingClientRect();
      px = (e.clientX - r.left) / r.width * 2 - 1;
      py = (e.clientY - r.top) / r.height * 2 - 1;
      queue();
    });
    hero.addEventListener('pointerleave', function () { px = 0; py = 0; queue(); });
  }

  window.addEventListener('scroll', function () {
    if (window.scrollY <= hero.offsetHeight) queue();
  }, { passive: true });
})();

(function () {
  const stage = document.querySelector('[data-showcase-stage]');
  if (!stage) return;
  const items = Array.from(stage.querySelectorAll('.showcase__item'));
  const chips = Array.from(stage.querySelectorAll('[data-show]'));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0;
  let holdUntil = 0;
  let onScreen = true;

  function show(next) {
    next = (next + items.length) % items.length;
    if (next === current) return;
    const prev = items[current];
    prev.classList.remove('is-active');
    prev.classList.add('is-leaving');
    setTimeout(function () { prev.classList.remove('is-leaving'); }, 900);
    current = next;
    const item = items[current];
    item.classList.remove('is-leaving');
    item.classList.add('is-active');
    stage.style.setProperty('--stage-c1', item.style.getPropertyValue('--c1'));
    stage.style.setProperty('--stage-c2', item.style.getPropertyValue('--c2'));
    stage.classList.toggle('is-photo', item.hasAttribute('data-photo'));
    chips.forEach(function (chip, i) {
      chip.classList.toggle('is-lit', i === current);
      chip.setAttribute('aria-pressed', i === current ? 'true' : 'false');
    });
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      show(Number(chip.dataset.show));
      holdUntil = Date.now() + 8000;
    });
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) { onScreen = entries[0].isIntersecting; }).observe(stage);
  }

  if (reduceMotion) return;
  setInterval(function () {
    if (!onScreen || document.hidden || Date.now() < holdUntil) return;
    show(current + 1);
  }, 2800);
})();
