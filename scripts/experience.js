// 详情页只滚动文档，不写入路由历史。总览、标签和纸页共用同一份部门顺序。
const recordIndex = $('.record-index');
const recordPages = $('.record-pages');
const sketches = {
  bottle: `<g stroke-width="2.4">
    <rect x="92" y="29" width="76" height="122" rx="12"/>
    <rect x="91" y="15" width="78" height="24" rx="6" fill="#f5eddb"/>
    <path d="M93 31h74M97 22h66M94 47h72M95 142h70M101 53v75M106 53v29"/>
    <path d="M91 156v21m78-21v21m-76-9h74" stroke="#a64a31"/>
    <path d="M130 78h51l15-18h20M126 168l-18-13H54"/>
    <circle cx="130" cy="78" r="3"/><circle cx="126" cy="168" r="3"/>
    </g><text x="187" y="53">容量</text><text x="25" y="148">杯底直径</text>`,
  chat: `<rect x="72" y="12" width="116" height="35" rx="4"/>
    <path d="M130 47v19M130 66l58 25-58 25-58-25Z"/>
    <path d="M72 91H56v48M188 91h16v48"/>
    <rect x="9" y="139" width="94" height="34" rx="4"/><rect x="157" y="139" width="94" height="34" rx="4"/>
    <g text-anchor="middle"><text x="130" y="35">再次查看物流</text><text x="130" y="96">有新进展？</text>
    <text x="56" y="161">保留入口</text><text x="204" y="161">提示更新</text>
    <text x="39" y="116">否</text><text x="222" y="116">是</text></g>`,
  audit: `<path d="M12 20H248V166H12ZM12 55h236M12 92h236M12 129h236M100 20v146M177 20v146"/>
    <g text-anchor="middle"><text x="55" y="42">实际值</text><text x="138" y="42">超过</text><text x="212" y="42">达到</text>
    <text x="55" y="79">低于目标</text><text x="55" y="116">等于目标</text><text x="55" y="152">高于目标</text></g>
    <path d="M132 67l12 12m0-12-12 12m74-12 12 12m0-12-12 12m-74 25 12 12m0-12-12 12m73-7 6 6 11-15m-90 47 6 6 11-15m56 9 6 6 11-15" stroke-width="2.5"/>
    <ellipse cx="164" cy="111" rx="92" ry="21" stroke="#a64a31" transform="rotate(-2 164 111)"/>`,
  search: `<rect x="14" y="15" width="232" height="155" rx="6"/>
    <path d="M14 40h232M114 58h110v89H114zM114 127l32-30 17 14 28-24 33 32M31 103h61M31 118h44M31 133h56M31 148h35"/>
    <circle cx="147" cy="80" r="8"/><rect x="27" y="57" width="71" height="29" rx="14"/>
    <circle cx="41" cy="70" r="5"/><path d="M45 74l5 5"/><text x="56" y="77">搜索</text>
    <path d="M194 58v25l8-6 8 6V58z" fill="#a64932" stroke="#a64932"/>
    <circle cx="27" cy="28" r="2"/><circle cx="37" cy="28" r="2"/><circle cx="47" cy="28" r="2"/>`,
};

