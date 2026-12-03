// ============================================
// ОБЩИЕ СКРИПТЫ ДЛЯ ВСЕХ СТРАНИЦ GANGSQUAD
// ============================================

// --- Инициализация Supabase ---
const SUPABASE_URL = 'https://kvsnluhesrwyloxmlrkt.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_AG6xNnRdIJVZXvvbH8_-3A_u58srwWe';
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// --- Функция: иконка класса Lineage 2 по названию ---
function getClassIcon(className) {
  if (!className) return '❓';
  const cls = className.toLowerCase();
  if (cls.includes('paladin') || cls.includes('avenger') || cls.includes('knight') || cls.includes('templar')) return '🛡️';
  if (cls.includes('gladiator') || cls.includes('warlord') || cls.includes('destroyer') || cls.includes('tyrant') || cls.includes('duelist') || cls.includes('dreadnought') || cls.includes('titan') || cls.includes('khavatari')) return '⚔️';
  if (cls.includes('hunter') || cls.includes('walker') || cls.includes('adventurer') || cls.includes('rider') || cls.includes('ghost')) return '🗡️';
  if (cls.includes('hawkeye') || cls.includes('ranger') || cls.includes('sagittarius') || cls.includes('sentinel')) return '🏹';
  if (cls.includes('sorcerer') || cls.includes('necromancer') || cls.includes('spellsinger') || cls.includes('spellhowler') || cls.includes('archmage') || cls.includes('soultaker') || cls.includes('muse') || cls.includes('screamer')) return '🪄';
  if (cls.includes('warlock') || cls.includes('summoner') || cls.includes('lord') || cls.includes('master')) return '🐾';
  if (cls.includes('bishop') || cls.includes('prophet') || cls.includes('elder') || cls.includes('cardinal') || cls.includes('hierophant') || cls.includes('saint')) return '✨';
  if (cls.includes('singer') || cls.includes('dancer')) return '🎵';
  if (cls.includes('overlord') || cls.includes('warcryer') || cls.includes('dominator') || cls.includes('doomcryer')) return '🔥';
  if (cls.includes('bounty') || cls.includes('warsmith') || cls.includes('seeker') || cls.includes('maestro')) return '⚒️';
  if (cls.includes('berserker') || cls.includes('breaker') || cls.includes('arbalester') || cls.includes('inspector') || cls.includes('doombringer') || cls.includes('hound') || cls.includes('trickster') || cls.includes('judicator')) return '🌀';
  return '❓';
}

// --- Функция: получить сегодняшнюю дату по МСК (YYYY-MM-DD) ---
function getTodayMsk() {
  const formatter = new Intl.DateTimeFormat('ru-RU', {
    timeZone: 'Europe/Moscow',
    year: 'numeric', month: '2-digit', day: '2-digit'
  });
  const parts = formatter.formatToParts(new Date());
  return `${parts.find(p => p.type === 'year').value}-${parts.find(p => p.type === 'month').value}-${parts.find(p => p.type === 'day').value}`;
}

// --- Функция: форматирование даты в YYYY-MM-DD ---
function formatDateMsk(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// --- Функция: показать уведомление (вместо alert) ---
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed; top: 20px; right: 20px; z-index: 9999;
    padding: 15px 25px; border-radius: 8px; font-family: Inter, sans-serif;
    font-weight: 600; box-shadow: 0 5px 20px rgba(0,0,0,0.5);
    transition: all 0.3s; transform: translateX(120%);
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
function getDisplayName(p) {
  if (!p) return 'Без ника';
  if (p.ingame_name && p.ingame_name.trim() !== '') return p.ingame_name;
  if (p.username && p.username.trim() !== '') return p.username;
  return 'Без ника';
}
