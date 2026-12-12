function setupSectionTransitions(reducedMotion) {
  const hero = document.getElementById('hero');
  const skills = document.getElementById('skills');
  const icons = document.createElement('link');
  icons.rel = 'stylesheet';
  icons.href = 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/devicon.min.css';
  if (!('IntersectionObserver' in window)) {
    document.head.append(icons);
    return;
  }

  const iconLoader = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    document.head.append(icons);
    iconLoader.disconnect();
  }, { rootMargin: '900px 0px' });
  iconLoader.observe(skills);

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const item = entry.target;
      if (item === hero) {
        hero.classList.toggle('motion-paused', !entry.isIntersecting);
      } else if (entry.isIntersecting) {
        observer.unobserve(item);
        if (reducedMotion.matches || item.getBoundingClientRect().top < 0) continue;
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
    '#skills .row.g-4 > div', '#certificates .row > div',
    '.contact-lead', '.contact-action', '#contact .row.g-4 > div'
  ];
  document.querySelectorAll(reveal.join(',')).forEach(item => observer.observe(item));
}

function setupChapters(navbar, items, reducedMotion) {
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

  const streak = document.createElement('div');
  streak.className = 'scene-streak';
  document.querySelector('.ambient').append(streak);
  let previous = 0;
  function activate(item) {
    const next = items.indexOf(item) + 1;
    rail.style.setProperty('--chapter', next);
    links.forEach((link, i) => {
      if (i === next) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
      strip.children[i].classList.toggle('is-current', i === next);
      strip.children[i].classList.toggle('is-past', i < next);
    });
    if (next !== previous && !reducedMotion.matches && streak.animate) {
      streak.getAnimations().forEach(effect => effect.cancel());
      streak.animate([
        { transform: 'translate3d(-110%,0,0) rotate(-18deg)', opacity: 0 },
        { opacity: .86, offset: .32 },
        { transform: 'translate3d(105vw,-32vw,0) rotate(-18deg)', opacity: 0 }
      ], { duration: 1250, direction: next > previous ? 'normal' : 'reverse' });
    }
    previous = next;
  }
  activate();
  return activate;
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
    const points = pointer ? [...stars, pointer] : stars;
    for (const [index, star] of stars.entries()) {
      context.fillStyle = 'rgba(135, 225, 255, .62)';
      context.beginPath();
      context.arc(star.x, star.y, star.radius, 0, 2 * Math.PI);
      context.fill();
      for (let next = index + 1; next < points.length; next++) {
        const other = points[next];
        const distance = Math.hypot(star.x - other.x, star.y - other.y);
        const range = other === pointer ? 210 : 138;
        if (distance >= range) continue;
        const opacity = (1 - distance / range) * (other === pointer ? .85 : .32);
        context.strokeStyle = `rgba(106, 218, 255, ${opacity})`;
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
    const count = Math.min(100, Math.round(width * height / 10500));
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
  hero.addEventListener('pointermove', event => {
    if (reducedMotion.matches || event.pointerType === 'touch') return;
    const bounds = canvas.getBoundingClientRect();
    pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    if (!frame) frame = requestAnimationFrame(draw);
  });
  hero.addEventListener('pointerleave', clearPointer);
  reducedMotion.addEventListener('change', clearPointer);
  new ResizeObserver(resize).observe(canvas);
}

function setupProjectDetails(reducedMotion) {
  const dialog = document.getElementById('project-dialog');
  if (!dialog.showModal) return;
  const detail = dialog.querySelector('.project-detail');
  const cards = [...document.querySelectorAll('#projects article')];
  const counter = dialog.querySelector('.project-counter');
  const announcement = dialog.querySelector('.project-announcement');
  const closeButton = dialog.querySelector('.dialog-close');
  let index = 0;
  let closing = false;
  let slide;

  function showProject(next, direction = 0) {
    if (closing) return;
    index = (next + cards.length) % cards.length;
    const card = cards[index];
    const elements = card.querySelectorAll('.project-cover, h3, .project-period, .project-description, .project-stack, .project-result, .project-link');
    slide?.cancel();
    detail.replaceChildren(...Array.from(elements, item => item.cloneNode(true)));
    const title = detail.querySelector('h3');
    title.id = 'project-title';
    const cover = detail.querySelector('.project-cover');
    const image = cover?.querySelector('img');
    if (image) image.loading = 'eager';
    if (cover?.classList.contains('cinema-cover') || image?.src.endsWith('e-highschool.svg')) {
      const caption = document.createElement('small');
      caption.textContent = document.documentElement.lang === 'vi' ? 'Hình minh họa' : 'Illustration';
      cover.after(caption);
    }
    counter.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(cards.length).padStart(2, '0');
    dialog.style.setProperty('--position', (index + 1) / cards.length);
    if (!dialog.open) dialog.showModal();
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
    dialog.animate([
      { opacity: 1, transform: 'none' },
      { opacity: 0, transform: 'translateY(16px) scale(.97)' }
    ], { duration: 160, easing: 'ease-in', fill: 'forwards' }).finished.then(animation => {
      dialog.close();
      animation.cancel();
    });
  }

  for (const [i, card] of cards.entries()) {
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

    open.addEventListener('click', () => showProject(i));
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
  let start;
  detail.addEventListener('touchstart', event => {
    start = event.touches.length === 1 && !event.target.closest('a') ? event.touches[0] : null;
  }, { passive: true });
  detail.addEventListener('touchcancel', () => { start = null; });
  detail.addEventListener('touchend', event => {
    if (!start || window.getSelection().toString()) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) < Math.max(56, Math.abs(dy) * 2)) return;
    const direction = dx < 0 ? 1 : -1;
    showProject(index + direction, direction);
  }, { passive: true });
  dialog.querySelector('form').addEventListener('submit', dismiss);
  dialog.addEventListener('cancel', dismiss);
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dismiss(event);
  });
  dialog.addEventListener('close', () => {
    closing = false;
    announcement.textContent = '';
    detail.replaceChildren();
  });
}

