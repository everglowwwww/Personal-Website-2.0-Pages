// 两个栏目共用原生页面滚动。索引只定位到内容，触控板、滚轮和触屏保留系统惯性。
const collections = {
  photo: { root: $('#offDuty'), list: $('.prints'), buttons: $('.negatives'), trigger: $('.film') },
  skills: { root: $('#skillDeck'), list: $('.liner-notes'), buttons: $('.track-selector'), trigger: $('.cassette') },
};
const collectionFor = key => Object.hasOwn(collections, key) ? collections[key] : null;
const framePath = (id, thumb = false) => '素材/网页图/06-工作之外/' + (thumb ? 'thumbs/' : '') + id + '.webp';

function buildRoll({list, buttons}) {
  buttons.style.setProperty('--frames', photoRoll.length);
  photoRoll.forEach(([file, theme, title, caption, width, height], i) => {
    list.insertAdjacentHTML('beforeend', `
      <div class="print-holder">
        <div class="mobile-frame"><span class="frame-count">${workNumber(i+1)} / ${workNumber(photoRoll.length)}　${theme}</span><h3>${title}</h3></div>
        <button class="photo-print" aria-label="放大查看 · ${title}">
          <img src="${framePath(file)}" style="--native:${width}px;--ratio:${width / height}" loading="${i ? 'lazy' : 'eager'}" alt="${caption}">
        </button>
        <p class="mobile-frame">${caption}</p>
      </div>`);
    list.lastElementChild.querySelector('button').onclick = () => {
      lookThrough(photoRoll, i, '关闭', ([id, , name], index) => {
        drawZoomPhoto(framePath(id), name);
        seekItem(collections.photo, index, false);
      });
    };
    buttons.insertAdjacentHTML('beforeend', `
      <button aria-label="${workNumber(i + 1)} · ${theme} · ${title}">
        <img src="${framePath(file, true)}" alt="">
      </button>`);
  });
}

function buildDeck({list, buttons}) {
  // 单独命名 SVG 内的渐变和零件，以免引用隐藏档案本里的图形。
  $('.tape-art').innerHTML = $('.cassette svg').outerHTML
    .replaceAll('id="', 'id="deck-').replaceAll('url(#', 'url(#deck-').replaceAll('href="#', 'href="#deck-');
  skillTracks.forEach(([name, english, headline, copy, tags], i) => {
    const number = workNumber(i + 1);
    buttons.insertAdjacentHTML('beforeend', `<button aria-label="${number} · ${name}">${number}<span>${name}</span></button>`);
    list.insertAdjacentHTML('beforeend', `
      <article class="track-note">
        <div class="track-id"><span>TRACK &nbsp; ${number}</span>${english}</div>
        <h3>${name}</h3>
        <h4>${headline}</h4>
        <p>${copy}</p>
        <ul>${tags.map(tag => `<li>${tag}</li>`).join('')}</ul>
      </article>`);
  });
}

function openCollection(group) {
  if (!group.list.childElementCount) {
    if (group === collections.photo) buildRoll(group);
    else buildDeck(group);
    [...group.buttons.children].forEach((button, i) => {
      button.onclick = () => seekItem(group, i);
    });
  }
  group.index = -1;
  updateCollection();
}

// 页首/末留出半屏，定位始终以阅读区的中线为准。移动端给固定控件留出位置。
function readingCenter(group) {
  const area = group.root.querySelector('.collection-bar').offsetHeight;
  const stacked = matchMedia('(max-width:760px), (max-height:420px)').matches;
  const tape = group === collections.skills && stacked ? $('.tape-player').offsetHeight : 0;
  const strip = group === collections.photo && stacked ? group.buttons.offsetHeight : 0;
  return (innerHeight + area + tape - strip) / 2;
}
function seekItem(group, index, smooth = true) {
  const target = group.list.children[index];
  if (!target) return;
  const {top, height} = target.getBoundingClientRect();
  window.scrollBy({top:top + height / 2 - readingCenter(group), behavior:smooth && !reduced.matches ? 'smooth' : 'instant'});
}
function highlightItem(group, index) {
  if (group.index === index) return;
  group.buttons.children[group.index]?.removeAttribute('aria-current');
  const button = group.buttons.children[index];
  button.setAttribute('aria-current', 'true');
  group.index = index;
  const number = workNumber(index + 1);
  if (group === collections.photo) {
    const [, theme, title, caption] = photoRoll[index];
    $('.roll-caption .frame-count').textContent = number + ' / ' + workNumber(photoRoll.length) + '　' + theme;
    $('.roll-caption h3').textContent = title;
    $('.roll-caption p').textContent = caption;
    const strip = group.buttons;
    strip.scrollLeft = button.offsetLeft - (strip.clientWidth - button.offsetWidth) / 2;
  } else {
    $('.tape-art text:last-of-type').textContent = 'TRACK / ' + number;
  }
}
let collectionTick;
function updateCollection() {
  collectionTick = null;
  const group = collectionFor(view);
  if (!group || !group.list.childElementCount) return;
  const center = readingCenter(group);
  const items = [...group.list.children];
  const distances = items.map(el => {
    const rect = el.getBoundingClientRect();
    return rect.top + rect.height / 2 - center;
  });
  const nearest = distances.reduce((best,d,i) => Math.abs(d) < Math.abs(distances[best]) ? i : best, 0);
  highlightItem(group, nearest);
  items.forEach((item, i) => {
    const distance = reduced.matches ? 0 : Math.min(1, Math.abs(distances[i]) / innerHeight * 1.6);
    item.style.setProperty('--away', distance.toFixed(3));
  });
  if (group === collections.skills) {
    for (const reel of group.root.querySelectorAll('use[href="#deck-reel"]'))
      reel.setAttribute('transform', `rotate(${reduced.matches ? 0 : scrollY * .38} ${reel.getAttribute('x')} 148)`);
  }
}
function queueCollectionUpdate() {
  if (collectionFor(view) && !collectionTick) collectionTick = requestAnimationFrame(updateCollection);
}
window.addEventListener('scroll', queueCollectionUpdate, {passive:true});
window.addEventListener('resize', queueCollectionUpdate);
reduced.addEventListener('change', queueCollectionUpdate);
