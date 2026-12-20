const works = $('#works'),
  project = $('#project'),
  gallery = $('.gallery'),
  wall = $('.works-wall'),
  chapters = $('.chapters'),
  playSlides = $('#playSlides');
const more = $('#moreWorks'),
  menu = $('#workMenu');
const mediaRoot = '素材/网页图/04-作品/';
const art = (file) => mediaRoot + file + '.webp';
const workNumber = (n) => String(n).padStart(2, '0');

// 索引与详情使用同一个机身结构，图片保持原比例，切图时仅更新屏幕。
function mockup(p, slides) {
  const images = slides.map(({ file, title, width, height }) =>
    `<img src="${art(file)}" width="${width}" height="${height}" alt="${title}" draggable="false" loading="${slides.length === 1 ? 'lazy' : 'eager'}"
      class="${file === p.cover ? 'showing' : ''}">`);
  return `<span class="apparatus ${p.device}${slides.length === 1 && slides[0].width > slides[0].height ? ' wide' : ''}" aria-hidden="true">
    <span class="housing">
      <span class="work-screen">${images.join('')}</span>
      <span class="engraving">LL &nbsp; / &nbsp; ${p.id}</span>
      <i class="vents"></i><i class="indicator"></i>
    </span>
    <span class="foot"></span>
  </span>`;
}
const filters = $('.work-filters');
function selectGroup(key) {
  for (const button of filters.children)
    button.setAttribute('aria-pressed', button.dataset.group === key);
  for (const section of wall.children)
    section.hidden = !!key && section.dataset.group !== key;
}
function addFilter(key, title, count) {
  const button = document.createElement('button');
  button.dataset.group = key;
  button.innerHTML = `${title} <small>${workNumber(count)}</small>`;
  button.onclick = () => selectGroup(key);
  filters.append(button);
}

addFilter('', '全部', projects.length);
let serial = 0;
for (const group of workGroups) {
  addFilter(group.key, group.title, group.items.length);
  const section = document.createElement('section');
  section.dataset.group = group.key;
  section.setAttribute('aria-labelledby', 'group-' + group.key);
  section.innerHTML = `
    <h3 id="group-${group.key}">${group.title} <span>${group.en}</span></h3>
    <div class="work-grid"></div>`;
  wall.append(section);
  const grid = section.querySelector('.work-grid');
  menu.insertAdjacentHTML('beforeend', `<div class="menu-group">${group.title}</div>`);
  for (const p of group.items) {
    p.id = workNumber(++serial);
    const tile = document.createElement('div');
    tile.className = 'work-tile';
    tile.dataset.slug = p.slug;
    grid.append(tile);
    const label = `<span class="work-label"><strong>${p.name}</strong><span>${p.subtitle || p.en}</span><b>${p.id}</b></span>`;
    const cover = p.chapters.find(slide => slide.file === p.cover);
    const mount = `<span class="work-mount">${mockup(p, [cover])}</span>`;
    p.route = 'case/' + p.slug;
    entries[p.route] = [2, p.name];
    tile.insertAdjacentHTML('beforeend', `
      <a href="#${p.route}" aria-label="${p.id} ${p.name}">
        ${label}${mount}
      </a>`);
    const showcase = p.links?.find(link => link[2] === 'showcase');
    if (showcase) tile.append(productLink(showcase, p.name));
    menu.insertAdjacentHTML('beforeend', `<a href="#${p.route}">${p.id}　${p.name}</a>`);
  }
}
selectGroup('');
for (const mode of ['textMode', 'mono']) {
  $('#' + mode).onclick = (e) => e.currentTarget.setAttribute('aria-pressed', wall.classList.toggle(mode));
}

function setMenu(open) {
  menu.hidden = !open;
  more.setAttribute('aria-expanded', open);
}
more.onclick = () => setMenu(menu.hidden);
document.addEventListener('click', (e) => {
  if (!more.contains(e.target)) setMenu(false);
});
$('header nav').addEventListener('focusout', (e) => {
  if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false);
});
function isStandalone(key) {
  return ['about', 'experience', 'contact', 'works', 'skills', 'photo'].includes(key) || projects.some((p) => p.route === key);
}

const workTitle = $('#works text');
workTitle.innerHTML = Array.from(workTitle.textContent, letter =>
  `<tspan>${letter}</tspan>`).join('');

let workScroll = 0, currentWork, currentSlide, slideTimer, previewFilm;
const clip = $('#projectClip'), clipKey = $('.machine-run'), clipCaption = $('.project-caption'),
  fullImage = $('#fullImage');

