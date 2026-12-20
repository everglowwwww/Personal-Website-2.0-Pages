function printSlip(parent) {
  const slip = parent.querySelector('.slip'),
    windowBox = parent.querySelector('.window');
  const head = windowBox.firstElementChild;
  for (const part of [head, slip]) part.getAnimations().forEach((a) => a.cancel());
  windowBox.hidden = true;
  if (reduced.matches || !slip.animate) return;
  windowBox.hidden = false;
  // 每次换行停纸、字车回程。再次进入时取消旧的走纸动画。
  const stops = [
    [0, -100],
    [0.14, -82],
    [0.19, -82],
    [0.53, -41],
    [0.59, -41],
    [0.82, -17],
    [0.88, -17],
    [1, 0],
  ];
  const feed = slip.animate(
    stops.map(([offset, y]) => ({ offset, transform: 'translateY(' + y + '%)' })),
    2300,
  );
  const scan = head.animate(
    stops.map(([offset], i) => ({ offset, translate: (i % 2 ? '8%' : '-8%') + ' 0' })),
    2300,
  );
  feed.onfinish = () => {
    scan.cancel();
    windowBox.hidden = true;
  };
}
let typing;
function startIntro(first) {
  cancelAnimationFrame(typing);
  machine.getAnimations({ subtree: true }).forEach((a) => a.cancel());
  function print() {
    cancelAnimationFrame(typing);
    intro.hidden = true;
    machine.hidden = false;
    printSlip(press);
    if (!reduced.matches && machine.animate)
      machine.animate(
        [
          { opacity: 0, transform: 'translateY(-10px)' },
          { opacity: 1, transform: 'none' },
        ],
        360,
      );
  }
  if (!first || reduced.matches || !machine.animate) return print();
  intro.hidden = false;
  machine.hidden = true;
  const text = 'Leolee / Personal Archive',
    start = performance.now();
  function type(now) {
    const progress = Math.max(0, Math.min(1, (now - start) / 1240));
    intro.firstElementChild.textContent = text.slice(0, Math.floor(progress * text.length));
    intro.style.setProperty('--progress', 100 * progress + '%');
    if (now - start >= 1380) print();
    else typing = requestAnimationFrame(type);
  }
  intro.onclick = print;
  type(start);
}
press.onclick = (e) => {
  if (!intro.hidden) {
    intro.click();
    return;
  }
  if (e.target.closest('button') || !machine.getAnimations) return;
  machine.getAnimations({ subtree: true }).forEach((a) => a.updatePlaybackRate(4));
};
