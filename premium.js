const localized = (en, vi) => document.documentElement.lang === 'vi' ? vi : en;

function setupTheme(reducedMotion) {
  const root = document.documentElement;
  const button = document.getElementById('themeToggle');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const isLight = () => root.dataset.theme === 'light';
  function updateLabel() {
    button.title = isLight() ? localized('Switch to dark mode', 'Chuyển sang nền tối')
      : localized('Switch to light mode', 'Chuyển sang nền sáng');
    button.setAttribute('aria-label', button.title);
  }
  function toggle() {
    root.dataset.theme = isLight() ? 'dark' : 'light';
    themeColor.content = isLight() ? '#f1f7ff' : '#09162b';
    try { localStorage.setItem('portfolio-theme', root.dataset.theme); } catch {}
    updateLabel();
  }
  button.addEventListener('click', event => {
    if (reducedMotion.matches || !document.startViewTransition) return toggle();
    const rect = button.getBoundingClientRect();
    const x = event.detail ? event.clientX : rect.left + rect.width / 2;
    const y = event.detail ? event.clientY : rect.top + rect.height / 2;
    root.style.setProperty('--reveal-x', x + 'px');
    root.style.setProperty('--reveal-y', y + 'px');
    root.style.setProperty('--reveal-radius', Math.ceil(Math.hypot(
      Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))) + 'px');
    document.startViewTransition(toggle);
  });
  document.addEventListener('portfolio-language', updateLabel);
  updateLabel();
}

function setupPortrait(reducedMotion) {
  const portrait = document.querySelector('#hero .avatar-circle');

  function label() {
    portrait.disabled = reducedMotion.matches;
    portrait.setAttribute('aria-label', reducedMotion.matches ? 'Tran Bao Duy' :
      localized('Animate skills around Tran Bao Duy', 'Tạo hiệu ứng kỹ năng quanh Trần Bảo Duy'));
  }
  label();
  document.addEventListener('portfolio-language', label);
  reducedMotion.addEventListener('change', label);
}

function setupFeedback(reducedMotion, tiltEnabled) {
  const panels = document.querySelectorAll('#about .row, .experience-card, #projects article, .skill-card, #certificates .card, #contact .rounded');
  for (const panel of panels) {
    panel.classList.add('glass-panel');
    const project = panel.matches('#projects article');
    const skill = panel.matches('.skill-card');
    let frame = 0;
    let latest;
    function light(event) {
      if (reducedMotion.matches) return;
      const rect = panel.getBoundingClientRect();
      if (event.type === 'pointermove') {
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        if (project) {
          panel.style.setProperty('--tilt-x', -4 * y + 'deg');
          panel.style.setProperty('--tilt-y', 6 * x + 'deg');
        }
        if (skill) {
          panel.style.setProperty('--pointer-x', x);
          panel.style.setProperty('--pointer-y', y);
        }
        panel.classList.add('lit');
      }
      panel.style.setProperty('--edge-x', (event.clientX - rect.left) + 'px');
      panel.style.setProperty('--edge-y', (event.clientY - rect.top) + 'px');
    }
    panel.addEventListener('pointerdown', light);
    panel.addEventListener('pointermove', event => {
      if (tiltEnabled.matches && event.pointerType !== 'touch') {
        latest = event;
        if (!frame) frame = requestAnimationFrame(() => {
          frame = 0;
          light(latest);
        });
      }
    });
    panel.addEventListener('pointerleave', () => {
      cancelAnimationFrame(frame);
      frame = 0;
      latest = null;
      panel.classList.remove('lit');
      for (const prop of ['--tilt-x', '--tilt-y', '--pointer-x', '--pointer-y']) panel.style.removeProperty(prop);
    });
  }
  document.addEventListener('pointerdown', event => {
    if (reducedMotion.matches || !event.isPrimary || event.button !== 0) return;
    const icon = event.target.closest('.contact-grid .rounded')?.querySelector('.contact-icon');
    if (icon) {
      icon.getAnimations().forEach(animation => animation.cancel());
      icon.animate([
        { transform: 'scale(1)' }, { transform: 'scale(.89) rotate(-8deg)' },
        { transform: 'scale(1.12) rotate(5deg)' }, { transform: 'scale(1)' }
      ], { duration: 390, easing: 'ease-out' });
    }
    const control = event.target.closest('.hero-buttons a, .skill-filters button, .view-project, .contact-action, .project-link, .copy-email, #certificates .btn, .project-toolbar button, #gallery button, .project-filters button, .quick-preview, .skill-projects');
    if (!control) return;
    const rect = control.getBoundingClientRect();
    const wave = document.createElement('span');
    wave.className = 'tap-wave';
    wave.setAttribute('aria-hidden', 'true');
    wave.style.left = (event.clientX - rect.left) + 'px';
    wave.style.top = (event.clientY - rect.top) + 'px';
    wave.style.width = 2 * Math.hypot(rect.width, rect.height) + 'px';
    control.querySelector('.tap-wave')?.remove();
    control.append(wave);
    wave.animate([{ transform: 'scale(0)', opacity: .55 }, { transform: 'scale(1)', opacity: 0 }],
      { duration: 480, easing: 'ease-out' }).finished.finally(() => wave.remove()).catch(() => {});
  }, { passive: true });
}

function setupProfileMotion(reducedMotion) {
  if (!('IntersectionObserver' in window) || reducedMotion.matches) return;
  const stats = document.querySelector('.about-links');
  const badge = document.querySelector('.degree-badge');
  const numbers = [...stats.querySelectorAll('strong')].map(node => ({ node, value: Number(node.textContent) }));
  let frame;
  function finish() {
    cancelAnimationFrame(frame);
    numbers.forEach(({ node, value }) => { node.textContent = String(value).padStart(2, '0'); });
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (entry.target === badge) {
        badge.classList.add('shine');
        continue;
      }
      const start = performance.now();
      function tick(now) {
        const t = Math.min(1, Math.max(0, (now - start) / 850));
        numbers.forEach(({ node, value }) => {
          const text = String(Math.round(value * (1 - (1 - t) ** 3))).padStart(2, '0');
          if (node.textContent !== text) node.textContent = text;
        });
        if (t < 1) frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    }
  }, { threshold: .35 });
  observer.observe(stats);
  observer.observe(badge);
  reducedMotion.addEventListener('change', () => { observer.disconnect(); finish(); }, { once: true });
}

