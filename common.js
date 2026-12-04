// ============================================
// ОБЩИЕ СКРИПТЫ ДЛЯ ВСЕХ СТРАНИЦ GANGSQUAD
// ============================================

const SUPABASE_URL = 'https://kvsnluhesrwyloxmlrkt.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_AG6xNnRdIJVZXvvbH8_-3A_u58srwWe';
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ---------- Экранирование HTML (защита от XSS) ----------
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ---------- Иконки классов ----------
function getClassIcon(className) {
  if (!className) return '❓';
  const cls = className.toLowerCase();
  if (cls.includes('paladin') || cls.includes('avenger') || cls.includes('knight') || cls.includes('templar')) return '🛡️';
  if (cls.includes('gladiator') || cls.includes('warlord') || cls.includes('destroyer') || cls.includes('tyrant') || cls.includes('duelist') || cls.includes('dreadnought') || cls.includes('titan') || cls.includes('khavatari')) return '⚔️';
  if (cls.includes('hunter') || cls.includes('walker') || cls.includes('adventurer') || cls.includes('rider') || cls.includes('ghost hunter')) return '🗡️';
  if (cls.includes('hawkeye') || cls.includes('ranger') || cls.includes('sagittarius') || cls.includes('sentinel') || cls.includes('arbalester') || cls.includes('trickster')) return '🏹';
  if (cls.includes('sorcerer') || cls.includes('necromancer') || cls.includes('spellsinger') || cls.includes('spellhowler') || cls.includes('archmage') || cls.includes('soultaker') || cls.includes('muse') || cls.includes('screamer')) return '🪄';
  if (cls.includes('warlock') || cls.includes('summoner') || cls.includes('arcana lord') || cls.includes('elemental master') || cls.includes('spectral master')) return '🐾';
  if (cls.includes('bishop') || cls.includes('prophet') || cls.includes('elder') || cls.includes('cardinal') || cls.includes('hierophant') || cls.includes('saint')) return '✨';
  if (cls.includes('singer') || cls.includes('dancer') || cls.includes('muse')) return '🎵';
  if (cls.includes('overlord') || cls.includes('warcryer') || cls.includes('dominator') || cls.includes('doomcryer')) return '🔥';
  if (cls.includes('bounty') || cls.includes('warsmith') || cls.includes('seeker') || cls.includes('maestro')) return '⚒️';
  if (cls.includes('berserker') || cls.includes('soul breaker') || cls.includes('inspector') || cls.includes('doombringer') || cls.includes('soul hound') || cls.includes('judicator')) return '🌀';
  return '❓';
}

