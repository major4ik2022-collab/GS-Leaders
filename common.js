// ============================================
// ОБЩИЕ СКРИПТЫ ДЛЯ ВСЕХ СТРАНИЦ GANGSQUAD
// ============================================

const SUPABASE_URL = 'https://kvsnluhesrwyloxmlrkt.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_AG6xNnRdIJVZXvvbH8_-3A_u58srwWe';
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ---------- Экранирование ----------
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Для вставки значения внутрь JS-строки в onclick="fn('...')"
function escapeAttr(str) {
  return escapeHtml(String(str ?? '').replace(/\\/g, '\\\\').replace(/'/g, "\\'"));
}

function debounce(fn, ms = 250) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}

// ---------- Иконки классов ----------
function getClassIcon(className) {
  if (!className) return '❓';
  const cls = className.toLowerCase();
  if (cls.includes('paladin') || cls.includes('avenger') || cls.includes('knight') || cls.includes('templar')) return '🛡️';
  if (cls.includes('gladiator') || cls.includes('warlord') || cls.includes('destroyer') || cls.includes('tyrant') || cls.includes('duelist') || cls.includes('dreadnought') || cls.includes('titan') || cls.includes('khavatari')) return '⚔️';
  if (cls.includes('hunter') || cls.includes('walker') || cls.includes('adventurer') || cls.includes('rider')) return '🗡️';
  if (cls.includes('hawkeye') || cls.includes('ranger') || cls.includes('sagittarius') || cls.includes('sentinel') || cls.includes('arbalester') || cls.includes('trickster')) return '🏹';
  if (cls.includes('sorcerer') || cls.includes('necromancer') || cls.includes('spellsinger') || cls.includes('spellhowler') || cls.includes('archmage') || cls.includes('soultaker') || cls.includes('screamer') || cls.includes('mystic muse')) return '🪄';
  if (cls.includes('warlock') || cls.includes('summoner') || cls.includes('arcana lord') || cls.includes('elemental master') || cls.includes('spectral master')) return '🐾';
  if (cls.includes('bishop') || cls.includes('prophet') || cls.includes('elder') || cls.includes('cardinal') || cls.includes('hierophant') || cls.includes('saint')) return '✨';
  if (cls.includes('singer') || cls.includes('dancer') || cls.includes('sword muse')) return '🎵';
  if (cls.includes('overlord') || cls.includes('warcryer') || cls.includes('dominator') || cls.includes('doomcryer')) return '🔥';
  if (cls.includes('bounty') || cls.includes('warsmith') || cls.includes('seeker') || cls.includes('maestro')) return '⚒️';
  if (cls.includes('berserker') || cls.includes('soul breaker') || cls.includes('inspector') || cls.includes('doombringer') || cls.includes('soul hound') || cls.includes('judicator')) return '🌀';
  return '❓';
}

// ---------- Дата/время (всегда МСК) ----------
const MSK_OFFSET_MS = 3 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_MS = 7 * DAY_MS;

function getTodayMsk() { return formatDateMsk(new Date()); }

function formatDateMsk(d) {
  const parts = new Intl.DateTimeFormat('ru-RU', {
    timeZone: 'Europe/Moscow', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(d);
  const get = (t) => parts.find(p => p.type === t).value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

function formatMsk(input, opts = {}) {
  if (!input) return '';
  const d = input instanceof Date ? input : new Date(input);
  if (isNaN(d.getTime())) return '';
  const defaultOpts = { timeZone: 'Europe/Moscow', dateStyle: 'short', timeStyle: 'short' };
  return d.toLocaleString('ru-RU', { ...defaultOpts, ...opts });
}

function formatDateOnlyMsk(input) {
  return formatMsk(input, { dateStyle: 'medium', timeStyle: undefined });
}

function formatTimeMsk(input) {
  if (!input) return '';
  const d = input instanceof Date ? input : new Date(input);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('ru-RU', { timeZone: 'Europe/Moscow', hour: '2-digit', minute: '2-digit' });
}

function mskLocalToIso(dateStr, timeStr) {
  const [y, mo, d] = dateStr.split('-').map(Number);
  const [h, mi] = timeStr.split(':').map(Number);
  return new Date(Date.UTC(y, mo - 1, d, h, mi, 0, 0) - MSK_OFFSET_MS).toISOString();
}

function isoToMskParts(isoStr) {
  const parts = new Intl.DateTimeFormat('ru-RU', {
    timeZone: 'Europe/Moscow', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: false
  }).formatToParts(new Date(isoStr));
  const get = (t) => parts.find(p => p.type === t).value;
  const hour = get('hour') === '24' ? '00' : get('hour');
  return { date: `${get('year')}-${get('month')}-${get('day')}`, time: `${hour}:${get('minute')}` };
}

function formatCountdown(ms) {
  if (ms < 0) ms = 0;
  const d = Math.floor(ms / DAY_MS);
  const h = Math.floor((ms % DAY_MS) / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  let t = '';
  if (d > 0) t += `${d}д `;
  if (d > 0 || h > 0) t += `${h}ч `;
  return t + `${m}м ${s}с`;
}

// ---------- Toast ----------
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed; top: 20px; right: 20px; z-index: 9999;
    padding: 14px 22px; border-radius: 8px; font-family: Inter, sans-serif;
    font-weight: 600; box-shadow: 0 5px 20px rgba(0,0,0,0.5);
    transition: all 0.3s; transform: translateX(120%);
    max-width: 360px; word-wrap: break-word;
    background: ${type === 'error' ? '#e74c3c' : type === 'success' ? '#39ff14' : '#0088cc'};
    color: ${type === 'success' ? '#000' : '#fff'};
  `;
  document.body.appendChild(toast);
  setTimeout(() => toast.style.transform = 'translateX(0)', 10);
  setTimeout(() => {
    toast.style.transform = 'translateX(120%)';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ---------- Имя ----------
function getDisplayName(p) {
  if (!p) return 'Без ника';
  if (p.ingame_name && p.ingame_name.trim() !== '') return p.ingame_name;
  if (p.username && p.username.trim() !== '') return p.username;
  return 'Без ника';
}

// ---------- Склонение ----------
function plural(n, one, few, many) {
  const mod10 = n % 10, mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
  return many;
}

// ============================================
// БОССЫ: ЕДИНЫЙ СПИСОК ДЛЯ САЙТА И АДМИНКИ
// day: 0 = Вс ... 6 = Сб, время в МСК
// ============================================
const DAY_NAMES = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

const EPIC_BOSSES = [
  { id: 'aq',        name: 'Queen Ant', icon: '👑', lvl: 85, day: 1, time: '20:30', aliveMin: 30 },
  { id: 'antharas',  name: 'Антарас',   icon: '🐉', lvl: 85, day: 1, time: '21:30', aliveMin: 30 },
  { id: 'baium',     name: 'Баюм',      icon: '⚡', lvl: 85, day: 2, time: '20:30', aliveMin: 30 },
  { id: 'orfen',     name: 'Орфен',     icon: '🌊', lvl: 85, day: 2, time: '21:30', aliveMin: 30 },
  { id: 'beleth',    name: 'Белеф',     icon: '👻', lvl: 85, day: 3, time: '20:30', aliveMin: 30 },
  { id: 'core',      name: 'Коре',      icon: '💎', lvl: 85, day: 3, time: '21:30', aliveMin: 30 },
  { id: 'valakas',   name: 'Валакас',   icon: '🔥', lvl: 85, day: 4, time: '21:30', aliveMin: 30 }
];

const DAILY_BOSSES = [
  { id: 'lindvior',  name: 'Линдвиор',      icon: '🐉', lvl: 85, day: 5, time: '12:30', aliveMin: 30 },
  { id: 'salamandr', name: 'Саламандр',     icon: '🦎', lvl: 85, day: 5, time: '20:00', aliveMin: 30 },
  { id: 'orfen',     name: 'Орфен (инст)',  icon: '🌊', lvl: 85, day: 6, time: '12:30', aliveMin: 30 },
  { id: 'fafurion',  name: 'Фафурион',      icon: '🐉', lvl: 85, day: 0, time: '12:30', aliveMin: 30 }
];

// Ближайший респаун в будущем (UTC ms), расчёт по МСК независимо от пояса посетителя
function getNextRespawn(day, timeStr) {
  const [h, m] = timeStr.split(':').map(Number);
  const n = new Date(Date.now() + MSK_OFFSET_MS);
  let t = Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate(), h, m, 0, 0);
  t += ((day - n.getUTCDay() + 7) % 7) * DAY_MS;
  t -= MSK_OFFSET_MS;
  if (t <= Date.now()) t += WEEK_MS;
  return t;
}

function computeBossState(boss) {
  const now = Date.now();
  const next = getNextRespawn(boss.day, boss.time);
  const prev = next - WEEK_MS;
  const aliveEnd = prev + boss.aliveMin * 60000;

  if (now >= prev && now <= aliveEnd) {
    const left = Math.floor((aliveEnd - now) / 1000);
    return { isAlive: true, statusText: '🔴 ЖИВ', timerText: `${Math.floor(left / 60)}м ${left % 60}с`, respawnTime: prev };
  }
  return { isAlive: false, statusText: '☠️ УБИТ', timerText: formatCountdown(next - now), respawnTime: next };
}

// ============================================
// ID КАРТИНКИ ПО НАЗВАНИЮ СОБЫТИЯ
// ============================================
function resolveBossId(title) {
  if (!title) return '';
  const t = title.toLowerCase();

  if (t.includes('queen ant') || t.includes('королева муравьёв') || t.includes('королева муравьев')) return 'aq';
  if (t.includes('valakas') || t.includes('валакас')) return 'valakas';
  if (t.includes('antharas') || t.includes('антарас')) return 'antharas';
  if (t.includes('baium') || t.includes('баюм')) return 'baium';
  if (t.includes('orfen') || t.includes('орфен')) return 'orfen';
  if (t.includes('beleth') || t.includes('белеф')) return 'beleth';
  if (t.includes('core') || t.includes('коре')) return 'core';
  if (t.includes('линдвиор') || t.includes('lindvior')) return 'lindvior';
  if (t.includes('саламандр') || t.includes('salamandr')) return 'salamandr';
  if (t.includes('фафурион') || t.includes('fafurion')) return 'fafurion';

  if (t.includes('глудио') || t.includes('gludio')) return 'gludio';
  if (t.includes('дион') || t.includes('dion')) return 'dion';
  if (t.includes('гиран') || t.includes('giran')) return 'giran';
  if (t.includes('орен') || t.includes('oren')) return 'oren';
  if (t.includes('аден') || t.includes('aden')) return 'aden';
  if (t.includes('иннадрил') || t.includes('innadril')) return 'innadril';
  if (t.includes('годдард') || t.includes('goddard')) return 'goddard';
  if (t.includes('руна') || t.includes('runa') || t.includes('rune')) return 'rune';
  if (t.includes('шутгарт') || t.includes('schuttgart')) return 'schuttgart';

  return '';
}

// ============================================
// HTML КАРТИНКИ С ЦЕПОЧКОЙ ФОРМАТОВ
// ============================================
function bossImageHtml(id, alt, className = 'boss-img', fallbackEmoji = '⚔️') {
  const fbClass = className.replace('-img', '-img-fallback');
  if (!id) return `<div class="${fbClass}">${fallbackEmoji}</div>`;
  const safeAlt = escapeHtml(alt || id);
  const safeId = escapeHtml(id);
  return `<img src="${safeId}.jpg" alt="${safeAlt}" class="${className}" loading="lazy"
    onerror="if(!this.dataset.step){this.dataset.step='1';this.src='${safeId}.png';}
             else if(this.dataset.step==='1'){this.dataset.step='2';this.src='${safeId}.webp';}
             else{this.outerHTML='<div class=\\'${fbClass}\\'>${fallbackEmoji}</div>';}">`;
}