function setupSkills(reducedMotion) {
  const groups = [...document.querySelectorAll('#skills .container > .row')];
  const labels = [
    ['Languages', 'Ngôn ngữ'], ['Backend', 'Backend'], ['Frontend', 'Frontend'],
    ['Mobile', 'Mobile'], ['Database', 'Dữ liệu'], ['Tools', 'Công cụ'],
    ['Design & QA', 'Thiết kế & QA'], ['Soft skills', 'Kỹ năng mềm'], ['All', 'Tất cả']
  ];
  const filters = document.createElement('div');
  filters.className = 'skill-filters';
  filters.setAttribute('role', 'group');
  const status = document.createElement('span');
  status.className = 'visually-hidden';
  status.setAttribute('role', 'status');
  groups[0].before(filters, status);
  const buttons = labels.map((label, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.addEventListener('click', () => select(i));
    filters.append(button);
    return button;
  });
  let active = 1;
  function select(index, direction = 0) {
    if (index < 0 || index >= buttons.length) return;
    active = index;
    let count = 0;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    groups.forEach((group, i) => {
      const reveal = group.hidden;
      group.hidden = index !== groups.length && index !== i;
      if (group.hidden) return;
      const cards = group.querySelectorAll('.skill-card');
      count += cards.length;
      if (reveal && !reducedMotion.matches && index !== groups.length) {
        cards.forEach((card, n) => card.animate([
          { opacity: .25, translate: direction ? direction * 16 + 'px 0' : '0 10px' },
          { opacity: 1, translate: '0 0' }
        ], { duration: 270, delay: n * 35, fill: 'backwards', easing: 'ease-out' }));
      }
    });
    status.textContent = buttons[index].textContent + ' · ' + localized(count + ' skills', count + ' kỹ năng');
  }
  for (const group of groups) {
    onSwipe(group, direction => {
      // Keep the full list stable while reading further down the page.
      if (active !== groups.length) select(active + direction, direction);
    });
  }
  function translate() {
    filters.setAttribute('aria-label', localized('Filter skills', 'Lọc kỹ năng'));
    buttons.forEach((button, i) => { button.textContent = localized(...labels[i]); });
    select(active);
  }
  document.addEventListener('portfolio-language', translate);
  translate();
}

function setupSectionTransitions(reducedMotion) {
  const hero = document.getElementById('hero');
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const item = entry.target;
      if (item === hero) {
        hero.classList.toggle('motion-paused', !entry.isIntersecting);
      } else if (entry.isIntersecting) {
        observer.unobserve(item);
        if (reducedMotion.matches || entry.boundingClientRect.top < 0 || item.classList.contains('reordering')) continue;
        item.classList.add('section-enter');
        const finish = event => {
          if (event.target !== item || event.animationName !== 'section-enter') return;
          item.classList.remove('section-enter');
          item.removeEventListener('animationend', finish);
          item.removeEventListener('animationcancel', finish);
        };
        item.addEventListener('animationend', finish);
        item.addEventListener('animationcancel', finish);
      }
    }
  });
  observer.observe(hero);
  const reveal = [
    'main section > h2', 'main section > .container > h2', '#about .row',
    '.experience-card', '.featured-projects > div', '#skills .container h3',
    '.skill-filters', '#certificates .row > div',
    '.contact-lead', '.contact-action', '#contact .row.g-4 > div'
  ];
  for (const item of document.querySelectorAll(reveal.join(','))) {
    if (item.matches('h2') && CSS.supports('animation-timeline: view()')) continue;
    if (item.matches('.row > div, .experience-card, .contact-action')) {
      const order = Array.prototype.indexOf.call(item.parentElement.children, item);
      item.style.setProperty('--reveal-order', order % 3);
    }
    observer.observe(item);
  }
}

function setupChapters(navbar, items) {
  const chapters = [navbar.querySelector('.navbar-brand'), ...items.map(item => item.link)];
  const rail = document.createElement('div');
  rail.className = 'chapter-rail';
  rail.setAttribute('role', 'navigation');
  const strip = document.createElement('div');
  strip.className = 'chapter-strip';
  strip.setAttribute('aria-hidden', 'true');
  const links = chapters.map(source => {
    const link = document.createElement('a');
    link.href = source.hash;
    link.append(document.createElement('span'));
    rail.append(link);
    strip.append(document.createElement('span'));
    return link;
  });
  function translate() {
    const vi = document.documentElement.lang === 'vi';
    rail.setAttribute('aria-label', vi ? 'Các mục trên trang' : 'Page sections');
    links.forEach((link, i) => {
      link.firstChild.textContent = i ? chapters[i].textContent : (vi ? 'Trang chủ' : 'Home');
    });
  }
  translate();
  new MutationObserver(translate).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  navbar.after(rail);
  navbar.append(strip);

  const aurora = document.createElement('div');
  aurora.className = 'aurora';
  document.querySelector('.ambient').append(aurora);
  function activate(item) {
    const next = items.indexOf(item) + 1;
    rail.style.setProperty('--chapter', next);
    links.forEach((link, i) => {
      if (i === next) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
      strip.children[i].classList.toggle('is-current', i === next);
      strip.children[i].classList.toggle('is-past', i < next);
    });
  }
  activate();
  return activate;
}

// Draw translucent rays and suspended flecks along the wave, once per resize.
function drawAurora(ctx) {
  ctx.save();
  // Keep the same star pattern while the browser address bar changes height.
  let seed = 37;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const colors = ['#00defb', '#5466ff', '#bd50ff', '#ff77ca'];
  for (let i = 0; i < 710; i++) {
    const x = i * 2;
    const u = x / 1400;
    const y = 583 - 190*u + 67*Math.sin(9*u) - 200*Math.pow(u, 8);
    const strength = .32 + .68*Math.pow(Math.sin(u*10 + .4), 2);
    const h = (105 + 180*strength + 67*Math.cos(u*29)) * (.45 + u);
    const ray = ctx.createLinearGradient(x, y - h, x, y + 45);
    const ink = colors[Math.min(3, Math.floor(u*3.35 + rand()*.3))];
    ray.addColorStop(0, ink+'00');
    ray.addColorStop(.59, ink+'35');
    ray.addColorStop(.88, ink+'9c');
    ray.addColorStop(1, ink+'00');
    ctx.globalAlpha = (.1 + rand()*.28)*strength;
    ctx.strokeStyle = ray;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y + 45);
    ctx.quadraticCurveTo(x + 25, y - .42*h, x + .5*h, y - h);
    ctx.stroke();
    if (rand() < .38) {
      const px = x + 45*rand(), py = y + (rand()-.56)*165;
      const radius = .45 + Math.pow(rand(), 5)*2;
      ctx.globalAlpha = .3 + .65*rand();
      ctx.fillStyle = rand() > .55 ? '#f4ffff' : ink;
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, 2*Math.PI);
      ctx.fill();
    }
  }
  ctx.restore();
}

