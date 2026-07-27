'use strict';

// Apps Scriptを公開した後、ここへウェブアプリURLを設定してください。
const API_URL = 'https://script.google.com/macros/s/AKfycbyMCVGoo5wttF6x-NHEhp_jNJ_dhV-H2a1VRDJXTO_UTABelcwwu0HPfCAJU6537Gjizg/exec';

const fieldMap = {
  characterName: 'キャラクター名', mainColor: '主属性', subColor: '副属性', type: 'タイプ', cost: 'コスト', rarity: 'レアリティ',
  attack: 'LS攻撃倍率', hp: 'LS体力倍率', recovery: 'LS回復倍率', notes: 'LS倍率の注意点',
  accelCondition: '加速条件', accelColor: '加速対象色', accelRequired: '加速条件個数', accelAmount: '加速数', toughness: 'タフネス',
  field: 'フィールド展開', chancePuyo: 'フィールドチャンスぷよ生成', nextPlus: 'ネクストプラス化', traceIncrease: 'なぞり増加数',
  chainCoefficient: '連鎖係数', simultaneousCoefficient: '同時消し係数', damageReduction: 'ダメージ軽減率', autoRecovery: '自動回復',
  percentRecovery: '割合回復', detailUrl: '詳細URL', id: 'ID'
};

let cards = [];
const $ = id => document.getElementById(id);
const formIds = ['mainColor','subColor','accelCondition','accelColor','accelAmount','characterName','type','rarity','costMin','costMax','attackMin','attackMax','hpMin','hpMax','recoveryMin','recoveryMax','notes','accelRequired','toughness','field','chancePuyo','nextPlus','traceIncrease','chainCoefficient','simultaneousCoefficient','damageReduction','autoRecovery','percentRecovery'];

window.addEventListener('DOMContentLoaded', init);
$('searchButton').addEventListener('click', search);
$('resetButton').addEventListener('click', resetSearch);
$('shareButton').addEventListener('click', copyShareUrl);

async function init() {
  try {
    if (API_URL.includes('YOUR_')) throw new Error('API URLが未設定です。');
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error(`データ取得失敗: ${response.status}`);
    const raw = await response.json();
    cards = raw.map(normalizeCard);
    buildOptions();
    restoreFromUrl();
  } catch (error) {
    $('statusMessage').textContent = error.message;
  }
}

function normalizeCard(row) {
  const card = {};
  Object.entries(fieldMap).forEach(([key, header]) => card[key] = row[header] ?? '');
  ['cost','rarity','attack','hp','recovery','accelRequired','accelAmount','traceIncrease','chainCoefficient','simultaneousCoefficient','damageReduction']
    .forEach(key => card[key] = card[key] === '' ? null : Number(card[key]));
  return card;
}

function buildOptions() {
  const mappings = [
    ['mainColor','mainColor'], ['subColor','subColor'], ['accelCondition','accelCondition'], ['accelColor','accelColor'],
    ['accelAmount','accelAmount'], ['type','type'], ['rarity','rarity'], ['accelRequired','accelRequired'], ['field','field'],
    ['traceIncrease','traceIncrease'], ['chainCoefficient','chainCoefficient'], ['simultaneousCoefficient','simultaneousCoefficient'], ['damageReduction','damageReduction']
  ];
  mappings.forEach(([elementId, key]) => {
    const select = $(elementId);
    [...new Set(cards.map(card => card[key]).filter(value => value !== '' && value !== null))]
      .sort((a,b) => typeof a === 'number' ? a-b : String(a).localeCompare(String(b), 'ja'))
      .forEach(value => select.add(new Option(formatOption(key, value), String(value))));
  });
}

function formatOption(key, value) {
  if (key === 'rarity') return `★${value}`;
  if (key === 'accelAmount') return `${value}加速`;
  if (key === 'accelRequired' || key === 'traceIncrease') return `${value}個`;
  if (key === 'damageReduction') return `${value}%`;
  if (key === 'chainCoefficient' || key === 'simultaneousCoefficient') return `${value}倍`; 
  return value;
}

function getConditions() {
  return Object.fromEntries(formIds.map(id => [id, $(id).value.trim()]));
}

function hasAnyCondition(c) {
  return Object.values(c).some(value => value !== '');
}

function search({ updateUrl = true } = {}) {
  const c = getConditions();
  $('statusMessage').textContent = '';
  if (!hasAnyCondition(c)) {
    $('resultCount').textContent = '';
    $('results').innerHTML = '<p class="empty-message">検索条件を1つ以上選択してください。</p>';
    if (updateUrl) history.replaceState(null, '', location.pathname);
    return;
  }

  const matched = cards.filter(card => {
    return exact(card.mainColor, c.mainColor)
      && exact(card.subColor, c.subColor)
      && exact(card.accelCondition, c.accelCondition)
      && exact(card.accelColor, c.accelColor)
      && exact(card.accelAmount, c.accelAmount)
      && includes(card.characterName, c.characterName)
      && exact(card.type, c.type)
      && exact(card.rarity, c.rarity)
      && inRange(card.cost, c.costMin, c.costMax)
      && inRange(card.attack, c.attackMin, c.attackMax)
      && inRange(card.hp, c.hpMin, c.hpMax)
      && inRange(card.recovery, c.recoveryMin, c.recoveryMax)
      && includes(card.notes, c.notes)
      && exact(card.accelRequired, c.accelRequired)
      && exact(card.toughness, c.toughness)
      && exact(card.field, c.field)
      && exact(card.chancePuyo, c.chancePuyo)
      && exact(card.nextPlus, c.nextPlus)
      && exact(card.traceIncrease, c.traceIncrease)
      && exact(card.chainCoefficient, c.chainCoefficient)
      && exact(card.simultaneousCoefficient, c.simultaneousCoefficient)
      && exact(card.damageReduction, c.damageReduction)
      && exact(card.autoRecovery, c.autoRecovery)
      && exact(card.percentRecovery, c.percentRecovery);
  });

  renderResults(matched);
  if (updateUrl) saveToUrl(c);
}

