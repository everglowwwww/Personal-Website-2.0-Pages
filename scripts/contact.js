const desk = $('.desk'),
  outlet = $('#receipt .slot'),
  carriage = $('#receipt .window');
const tickets = [],
  jobs = [];
let printing = false,
  ticketDepth = 0;
const motionOK = () => !reduced.matches && !!desk.animate && !receipt.hidden;
function ticketContent(type, n) {
  const c = channels[type];
  const contact = `<span class="channel">邮箱 <b>${c.email}</b></span>
    <span class="channel">手机 <b>${c.phone}</b></span>`;
  return `<span class="ticket-ink ${type ? 'social' : ''}">
    <strong>Leolee</strong><small>PERSONAL ARCHIVE</small>
    <span class="topic">${c.name}</span>${type ? '' : contact}
    <span class="account">${c.account}</span>
    <img draggable="false" alt="${c.name}${c.sample ? '示意码' : '主页二维码'}" src="素材/网页图/03-打印机/${c.qr}.png">
    <span class="sample-note">${c.sample ? '示意小票 · 资料待补充' : '扫码访问主页'}</span>
    <span class="endmark"><i>${c.tag} / ${String(n).padStart(3, '0')}</i><i>2027</i></span>
  </span>`;
}
function inspectTicket(ticket) {
  lookThrough(tickets, tickets.indexOf(ticket), '放回', ({ node, type }) => {
    const paper = document.createElement('div');
    paper.className = 'ticket';
    paper.append(node.firstElementChild.cloneNode(true));
    inspect.append(paper);
    if (type === 0) {
      inspect.insertAdjacentHTML(
        'beforeend',
        '<nav aria-label="联系单链接"><a href="#about">About</a><a href="#works">Works</a><a href="#cover">Archive</a></nav>',
      );
    }
    if (channels[type].url) {
      const link = document.createElement('a');
      link.href = channels[type].url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = '访问 ' + channels[type].name + ' 主页 ↗';
      inspect.append(link);
    }
  });
}
function layoutDesk() {
  if (receipt.hidden) return;
  const w = Math.min($('#receipt .machine').clientWidth * 0.421, desk.clientWidth * 0.282);
  receipt.style.setProperty('--paperWidth', w + 'px');
  layoutTickets();
}
function layoutTickets(shift = false) {
  const types = [...new Set(tickets.map((t) => t.type))].sort();
  tickets.forEach((t) => {
    const oldX = t.node.offsetLeft;
    t.column = types.indexOf(t.type) - (types.length - 1) / 2;
    placeTicket(t);
    if (shift && !t.node.inert && oldX !== t.node.offsetLeft)
      t.node.animate([{ translate: oldX - t.node.offsetLeft + 'px 0' }, { translate: '0 0' }], {
        duration: 520,
        easing: 'ease-in-out',
      });
  });
}
function placeTicket(t) {
  const { node, type, copy } = t;
  const w = node.offsetWidth,
    h = node.offsetHeight,
    xRange = desk.clientWidth - w,
    yRange = desk.clientHeight - h;
  const layer = copy % 6;
  const initialX = xRange / 2 + t.column * Math.min(1.3 * w, desk.clientWidth * 0.316);
  const pad = w * 0.13;
  const x = t.pos ? t.pos.x * xRange : initialX + Math.sin(layer * 3.8) * w * 0.08;
  const y = t.pos ? t.pos.y * yRange : yRange - w * (0.16 + [0.15, 0, 0.09][type] + layer * 0.095);
  node.style.left = Math.max(pad, Math.min(xRange - pad, x)) + 'px';
  node.style.top =
    Math.max(
      $('#receipt .machine').offsetHeight * (t.pos ? 0.61 : 1.04),
      Math.min(yRange - w * 0.075, y),
    ) + 'px';
  node.style.rotate = t.angle + 'deg';
}
function bindTicket(t) {
  const node = t.node;
  let start, moved;
  node.onpointerdown = (e) => {
    if (e.button !== 0 || !e.isPrimary) return;
    moved = false;
    start = {
      x: e.clientX - node.offsetLeft,
      y: e.clientY - node.offsetTop,
      px: e.clientX,
      py: e.clientY,
    };
    node.setPointerCapture(e.pointerId);
    node.style.zIndex = ++ticketDepth;
  };
  node.onpointermove = (e) => {
    if (!start || !node.hasPointerCapture(e.pointerId)) return;
    if (!moved && Math.hypot(e.clientX - start.px, e.clientY - start.py) < 5) return;
    moved = true;
    node.classList.add('held');
    t.pos = {
      x: (e.clientX - start.x) / (desk.clientWidth - node.offsetWidth),
      y: (e.clientY - start.y) / (desk.clientHeight - node.offsetHeight),
    };
    placeTicket(t);
  };
  node.onlostpointercapture = () => {
    start = null;
    node.classList.remove('held');
  };
  node.onclick = (e) => {
    if (!moved || !e.detail) inspectTicket(t);
  };
}
function updatePrinter(type) {
  receipt.classList.toggle('printing', type != null);
  receipt
    .querySelectorAll('[data-key]')
    .forEach((b) => b.classList.toggle('lit', b.dataset.key == type));
  $('#printStatus').textContent =
    type != null
      ? '正在打印 · ' + channels[type].name + (jobs.length ? '　排队 ' + jobs.length + ' 张' : '')
      : '打印完成';
}
let activeType;
async function runPrinter() {
  if (printing || receipt.hidden) return;
  printing = true;
  while (jobs.length && !receipt.hidden) {
    const type = (activeType = jobs.shift());
    updatePrinter(type);
    const copy = tickets.filter((t) => t.type === type).length;
    const node = document.createElement('button');
    node.className = 'ticket';
    node.setAttribute('aria-label', '拿起' + channels[type].name + '小票 ' + (tickets.length + 1));
    node.innerHTML = ticketContent(type, tickets.length + 1);
    node.inert = true;
    outlet.append(node);
    if (motionOK()) {
      carriage.hidden = false;
      const head = carriage.firstElementChild.animate([{ translate: '-4% 0' }, { translate: '5% 0' }], {
        duration: 350,
        iterations: 4,
        direction: 'alternate',
        easing: 'ease-in-out',
      });
      const advance = Array.from({ length: 25 }, (_, i) => ({
        transform: 'translateY(' + (Math.floor(i / 2) / 12 - 1) * 100 + '%)',
      }));
      await node.animate(advance, 1400).finished.catch(() => {});
      head.cancel();
      carriage.hidden = true;
    }
    // 同一张纸移到桌面，从出纸口的实际坐标开始下落。
    const from = node.getBoundingClientRect();
    const t = { node, type, copy, angle: [-6, 2, 7][type] + Math.sin(copy * 2) * 4 };
    desk.append(node);
    node.style.zIndex = ++ticketDepth;
    tickets.push(t);
    layoutTickets(motionOK());
    if (motionOK()) {
      const base = desk.getBoundingClientRect();
      const dx = from.left - base.left - node.offsetLeft,
        dy = from.top - base.top - node.offsetTop;
      const swing = node.offsetWidth * (type === 0 ? -1 : 1);
      const frame = (offset, x, y, a, tilt, shadow) => ({
        offset,
        rotate: '0deg',
        transform: `translate(${x}px,${y}px) rotate(${a}deg) perspective(680px) rotateX(${tilt}deg)`,
        filter: `drop-shadow(1px ${shadow}px ${shadow * 0.8}px #3d2e1938)`,
      });
      // 平移在旋转之前，避免侧向飘动的票根在出纸口跳变。
      const frames = [
        frame(0, dx, dy, 0, 0, 2),
        frame(0.26, dx * 0.76 + swing * 0.15, dy * 0.84, t.angle + 5, 12, 12),
        frame(0.63, dx * 0.22 - swing * 0.08, dy * 0.41, t.angle - 6, -8, 16),
        frame(0.91, swing * 0.02, dy * 0.025, t.angle + 1.2, 2, 5),
        frame(1, 0, 0, t.angle, 0, 3),
      ];
      await node.animate(frames, { duration: 960, easing: 'ease-in-out' }).finished.catch(() => {});
    }
    node.inert = false;
    bindTicket(t);
    updatePrinter(null);
  }
  printing = false;
}
function enqueue(type) {
  jobs.push(type);
  if (printing) updatePrinter(activeType);
  else runPrinter();
}
for (const group of ['.key-row', '.key-strip']) {
  channels.forEach(({ name }, type) => {
    const key = document.createElement('button');
    key.dataset.key = type;
    key.title = '打印' + name;
    key.setAttribute('aria-label', key.title);
    key.innerHTML = group === '.key-row' ? type + 1 : '<small>0' + (type + 1) + '</small>' + name;
    key.onclick = () => enqueue(type);
    $(group).append(key);
  });
}
function showPrinter() {
  layoutDesk();
  if (!printing && !tickets.length && !jobs.length) enqueue(0);
  else runPrinter();
}
new ResizeObserver(layoutDesk).observe(desk);