// 短片在当前样机内点播，结束或退出后恢复刚才的画面。
function setPreview(open) {
  if (!previewFilm || open === !clip.hidden) return;
  clip.hidden = !open;
  gallery.inert = open;
  const trigger = $('.project-preview');
  const label = open ? '返回图集' : '播放短片';
  trigger.innerHTML = `${label} <span>${previewFilm.duration}</span>`;
  trigger.setAttribute('aria-expanded', open);
  clipKey.title = clipKey.ariaLabel = label;
  fullImage.textContent = fullImage.title = open ? '放大短片' : '查看原图';
  updateCaption();
  if (!open) {
    if (document.fullscreenElement === clip) document.exitFullscreen();
    clip.pause();
    clip.removeAttribute('src');
    clip.load();
    return;
  }
  stopSlideTimer();
  clip.setAttribute('aria-label', previewFilm.title);
  clip.muted = !previewFilm.sound;
  const useWebm = previewFilm.webm && clip.canPlayType('video/webm; codecs="vp9, opus"');
  clip.src = mediaRoot + (useWebm ? previewFilm.webm : previewFilm.file);
  clip.scrollIntoView({ block: 'nearest' });
  clip.play().catch(() => { /* 可通过原生控件手动播放。 */ });
}
function updateCaption() {
  if (clipCaption.hidden) return;
  const slides = currentWork.chapters;
  clipCaption.innerHTML = clip.hidden
    ? `<span>${workNumber(currentSlide + 1)} / ${workNumber(slides.length)}</span> ${slides[currentSlide].title}`
    : `<span>${previewFilm.duration}</span> ${previewFilm.title}`;
}
clip.onended = () => setPreview(false);
clip.onerror = () => {
  if (clip.hidden || !previewFilm) return;
  if (previewFilm.webm && clip.src.endsWith(previewFilm.webm)) {
    clip.src = mediaRoot + previewFilm.file;
    clip.play().catch(() => { /* 可通过原生控件手动播放。 */ });
    return;
  }
  watchFilm(previewFilm);
};
function togglePreview() {
  setPreview(clip.hidden);
}
clipKey.onclick = togglePreview;
$('.machine-prev').onclick = () => advanceSlide(-1);
$('.machine-next').onclick = () => advanceSlide(1);
function clearWorkMotion() {
  document.querySelectorAll('.moving-work').forEach(el => el.classList.remove('moving-work'));
}
function pauseSlides() {
  setPreview(false);
  stopSlideTimer();
}
function stopSlideTimer() {
  clearInterval(slideTimer);
  slideTimer = null;
  playSlides.setAttribute('aria-pressed', 'false');
  playSlides.textContent = '播放图集';
  playSlides.title = playSlides.textContent;
}
function showSlide(index) {
  const count = currentWork.chapters.length;
  currentSlide = (index + count) % count;
  const slide = currentWork.chapters[currentSlide];
  updateCaption();
  gallery.firstElementChild.classList.toggle('wide', slide.width > slide.height);
  gallery.setAttribute('aria-label', slide.title + ' · 下一张作品图');
  gallery.querySelectorAll('img').forEach((img, i) => {
    img.classList.toggle('showing', i === currentSlide);
    const btn = chapters.children[i];
    if (i === currentSlide) btn.setAttribute('aria-current', 'true');
    else btn.removeAttribute('aria-current');
  });
}
function advanceSlide(delta) {
  pauseSlides();
  showSlide(currentSlide + delta);
}
// 影片只在主动点播时载入，避免打开索引时下载整个展示包。
function watchFilm(film) {
  pauseSlides();
  lookThrough([film], 0, '关闭', () => {
    const video = document.createElement('video');
    video.controls = video.playsInline = true;
    video.setAttribute('aria-label', film.title);
    video.src = mediaRoot + film.file;
    if (film.captions && location.protocol !== 'file:') {
      const track = document.createElement('track');
      track.kind = 'captions';
      track.label = '中文';
      track.srclang = 'zh';
      track.default = !!film.showCaptions;
      track.src = mediaRoot + film.captions;
      video.append(track);
      // WebKit 有时会忽略动态插入字幕的 default 标记。只在初始化时启用，仍可手动关闭。
      if (film.showCaptions) video.addEventListener('loadedmetadata', () => {
        track.track.mode = 'showing';
      }, { once: true });
    }
    const fallback = document.createElement('a');
    fallback.href = video.src;
    fallback.textContent = '打开影片';
    fallback.hidden = true;
    video.onerror = () => { fallback.hidden = false; };
    inspect.append(video, fallback);
    video.play().catch(() => { /* 浏览器可能要求通过原生控件启动播放。 */ });
  });
}
function productLink([title, url, style], name) {
  const link = document.createElement('a');
  link.textContent = title;
  link.href = url;
  if (style) link.className = style;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.setAttribute('aria-label', name + ' · ' + title + '（新标签页）');
  return link;
}
function renderExtras(p) {
  const films = $('.project-films');
  const links = $('.project-links');
  const resources = $('.project-resources');
  films.replaceChildren();
  links.replaceChildren();
  resources.replaceChildren();
  for (const item of p.links || []) {
    const slot = previewFilm && item[2] !== 'showcase' ? resources : links;
    slot.append(productLink(item, p.name));
  }
  for (const film of p.films || []) {
    const button = document.createElement('button');
    button.innerHTML = `${film.inline ? '播放短片' : film.title} <span>${film.duration}</span>`;
    if (film.inline) {
      button.className = 'project-preview';
      button.setAttribute('aria-controls', clip.id);
      button.setAttribute('aria-expanded', 'false');
      button.onclick = togglePreview;
      links.append(button);
      continue;
    }
    button.onclick = () => watchFilm(film);
    films.append(button);
  }
}
function renderProject(p) {
  currentWork = p;
  previewFilm = p.films?.find(film => film.inline);
  if (previewFilm) fullImage.title = fullImage.textContent;
  else fullImage.removeAttribute('title');
  playSlides.title = playSlides.textContent;
  project.dataset.device = p.device;
  project.classList.toggle('product-view', !!previewFilm);
  $('.machine-keys').hidden = !previewFilm || !['p2m-viewer', 'pulse', 'broadcast', 'dividend'].includes(p.device);
  clipCaption.hidden = !previewFilm;
  // 带机内短片的项目将控件放在样机下方，其他项目仍用侧栏。
  $(previewFilm ? '.project-stage' : '.project-notes').append($('.project-controls'));
  $(previewFilm ? '.project-paging' : '.project-actions').prepend(playSlides);
  renderExtras(p);
  $('.project-id').textContent = 'LEOLEE  /  FILE ' + p.id;
  $('#project h2').textContent = p.name;
  $('.project-type').textContent = previewFilm ? p.category : p.category + '　/　' + p.en;
  $('.project-notes p').textContent = p.note;
  gallery.innerHTML = mockup(p, p.chapters);
  chapters.replaceChildren();
  p.chapters.forEach(({title}, i) => {
    const btn = document.createElement('button');
    btn.innerHTML = `<span>${workNumber(i + 1)}</span>${title}`;
    if (previewFilm) btn.title = title;
    btn.onclick = () => { pauseSlides(); showSlide(i); };
    chapters.append(btn);
  });
  showSlide(p.chapters.findIndex(slide => slide.file === p.cover));
}
playSlides.onclick = () => {
  if (slideTimer) return pauseSlides();
  setPreview(false);
  playSlides.setAttribute('aria-pressed', 'true');
  playSlides.title = playSlides.textContent = '暂停播放';
  showSlide(currentSlide + 1);
  slideTimer = setInterval(() => showSlide(currentSlide + 1), currentWork.slideInterval ?? 3600);
};
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseSlides(); });
let swipeStart, swiped;
gallery.onclick = e => {
  if (!swiped || !e.detail) advanceSlide(1);
};
gallery.onpointerdown = e => {
  if (!e.isPrimary) return;
  swiped = false;
  swipeStart = e.clientX;
  gallery.setPointerCapture(e.pointerId);
};
gallery.onpointercancel = () => { swipeStart = null; };
gallery.onpointerup = e => {
  if (!e.isPrimary || swipeStart == null) return;
  const dx = e.clientX - swipeStart;
  swipeStart = null;
  if (Math.abs(dx) < 42) return;
  swiped = true;
  advanceSlide(dx < 0 ? 1 : -1);
};
fullImage.onclick = () => {
  if (!clip.hidden) {
    if (clip.requestFullscreen) clip.requestFullscreen().catch(() => watchFilm(previewFilm));
    else if (clip.webkitEnterFullscreen) clip.webkitEnterFullscreen();
    else watchFilm(previewFilm);
    return;
  }
  pauseSlides();
  lookThrough(currentWork.chapters, currentSlide, '关闭', ({ title, file }, index) => {
    showSlide(index);
    drawZoomPhoto(art(file), title);
  });
};
