// 以同一进度控制绕绳、翻盖和纸页。指针随时移出，直接从当前帧倒放。
function bindEnvelope(link) {
  const paper = link.querySelector('.paper');
  const flap = link.querySelector('.flap');
  const string = link.querySelector('.string');
  for (const row of document.querySelectorAll('.data .internships > div')) {
    const line = document.createElement('div');
    line.append(row.children[0].cloneNode(true), row.children[1].cloneNode(true));
    paper.append(line);
  }

  let progress = 0;
  let frame;
  const segment = (start, end) => {
    const t = Math.max(0, Math.min(1, (progress - start) / (end - start)));
    return t * t * (3 - 2 * t);
  };
  function paint() {
    const unwind = segment(0, 0.38);
    const lift = segment(0.38, 0.69);
    const pull = segment(0.69, 1);
    string.style.strokeDashoffset = -521 * unwind;
    flap.style.transform = 'perspective(46cqw) rotateX(' + 166 * lift + 'deg)';
    flap.classList.toggle('lifting', lift > 0);
    flap.classList.toggle('turned', lift > 90 / 166);
    paper.style.transform = 'translateY(' + -74 * pull + '%) rotate(' + -1.8 * pull + 'deg)';
  }
  function move(open) {
    cancelAnimationFrame(frame);
    const goal = Number(open);
    if (goal === progress) return;
    if (reduced.matches) {
      progress = goal;
      paint();
      return;
    }
    let last = performance.now();
    function tick(now) {
      const delta = Math.max(0, now - last);
      last = now;
      progress = open ? Math.min(1, progress + delta / 1100) : Math.max(0, progress - delta / 840);
      paint();
      if (progress !== goal) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  link.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse' && !book.inert && !event.buttons) move(true);
  });
  link.addEventListener('pointerleave', () => move(false));
  link.addEventListener('focus', () => {
    // 关闭实习详情也会把焦点还给链接，此时不重新拆封。
    if (!dialog && link.matches(':focus-visible')) move(true);
  });
  link.addEventListener('blur', () => move(false));
  return () => {
    cancelAnimationFrame(frame);
    progress = 0;
    paint();
  };
}
const closeEnvelope = bindEnvelope(envelope);