// Paint the two wave layers only on resize. CSS moves them independently.
function setupRibbon(hero, reducedMotion) {
  const layers = hero.querySelectorAll('.hero-ribbon');
  const observer = new ResizeObserver(entries => {
    for (const { target: canvas } of entries) {
      const ctx = canvas.getContext('2d');
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!ctx || !w || !h) continue;
      const silk = canvas.classList.contains('silk');
      const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(1800000 / (w * h)));
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      ctx.scale(canvas.width / 1400, canvas.height / 700);
      const gradient = ctx.createLinearGradient(0, 0, 1400, 0);
      const colors = silk ? ['#64faff','#15caff','#8991ff','#ef87ff','#ff98ca']
                          : ['#04aaff','#14e3dc','#4159ff','#a054ff','#ff75ba'];
      colors.forEach((color, i) => gradient.addColorStop(i / 4, color));
      ctx.strokeStyle = gradient;
      if (!silk) drawAurora(ctx);
      const strands = silk ? 42 : 92;
      for (let i = -strands; i <= strands; i++) {
        const t = i / strands;
        ctx.globalAlpha = .055 + (silk ? .36 : .57) * (1 - Math.abs(t)) ** 3;
        ctx.lineWidth = i === 0 ? 3 : i % 9 ? 1 : 1.8;
        ctx.beginPath();
        if (silk) {
          ctx.moveTo(-30, 635 + 86*t);
          ctx.bezierCurveTo(515, 750 - 180*t, 720, 50 + 220*t, 1450, 385 - 124*t);
        } else {
          ctx.moveTo(-25, 508 + t * 114);
          ctx.bezierCurveTo(325, 860 - t * 215, 650, 285 + t * 400, 940, 405 + t * 65);
          ctx.bezierCurveTo(1120, 505 - t * 155, 1280, 375 + t * 235, 1430, 76 + t * 180);
        }
        ctx.stroke();
      }
    }
  });
  hero.querySelectorAll('canvas.hero-ribbon').forEach(layer => observer.observe(layer));

  let frame = 0;
  function steer(x, y) {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      layers.forEach(layer => {
        const shift = layer.classList.contains('silk') ? -1 : 1;
        layer.style.translate = (x * shift * 24) + 'px ' + (y * shift * 40) + 'px';
      });
    });
  }
  function steerRibbon(event) {
    if (reducedMotion.matches || event.pointerType === 'touch' || event.buttons) return;
    const box = hero.getBoundingClientRect();
    steer((event.clientX - box.left) / box.width - .5, (event.clientY - box.top) / box.height - .5);
  }
  hero.addEventListener('pointermove', steerRibbon);
  hero.addEventListener('pointerup', steerRibbon);
  hero.addEventListener('pointerleave', () => steer(0, 0));
  reducedMotion.addEventListener('change', () => steer(0, 0));

  // Click fires after a tap, so scrolling on a phone does not trigger ripples.
  hero.addEventListener('click', event => {
    if (reducedMotion.matches || event.target.closest('a,button,.hero-content,.orbit-skill')) return;
    const box = hero.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'sky-ripple';
    ripple.setAttribute('aria-hidden', 'true');
    ripple.style.left = (event.clientX - box.left) + 'px';
    ripple.style.top = (event.clientY - box.top) + 'px';
    // Keep rapid taps bounded and let each burst clean up its own particles.
    if (hero.querySelectorAll('.sky-ripple').length >= 3) return;
    hero.append(ripple);
    for (let i = 0; i < 18; i++) {
      const mote = document.createElement('i');
      const angle = (i + Math.random()*.4) * 20;
      const distance = 54 + Math.random()*94;
      mote.style.transform = 'rotate(' + angle + 'deg) translateX(' + distance + 'px)';
      ripple.append(mote);
    }
    const wave = ripple.animate([
      { transform:'scale(.05)', opacity:0 },
      { transform:'scale(.34)', opacity:.78, offset:.22 },
      { transform:'scale(1)', opacity:0 }
    ], {duration:1100, easing:'ease-out'});
    wave.onfinish = wave.oncancel = () => ripple.remove();
  });
}

function setupConstellation(hero, reducedMotion) {
  const canvas = hero.querySelector('.constellation');
  const context = canvas.getContext('2d');
  if (!context) return;

  let stars = [];
  let pointer = null;
  let frame = 0;

  function draw() {
    frame = 0;
    context.clearRect(0, 0, canvas.width, canvas.height);
    const light = document.documentElement.dataset.theme === 'light';
    const ink = light ? '37, 95, 196' : '106, 218, 255';
    if (!light) {
      // Small blue-white stars and a few four-point highlights.
      for (const [i, star] of stars.entries()) {
        context.fillStyle = i % 3 ? '#e8ffff' : '#c6baff';
        context.globalAlpha = .36 + (i % 8) * .085;
        context.beginPath();
        context.arc(star.x, star.y, star.radius * .78, 0, 2 * Math.PI);
        context.fill();
        if (i % 13 === 0) {
          context.fillRect(star.x - 3, star.y - .4, 6, .8);
          context.fillRect(star.x - .4, star.y - 4, .8, 8);
        }
      }
      context.globalAlpha = 1;
      if (!pointer) return;
    }
    const points = pointer ? [...stars, pointer] : stars;
    for (const [index, star] of stars.entries()) {
      if (!light && Math.hypot(star.x - pointer.x, star.y - pointer.y) > 210) continue;
      context.fillStyle = 'rgba(' + ink + ', .62)';
      context.beginPath();
      context.arc(star.x, star.y, star.radius, 0, 2 * Math.PI);
      context.fill();
      for (let next = light ? index + 1 : stars.length; next < points.length; next++) {
        const other = points[next];
        const distance = Math.hypot(star.x - other.x, star.y - other.y);
        const range = other === pointer ? 210 : 152;
        if (distance >= range) continue;
        const opacity = (1 - distance / range) * (other === pointer ? .85 : .32);
        context.strokeStyle = `rgba(${ink}, ${opacity})`;
        context.beginPath();
        context.moveTo(star.x, star.y);
        context.lineTo(other.x, other.y);
        context.stroke();
      }
    }
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.scale(scale, scale);
    const count = Math.min(145, Math.round(width * height / 7200));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: .6 + Math.random() * 1.3
    }));
    draw();
  }

  function clearPointer() {
    pointer = null;
    if (!frame) frame = requestAnimationFrame(draw);
  }
  let touchTimer;
  hero.addEventListener('pointerdown', event => {
    if (reducedMotion.matches || event.pointerType !== 'touch' || !event.isPrimary) return;
    const bounds = canvas.getBoundingClientRect();
    pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    if (!frame) frame = requestAnimationFrame(draw);
    clearTimeout(touchTimer);
    touchTimer = setTimeout(clearPointer, 550);
  }, { passive: true });
  function movePointer(event) {
    if (reducedMotion.matches || event.pointerType === 'touch' || event.buttons) return;
    const bounds = canvas.getBoundingClientRect();
    pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    if (!frame) frame = requestAnimationFrame(draw);
  }
  hero.addEventListener('pointermove', movePointer);
  hero.addEventListener('pointerup', movePointer);
  hero.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'touch') clearPointer();
  });
  reducedMotion.addEventListener('change', clearPointer);
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  new ResizeObserver(resize).observe(canvas);
}

