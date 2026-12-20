// 固定底板和扣环始终使用底板坐标。翻页只转动纸面或外壳，内页上的物件跟随所属纸面转动。
const rings = [...book.querySelectorAll('.ring')];
const toggle = $('#toggle'),
  historyBack = $('#historyBack');
const controls = [prev, next, toggle];
// 快捷入口与页内物件打开同一详情，关闭后按打开位置返回。直接访问详情时回到对应栏目。
const destinations = ['首页', '封面', '档案本', '档案本', '封底'];
const toggleTargets = [null, 'archive', 'cover', 'back', 'cover'];
function updateTools(n) {
  prev.hidden = n !== 3 && n !== 4;
  next.hidden = n !== 2;
  toggle.hidden = n === 0;
  toggle.textContent = ['', 'Open', 'Close', 'Close', 'Front cover'][n];
  toggle.setAttribute('aria-label', ['', '打开档案', '合上封面', '合上封底', '回到封面'][n]);
  $('#count').textContent = captions[n];
}
function showPage(number, animate) {
  if (page === number && !running.length) return;
  endDrag();
  closeEnvelope();
  const old = page,
    forward = number > old;
  const interrupted = running.length > 0;
  running.forEach((a) => a.cancel());
  running = [];
  page = number;
  const entry = page === 0;
  restoreLayout();
  book.hidden = entry;
  function layout(n) {
    binding.classList.remove('turning');
    rear.classList.remove('turning');
    cover.hidden = n !== 1;
    back.hidden = n !== 4;
    front.hidden = binding.hidden = n !== 2;
    rear.hidden = reverse.hidden = n !== 3;
    plate.hidden = n !== 2 && n !== 3;
    rings.forEach((r) => (r.hidden = plate.hidden));
    book.style.transform = mobile.matches
      ? ''
      : n === 1
        ? 'translateX(-25%)'
        : n === 4
          ? 'translateX(25%)'
          : '';
  }
  function settle() {
    layout(page);
    book.classList.remove('busy');
    book.inert = false;
    running.forEach((a) => a.cancel());
    running = [];
    for (const button of controls) button.disabled = false;
    updateTools(page);
  }
  if (entry) return settle();
  if (!animate || reduced.matches || !book.animate || interrupted) return settle();
  book.classList.add('busy');
  book.inert = true;
  for (const button of controls) button.disabled = true;
  const ease = 'cubic-bezier(.43,.05,.25,1)';
  const play = (el, frames, duration, delay = 0, easing = ease) => {
    running.push(el.animate(frames, { duration, delay, fill: 'both', easing }));
  };
  const revealing = mobile.matches || !old || Math.abs(page - old) !== 1;
  if (revealing) {
    layout(page);
    play(
      book,
      [
        { opacity: 0, translate: forward ? '2.2%' : '-2.2%' },
        { opacity: 1, translate: '0%' },
      ],
      330,
    );
  } else {
    const first = old === 1 || page === 1;
    const jacket = first || old === 4 || page === 4;
    const duration = jacket ? 860 : 770;
    const opening = page === 2 || page === 3;
    let from, to;
    if (jacket) {
      const outer = first ? cover : back;
      const inner = first ? binding : rear;
      layout(first ? 2 : 3);
      outer.hidden = false;
      inner.classList.add('turning');
      [from, to] = opening ? [outer, inner] : [inner, outer];
      const poses = [
        { transform: 'translateX(' + (first ? -25 : 25) + '%)' },
        { transform: 'translateX(0)' },
      ];
      play(book, opening ? poses : poses.reverse(), duration);
      // 书脊是固定底板的窄条。转动的内封止于窄条外沿，不含第二套铆钉。
      const cut = (x) => ({
        clipPath: first ? 'inset(-12% -12% -12% ' + x + '%)' : 'inset(-12% ' + x + '% -12% -12%)',
      });
      const open = cut(first ? 47.96 : 46.66),
        closed = cut(50);
      // 外壳的转轴随露出的书脊向外让位，避免合起时仍露出半枚铆钉。
      const hinge = { translate: first ? '-4.18%' : '6.78%' };
      const shut = { translate: '0%' };
      play(
        outer,
        opening ? [shut, { ...hinge, offset: 0.5 }, hinge] : [hinge, { ...hinge, offset: 0.5 }, shut],
        duration,
      );
      play(
        plate,
        opening ? [closed, { ...open, offset: 0.5 }, open] : [open, { ...open, offset: 0.5 }, closed],
        duration,
      );
      const revealRing = [
        { opacity: 0 },
        { opacity: 0, offset: 0.43 },
        { opacity: 1, offset: 0.53 },
        { opacity: 1 },
      ];
      for (const ring of rings)
        play(
          ring,
          opening
            ? revealRing
            : [
                { opacity: 1 },
                { opacity: 1, offset: 0.47 },
                { opacity: 0, offset: 0.57 },
                { opacity: 0 },
              ],
          duration,
        );
    } else {
      layout(2);
      reverse.hidden = rear.hidden = false;
      [from, to] = forward ? [front, reverse] : [reverse, front];
    }
    const angle = forward ? -90 : 90;
    const flat = { transform: 'rotateY(0deg)', opacity: 1 };
    const edge = (deg) => ({ transform: 'rotateY(' + deg + 'deg)' });
    play(
      from,
      [
        flat,
        { ...edge(angle), offset: 0.5, opacity: 1 },
        { ...edge(angle), offset: 0.5001, opacity: 0 },
        { ...edge(angle), opacity: 0 },
      ],
      duration,
    );
    play(
      to,
      [
        { ...edge(-angle), opacity: 0 },
        { ...edge(-angle), opacity: 0, offset: 0.4999 },
        { ...edge(-angle), opacity: 1, offset: 0.5 },
        flat,
      ],
      duration,
    );
    // 左内封和档案袋始终在纸背下，由纸边连续遮挡与揭开。右侧物件保留原有出场节奏。
    const reveal = (el, start, end) =>
      play(
        el,
        [{ opacity: 0 }, { opacity: 0, offset: start }, { opacity: 1, offset: end }, { opacity: 1 }],
        duration,
      );
    if (!jacket) {
      if (forward) reveal(rear, 0.5, 0.72);
      // 纸张抬起时沿扣环向中缝滑动，经过金属条后落回另一面。
      // 环尖先收回至纸边，完全藏到纸后再切换层级，反向翻阅严格倒放。
      const glide = [
        { translate: '0%', offset: 0 },
        { translate: '-2.2%', offset: 0.32 },
        { translate: '0%', offset: 0.5 },
        { translate: '2.2%', offset: 0.68 },
        { translate: '0%', offset: 1 },
      ];
      const alongTurn = (frames) =>
        forward ? frames : [...frames].reverse().map((f) => ({ ...f, offset: 1 - f.offset }));
      for (const face of [front, reverse]) play(face, alongTurn(glide), duration);
      const ringPath = [
        { offset: 0, clipPath: 'inset(0 0% 0 0)', zIndex: 7 },
        { offset: 0.12, clipPath: 'inset(0 73% 0 0)', zIndex: 7 },
        { offset: 0.121, clipPath: 'inset(0 73% 0 0)', zIndex: 3 },
        { offset: 0.42, clipPath: 'inset(0 0% 0 0)', zIndex: 3 },
        { offset: 1, clipPath: 'inset(0 0% 0 0)', zIndex: 3 },
      ];
      for (const ring of rings) play(ring, alongTurn(ringPath), duration);
    }
    // 仅对跨中缝摆放的物件做淡出与恢复，避免它们从纸背穿过。
    for (const item of pieces.filter((el) => el.classList.contains('over-spine'))) {
      if (onSpread(item) === old) play(item, [{ opacity: 1 }, { opacity: 0 }], 100);
      if (onSpread(item) === page) reveal(item, 0.76, 0.96);
    }
  }
  const batch = running;
  Promise.allSettled(batch.map((a) => a.finished)).then(() => {
    if (batch === running) settle();
  });
}
mobile.onchange = () => {
  const n = page;
  page = undefined;
  showPage(n, false);
};

