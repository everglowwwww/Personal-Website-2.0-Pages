let view;
function transition(old, current) {
  // 同一视图内的翻书与弹窗各自处理，避免整本档案重复淡入。
  if (old === current) return;
  cancelAnimationFrame(typing);
  for (const el of [
    press,
    machine,
    stage,
    profile,
    internshipFile,
    collections.photo.root,
    collections.skills.root,
    receipt,
    works,
    project,
    card,
    $('.identity-note'),
    $('.cv'),
    $('header'),
    $('.pager'),
  ]) {
    el.getAnimations().forEach((a) => a.cancel());
  }
  const motion = !reduced.matches && !!stage.animate;
  press.inert = current !== 'intro';
  if (current === 'intro') {
    press.hidden = false;
    startIntro(!old);
    return;
  }
  const leavingIntro = old === 'intro' && motion;
  press.hidden = !leavingIntro;
  if (!motion) return;
  if (leavingIntro) {
    machine.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' });
    const exit = press.animate([{ opacity: 1 }, { opacity: 0 }], {
      delay: 160,
      duration: 570,
      easing: 'ease-in-out',
    });
    exit.onfinish = () => {
      if (view !== 'intro') press.hidden = true;
    };
  }
  function enterPage(el, y, delay = 0) {
    el.animate(
      [
        { opacity: 0, translate: '0 ' + y + 'px' },
        { opacity: 1, translate: '0 0' },
      ],
      {
        duration: leavingIntro ? 720 : 450,
        delay: (leavingIntro ? 160 : 0) + delay,
        fill: 'backwards',
        easing: 'cubic-bezier(.22,.65,.25,1)',
      },
    );
  }
  // Back 在桌面以 main 为定位基准。即便 translate 为 0 也会改变绝对定位的参照。
  if (!old || leavingIntro)
    $('header').animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: leavingIntro ? 720 : 450,
      delay: leavingIntro ? 160 : 0,
      fill: 'backwards',
      easing: 'ease-out',
    });
  if (current === 'book') {
    enterPage(stage, leavingIntro ? 16 : 0);
    enterPage($('.pager'), 8, 70);
  } else if (collectionFor(current)) {
    const {root, list, buttons} = collectionFor(current);
    root.style.transformOrigin = '';
    enterPage(root, 24);
    enterPage(list, 48, 60);
    enterPage(buttons, 18, 100);
  } else if (current === 'experience') {
    internshipFile.style.transformOrigin = '';
    internshipFile.animate(
      [
        { opacity: 0, transform: 'translate(-2%, 68px) rotate(-3deg) scale(.95)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 550, easing: 'cubic-bezier(.18,.75,.23,1)' },
    );
  } else if (current === 'about') {
    enterPage(card, 20);
    enterPage($('.identity-note'), 12, 80);
    enterPage($('.cv'), 10, 145);
  } else if (current === 'contact') enterPage(receipt, -12);
  else if (current === 'works') {
    if (!old?.startsWith('case/')) {
      enterPage(works, 12);
      [...workTitle.children].forEach((letter, i) => letter.animate(
        [{opacity:0}, {opacity:1}], {duration:230, delay:i * 48, fill:'backwards'},
      ));
    }
  } else enterPage($('.project-notes'), 12);
}
// 支持快照过渡的浏览器保留短暂的出场画面。翻书、出纸和对话框各用自己的时间线。
let swap, filing;
function render(animate = true) {
  const key = location.hash.slice(1);
  const standalone = isStandalone(key);
  // 先把纸页收回，再显示档案本。连续导航可中断归档，始终以最新路由为准。
  if (filing) {
    filing.onfinish = null;
    filing.cancel();
    filing = null;
  }
  if (swap) {
    clearWorkMotion();
    // 在快照生成前打断时，浏览器会拒绝 ready。
    swap.ready.catch((error) => {
      if (error.name !== 'AbortError') throw error;
    });
    swap.skipTransition();
    swap = null;
  }
  const sheet = view === 'experience' ? internshipFile : collectionFor(view)?.root;
  if (sheet && key !== view && animate && !reduced.matches && sheet.animate) {
    sheet.style.transformOrigin = '50% ' + (innerHeight / 2 - sheet.getBoundingClientRect().top) + 'px';
    // 单个终点帧让快速返回时的起点沿用当前入场进度。
    filing = sheet.animate(
      [{ opacity: 0, transform: 'translate(-3%, 56px) rotate(-3deg) scale(.94)' }],
      { duration: 255, easing: 'ease-in', fill: 'forwards' },
    );
    filing.onfinish = () => {
      filing.cancel();
      filing = null;
      drawView(false);
    };
    return;
  }
  if (
    animate &&
    !dialog?.open &&
    view !== 'intro' &&
    key !== view &&
    standalone &&
    !reduced.matches &&
    document.startViewTransition
  ) {
    // 只让当前项目的机身跟随页面移动，其他项目随根页面淡出。
    const route = view === 'works' ? key : key === 'works' ? view : null;
    const moving = projects.find(p => p.route === route);
    if (moving && !wall.classList.contains('textMode')) {
      wall.querySelector('a[href="#' + route + '"]').classList.add('moving-work');
      gallery.classList.add('moving-work');
    }
    const change = document.startViewTransition(() => {
      if (swap === change) drawView(false);
    });
    swap = change;
    change.finished.finally(() => {
      if (swap === change) {
        clearWorkMotion();
        swap = null;
      }
    });
  } else drawView(animate);
}
function drawView(animate) {
  const key = location.hash.slice(1);
  const entry = Object.hasOwn(entries, key) ? entries[key] : null;
  const target = entry ? (history.state?.originPage ?? entry[0] + 1) : Math.max(0, pages.indexOf(key));
  const old = view;
  const standalone = isStandalone(key);
  const popup = entry && !standalone ? $('#detail') : null;
  view = standalone
    ? key
    : popup
      ? history.state?.originView || 'book'
      : target === 0
        ? 'intro'
        : 'book';
  if (dialog?.open && dialog !== popup) dialog.close();
  dialog = popup;
  if (view !== old) {
    if (old === 'works') workScroll = scrollY;
    if (old?.startsWith('case/')) pauseSlides();
    endDrag();
    window.scrollTo(0, 0);
    expandCard(false);
  }
  const group = collectionFor(view);
  const bar = $('header');
  const slot = view === 'works' ? $('.work-signature') : group?.root.querySelector('.collection-bar') || bar;
  if (historyBack.parentElement !== slot) slot.prepend(historyBack);
  historyBack.hidden = view === 'intro';
  bar.hidden = historyBack.hidden || slot !== bar;
  document.body.classList.toggle('collection-view', !!group);
  for (const item of Object.values(collections)) item.root.hidden = item !== group;
  if (viewer.open) viewer.close();
  setMenu(false);
  const selected = projects.find((p) => p.route === view);
  works.hidden = view !== 'works';
  project.hidden = !selected;
  const inWorks = !!selected || view === 'works';
  document.body.classList.toggle('works-view', inWorks);
  // Works 自行恢复筛选后的阅读位置，避免浏览器在 popstate 后再次跳到 #works。
  history.scrollRestoration = inWorks || group ? 'manual' : 'auto';
  if (selected && old !== view) renderProject(selected);
  receipt.hidden = view !== 'contact';
  profile.hidden = view !== 'about';
  internshipFile.hidden = recordIndex.hidden = view !== 'experience';
  document.body.classList.toggle('experience-view', view === 'experience');
  if (view === 'experience') {
    closeEnvelope();
    updateRecords();
  }
  stage.hidden = $('.pager').hidden = view !== 'book';
  document.body.classList.toggle('about-view', view === 'about');
  document.body.classList.toggle('contact-view', view === 'contact');
  const titles = { photo:'Off Duty · 工作之外', skills:'Skills · 技能标签', contact: 'Contact', about: 'About', works: 'Works', experience: 'Experience · 实习经历' };
  document.title = 'Leolee · ' + (selected?.name || titles[view] || '个人档案');
  for (const a of document.querySelectorAll('header nav a')) {
    if (a.hash === '#' + key || (selected && a.hash === '#works'))
      a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  historyBack.title = view === 'book' ? '返回打印机' : group || view === 'experience' ? '返回档案本' : '返回上一步';
  historyBack.setAttribute('aria-label', 'Back · ' + historyBack.title);
  showPage(target, animate && old === 'book' && view === 'book');
  if (view === 'works' && old?.startsWith('case/')) {
    const tile = wall.querySelector('a[href="#' + old + '"]');
    if (tile.closest('section').hidden) selectGroup('');
    window.scrollTo(0, workScroll);
    tile.focus({preventScroll:true});
  } else if (selected && old === 'works') historyBack.focus({preventScroll:true});
  if (group && old !== view) {
    openCollection(group);
    if (old) historyBack.focus({preventScroll:true});
  } else if (view === 'book' && collectionFor(old)) {
    collectionFor(old).trigger.focus({preventScroll:true});
  }
  transition(old, view);
  if (!animate && old === 'book' && view === 'book' && !reduced.matches && stage.animate)
    stage.animate([{ opacity: 0.35 }, { opacity: 1 }], 300);
  if (view === 'contact' && old !== view) showPrinter();
  if (!popup) return;
  const [file, title, name, note] = entry;
  $('#serial').textContent = 'FILE 0' + file + ' / LEOLEE';
  $('#title').textContent = title;
  $('#chinese').textContent = name;
  $('#placeholder').textContent = note;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  const destination = view === 'contact' ? '联系页' : view === 'about' ? '个人介绍' : destinations[page];
  $('#return').textContent = '← 返回' + destination;
  $('#close').setAttribute('aria-label', '关闭并返回' + destination);
}
function navigate(key, animate = true) {
  if (
    (running.length && !['intro', 'cover'].includes(key) && !isStandalone(key)) ||
    location.hash === '#' + key ||
    dialog?.open
  )
    return;
  const state = Object.hasOwn(entries, key) ? { originPage: page, originView: view } : {};
  history.pushState(state, '', '#' + key);
  render(animate);
}
function closeEntry() {
  if (filing) return;
  if (history.state?.originPage != null) return history.back();
  history.replaceState({}, '', view.startsWith('case/') ? '#works' : '#' + pages[page]);
  render();
}
document.querySelector('main').addEventListener('click', (e) => {
  const link = e.target.closest('a[href^="#"]');
  if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  navigate(link.hash.slice(1), !link.matches('.brand'));
});
function turn(dir) {
  if (
    (view === 'book' || view === 'intro') &&
    !running.length &&
    !drag &&
    !dialog?.open &&
    pages[page + dir]
  )
    navigate(pages[page + dir]);
}
prev.onclick = () => turn(-1);
next.onclick = () => turn(1);
toggle.onclick = () => navigate(toggleTargets[page]);
// 档案本的 Back 返回打印机，联系单的 Back 返回来源。浏览器后退保留历史语义，详情关闭回到打开它的页面。
const enteringSheet = () => swap && (location.hash === '#experience' || collectionFor(location.hash.slice(1)));
historyBack.onclick = () => (view === 'book' && !enteringSheet() ? navigate('intro') : closeEntry());
enter.onclick = cover.onclick = () => turn(1);
back.onclick = () => turn(-1);

$('#close').onclick = $('#return').onclick = closeEntry;
document.querySelectorAll('#detail').forEach((el) => {
  el.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeEntry();
  });
  el.addEventListener('click', (e) => {
    if (e.target !== el) return;
    const r = el.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      closeEntry();
  });
});
window.addEventListener('popstate', () => render());
window.addEventListener('keydown', (e) => {
  if (e.altKey || e.metaKey || e.ctrlKey || e.repeat || e.target.matches('select')) return;
  if (viewer.open) return;
  if (e.key === 'Escape' && !clip.hidden) {
    setPreview(false);
    return;
  }
  if (e.key === 'Escape' && !menu.hidden) {
    setMenu(false);
    more.focus();
    return;
  }
  if (e.key === 'Escape' && (isStandalone(view) || enteringSheet()) && !dialog?.open) closeEntry();
  const group = collectionFor(view);
  if (group && ['Home', 'End'].includes(e.key)) {
    e.preventDefault();
    window.scrollTo({top:e.key === 'Home' ? 0 : document.documentElement.scrollHeight, behavior:'instant'});
    return;
  }
  if (group && ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
    e.preventDefault();
    seekItem(group, group.index + (['ArrowRight', 'ArrowDown'].includes(e.key) ? 1 : -1));
    return;
  }
  if (e.target === clip) return;
  if (!project.hidden && menu.hidden && ['ArrowRight','ArrowLeft'].includes(e.key)) {
    e.preventDefault();
    advanceSlide(e.key === 'ArrowRight' ? 1 : -1);
    return;
  }
  if (e.key === 'ArrowRight') turn(1);
  if (e.key === 'ArrowLeft') turn(-1);
});
render(false);