function onSwipe(surface, change) {
  let start;
  surface.addEventListener('touchstart', event => {
    start = event.touches.length === 1 && !surface.classList.contains('zoomed') && !event.target.closest('a') ? event.touches[0] : null;
  }, { passive: true });
  surface.addEventListener('touchcancel', () => { start = null; });
  surface.addEventListener('touchend', event => {
    if (!start || window.getSelection().toString()) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) >= Math.max(56, Math.abs(dy) * 2)) change(dx < 0 ? 1 : -1);
  }, { passive: true });
}

function setupGallery(reducedMotion) {
  const gallery = document.getElementById('gallery');
  const stage = gallery.querySelector('.gallery-stage');
  const covers = [...document.querySelectorAll('.featured-projects .project-cover')];
  const prev = gallery.querySelector('.gallery-prev');
  const next = gallery.querySelector('.gallery-next');
  const close = gallery.querySelector('.gallery-close');
  const zoom = gallery.querySelector('.gallery-zoom');
  function setZoom(enabled) {
    stage.classList.toggle('zoomed', enabled);
    zoom.setAttribute('aria-pressed', String(enabled));
    stage.scrollLeft = enabled ? (stage.scrollWidth - stage.clientWidth) / 2 : 0;
    stage.scrollTop = enabled ? (stage.scrollHeight - stage.clientHeight) / 2 : 0;
  }
  zoom.addEventListener('click', () => setZoom(!stage.classList.contains('zoomed')));
  let index = 0;
  function display(direction) {
    setZoom(false);
    index = (index + direction + covers.length) % covers.length;
    const source = covers[index];
    const title = source.closest('article').querySelector('h3').textContent;
    const cover = source.cloneNode(true);
    cover.querySelector('.expand-cover')?.remove();
    const image = cover.querySelector('img');
    if (image) {
      image.loading = 'eager';
      image.alt = title;
    }
    const illustration = !image || image.src.endsWith('.svg');
    const kind = illustration ? localized('Illustration', 'Minh họa') : localized('Screenshot', 'Ảnh giao diện');
    gallery.querySelector('#gallery-title').textContent = title;
    gallery.querySelector('.gallery-caption').textContent = (index + 1) + ' / ' + covers.length + ' · ' + kind;
    stage.replaceChildren(cover);
    if (!reducedMotion.matches) cover.animate([
      { opacity: .35, transform: 'translateX(' + direction * 28 + 'px) scale(.96)' },
      { opacity: 1, transform: 'none' }
    ], { duration: 250, easing: 'ease-out' });
  }
  function addButton(cover, source) {
    cover.removeAttribute('aria-hidden');
    const expand = document.createElement('button');
    expand.type = 'button';
    expand.className = 'expand-cover';
    expand.setAttribute('aria-haspopup', 'dialog');
    expand.textContent = '⤢';
    expand.addEventListener('click', () => {
      index = covers.indexOf(source);
      display(0);
      gallery.showModal();
    });
    cover.append(expand);
    expand.setAttribute('aria-label', localized('Enlarge preview', 'Phóng to ảnh'));
  }
  function translate() {
    zoom.setAttribute('aria-label', localized('Double image size', 'Phóng to ảnh gấp đôi'));
    prev.setAttribute('aria-label', localized('Previous image', 'Ảnh trước'));
    next.setAttribute('aria-label', localized('Next image', 'Ảnh sau'));
    close.setAttribute('aria-label', localized('Close', 'Đóng'));
    covers.forEach(cover => cover.querySelector('button').setAttribute('aria-label',
      localized('Enlarge preview', 'Phóng to ảnh') + ' · ' + cover.closest('article').querySelector('h3').textContent));
  }
  covers.forEach(cover => addButton(cover, cover));
  translate();
  document.addEventListener('portfolio-language', translate);
  prev.addEventListener('click', () => display(-1));
  next.addEventListener('click', () => display(1));
  close.addEventListener('click', () => gallery.close());
  gallery.addEventListener('click', event => { if (event.target === gallery) gallery.close(); });
  gallery.addEventListener('close', () => stage.replaceChildren());
  gallery.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (event.key === 'ArrowLeft') display(-1);
    if (event.key === 'ArrowRight') display(1);
  });
  onSwipe(stage, display);
  return addButton;
}