for (const { key, name, role, positions } of internships) {
  for (const { team, from, to, notes, story } of positions) {
    const index = recordPages.childElementCount;
    const number = String(index + 1).padStart(2, '0');
    const mark = `<span class="company-label ${key}"><img alt="" src="素材/网页图/05-实习/${key}.png"></span>`;
    const period = from + ' – ' + to;
    const record = internshipFile.querySelector('table').createTBody();
    record.innerHTML = `
      <tr>
        <th scope="rowgroup" rowspan="2">${mark}${name}</th>
        <td>${team}</td>
        <td>${role} 产品经理实习生</td>
        <td>${period}</td>
      </tr>
      <tr><td colspan="3">${notes.map(note => `<p>${note}</p>`).join('')}</td></tr>`;
    recordIndex.insertAdjacentHTML('beforeend', `
      <button data-record="${index}" aria-label="${number} ${name} ${team}">${number} <span>${story.tab}</span></button>`);
    recordPages.insertAdjacentHTML('beforeend', `
      <article class="work-record" tabindex="-1" aria-labelledby="story-${index}">
        <div class="record-meta">
          ${mark}
          <div><strong>${name} / ${team}</strong><small>${role} 产品经理实习生 <span>${period}</span></small></div>
          ${story.draft ? '<span class="draft-mark">示例稿 · 待替换</span>' : ''}
        </div>
        <h3 id="story-${index}">${story.title}</h3>
        <div class="record-body">
          <div>${story.paragraphs.map(([heading, text], i) => `
            <section><h4><span>0${i + 1}</span>${heading}</h4><p>${text}</p></section>`).join('')}
          </div>
          <aside>
            <figure>
              <svg viewBox="0 0 260 190" aria-hidden="true">${sketches[story.figure]}</svg>
              <figcaption>Fig. ${number}　${story.caption}</figcaption>
            </figure>
            <p>${story.memo}</p>
          </aside>
        </div>
        <footer><span>LEOLEE　/　WORK NOTES</span><span>– ${number} –</span></footer>
      </article>`);
  }
}

const sheets = [...recordPages.children];
const figures = sheets.map(sheet => sheet.querySelector('figure'));
const recordsTop = () => internshipFile.offsetTop + recordPages.offsetTop;
const recordTabs = [...recordIndex.children];
recordIndex.addEventListener('click', (event) => {
  const button = event.target.closest('[data-record]');
  if (!button) return;
  const index = button.dataset.record;
  const behavior = reduced.matches ? 'instant' : 'smooth';
  if (index === 'top') {
    window.scrollTo({ top: 0, behavior });
    if (!event.detail) historyBack.focus({ preventScroll: true });
  } else {
    const sheet = sheets[index];
    // 用未变换的版面坐标定位，避开纸页浮动与进场动画的偏移。
    const inset = $('header').offsetHeight + 22;
    window.scrollTo({ top: recordsTop() + sheet.offsetTop - inset, behavior });
    if (!event.detail) sheet.focus({ preventScroll: true });
  }
});

// 滚轮、触控及键盘共用真实滚动位置。先读取所有纸张坐标，再统一调整目录与插图。
let recordFrame;
function updateRecords() {
  if (internshipFile.hidden || recordFrame) return;
  recordFrame = requestAnimationFrame(() => {
    recordFrame = null;
    if (internshipFile.hidden) return;
    const height = innerHeight;
    const start = recordsTop() - scrollY;
    const boxes = sheets.map((sheet, i) => {
      const top = start + sheet.offsetTop;
      return { top, bottom: top + sheet.offsetHeight, sketch: top + figures[i].offsetTop };
    });
    const atEnd = scrollY + height >= document.documentElement.scrollHeight - 2;
    let current = 0;
    boxes.forEach(({ top, bottom, sketch }, i) => {
      if (top <= Math.max(185, Math.min(390, height * .43)) || atEnd) current = i + 1;
      if (reduced.matches) return;
      const amount = Math.max(0, Math.min(1, (height - top) / (height * .62), bottom / (height * .35)));
      const lift = Math.max(0, Math.min(1, (sketch / height - .45) * 2));
      sheets[i].style.setProperty('--lift', (1 - amount).toFixed(3));
      figures[i].style.setProperty('--sketch-lift', lift.toFixed(3));
    });
    recordTabs.forEach((tab, i) => {
      if (tab.hasAttribute('aria-current') === (i === current)) return;
      if (i === current) tab.setAttribute('aria-current', 'location');
      else tab.removeAttribute('aria-current');
    });
  });
}
window.addEventListener('scroll', updateRecords, { passive: true });
window.addEventListener('resize', updateRecords);
reduced.addEventListener('change', updateRecords);
document.fonts.ready.then(updateRecords);