function exact(actual, selected) { return selected === '' || String(actual) === selected; }
function includes(actual, query) { return query === '' || String(actual).toLowerCase().includes(query.toLowerCase()); }
function inRange(actual, min, max) {
  if (min === '' && max === '') return true;
  if (actual === null || Number.isNaN(actual)) return false;
  return (min === '' || actual >= Number(min)) && (max === '' || actual <= Number(max));
}

function renderResults(items) {
  $('resultCount').textContent = `${items.length}件`;
  if (!items.length) {
    $('results').innerHTML = '<p class="empty-message">条件に一致するカードはありません。</p>';
    return;
  }

  $('results').innerHTML = items.map(card => `
    <article class="card">
      <div class="card-top">
        <div>
          <p class="card-id">ID ${escapeHtml(card.id || '-')}</p>
          <h3>${escapeHtml(card.characterName)}</h3>
        </div>
        ${card.rarity !== null ? `<span class="rarity">★${card.rarity}</span>` : ''}
      </div>

      <div class="tags">
        ${colorTag('主属性', card.mainColor)}
        ${card.subColor ? colorTag('副属性', card.subColor) : ''}
        ${card.type ? tag(card.type) : ''}
        ${card.cost !== null ? tag(`コスト ${card.cost}`) : ''}
      </div>

      <div class="metrics">
        ${metric('攻撃倍率', card.attack, '倍')}
        ${metric('体力倍率', card.hp, '倍')}
        ${metric('回復倍率', card.recovery, '倍')}
        ${metric('加速数', card.accelAmount, '')}
      </div>

      <div class="card-details">
        ${detailRow('加速条件', card.accelCondition)}
        ${detailRow('加速対象色', card.accelColor)}
        ${detailRow('加速条件個数', card.accelRequired)}
        ${detailRow('注意点', card.notes)}
      </div>

      ${card.detailUrl ? `<a class="detail-link" href="${safeUrl(card.detailUrl)}" target="_blank" rel="noopener noreferrer">詳細を確認する</a>` : ''}
    </article>
  `).join('');
}
function tag(text) { return `<span class="tag">${escapeHtml(String(text))}</span>`; }
function colorTag(label, color) { return `<span class="tag color-${escapeHtml(String(color))}">${escapeHtml(label)}：${escapeHtml(String(color))}</span>`; }
function detailRow(label, value) { return value === '' || value === null ? '' : `<p><strong>${escapeHtml(label)}</strong><span>${escapeHtml(String(value))}</span></p>`; }
function metric(label, value, unit) { return value === null ? '' : `<div class="metric"><strong>${label}</strong><br>${value}${unit}</div>`; }
function escapeHtml(value) { return String(value).replace(/[&<>'"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[ch])); }
function safeUrl(url) { try { const u = new URL(url); return ['http:','https:'].includes(u.protocol) ? u.href : '#'; } catch { return '#'; } }

function saveToUrl(c) {
  const params = new URLSearchParams();
  Object.entries(c).forEach(([key, value]) => { if (value !== '') params.set(key, value); });
  history.replaceState(null, '', `${location.pathname}?${params.toString()}`);
}

function restoreFromUrl() {
  const params = new URLSearchParams(location.search);
  let restored = false;
  formIds.forEach(id => {
    if (params.has(id)) { $(id).value = params.get(id); restored = true; }
  });
  if (restored) search({ updateUrl: false });
}

function resetSearch() {
  formIds.forEach(id => $(id).value = '');
  $('advancedSearch').open = false;
  $('statusMessage').textContent = '';
  $('resultCount').textContent = '';
  $('results').innerHTML = '<p class="empty-message">検索条件を1つ以上選択してください。</p>';
  history.replaceState(null, '', location.pathname);
}


async function copyShareUrl() {
  const conditions = getConditions();
  if (hasAnyCondition(conditions)) saveToUrl(conditions);

  const url = location.href;
  try {
    await navigator.clipboard.writeText(url);
    showShareMessage('検索条件のURLをコピーしました。');
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = url;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand('copy');
    textarea.remove();
    showShareMessage(copied ? '検索条件のURLをコピーしました。' : 'URLをコピーできませんでした。');
  }
}

function showShareMessage(message) {
  $('statusMessage').textContent = message;
  $('statusMessage').classList.add('success');
  window.setTimeout(() => {
    if ($('statusMessage').textContent === message) {
      $('statusMessage').textContent = '';
      $('statusMessage').classList.remove('success');
    }
  }, 2500);
}