function setupProjectFilters(reducedMotion) {
  const grid = document.querySelector('.featured-projects');
  const more = document.querySelector('.more-projects');
  const cards = [...document.querySelectorAll('#projects article')];
  const filters = document.createElement('div');
  filters.className = 'project-filters';
  filters.setAttribute('role', 'group');
  const count = document.createElement('span');
  count.className = 'visually-hidden';
  count.setAttribute('role', 'status');
  grid.before(filters, count);
  let current = 'all';
  let expanded = more.open;
  let visible = cards;
  const options = ['all', 'Web', 'Mobile', 'Desktop', 'Backend', 'Frontend'];
  const controls = options.map(label => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => select(label.toLowerCase()));
    filters.append(button);
    return button;
  });
  const skillFilter = document.createElement('button');
  skillFilter.type = 'button';
  skillFilter.setAttribute('aria-pressed', 'true');
  skillFilter.addEventListener('click', () => {
    select('all');
    controls[0].focus({ preventScroll: true });
  });
  filters.append(skillFilter);
  const aliases = { Java: ['Spring Boot'], 'C#': ['ASP.NET Core'], Python: ['FastAPI'],
    'RESTful API': ['REST API'], 'REST API': ['RESTful API'] };
  const links = [];
  for (const tile of document.querySelectorAll('.skill-card')) {
    const name = tile.querySelector('h4').textContent.trim();
    const terms = [name, ...(aliases[name] || [])];
    const matches = cards.filter(card => name === 'Git / GitHub'
      ? card.querySelector('a[href*="github.com/"]')
      : [...card.querySelectorAll('.project-stack li')].some(tag =>
          tag.textContent.split(/[()\/]/).some(part => terms.includes(part.trim()))));
    if (!matches.length) continue;
    const button = document.createElement('button');
    button.className = 'skill-projects';
    button.type = 'button';
    button.addEventListener('click', () => {
      select({ name, matches });
      skillFilter.focus({ preventScroll: true });
      document.getElementById('projects').scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    });
    tile.append(button);
    links.push({ name, matches, button });
  }
  const moves = new Map();
  function select(type) {
    const animate = type !== current && !reducedMotion.matches &&
      filters.getBoundingClientRect().bottom > 0 && filters.getBoundingClientRect().top < innerHeight;
    const before = animate ? new Map(visible.map(card => [card, card.getBoundingClientRect()])) : null;
    for (const motion of moves.values()) motion.cancel();
    moves.clear();
    if (current === 'all') expanded = more.open;
    current = type;
    visible = type.matches || cards.filter(card => type === 'all' || card.dataset.platforms.split(' ').includes(type));
    skillFilter.hidden = !type.matches;
    if (type.matches) {
      skillFilter.textContent = type.name + ' · ' + visible.length + ' ×';
      skillFilter.setAttribute('aria-label', skillFilter.textContent + localized(' Clear filter', ' Xóa bộ lọc'));
    }
    grid.classList.toggle('single-result', visible.filter(card => grid.contains(card)).length === 1);
    cards.forEach(card => { card.parentElement.hidden = !visible.includes(card); });
    grid.hidden = !visible.some(card => grid.contains(card));
    more.hidden = !visible.some(card => more.contains(card));
    more.querySelector('summary').hidden = type !== 'all';
    more.open = type === 'all' ? expanded : !more.hidden;
    controls.forEach((button, i) => button.setAttribute('aria-pressed', String(options[i].toLowerCase() === type)));
    count.textContent = visible.length + localized(' projects', ' dự án');
    if (!before) return;
    const after = visible.map(card => [card, card.getBoundingClientRect()]);
    for (const [card, box] of after) {
      if (!box.width || box.top > innerHeight || box.bottom < 0) continue;
      const old = before.get(card);
      const from = old?.width && old.top < innerHeight
        ? { translate: (old.left - box.left) + 'px ' + (old.top - box.top) + 'px' }
        : { translate: '0 12px', opacity: .35 };
      const wrapper = card.parentElement;
      wrapper.classList.remove('section-enter');
      wrapper.classList.add('reordering');
      const motion = card.animate([from, { translate: '0 0', opacity: 1 }],
        { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
      moves.set(card, motion);
      motion.onfinish = motion.oncancel = () => {
        if (moves.has(card) && moves.get(card) !== motion) return;
        wrapper.classList.remove('reordering');
        moves.delete(card);
      };
    }
  }
  function translate() {
    filters.setAttribute('aria-label', localized('Filter projects', 'Lọc dự án'));
    controls[0].textContent = localized('All', 'Tất cả');
    for (const { name, matches, button } of links) {
      button.textContent = matches.length + localized(matches.length === 1 ? ' project' : ' projects', ' dự án') + ' ↗';
      button.setAttribute('aria-label', name + ' · ' + button.textContent);
    }
    select(current);
  }
  document.addEventListener('portfolio-language', translate);
  translate();
  return {
    get cards() { return visible; },
    reveal(card) {
      if (!visible.includes(card)) select('all');
      if (more.contains(card)) more.open = true;
    }
  };
}

function setupProjectDetails(reducedMotion, projects) {
  const dialog = document.getElementById('project-dialog');
  if (!dialog.showModal) return;
  const addButton = setupGallery(reducedMotion);
  const detail = dialog.querySelector('.project-detail');
  const counter = dialog.querySelector('.project-counter');
  const announcement = dialog.querySelector('.project-announcement');
  const closeButton = dialog.querySelector('.dialog-close');
  let index = 0;
  let closing = false;
  let slide;
  let swap;

  // Only snapshot the shared artwork. Keep the rest of the page live.
  function transferCover(card, opening, update) {
    const source = card?.querySelector('.project-cover');
    const target = detail.querySelector('.project-cover');
    if (!source || !target || reducedMotion.matches || !document.startViewTransition || swap) return false;
    const rect = source.getBoundingClientRect();
    if (!rect.width || rect.bottom < 0 || rect.top > innerHeight) return false;
    if (!opening && target.getBoundingClientRect().bottom < dialog.getBoundingClientRect().top) return false;
    const [from, to] = opening ? [source, target] : [target, source];
    const root = document.documentElement;
    root.classList.add('project-swap');
    from.style.viewTransitionName = 'project-art';
    swap = document.startViewTransition(() => {
      from.style.removeProperty('view-transition-name');
      update();
      to.style.viewTransitionName = 'project-art';
    });
    swap.finished.finally(() => {
      root.classList.remove('project-swap');
      to.style.removeProperty('view-transition-name');
      swap = null;
    });
    return true;
  }

  function showProject(next, direction = 0) {
    if (closing) return;
    swap?.skipTransition();
    const cards = projects.cards;
    if (direction && cards.length === 1) return;
    dialog.querySelector('.project-prev').disabled = dialog.querySelector('.project-next').disabled = cards.length === 1;
    index = (next + cards.length) % cards.length;
    const card = cards[index];
    const elements = card.querySelectorAll('.project-cover, h3, .project-period, .project-description, .project-stack, .project-result, .project-link');
    slide?.cancel();
    detail.replaceChildren(...Array.from(elements, item => item.cloneNode(true)));
    const title = detail.querySelector('h3');
    title.id = 'project-title';
    const cover = detail.querySelector('.project-cover');
    if (cover) {
      cover.querySelector('.expand-cover')?.remove();
      addButton(cover, card.querySelector('.project-cover'));
    }
    const image = cover?.querySelector('img');
    if (image) image.loading = 'eager';
    if (cover?.classList.contains('cinema-cover') || image?.src.endsWith('e-highschool.svg')) {
      const caption = document.createElement('small');
      caption.textContent = document.documentElement.lang === 'vi' ? 'Hình minh họa' : 'Illustration';
      cover.after(caption);
    }
    counter.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(cards.length).padStart(2, '0');
    dialog.style.setProperty('--position', (index + 1) / cards.length);
    if (!dialog.open && !transferCover(card, true, () => {
      dialog.classList.add('shared-open');
      dialog.showModal();
      dialog.scrollTop = 0;
    })) {
      const origin = card.getBoundingClientRect();
      dialog.showModal();
      const target = dialog.getBoundingClientRect();
      const clamp = value => Math.max(-1, Math.min(1, value));
      const x = clamp((origin.left + origin.width / 2 - innerWidth / 2) / innerWidth);
      const y = clamp((origin.top + origin.height / 2 - innerHeight / 2) / innerHeight);
      dialog.style.setProperty('--entry-x', x * Math.min(target.width, 300) + 'px');
      dialog.style.setProperty('--entry-y', y * Math.min(target.height, 220) + 'px');
    }
    dialog.scrollTop = 0;
    if (direction) {
      announcement.textContent = counter.textContent + ' · ' + title.textContent;
      if (!reducedMotion.matches) {
        slide = detail.animate([
          { opacity: .35, transform: `translateX(${direction * 36}px)` },
          { opacity: 1, transform: 'translateX(0)' }
        ], { duration: 260, easing: 'cubic-bezier(.2,.75,.2,1)' });
      }
    }
  }

  function dismiss(event) {
    event.preventDefault();
    if (closing) return;
    if (reducedMotion.matches) return dialog.close();
    closing = true;
    if (transferCover(projects.cards[index], false, () => dialog.close())) return;
    swap?.skipTransition();
    dialog.animate([
      { opacity: 1, transform: 'none' },
      { opacity: 0, transform: 'translateY(16px) scale(.97)' }
    ], { duration: 160, easing: 'ease-in', fill: 'forwards' }).finished.then(animation => {
      dialog.close();
      animation.cancel();
    });
  }

  for (const card of projects.cards) {
    const preview = document.createElement('button');
    preview.type = 'button';
    preview.className = 'quick-preview';
    const stage = card.querySelector('.device-stage');
    const illustration = stage?.matches('.cinema, .handset');
    function updatePreview() {
      const active = card.classList.contains('previewing');
      preview.setAttribute('aria-expanded', String(active));
      preview.textContent = active ? localized('Collapse ↑', 'Thu gọn ↑') :
        illustration ? localized('View illustration ↗', 'Xem minh họa ↗') : localized('Quick preview ↗', 'Xem nhanh ↗');
    }
    preview.addEventListener('click', () => {
      card.classList.toggle('previewing');
      updatePreview();
    });
    document.addEventListener('portfolio-language', updatePreview);
    updatePreview();
    (stage || card.querySelector('.project-period')).after(preview);
    const summary = document.createElement('p');
    summary.className = 'project-summary';
    summary.textContent = card.dataset.summary || card.querySelector('.project-description').textContent;
    card.querySelector('.project-period').after(summary);
    const actions = document.createElement('div');
    actions.className = 'project-actions';
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'view-project';
    open.textContent = document.documentElement.lang === 'vi' ? 'Chi tiết' : 'Details';
    open.setAttribute('aria-haspopup', 'dialog');
    actions.append(open);
    const source = card.querySelector('.project-link');
    if (source) actions.append(source);
    card.append(actions);
    card.classList.add('has-detail');

    open.addEventListener('click', () => showProject(projects.cards.indexOf(card)));
    card.addEventListener('click', event => {
      if (!event.target.closest('a, button') && !window.getSelection().toString()) {
        open.focus({ preventScroll: true });
        open.click();
      }
    });
  }
  dialog.querySelector('.project-prev').addEventListener('click', () => showProject(index - 1, -1));
  dialog.querySelector('.project-next').addEventListener('click', () => showProject(index + 1, 1));
  dialog.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    if (detail.contains(document.activeElement)) closeButton.focus({ preventScroll: true });
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    showProject(index + direction, direction);
  });
  onSwipe(detail, direction => showProject(index + direction, direction));
  dialog.querySelector('form').addEventListener('submit', dismiss);
  dialog.addEventListener('cancel', dismiss);
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dismiss(event);
  });
  dialog.addEventListener('close', () => {
    closing = false;
    dialog.classList.remove('shared-open');
    announcement.textContent = '';
    detail.replaceChildren();
  });
}

