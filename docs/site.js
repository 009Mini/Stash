'use strict';

const categories = { checkin: '签到', clean: '去广告', media: '影音', config: '配置' };
const statuses = { review: '本地草稿，未发布', source: '仅提供原出处', published: '已发布' };
const rawBase = 'https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/';
const sourceBase = 'https://github.com/ZenmoFeiShi/Qx/blob/main/';
const cards = document.querySelector('#cards');
const count = document.querySelector('#result-count');
const search = document.querySelector('#search');
const filters = [...document.querySelectorAll('[data-category]')];
const categoryLinks = [...document.querySelectorAll('[data-category-link]')];
const dialog = document.querySelector('#details');
const details = document.querySelector('#details-content');
let resources = [];
let category = 'all';

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function anchor(label, url, className) {
  const link = element('a', label, className);
  link.href = url;
  return link;
}

function installLink(label, filename) {
  if (!/^[a-z\d_-]+\.stoverride$/i.test(filename || '')) return null;
  return anchor(label, 'stash://install-override?url=' + encodeURIComponent(rawBase + filename), 'primary');
}

function formatUpdatedAt(value) {
  if (!value) return '';
  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2}:\d{2})/.exec(value);
  return match ? `${match[1]} ${match[2]}` : value;
}

function showDetails(resource) {
  const title = element('h2', resource.name);
  title.id = 'details-title';
  const fields = element('dl');
  const rows = [['作者', resource.author], ['来源版本 / 日期', resource.version], ['更新时间', formatUpdatedAt(resource.updatedAt)], ['状态', statuses[resource.status] || '待审核']];
  if (resource.schedule) rows.push(['原任务时间', resource.schedule]);
  if (resource.status === 'published') rows.push(['适配', '009Mini']);
  for (const [label, value] of rows) {
    if (value) fields.append(element('dt', label), element('dd', value));
  }
  const actions = element('div', '', 'actions');
  if (resource.status === 'published') {
    const files = resource.files || {};
    const links = (resource.category === 'checkin'
      ? [installLink('安装签到', files.checkin), installLink('获取登录状态', files.capture)]
      : [installLink('安装覆写', files.override)]).filter(Boolean);
    if (links.length) actions.append(...links);
  }
  const sourceUrl = resource.sourceUrl || (sourceBase + encodeURIComponent(resource.source));
  actions.append(anchor('查看原出处 ↗', sourceUrl, 'secondary'));
  const note = resource.status !== 'published'
    ? '当前未提供 Stash 安装链接，仅列出来源信息。'
    : resource.note || (resource.category === 'checkin' ? '首次启用获取登录状态，成功后可关闭；日常只启用签到。' : '查看覆写详情，按需启用。');
  details.replaceChildren(
    element('span', categories[resource.category], 'detail-category'),
    title,
    element('p', resource.description),
    fields,
    element('p', note, 'install-note'),
    actions,
  );
  dialog.showModal();
}

function resourceCard(resource) {
  const card = element('button', '', 'card');
  card.type = 'button';
  card.dataset.resource = resource.id;
  const main = element('span', '', 'card-main');
  main.append(element('span', categories[resource.category], 'card-category'), element('strong', resource.name, 'card-title'));
  const updatedAt = formatUpdatedAt(resource.updatedAt);
  if (updatedAt) main.append(element('span', `更新 ${updatedAt}`, 'card-updated'));
  const arrow = element('span', '›', 'card-arrow');
  arrow.setAttribute('aria-hidden', 'true');
  card.append(
    element('span', String(resources.indexOf(resource) + 1).padStart(2, '0'), 'card-index'),
    main,
    element('span', resource.description, 'card-description'),
    arrow,
  );
  card.addEventListener('click', () => showDetails(resource));
  return card;
}

function setCategory(value) {
  if (value !== 'all' && !Object.hasOwn(categories, value)) return;
  category = value;
  for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.category === value));
  render();
}

function render() {
  const words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const visible = resources.filter(resource => {
    const matchesCategory = category === 'all' || resource.category === category;
    const haystack = [resource.name, resource.description, categories[resource.category], resource.source, resource.author, resource.updatedAt].join(' ').toLowerCase();
    return matchesCategory && words.every(word => haystack.includes(word));
  });
  count.textContent = `${visible.length} 项资源`;
  cards.replaceChildren(...visible.map(resourceCard));
  if (!visible.length) cards.append(element('p', '没有匹配的资源，试试其他关键词。', 'empty'));
}

for (const button of filters) button.addEventListener('click', () => setCategory(button.dataset.category));
for (const link of categoryLinks) link.addEventListener('click', () => setCategory(link.dataset.categoryLink));
search.addEventListener('input', render);
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});

fetch('resources.json?v=20261229-2').then(response => {
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}).then(catalog => {
  resources = catalog.resources;
  render();
}).catch(() => {
  count.textContent = '暂时无法加载资源目录';
  cards.replaceChildren(element('p', '请刷新页面重试。若在本地预览，请通过 HTTP 服务打开，而不是双击文件。', 'empty'));
});
