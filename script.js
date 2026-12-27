'use strict';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const heroSwiper = new Swiper('.hero-swiper', {
  loop: true, speed: reducedMotion ? 0 : 1000, effect: 'fade',
  fadeEffect: { crossFade: true },
  autoplay: reducedMotion ? false : { delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true, waitForTransition: false },
  keyboard: { enabled: true, onlyInViewport: true },
  a11y: { enabled: true, prevSlideMessage: '上一張照片', nextSlideMessage: '下一張照片', slideLabelMessage: '第 {{index}} 張，共 {{slidesLength}} 張' },
  pagination: { el: '.hero-pagination', type: 'fraction', formatFractionCurrent: n => String(n).padStart(2, '0'), formatFractionTotal: n => String(n).padStart(2, '0') },
  navigation: { prevEl: '.hero-prev', nextEl: '.hero-next' }
});
const autoplayButton = document.querySelector('.hero-autoplay');
function syncAutoplayButton() {
  const running = heroSwiper.autoplay.running;
  autoplayButton.setAttribute('aria-label', running ? '暫停自動輪播' : '開始自動輪播');
  autoplayButton.querySelector('span').textContent = running ? 'Ⅱ' : '▷';
}
autoplayButton.addEventListener('click', () => {
  if (heroSwiper.autoplay.running) heroSwiper.autoplay.stop();
  else heroSwiper.autoplay.start();
  syncAutoplayButton();
});
heroSwiper.on('autoplayStart autoplayStop', syncAutoplayButton);
syncAutoplayButton();
const backToTop = document.querySelector('.back-to-top');
function updateBackToTop() {
  backToTop.hidden = window.scrollY < 400;
}
window.addEventListener('scroll', updateBackToTop, { passive: true });
updateBackToTop();
backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' });
  document.querySelector('.header .brand').focus({ preventScroll: true });
});
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
function closeMenu() {
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', '開啟選單');
  nav.classList.remove('is-open');
  document.body.classList.remove('menu-open');
}
toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') !== 'true';
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? '關閉選單' : '開啟選單');
  nav.classList.toggle('is-open', open);
  document.body.classList.toggle('menu-open', open);
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('is-open')) { closeMenu(); toggle.focus(); }
  if (event.key === 'Tab' && nav.classList.contains('is-open')) {
    const last = nav.querySelector('a:last-child');
    if (event.shiftKey && document.activeElement === toggle) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); toggle.focus(); }
  }
});
window.matchMedia('(min-width: 701px)').addEventListener('change', event => { if (event.matches) closeMenu(); });
const dialog = document.querySelector('#project-dialog');
let gallerySwiper = null;
const projectGrid = document.querySelector('#project-grid');
const projectStatus = document.querySelector('#projects-status');
function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function validImage(image) {
  return image && typeof image.src === 'string' && /^assets\/[a-zA-Z0-9_./-]+\.(jpe?g|png|webp|avif)$/i.test(image.src)
    && !image.src.split('/').includes('..') && typeof image.alt === 'string';
}
function validateProjects(data) {
  if (!data || !Array.isArray(data.projects)) throw new Error('projects 必須是陣列');
  const ids = new Set();
  data.projects.forEach((project, index) => {
    if (!project || typeof project.id !== 'string' || !project.id || ids.has(project.id)
      || typeof project.title !== 'string' || !project.title.trim()
      || typeof project.category !== 'string' || typeof project.description !== 'string'
      || !validImage(project.cover) || !Array.isArray(project.images)
      || !project.images.length || !project.images.every(validImage)) {
      throw new Error(`第 ${index + 1} 個作品資料格式不正確，請檢查 id、title、category、description、cover 與 images。`);
    }
    ids.add(project.id);
  });
  return data.projects;
}
function openProject(project) {
  if (gallerySwiper) { gallerySwiper.destroy(true, true); gallerySwiper = null; }
  const slides = project.images.map((photo, index) => {
    const slide = element('div', 'swiper-slide');
    const image = element('img');
    image.src = photo.src;
    image.alt = photo.alt;
    image.loading = index ? 'lazy' : 'eager';
    slide.append(image);
    return slide;
  });
  document.querySelector('#project-slides').replaceChildren(...slides);
  document.querySelector('#dialog-title').textContent = project.title;
  document.querySelector('#dialog-caption').textContent = project.description;
  document.querySelector('#dialog-meta').textContent = [project.location, project.area, `${project.images.length} 張照片`].filter(Boolean).join(' / ');
  dialog.showModal();
  document.body.style.overflow = 'hidden';
  heroSwiper.keyboard.disable();
  gallerySwiper = new Swiper('.project-swiper', {
    speed: reducedMotion ? 0 : 450,
    watchOverflow: true,
    keyboard: { enabled: true, onlyInViewport: true },
    a11y: { enabled: true, prevSlideMessage: '上一張作品照片', nextSlideMessage: '下一張作品照片', slideLabelMessage: '第 {{index}} 張，共 {{slidesLength}} 張' },
    pagination: { el: '.gallery-pagination', type: 'fraction' },
    navigation: { prevEl: '.gallery-prev', nextEl: '.gallery-next' }
  });
}
function renderProjects(projects) {
  const cards = projects.map((project, index) => {
    const card = element('button', `project-card${project.wide ? ' project-wide' : ''}`);
    card.type = 'button';
    card.dataset.projectId = project.id;
    card.setAttribute('aria-haspopup', 'dialog');
    card.setAttribute('aria-label', `檢視 ${project.title} 的 ${project.images.length} 張照片`);
    const picture = element('div', 'project-image');
    const image = element('img');
    image.src = project.cover.src;
    image.alt = project.cover.alt;
    image.loading = 'lazy';
    picture.append(image, element('span', 'image-arrow', '↗'));
    const meta = element('div', 'project-meta');
    const title = element('div');
    title.append(element('span', 'project-type', project.category), element('h3', '', project.title));
    meta.append(title, element('span', 'project-number', String(index + 1).padStart(2, '0')));
    card.append(picture, meta);
    card.addEventListener('click', () => openProject(project));
    return card;
  });
  projectGrid.replaceChildren(...cards);
  projectStatus.textContent = projects.length ? '' : '作品整理中，歡迎聯絡我們了解更多。';
}
async function loadProjects() {
  projectGrid.setAttribute('aria-busy', 'true');
  try {
    const response = await fetch('data/projects.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error(`作品資料載入失敗（${response.status}）`);
    renderProjects(validateProjects(await response.json()));
  } catch (error) {
    projectStatus.textContent = location.protocol === 'file:'
      ? '請使用本機伺服器預覽：在專案資料夾執行 npm run preview，再開啟 http://localhost:8080。'
      : '作品載入失敗，請確認 data/projects.json 格式與路徑，重新整理後再試。';
    console.error('作品資料：', error);
  } finally {
    projectGrid.setAttribute('aria-busy', 'false');
  }
}
loadProjects();
document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });
dialog.addEventListener('close', () => { document.body.style.overflow = ''; if (gallerySwiper) { gallerySwiper.destroy(true, true); gallerySwiper = null; } heroSwiper.keyboard.enable(); });
document.querySelector('#dialog-contact').addEventListener('click', () => dialog.close());
document.querySelector('#contact-form').addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const body = `您好，我想諮詢空間設計。\n\n姓名：${data.get('name')}\n電話：${data.get('phone')}\n電子郵件：${data.get('email')}\n案場地點：${data.get('location') || '尚未填寫'}\n空間類型：${data.get('type')}\n設計坪數：${data.get('area') || '尚未填寫'}\n\n需求說明：\n${data.get('message') || '希望進一步討論。'}`;
  window.location.href = `mailto:Lsdesign16@gmail.com?subject=${encodeURIComponent('空間設計諮詢｜' + data.get('name'))}&body=${encodeURIComponent(body)}`;
  document.querySelector('#form-status').textContent = '已請求開啟郵件程式，請確認內容並寄出。若未開啟，可直接來信 Lsdesign16@gmail.com。';
});
document.querySelector('#year').textContent = new Date().getFullYear();