function setupPointerEffects(enabled) {
  // The portrait scene handles its own tilt. Avoid invalidating its entire subtree.
  const targets = document.querySelectorAll('.hero-avatar:not(.scene), .hero-buttons a, .contact-action');
  for (const target of targets) {
    target.addEventListener('pointermove', event => {
      if (!enabled.matches || event.pointerType === 'touch') return;
      const bounds = target.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      target.style.setProperty('--pointer-x', x - .5);
      target.style.setProperty('--pointer-y', y - .5);
    });
    target.addEventListener('pointerleave', () => {
      target.style.removeProperty('--pointer-x');
      target.style.removeProperty('--pointer-y');
    });
  }
}

function revealName(reducedMotion) {
  const name = document.querySelector('#hero .surname');
  if (reducedMotion.matches || location.hash && location.hash !== '#hero') return;
  const original = name.textContent;
  name.setAttribute('aria-label', original);
  const letters = [...original].map(char => {
    const span = document.createElement('span');
    span.textContent = char;
    span.setAttribute('aria-hidden', 'true');
    return span;
  });
  name.replaceChildren(...letters);
  const symbols = '01{}<>/#';
  let step = 0;
  const timer = setInterval(() => {
    if (reducedMotion.matches || ++step > original.length + 2) {
      clearInterval(timer);
      name.textContent = original;
      name.removeAttribute('aria-label');
      return;
    }
    letters.forEach((letter, i) => {
      if (original[i] === ' ') return;
      const active = i >= step - 2 && i < step + 2;
      letter.classList.toggle('decoding', active);
      letter.dataset.glyph = symbols[(step + i * 3) % symbols.length];
    });
  }, 48);
}

