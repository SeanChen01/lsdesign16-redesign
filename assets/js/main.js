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
  autoplayButton.querySelector('span').className = running ? 'icon-pause' : 'icon-play';
}
autoplayButton.addEventListener('click', () => {
  if (heroSwiper.autoplay.running) heroSwiper.autoplay.stop();
  else heroSwiper.autoplay.start();
  syncAutoplayButton();
});
heroSwiper.on('autoplayStart autoplayStop', syncAutoplayButton);
syncAutoplayButton();
const backToTop = document.querySelector('.back-to-top');
const header = document.querySelector('.header');
function updateScrollControls() {
  header.classList.toggle('is-fixed', window.scrollY > 150);
  backToTop.hidden = window.scrollY < 400;
}
window.addEventListener('scroll', updateScrollControls, { passive: true });
updateScrollControls();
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
let dialogClosing = false;
let dialogCloseTimer = null;
let afterDialogClose = null;
function closeProject(afterClose) {
  if (!dialog.open) { afterClose?.(); return; }
  if (dialogClosing) return;
  dialogClosing = true;
  afterDialogClose = afterClose || null;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    dialog.close();
    return;
  }
  dialog.style.setProperty('--popup-start-opacity', getComputedStyle(dialog).opacity);
  dialog.classList.add('is-closing');
  // Fallback also handles a preference change that disables an active CSS animation.
  dialogCloseTimer = window.setTimeout(() => { if (dialog.open) dialog.close(); }, 260);
}
dialog.addEventListener('animationend', event => {
  if (event.target === dialog && event.animationName === 'project-popup-fade-out' && dialogClosing) {
    dialog.close();
  }
});
dialog.addEventListener('cancel', event => {
  event.preventDefault();
  closeProject();
});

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
function projectAward(award, detail = false) {
  const badge = element(award.url ? 'a' : 'span', `project-award${detail ? ' project-award--detail' : ''}`);
  if (award.url) {
    badge.href = award.url;
    badge.target = '_blank';
    badge.rel = 'noopener noreferrer';
    badge.setAttribute('aria-label', `${award.alt}：查看官方得獎頁（另開分頁）`);
  }
  const image = element('img');
  image.src = award.src;
  image.alt = award.alt;
  badge.append(image);
  return badge;
}
function validateProjects(data) {
  if (!data || !Array.isArray(data.projects)) throw new Error('projects 必須是陣列');
  const ids = new Set();
  data.projects.forEach((project, index) => {
    if (!project || typeof project.id !== 'string' || !project.id || ids.has(project.id)
      || typeof project.title !== 'string' || !project.title.trim()
      || typeof project.category !== 'string' || typeof project.description !== 'string'
      || (project.award !== undefined && (!validImage(project.award) || (project.award.url !== undefined && (typeof project.award.url !== 'string' || !/^https:\/\/www\.g-mark\.org\//.test(project.award.url)))))
      || !validImage(project.cover) || !Array.isArray(project.images)
      || !project.images.length || !project.images.every(validImage)
      || (project.article !== undefined && (!Array.isArray(project.article) || !project.article.every(text => typeof text === 'string')))
      || ['articleTitle', 'articleKind', 'articleNotice'].some(key => project[key] !== undefined && typeof project[key] !== 'string')) {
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
    const setOrientation = () => {
      image.classList.toggle('is-landscape', image.naturalWidth > image.naturalHeight);
    };
    image.addEventListener('load', setOrientation, { once: true });
    image.src = photo.src;
    if (image.complete && image.naturalWidth) setOrientation();
    image.alt = photo.alt;
    image.loading = index ? 'lazy' : 'eager';
    slide.append(image);
    return slide;
  });
  document.querySelector('#project-slides').replaceChildren(...slides);
  document.querySelector('.project-award--detail')?.remove();
  if (project.award) document.querySelector('#dialog-title').before(projectAward(project.award, true));
  document.querySelector('#dialog-title').textContent = project.title;
  document.querySelector('#dialog-caption').textContent = project.description;
  const article = document.querySelector('#dialog-article');
  const paragraphs = project.article || [];
  const nodes = [];
  if (project.articleTitle && (paragraphs.length || project.articleNotice)) nodes.push(element('h3', '', project.articleTitle));
  paragraphs.forEach(text => nodes.push(element('p', '', text)));
  if (project.articleNotice) nodes.push(element('p', 'article-notice', project.articleNotice));
  article.replaceChildren(...nodes);
  article.hidden = !nodes.length;
  dialog.classList.toggle('has-article', nodes.length > 0);

  document.querySelector('#dialog-meta').textContent = [project.location, project.area, `${project.images.length} 張照片`].filter(Boolean).join(' / ');
  dialog.showModal();
  document.querySelector('.dialog-copy').scrollTop = 0;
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
    const wrapper = element('div', `project-card${project.wide ? ' project-wide' : ''}`);
    const card = element('button', 'project-open');
    card.type = 'button';
    card.dataset.projectId = project.id;
    card.setAttribute('aria-haspopup', 'dialog');
    card.setAttribute('aria-label', `檢視 ${project.title} 的 ${project.images.length} 張照片`);
    const picture = element('div', 'project-image');
    const image = element('img');
    image.src = project.cover.src;
    image.alt = project.cover.alt;
    image.loading = 'lazy';
    const arrow = element('span', 'image-arrow icon-arrow-up-right');
    arrow.setAttribute('aria-hidden', 'true');
    picture.append(image, arrow);

    const meta = element('div', 'project-meta');
    const title = element('div');
    title.append(element('span', 'project-type', project.category), element('h3', '', project.title));
    meta.append(title, element('span', 'project-number', String(index + 1).padStart(2, '0')));
    card.append(picture, meta);
    card.addEventListener('click', () => openProject(project));
    wrapper.append(card);
    if (project.award) wrapper.append(projectAward(project.award));
    return wrapper;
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
document.querySelector('.dialog-close').addEventListener('click', () => closeProject());
dialog.addEventListener('close', () => {
  window.clearTimeout(dialogCloseTimer);
  dialogCloseTimer = null;
  dialogClosing = false;
  dialog.classList.remove('is-closing');
  dialog.style.removeProperty('--popup-start-opacity');
  document.body.style.overflow = '';
  if (gallerySwiper) { gallerySwiper.destroy(true, true); gallerySwiper = null; }
  heroSwiper.keyboard.enable();
  const callback = afterDialogClose;
  afterDialogClose = null;
  callback?.();
});
document.querySelector('#dialog-contact').addEventListener('click', event => {
  event.preventDefault();
  closeProject(() => {
    window.location.hash = 'contact';
    document.querySelector('#contact').scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth' });
  });
});
document.querySelector('#contact-form').addEventListener('submit', event => {
  event.preventDefault();
  if (!event.currentTarget.reportValidity()) return;
  const data = new FormData(event.currentTarget);
  const body = `您好，我想諮詢空間設計。\n\n姓名：${data.get('name')}\n電話：${data.get('phone')}\n電子郵件：${data.get('email')}\n案場地點：${data.get('location') || '尚未填寫'}\n空間類型：${data.get('type')}\n設計坪數：${data.get('area') || '尚未填寫'}\n\n需求說明：\n${data.get('message') || '希望進一步討論。'}`;
  window.location.href = `mailto:Lsdesign16@gmail.com?subject=${encodeURIComponent('空間設計諮詢｜' + data.get('name'))}&body=${encodeURIComponent(body)}`;
  document.querySelector('#form-status').textContent = '已請求開啟郵件程式，請確認內容並寄出。若未開啟，可直接來信 Lsdesign16@gmail.com。';
});
document.querySelector('#year').textContent = new Date().getFullYear();


// Keep native details keyboard behavior; delay closing until its height animation ends.
document.querySelectorAll('.process-list details').forEach((item, index) => {
  const summary = item.querySelector('summary');
  const content = item.querySelector('.process-content');
  let targetOpen = item.open;
  let heightAnimation = null;
  let fadeAnimation = null;
  content.id = `process-content-${index + 1}`;
  summary.setAttribute('aria-controls', content.id);
  summary.setAttribute('aria-expanded', String(targetOpen));
  function finish() {
    item.open = targetOpen;
    heightAnimation?.cancel();
    fadeAnimation?.cancel();
    heightAnimation = null;
    fadeAnimation = null;
    item.style.height = '';
    item.style.overflow = '';
    item.classList.remove('is-closing');
    summary.setAttribute('aria-expanded', String(targetOpen));
  }
  summary.addEventListener('click', event => {
    event.preventDefault();
    targetOpen = !targetOpen;
    summary.setAttribute('aria-expanded', String(targetOpen));
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !item.animate) {
      finish();
      return;
    }
    const fromHeight = item.getBoundingClientRect().height;
    const fromOpacity = item.open ? Number.parseFloat(getComputedStyle(content).opacity) : 0;
    item.style.height = `${fromHeight}px`;
    item.style.overflow = 'hidden';
    heightAnimation?.cancel();
    fadeAnimation?.cancel();
    item.open = true;
    item.classList.toggle('is-closing', !targetOpen);
    const style = getComputedStyle(item);
    const borders = Number.parseFloat(style.borderTopWidth) + Number.parseFloat(style.borderBottomWidth);
    const toHeight = summary.getBoundingClientRect().height + borders
      + (targetOpen ? content.getBoundingClientRect().height : 0);
    const timing = { duration: 300, easing: 'cubic-bezier(.22, .61, .36, 1)' };
    const animation = item.animate({ height: [`${fromHeight}px`, `${toHeight}px`] }, timing);
    heightAnimation = animation;
    fadeAnimation = content.animate({ opacity: [fromOpacity, targetOpen ? 1 : 0] }, timing);
    animation.onfinish = () => { if (heightAnimation === animation) finish(); };
  });
  window.addEventListener('resize', () => { if (heightAnimation) finish(); }, { passive: true });
});


// Shared always-visible scroll indicator; native touch, wheel and keyboard scrolling remain intact.
document.querySelectorAll('[data-scrollbar]').forEach(shell => {
  const area = shell.querySelector('[data-scroll-area]');
  const track = shell.querySelector('.scroll-indicator');
  if (!area || !track) return;
  let frame = null;
  function update() {
    frame = null;
    const overflow = area.scrollHeight - area.clientHeight;
    const scrollable = area.clientHeight > 0 && overflow > 1;
    shell.classList.toggle('is-scrollable', scrollable);
    if (!scrollable) return;
    const trackHeight = track.clientHeight;
    const size = Math.min(trackHeight, Math.max(28, trackHeight * area.clientHeight / area.scrollHeight));
    const progress = Math.min(1, Math.max(0, area.scrollTop / overflow));
    track.style.setProperty('--scroll-thumb-size', `${size}px`);
    track.style.setProperty('--scroll-thumb-offset', `${progress * (trackHeight - size)}px`);
  }
  function schedule() {
    if (frame === null) frame = window.requestAnimationFrame(update);
  }
  area.addEventListener('scroll', schedule, { passive: true });
  area.addEventListener('load', schedule, true);
  window.addEventListener('resize', schedule, { passive: true });
  if (window.ResizeObserver) new ResizeObserver(schedule).observe(area);
  new MutationObserver(schedule).observe(area, { subtree: true, childList: true, characterData: true });
  schedule();
});
