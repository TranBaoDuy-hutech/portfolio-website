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
        item.addEventListener('animationend', () => item.classList.remove('section-enter'), { once: true });
      }
    }
  });
  observer.observe(hero);
  document.querySelectorAll('main section > h2, main section > .container > h2, #about .row, .experience-card, .featured-projects > div, #skills .container > .row, #certificates .row, #contact .container > .row').forEach(item => observer.observe(item));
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

function setupProjectDetails() {
  const dialog = document.getElementById('project-dialog');
  if (!dialog.showModal) return;
  const detail = dialog.querySelector('.project-detail');
  for (const card of document.querySelectorAll('#projects article')) {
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

    open.addEventListener('click', () => {
      const elements = card.querySelectorAll('.project-cover, h3, .project-period, .project-description, .project-stack, .project-result, .project-link');
      detail.replaceChildren(...Array.from(elements, item => item.cloneNode(true)));
      detail.querySelector('h3').id = 'project-title';
      if (detail.querySelector('.cinema-cover')) {
        const caption = document.createElement('small');
        caption.textContent = document.documentElement.lang === 'vi' ? 'Minh họa trình phát phim' : 'Player illustration';
        detail.querySelector('.cinema-cover').after(caption);
      }
      dialog.showModal();
      dialog.scrollTop = 0;
    });
    card.addEventListener('click', event => {
      if (!event.target.closest('a, button') && !window.getSelection().toString()) {
        open.focus({ preventScroll: true });
        open.click();
      }
    });
  }
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => detail.replaceChildren());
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
  setupProjectDetails();
  setupPointerEffects(tiltEnabled);
  for (const card of document.querySelectorAll('#projects .card')) {
    card.addEventListener('pointermove', event => {
      if (!tiltEnabled.matches || event.pointerType === 'touch') return;
      const bounds = card.parentElement.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - .5;
      const y = (event.clientY - bounds.top) / bounds.height - .5;
      card.style.setProperty('--tilt-x', `${-4 * y}deg`);
      card.style.setProperty('--tilt-y', `${6 * x}deg`);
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
    navbar.classList.toggle('scrolled', window.scrollY > 50);
    scrollTop.classList.toggle('visible', window.scrollY > 500);

    const activeItem = ratio >= .999
      ? navItems.at(-1)
      : navItems.findLast(({ section }) => section.getBoundingClientRect().top <= anchorOffset + 24);
    if (activeItem === currentSection) return;

    currentSection = activeItem;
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