function setupSearch(projects) {
  const dialog = document.getElementById('quick-search');
  const field = dialog.querySelector('input');
  const list = dialog.querySelector('.search-results');
  const status = dialog.querySelector('.search-status');
  const triggers = document.querySelectorAll('.search-trigger');
  const dock = document.querySelector('.mobile-dock');
  const normalize = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  let items;
  function translate() {
    const label = localized('Search', 'Tìm kiếm');
    dock.setAttribute('aria-label', localized('Shortcuts', 'Lối tắt'));
    const labels = {
      '#hero': localized('Home', 'Đầu trang'),
      '#experience': localized('Experience', 'Kinh nghiệm'),
      '#projects': localized('Projects', 'Dự án'),
      '#skills': localized('Skills', 'Kỹ năng'),
      '#contact': localized('Contact', 'Liên hệ')
    };
    dock.querySelectorAll('a').forEach(link => link.querySelector('span').textContent = labels[link.hash]);
    triggers.forEach(button => {
      const shortcut = button.querySelector('kbd')?.textContent;
      button.setAttribute('aria-label', shortcut ? label + ' ' + shortcut : label);
    });
    dialog.setAttribute('aria-label', label);
    dialog.querySelector('button').setAttribute('aria-label', localized('Close', 'Đóng'));
    field.setAttribute('aria-label', label);
    field.placeholder = localized('Search projects, skills, contacts…', 'Tìm dự án, kỹ năng, liên hệ…');
  }
  translate();
  document.addEventListener('portfolio-language', translate);
  function go(element) {
    element.scrollIntoView({ block: 'center' });
    element.tabIndex = -1;
    element.focus({ preventScroll: true });
  }
  function buildIndex() {
    items = [];
    function add(title, category, keywords, run) {
      items.push({ title, category, text: normalize([title, category, keywords].join(' ')), run });
    }
    for (const link of document.querySelectorAll('.navbar-nav a')) {
      add(link.textContent, localized('Section', 'Chuyên mục'), link.hash, () => link.click());
    }
    const cv = document.querySelector('.btn-download');
    add(cv.textContent, 'PDF', 'resume CV', () => cv.click());
    for (const card of document.querySelectorAll('#projects article')) {
      add(card.querySelector('h3').textContent, localized('Project', 'Dự án'),
        card.dataset.platforms + ' ' + card.querySelector('.project-stack').textContent + ' ' + card.dataset.summary, () => {
          projects.reveal(card);
          const button = card.querySelector('.view-project');
          if (!button) return go(card);
          card.scrollIntoView({ behavior: 'instant', block: 'center' });
          button.focus({ preventScroll: true });
          button.click();
        });
    }
    document.querySelectorAll('#skills .container > .row').forEach((group, i) => {
      for (const card of group.querySelectorAll('.skill-card')) {
        add(card.querySelector('h4').textContent, localized('Skill', 'Kỹ năng'), card.textContent, () => {
          document.querySelectorAll('.skill-filters button')[i].click();
          go(card);
        });
      }
    });
    for (const card of document.querySelectorAll('.contact-grid .rounded')) {
      add(card.querySelector('h3').textContent, localized('Contact', 'Liên hệ'), card.textContent, () => go(card));
    }
  }
  function render() {
    const query = normalize(field.value.trim());
    const terms = query.split(/\s+/);
    const results = items.filter(item => terms.every(term => item.text.includes(term)));
    if (query) {
      const rank = item => normalize(item.title) === query ? 0 : normalize(item.title).startsWith(query) ? 1 : 2;
      results.sort((a, b) => rank(a) - rank(b));
    }
    list.replaceChildren();
    for (const item of results) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = item.title;
      const category = document.createElement('small');
      category.textContent = item.category;
      button.append(category);
      button.addEventListener('click', () => { dialog.close(); item.run(); });
      list.append(button);
    }
    list.scrollTop = 0;
    status.textContent = results.length ? results.length + localized(' results', ' kết quả') :
      localized('No matches. Try another keyword.', 'Không tìm thấy. Thử từ khóa khác.');
  }
  function open() {
    if (document.querySelector('dialog[open]')) return;
    buildIndex();
    field.value = '';
    render();
    dialog.showModal();
    field.focus();
  }
  triggers.forEach(button => button.addEventListener('click', open));
  field.addEventListener('input', render);
  dialog.querySelector('.search-row button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  document.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (dialog.open) dialog.close();
      else open();
    } else if (dialog.open) {
      if (event.key === 'Escape') { event.preventDefault(); dialog.close(); }
      if (event.key === 'Enter' && event.target === field) list.firstElementChild?.click();
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const controls = [field, ...list.children];
        const next = controls.indexOf(event.target) + (event.key === 'ArrowDown' ? 1 : -1);
        controls[(next + controls.length) % controls.length].focus();
      }
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  revealName(reducedMotion);
  setupPortrait(reducedMotion);
  setupProfileMotion(reducedMotion);
  setupSkills(reducedMotion);
  setupSectionTransitions(reducedMotion);
  setupRibbon(document.getElementById('hero'), reducedMotion);
  setupConstellation(document.getElementById('hero'), reducedMotion);

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const tiltEnabled = { get matches() { return finePointer.matches && !reducedMotion.matches; } };
  setupTheme(reducedMotion);
  const projects = setupProjectFilters(reducedMotion);
  setupProjectDetails(reducedMotion, projects);
  setupSearch(projects);
  setupFeedback(reducedMotion, tiltEnabled);
  setupPointerEffects(tiltEnabled);

  const timeline = document.querySelector('.experience-list');
  const cursor = document.createElement('span');
  cursor.className = 'timeline-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  timeline.append(cursor);
  const jobs = timeline.querySelectorAll('.experience-card');
  const navbar = document.querySelector('nav');
  document.addEventListener('portfolio-language', () => {
    if (reducedMotion.matches) return;
    const visible = [...document.querySelectorAll('main section')].filter(section => {
      const rect = section.getBoundingClientRect();
      return rect.bottom > 0 && rect.top < innerHeight;
    });
    for (const section of visible) {
      section.animate([{ opacity: .68 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
    }
  });
  const scrollTop = document.getElementById('scrollTop');
  const dockLinks = document.querySelectorAll('.mobile-dock a');
  const navItems = [...navbar.querySelectorAll('.nav-link')].map(link => ({
    link,
    section: document.getElementById(link.hash.slice(1))
  }));
  const progress = document.getElementById('reading-progress');
  const activateChapter = setupChapters(navbar, navItems);
  const ambient = document.querySelector('.ambient');
  const light = ambient.querySelector('.cursor-light');
  let lightFrame = 0;
  window.addEventListener('pointermove', event => {
    if (!tiltEnabled.matches || event.pointerType === 'touch' || lightFrame) return;
    lightFrame = requestAnimationFrame(() => {
      lightFrame = 0;
      light.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      light.classList.add('is-visible');
    });
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => light.classList.remove('is-visible'));
  const navList = navbar.querySelector('.navbar-nav');
  const desktop = window.matchMedia('(min-width: 992px)');
  // Reuse the space left by the collapsing header, keeping the heading on screen.
  const projectSection = document.getElementById('projects');
  const dock = document.querySelector('.mobile-dock');
  let resetMargin;
  document.querySelectorAll('a[href="#projects"]').forEach(link => {
    link.addEventListener('click', () => {
      if (desktop.matches) return;
      clearTimeout(resetMargin);
      projectSection.style.removeProperty('scroll-margin-top');
      const top = projectSection.getBoundingClientRect().top;
      const actions = [...projectSection.querySelectorAll('.project-actions')].find(row => row.offsetHeight);
      if (!actions) return;
      const space = dock.getBoundingClientRect().top - 12;
      const row = actions.getBoundingClientRect();
      const overflow = row.bottom - top + anchorOffset - space;
      if (overflow <= 0) return;
      const headerHides = !reducedMotion.matches && top > anchorOffset + 84;
      const padding = parseFloat(getComputedStyle(projectSection).paddingTop);
      const available = Math.max(0, padding - 12) + (headerHides ? anchorOffset : 0);
      // On short screens keep the title visible and the whole row below the fold.
      const shift = overflow <= available ? -Math.ceil(overflow) :
        Math.max(0, Math.ceil(innerHeight - (row.top - top + anchorOffset)));
      projectSection.style.scrollMarginTop = shift + 'px';
      // Let the browser handle the anchor, focus and history using the temporary margin.
      resetMargin = setTimeout(() => projectSection.style.removeProperty('scroll-margin-top'), 1200);
    });
  });
  function moveHighlight() {
    const link = currentSection?.link;
    navList.classList.toggle('has-current', Boolean(link));
    if (!link || !desktop.matches) return;
    const rect = link.getBoundingClientRect();
    navList.style.setProperty('--link-x', (rect.left - navList.getBoundingClientRect().left) + 'px');
    navList.style.setProperty('--link-width', rect.width + 'px');
  }
  let anchorOffset = 100;
  let frame = 0;
  let currentSection = null;
  let lastScroll = window.scrollY;
  let travel = 0;
  function showHeader() {
    travel = 0;
    navbar.classList.remove('nav-away');
  }
  navbar.addEventListener('focusin', showHeader);

  let previousFraction;
  function updateScrollState() {
    frame = 0;
    const delta = window.scrollY - lastScroll;
    lastScroll = window.scrollY;
    const bounds = timeline.getBoundingClientRect();
    const elapsed = reducedMotion.matches ? bounds.height : window.innerHeight * .65 - bounds.top;
    const fraction = Math.min(1, Math.max(0, elapsed / bounds.height));
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    // Read geometry before updating styles to avoid layout work between writes.
    const activeItem = ratio >= .999
      ? navItems.at(-1)
      : navItems.findLast(({ section }) => section.getBoundingClientRect().top <= anchorOffset + 24);
    if (fraction !== previousFraction) {
      previousFraction = fraction;
      const reached = Array.from(jobs, job => elapsed >= job.offsetTop + 38);
      timeline.style.setProperty('--timeline-progress', fraction);
      timeline.classList.toggle('tracking', fraction > 0 && fraction < 1);
      jobs.forEach((job, i) => job.classList.toggle('is-reached', reached[i]));
    }
    if (desktop.matches || reducedMotion.matches || window.scrollY < 150 || ratio >= .995 ||
        navbar.matches(':has(:focus-visible)')) {
      showHeader();
    } else if (delta) {
      travel = travel * delta < 0 ? delta : travel + delta;
      if (travel > 84) navbar.classList.add('nav-away');
      if (travel < -12) showHeader();
    }
    if (window.innerWidth >= 768) {
      progress.style.setProperty('--reading-progress', ratio);
      scrollTop.style.setProperty('--reading-progress', ratio);
    }
    navbar.classList.toggle('scrolled', window.scrollY > 50);
    scrollTop.classList.toggle('visible', window.scrollY > 500);

    if (activeItem === currentSection) return;
    for (const link of dockLinks) {
      if (link.hash === (activeItem?.link.hash || '#hero')) {
        if (!link.hasAttribute('aria-current')) link.setAttribute('aria-current', 'location');
      } else link.removeAttribute('aria-current');
    }

    currentSection = activeItem;
    activateChapter(activeItem);
    ambient.dataset.scene = activeItem?.section.id || 'hero';
    moveHighlight();
    for (const item of navItems) {
      item.link.classList.toggle('active', item === activeItem);
      if (item === activeItem) item.link.setAttribute('aria-current', 'location');
      else item.link.removeAttribute('aria-current');
    }
  }

  function scheduleScrollUpdate() {
    if (!frame) frame = requestAnimationFrame(updateScrollState);
  }

  function measureNavbar() {
    anchorOffset = navbar.offsetHeight + 16;
    document.documentElement.style.setProperty('--anchor-offset', `${anchorOffset}px`);
    scheduleScrollUpdate();
  }

  new ResizeObserver(measureNavbar).observe(navbar);
  const navSizes = new ResizeObserver(moveHighlight);
  navSizes.observe(navList);
  navItems.forEach(({ link }) => navSizes.observe(link));
  new ResizeObserver(scheduleScrollUpdate).observe(document.body);
  window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
  window.addEventListener('resize', measureNavbar);
  reducedMotion.addEventListener('change', scheduleScrollUpdate);
  document.querySelector('.more-projects').addEventListener('toggle', scheduleScrollUpdate);
  measureNavbar();

  scrollTop.addEventListener('click', () => {
    navbar.querySelector('.navbar-brand').focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  });

  for (const anchor of document.querySelectorAll('a[href^="#"]')) {
    anchor.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = document.getElementById(anchor.hash.slice(1));
      if (!target) return;

      // Preserve native fragment navigation and its browser history.
      const heading = target.querySelector('h1, h2');
      if (heading && event.detail === 0) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
    });
  }

  const emailLink = document.querySelector('#contact .contact-link[href^="mailto:"]');
  if (emailLink && navigator.clipboard && window.isSecureContext) {
    const copyButton = document.createElement('button');
    copyButton.type = 'button';
    copyButton.className = 'copy-email';
    const status = document.createElement('span');
    status.className = 'visually-hidden';
    status.setAttribute('role', 'status');
    let copyState = 'idle';
    let copyPending = false;
    let resetTimer;

    function updateCopyLabel() {
      const labels = document.documentElement.lang === 'vi'
        ? { idle: 'Sao chép email', copied: 'Đã sao chép', error: 'Không sao chép được' }
        : { idle: 'Copy email', copied: 'Copied', error: 'Could not copy' };
      copyButton.textContent = copyState === 'copied' ? '✓ ' + labels.copied : labels[copyState];
      status.textContent = copyState === 'idle' ? '' : labels[copyState];
      copyButton.classList.toggle('is-copied', copyState === 'copied');
    }

    const languageObserver = new MutationObserver(updateCopyLabel);
    languageObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    updateCopyLabel();
    copyButton.addEventListener('click', async () => {
      if (copyPending) return;
      copyPending = true;
      window.clearTimeout(resetTimer);
      const address = emailLink.getAttribute('href').replace(/^mailto:/i, '');
      try {
        await navigator.clipboard.writeText(address);
        copyState = 'copied';
      } catch {
        copyState = 'error';
      } finally {
        copyPending = false;
        updateCopyLabel();
        resetTimer = window.setTimeout(() => {
          copyState = 'idle';
          updateCopyLabel();
        }, 2000);
      }
    });
    emailLink.parentElement.append(copyButton, status);
  }
});
