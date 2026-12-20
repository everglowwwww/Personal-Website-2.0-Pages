// 小票和项目图集共用查看器。只复制展示内容，原件保留桌面位置。
const viewer = $('#viewer'),
  inspect = $('#inspect');
function lookThrough(items, index, label, draw) {
  function show(n) {
    index = (n + items.length) % items.length;
    inspect.replaceChildren();
    draw(items[index], index);
    $('#number').textContent = index + 1 + ' / ' + items.length;
    $('#earlier').hidden = $('#later').hidden = items.length < 2;
    viewer.scrollTop = 0;
  }
  $('#earlier').onclick = () => show(index - 1);
  $('#later').onclick = () => show(index + 1);
  $('#putBack').textContent = label;
  show(index);
  viewer.showModal();
  if (label === '放回' && motionOK())
    inspect.animate(
      [{ transform: 'translateY(7svh) rotate(-4deg) scale(.78)' }, { transform: 'none' }],
      { duration: 350, easing: 'cubic-bezier(.18,.8,.25,1)' },
    );
}
$('#putBack').onclick = () => viewer.close();
viewer.onclick = (e) => {
  if (e.target === viewer) viewer.close();
};
viewer.onkeydown = (e) => {
  if (inspect.querySelector('video')) return;
  if (e.key === 'ArrowLeft') $('#earlier').click();
  if (e.key === 'ArrowRight') $('#later').click();
};
viewer.onclose = () => {
  if (viewer.open) return;
  inspect.querySelector('video')?.pause();
  inspect.replaceChildren();
  $('#earlier').onclick = $('#later').onclick = null;
};

function drawZoomPhoto(src, title) {
  const photo = new Image();
  photo.src = src;
  photo.alt = title;
  const zoom = document.createElement('button');
  zoom.className = 'zoom-photo';
  zoom.setAttribute('aria-label', '切换原图大小');
  zoom.append(photo);
  zoom.onclick = (e) => {
    const box = photo.getBoundingClientRect();
    const x = e.detail ? (e.clientX - box.left) / box.width : 0.5;
    const y = e.detail ? (e.clientY - box.top) / box.height : 0.5;
    if (zoom.classList.toggle('full')) {
      inspect.scrollLeft = photo.width * x - inspect.clientWidth / 2;
      inspect.scrollTop = photo.height * y - inspect.clientHeight / 2;
    }
  };
  inspect.append(zoom);
}