// 位移以书的宽高为单位，保留在本次预览中。窄屏与双页的摆放分别记录。
const movable = 'a, .postage, .checkmark';
const pieces = [...book.querySelectorAll(movable)],
  envelope = $('.fold');
// 隐藏的内页也提前解码，不等到第一次翻页才请求绘制。
document.fonts.load('900 32px Archive').catch(() => {});
book.querySelectorAll('img').forEach((img) => img.decode?.().catch(() => {}));
const layouts = [new Map(), new Map()];
const places = () => layouts[Number(mobile.matches)];
const onSpread = (item) => (item.closest('.front,.binding') ? 2 : 3);
let drag,
  skipClick,
  depth = 10;
function drawPosition(item, pos) {
  item.style.setProperty('--dx', (pos?.x || 0) + 'cqw');
  item.style.setProperty('--dy', (pos?.y || 0) + 'cqw');
  item.style.zIndex = pos?.z || '';
  item.classList.toggle('over-spine', !!pos?.across);
}
function restoreLayout() {
  // 两个容器共用整本坐标。只在换页或切换屏宽时更换挂载位置，避免拖动中丢失指针。
  const surface = mobile.matches || places().get(envelope)?.onPaper ? front : binding;
  if (surface !== envelope.parentElement) surface.append(envelope);
  pieces.forEach((item) => drawPosition(item, places().get(item)));
}
function endDrag() {
  if (!drag) return;
  const { item, id, active } = drag;
  drag = null;
  item.classList.remove('held');
  if (item.hasPointerCapture(id)) item.releasePointerCapture(id);
  if (active) skipClick = item;
}
book.addEventListener('pointerdown', (e) => {
  skipClick = null;
  const item = e.target.closest(movable);
  if (!item || !e.isPrimary || e.button !== 0 || book.inert || drag || e.ctrlKey || e.metaKey) return;
  item.setPointerCapture(e.pointerId);
  drag = {
    item,
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    threshold: e.pointerType === 'touch' ? 8 : 5,
  };
});
book.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const { item } = drag;
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  if (!drag.active) {
    if (Math.hypot(dx, dy) < drag.threshold) return;
    drag.active = true;
    if (item === envelope) closeEnvelope();
    item.classList.add('held');
    const board = stage.getBoundingClientRect();
    const bounds = [item, ...item.querySelectorAll('.paper,.caption,.clip')].map((el) =>
      el.getBoundingClientRect(),
    );
    const old = places().get(item);
    Object.assign(drag, {
      unit: book.getBoundingClientRect().width / 100,
      z: ++depth,
      ox: old?.x || 0,
      oy: old?.y || 0,
      mid: board.x + board.width / 2,
      left: Math.min(...bounds.map((r) => r.left)),
      right: Math.max(...bounds.map((r) => r.right)),
      minX: Math.min(0, board.left + 3 - Math.min(...bounds.map((r) => r.left))),
      maxX: Math.max(0, board.right - 3 - Math.max(...bounds.map((r) => r.right))),
      minY: Math.min(0, board.top + 3 - Math.min(...bounds.map((r) => r.top))),
      maxY: Math.max(0, board.bottom - 3 - Math.max(...bounds.map((r) => r.bottom))),
    });
  }
  const x = Math.min(drag.maxX, Math.max(drag.minX, dx));
  const y = Math.min(drag.maxY, Math.max(drag.minY, dy));
  // 档案袋留在左内封，拖到右页则随纸翻动。压住书脊时沿用跨页物件的避让动画。
  const onPaper = item === envelope && drag.right + x > drag.mid - 2.04 * drag.unit;
  const across =
    !mobile.matches &&
    (item !== envelope || onPaper) &&
    (item.closest('.reverse') ? drag.right + x > drag.mid : drag.left + x < drag.mid + 3.3 * drag.unit);
  const pos = { x: drag.ox + x / drag.unit, y: drag.oy + y / drag.unit, z: drag.z, across, onPaper };
  places().set(item, pos);
  drawPosition(item, pos);
});
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  book.addEventListener(type, (e) => {
    if (e.pointerId === drag?.id) endDrag();
  });
}
window.addEventListener('blur', endDrag);
book.addEventListener(
  'click',
  (e) => {
    if (skipClick && skipClick.contains(e.target) && e.detail !== 0) {
      e.preventDefault();
      e.stopPropagation();
      skipClick = null;
    }
  },
  true,
);
let start;
stage.addEventListener(
  'touchstart',
  (e) => {
    start = e.touches.length === 1 && !e.target.closest(movable) ? e.touches[0] : null;
  },
  { passive: true },
);
stage.addEventListener(
  'touchcancel',
  () => {
    start = null;
  },
  { passive: true },
);
stage.addEventListener(
  'touchend',
  (e) => {
    if (!start || e.touches.length) return;
    const t = e.changedTouches[0],
      dx = t.clientX - start.clientX,
      dy = t.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5)) turn(dx < 0 ? 1 : -1);
  },
  { passive: true },
);
