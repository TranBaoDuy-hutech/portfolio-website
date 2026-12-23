document.addEventListener('DOMContentLoaded', () => {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const sections = [...document.querySelectorAll('main section:not(#hero) h2.fw-bold')];
  const gallery = document.querySelector('#certificates .row');
  const controls = document.createElement('div');
  controls.className = 'credential-nav';
  gallery.before(controls);
  const arrows = [-1, 1].map(direction => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = direction === 1 ? '→' : '←';
    button.addEventListener('click', () => {
      const step = gallery.children[1].offsetLeft - gallery.children[0].offsetLeft;
      gallery.scrollBy({left: direction * step, behavior: still.matches ? 'instant' : 'smooth'});
    });
    controls.append(button);
    return button;
  });
  function syncGallery() {
    arrows[0].disabled = gallery.scrollLeft < 2;
    arrows[1].disabled = gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 2;
  }
  gallery.addEventListener('scroll', syncGallery, {passive:true});
  new ResizeObserver(syncGallery).observe(gallery);
  gallery.querySelectorAll('.card').forEach(card => {
    card.insertAdjacentHTML('afterbegin', '<svg class="credential-seal" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"><path d="M14 28 10 44l10-5 4 5 4-5 10 5-4-16"/><circle cx="24" cy="18" r="15"/><path d="m17 18 5 5 9-10"/></svg>');
  });
  function translate() {
    const vi = document.documentElement.lang === 'vi';
    const topics = vi ? ['HỒ SƠ','SỰ NGHIỆP','SẢN PHẨM','CÔNG NGHỆ','HỌC TẬP','LIÊN HỆ']
                      : ['PROFILE','CAREER','SELECTED WORK','TOOLKIT','LEARNING','CONTACT'];
    sections.forEach((h, i) => h.dataset.index = '0' + (i + 1) + '   /   ' + topics[i]);
    arrows[0].setAttribute('aria-label', vi ? 'Chứng chỉ trước' : 'Previous credential');
    arrows[1].setAttribute('aria-label', vi ? 'Chứng chỉ tiếp theo' : 'Next credential');
  }
  document.addEventListener('portfolio-language', translate);
  translate();
});
