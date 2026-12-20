const $ = (selector) => document.querySelector(selector);
const book = $('.book'),
  front = $('.front'),
  reverse = $('.reverse'),
  rear = $('.rear');
const prev = $('#prev'),
  next = $('#next'),
  stage = $('.stage');
const mobile = matchMedia('(max-width:760px)'),
  reduced = matchMedia('(prefers-reduced-motion:reduce)');
const plate = $('.plate'),
  binding = $('.binding'),
  press = $('.press');
const cover = $('.cover'),
  back = $('.back');
// 小屏单页省去内封，把同一份方法表放入简历入口。
const approach = $('#approach');
const heading = document.createElement('h3');
heading.textContent = '研究与实践';
approach.append(heading, $('.inside dl').cloneNode(true));
const pages = ['intro', 'cover', 'archive', 'creative', 'back'];
const captions = ['首页', '个人档案封面', '个人履历', '作品与技能', '档案封底'];
const receipt = $('#receipt');
const profile = $('#profile'),
  card = $('.profile-card'),
  intro = $('.intro-title');
const machine = $('.press .machine'),
  enter = $('.press .slot');
const internshipFile = $('#internshipFile');
for (const { name, role, positions } of internships) {
  const dates = positions[positions.length - 1].from + ' – ' + positions[0].to;
  $('.data .internships').insertAdjacentHTML(
    'beforeend',
    `<div><b>${name}</b><span>${role} PM</span><span>${dates}</span></div>`,
  );
}
for (const name of ['education', 'internships']) {
  const row = $('.data .' + name).cloneNode(true);
  row.querySelector('small').textContent += name === 'education' ? '　教育经历' : '　实习经历';
  $('.history').append(row);
}
function expandCard(expanded) {
  card.setAttribute('aria-expanded', expanded);
  $('#interests').setAttribute('aria-hidden', !expanded);
}
card.onpointerenter = (e) => {
  if (e.pointerType === 'mouse') expandCard(true);
};
card.onpointerleave = (e) => {
  if (e.pointerType === 'mouse') expandCard(false);
};
card.onclick = (e) =>
  expandCard(e.pointerType === 'mouse' || card.getAttribute('aria-expanded') !== 'true');
let page,
  running = [],
  dialog;