// ---------- Работа с датой/временем (всегда МСК) ----------
function getTodayMsk() {
  const formatter = new Intl.DateTimeFormat('ru-RU', {
    timeZone: 'Europe/Moscow',
    year: 'numeric', month: '2-digit', day: '2-digit'
  });
  const parts = formatter.formatToParts(new Date());
  const get = (t) => parts.find(p => p.type === t).value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

function formatDateMsk(d) {
  // d — объект Date, возвращает YYYY-MM-DD по МСК
  const formatter = new Intl.DateTimeFormat('ru-RU', {
    timeZone: 'Europe/Moscow', year: 'numeric', month: '2-digit', day: '2-digit'
  });
  const parts = formatter.formatToParts(d);
  const get = (t) => parts.find(p => p.type === t).value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

// Универсальный форматтер: принимает ISO-строку или Date, возвращает строку в МСК
function formatMsk(input, opts = {}) {
  if (!input) return '';
  const d = input instanceof Date ? input : new Date(input);
  if (isNaN(d.getTime())) return '';
  const defaultOpts = { timeZone: 'Europe/Moscow', dateStyle: 'short', timeStyle: 'short' };
  return d.toLocaleString('ru-RU', { ...defaultOpts, ...opts });
}

// Только дата в МСК
function formatDateOnlyMsk(input) {
  return formatMsk(input, { dateStyle: 'medium', timeStyle: undefined });
}

// Только время в МСК (ЧЧ:ММ)
function formatTimeMsk(input) {
  if (!input) return '';
  const d = input instanceof Date ? input : new Date(input);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('ru-RU', { timeZone: 'Europe/Moscow', hour: '2-digit', minute: '2-digit' });
}

// Дата + время по МСК из пары строк (date='YYYY-MM-DD', time='HH:MM') → ISO
function mskLocalToIso(dateStr, timeStr) {
  const [y, mo, d] = dateStr.split('-').map(Number);
  const [h, mi] = timeStr.split(':').map(Number);
  const asUtc = Date.UTC(y, mo - 1, d, h, mi, 0, 0);
  return new Date(asUtc - 3 * 60 * 60 * 1000).toISOString();
}

// ISO → { date: 'YYYY-MM-DD', time: 'HH:MM' } в МСК
function isoToMskParts(isoStr) {
  const formatter = new Intl.DateTimeFormat('ru-RU', {
    timeZone: 'Europe/Moscow',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: false
  });
  const parts = formatter.formatToParts(new Date(isoStr));
  const get = (t) => parts.find(p => p.type === t).value;
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    time: `${get('hour')}:${get('minute')}`
  };
}

// ---------- Toast-уведомления ----------
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed; top: 20px; right: 20px; z-index: 9999;
    padding: 15px 25px; border-radius: 8px; font-family: Inter, sans-serif;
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

// ---------- Имя для отображения ----------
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
// ОПРЕДЕЛЕНИЕ ID КАРТИНКИ ПО НАЗВАНИЮ СОБЫТИЯ
// ============================================
function resolveBossId(title) {
  if (!title) return '';
  const t = title.toLowerCase();

  // Эпические боссы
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

  // Осады замков
  if (t.includes('глудио') || t.includes('gludio')) return 'gludio';
  if (t.includes('дион') || t.includes('dion')) return 'dion';
  if (t.includes('гиран') || t.includes('giran')) return 'giran';
  if (t.includes('орен') || t.includes('oren')) return 'oren';
  if (t.includes('аден') || t.includes('aden')) return 'aden';
  if (t.includes('иннадрил') || t.includes('innadril')) return 'innadril';
  if (t.includes('годдард') || t.includes('goddard')) return 'goddard';
  if (t.includes('руна') || t.includes('runa') || t.includes('rune')) return 'rune';
  if (t.includes('шутгарт') || t.includes('shuttgart')) return 'shuttgart';

  // ТВ / Олимпиада / КМ / Инсты — картинок нет
  return '';
}

// ============================================
// HTML КАРТИНКИ С ЦЕПОЧКОЙ ФОРМАТОВ
// ============================================
// bossImageHtml('rune', 'Осада Руна', 'boss-img')
// Пробует .jpg → .png → .webp → fallback (эмодзи/логотип)
function bossImageHtml(id, alt, className = 'boss-img', fallbackEmoji = '⚔️') {
  if (!id) {
    const fbClass = className.replace('-img', '-img-fallback');
    return `<div class="${fbClass}">${fallbackEmoji}</div>`;
  }
  const safeAlt = escapeHtml(alt || id);
  const safeId = escapeHtml(id);
  // Уникальный onerror через data-атрибуты не сработает для img, поэтому встраиваем напрямую
  return `<img src="${safeId}.jpg" alt="${safeAlt}" class="${className}" loading="lazy"
    onerror="if(!this.dataset.step){this.dataset.step='1';this.src='${safeId}.png';}
             else if(this.dataset.step==='1'){this.dataset.step='2';this.src='${safeId}.webp';}
             else{this.outerHTML='<div class=\\'${className.replace('-img', '-img-fallback')}\\'>${fallbackEmoji}</div>';}">`;
}

// Универсальная безопасная подстановка текста в innerHTML — уже есть escapeHtml