function setupPointerEffects(enabled) {
  const targets = document.querySelectorAll('.hero-avatar, .skill-card, .contact-action');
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

document.addEventListener('DOMContentLoaded', () => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  setupSectionTransitions(reducedMotion);
  setupConstellation(document.getElementById('hero'), reducedMotion);

  const tiltEnabled = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  setupProjectDetails(reducedMotion);
  setupPointerEffects(tiltEnabled);
  for (const card of document.querySelectorAll('#projects .card')) {
    card.addEventListener('pointermove', event => {
      if (!tiltEnabled.matches || event.pointerType === 'touch') return;
      const bounds = card.parentElement.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - .5;
      const y = (event.clientY - bounds.top) / bounds.height - .5;
      card.style.setProperty('--tilt-x', `${-4 * y}deg`);
      card.style.setProperty('--tilt-y', `${6 * x}deg`);
      card.style.setProperty('--light-x', `${(x + .5) * 100}%`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--tilt-x');
      card.style.removeProperty('--tilt-y');
    });
  }

  const timeline = document.querySelector('.experience-list');
  const jobs = timeline.querySelectorAll('.experience-card');
  const navbar = document.querySelector('nav');
  const menu = document.getElementById('navbarNav');
  const menuToggle = navbar.querySelector('.navbar-toggler');
  const scrollTop = document.getElementById('scrollTop');
  const navItems = [...navbar.querySelectorAll('.nav-link')].map(link => ({
    link,
    section: document.getElementById(link.hash.slice(1))
  }));
  const progress = document.getElementById('reading-progress');
  const activateChapter = setupChapters(navbar, navItems, reducedMotion);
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
  let currentSection;

  function updateScrollState() {
    frame = 0;
    const bounds = timeline.getBoundingClientRect();
    const elapsed = reducedMotion.matches ? bounds.height : window.innerHeight * .65 - bounds.top;
    const fraction = Math.min(1, Math.max(0, elapsed / bounds.height));
    timeline.style.setProperty('--timeline-progress', fraction);
    for (const job of jobs) {
      job.classList.toggle('is-reached', elapsed >= job.offsetTop + 38);
    }
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    progress.style.setProperty('--reading-progress', ratio);
    scrollTop.style.setProperty('--reading-progress', ratio);
    if (!reducedMotion.matches) {
      // Tie the wave to distance travelled so opening more projects doesn't move it.
      const phase = window.scrollY / 860;
      ambient.style.setProperty('--drift', Math.sin(phase).toFixed(3));
      ambient.style.setProperty('--depth', Math.cos(phase).toFixed(3));
    }
    navbar.classList.toggle('scrolled', window.scrollY > 50);
    scrollTop.classList.toggle('visible', window.scrollY > 500);

    const activeItem = ratio >= .999
      ? navItems.at(-1)
      : navItems.findLast(({ section }) => section.getBoundingClientRect().top <= anchorOffset + 24);
    if (activeItem === currentSection) return;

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
    if (!menu.matches('.show, .collapsing') || window.matchMedia('(min-width: 992px)').matches) {
      anchorOffset = navbar.offsetHeight + 16;
      document.documentElement.style.setProperty('--anchor-offset', `${anchorOffset}px`);
    }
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
  menu.addEventListener('hidden.bs.collapse', measureNavbar);
  navbar.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !window.bootstrap || !menu.classList.contains('show') || !menuToggle.getClientRects().length) return;

    event.preventDefault();
    window.bootstrap.Collapse.getOrCreateInstance(menu, { toggle: false }).hide();
    menuToggle.focus();
  });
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
      const closesMenu = anchor.closest('#navbarNav') && menu.classList.contains('show');
      if (closesMenu) {
        window.bootstrap?.Collapse.getOrCreateInstance(menu, { toggle: false }).hide();
      }
      const heading = target.querySelector('h1, h2');
      if (heading && (closesMenu || event.detail === 0)) {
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
