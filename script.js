// =====================================================================
//  script.js — Часть 1/5
//  Настройки, константы, скорости, цвета, модели, утилиты
// =====================================================================

// ---------- НАСТРОЙКИ SUPABASE ----------
const SUPABASE_URL = "https://mgpwkrbmsphlwdbbtvfn.supabase.co";
const SUPABASE_KEY = "sb_publishable_9L7aFTbolo46rOlp4QESag_Poc98FqK";
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const ADMIN_NICK = "Бебрежной";
const PAY_LINK = "https://www.tbank-online.com/rm/r_GhuHhUUkWc.rVJibcfGwS/2NsdO11374";

// ---------- ПЛАСТИК (ставки не менялись) ----------
const COLORS = [
  { name: "Белый",      rate: 1.1,  note: "Классика — самый доступный вариант" },
  { name: "Синий",      rate: 1.7,  limited: true, stockKey: "blueStock",      note: "Красивый глубокий цвет — остались последние остатки" },
  { name: "Голубой",    rate: 1.2,  limited: true, stockKey: "lightBlueStock", note: "Светлый нежный цвет — есть только у выбранных моделей" },
  { name: "Радужный",   rate: 2.0,  note: "Переливается всеми цветами — дорого, но эффектно" },
  { name: "Чёрный",     rate: 1.5,  note: "Глубокий матовый чёрный" },
  { name: "Оранжевый",  rate: 1.6,  note: "Яркий насыщенный оранжевый" },
  { name: "Прозрачный", rate: 1.4,  note: "Прозрачный пластик — эффект стекла" },
  { name: "Цветной",    rate: 1.35, note: "Белый + оранжевый, половина на половину", onlyFor: ["Брелок снеговик", "Minecraft снеговик с тыквой"] }
];

// ---------- ЦЕНА ----------
const PRICE_MULTIPLIER = 2.5;   // цена обычной = себестоимость × 2.5
const MIN_MARKUP = 1.1;         // пол: не ниже себестоимости × 1.1
const MIN_PRICE = 10;

// ---------- СКОРОСТИ (5 штук) ----------
// mult — множитель к цене обычной печати.
// Медленная дороже (качественнее), быстрая дешевле (проще).
const SPEEDS = [
  { name: "Очень медленная", pct: 25,  mult: 1.5,  note: "25% скорости принтера. Максимальная детализация, долго. +50% к цене" },
  { name: "Медленная",       pct: 50,  mult: 1.25, note: "50% скорости. Детализация выше стандарта. +25% к цене" },
  { name: "Обычная",         pct: 100, mult: 1,    note: "100% скорости. Стандартное качество" },
  { name: "Быстрая",         pct: 150, mult: 0.75, note: "150% скорости. Детали проще. −25% к цене" },
  { name: "Очень быстрая",   pct: 200, mult: 0.5,  note: "200% скорости (макс. принтера). Детали самые простые. −50% к цене" }
];

// ---------- ПРОМОКОДЫ (из массива, старые) ----------
// gift — одноразовый, хранится в таблице promocodes (см. SQL)
const PROMOCODES = [
  { code: "2027",    percent: 5 },
  { code: "bebra",   percent: 5 },
  { code: "LauerUp", percent: 5 }
];

const SECOND_PERCENT = 5;
const COURIER_PRICE = 59;
const SMALL_MODEL_GRAMS = 40;
const soldBase = 100;

// ---------- ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ ----------
let CURRENT_USER = null;
let CURRENT_PROFILE = null;

let cart = [];
let tipAmount = 0;
let appliedPromoCode = null;     // код из PROMOCODES или "gift"
let appliedPromoPercent = 0;     // процент активного промокода
let secondApplied = false;

let currentModel = null;

let filterMode = "all";
let visibleCount = 5;
const BATCH = 5;

let starFilter = 0;
let visibleReviews = 6;
let myStars = 0;

let lastOrderTotal = 0;

let chatChannel = null;
let ordersChannel = null;
let workerChatChannel = null;
let adminChatChannel = null;
let currentChatWorker = null;

let modelViewsCache = {};

// Абьюз-режим
let ABUSE = {
  active: false,
  percent: 35,
  expiresAt: 0,
  timerId: null,
  particleTimer: null,
  message: "",
  msgTimer: null
};

// =====================================================================
//  УТИЛИТЫ
// =====================================================================
function fmt(num) {
  return num.toLocaleString("ru-RU");
}

function fmtRate(num) {
  return String(num).replace(".", ",");
}

function norm(str) {
  if (!str) return "";
  return str.toLowerCase().replace(/ё/g, "е").trim();
}

function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, function(match) {
    const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return map[match];
  });
}

function hashStr(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function lev(a, b) {
  const m = a.length, n = b.length;
  const d = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) d[i][0] = i;
  for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }
  return d[m][n];
}

function fuzzyMatch(name, query) {
  const n = norm(name), q = norm(query);
  if (!q) return true;
  if (n.includes(q)) return true;
  const qWords = q.split(/\s+/).filter(Boolean);
  const nWords = n.split(/\s+/).filter(Boolean);
  return qWords.some(function(t) {
    return nWords.some(function(w) {
      if (t.length <= 3) return w.startsWith(t);
      return lev(w, t) <= Math.max(1, Math.floor(t.length / 4));
    });
  });
}

function getGuestInfo() {
  let guestNick = localStorage.getItem("guest_nick");
  let guestColor = localStorage.getItem("guest_color");
  if (!guestNick) {
    guestNick = "Гость " + Math.floor(Math.random() * 9000 + 1000);
    localStorage.setItem("guest_nick", guestNick);
  }
  if (!guestColor) {
    const list = ["#ff9800", "#4caf50", "#9c27b0", "#03a9f4", "#e91e63", "#607d8b"];
    guestColor = list[Math.floor(Math.random() * list.length)];
    localStorage.setItem("guest_color", guestColor);
  }
  return { nick: guestNick, color: guestColor };
}

// =====================================================================
//  КАРТИНКИ
// =====================================================================
const IMG = "img/";
const IMG_EXTS = [".jpeg", ".jpg", ".png"];

function imgSrcs(name) {
  return IMG_EXTS.map(function(ext) { return IMG + name + ext; });
}

function photoImg(name) {
  if (!name) return "";
  const all = imgSrcs(name);
  const fallbacks = all.slice(1).join(",");
  return '<img src="' + all[0] + '" data-fb="' + fallbacks + '" onerror="imgFallback(this)" alt="">';
}

function imgFallback(el) {
  const list = (el.dataset.fb || "").split(",").filter(Boolean);
  if (list.length) {
    el.src = list.shift();
    el.dataset.fb = list.join(",");
  } else {
    el.style.display = "none";
  }
}

// =====================================================================
//  МОДЕЛИ (описания — твои оригинальные)
// =====================================================================
const products = [
  { title: "Драконье яйцо", weight: 140, photo: "egg", photos: ["egg"], desc: "Подвижное яйцо, сегменты плавно скользят друг по другу при повороте. Залипательная вещь.", sale5: true, blueStock: 1, lightBlueStock: 0, sales: 0 },
  { title: "Раскладная катана", weight: 100, photo: "katana", photos: ["katana"], desc: "Складывающаяся катана. Раскладывается одним взмахом руки.", blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Волчок", weight: 40, photo: "top", photos: ["top"], desc: "Волчок включает в себя: рукоятку, гайку с зацепом и две палочки. Собирается без клея.", blueStock: 1, lightBlueStock: 1, sales: 0 },
  { title: "Свисток", weight: 10, photo: "whistle", photos: ["whistle"], desc: "Свистит очень громко — проверено. Пластика уходит минимум, поэтому он такой дешёвый.", blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Звездочка", weight: 30, photo: "star", photos: ["star"], desc: "Звёздочка: модель в звёздообразной форме, которая прикольно движется.", blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Елочка", weight: 25, photo: "tree", photos: ["tree"], desc: "Две детали проходят сквозь друг друга. Залипательно и успокаивает.", sale5: true, badges: ["ny"], blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Бесконечный куб", weight: 35, photo: "infcube", photos: ["infcube"], desc: "Куб, который можно выворачивать вечно. Классика антистрессов.", blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Куб", weight: 30, photo: "cube", photos: ["cube"], desc: "Жмёшь — куб складывается в ромб, жмёшь ещё — возвращается. Приятное ощущение.", blueStock: 1, lightBlueStock: 1, sales: 0 },
  { title: "Кольца", weight: 25, photo: "axis", photos: ["axis"], desc: "Кольца держатся друг на друге без клея и свободно крутятся. Компактный фиджет для рук.", blueStock: 1, lightBlueStock: 1, sales: 0 },
  { title: "Пружинное яйцо", weight: 15, photo: "springegg", photos: ["springegg"], desc: "Пружина в форме яйца: сжимается и расправляется обратно. Лёгкая и прикольная в руках.", sale5: true, badges: ["hit"], blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Подставка для учебников", weight: 65, photo: "stand", photos: ["stand"], isNew: true, desc: "Держит книгу или учебник. Устойчивая, не занимает весь стол.", blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Мини игра - Fast Sling Puck", weight: 55, photo: "sling", photos: ["sling"], isNew: true, desc: "Азартная игра на двоих: натягиваешь фишку резинкой и выстреливаешь её на половину соперника. Кто первым очистил свою сторону — победил. Резинки в комплект не входят.", blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Брелок снеговик", weight: 10, photo: "snowkey", photos: ["snowkey"], desc: "Брелок в стиле Minecraft со сменными головами: с тыквой, без тыквы и с дырочкой для подвеса.", sale5: true, badges: ["ny"], blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Minecraft снеговик с тыквой", weight: 10, photo: "snowpump", photos: ["snowpump"], desc: "Статуэтка снеговика из Minecraft с тыквой на голове. Устойчиво стоит на столе.", sale5: true, badges: ["ny"], blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Minecraft снеговик без тыквы", weight: 10, photo: "snowplain", photos: ["snowplain"], desc: "Статуэтка снеговика из Minecraft без тыквы.", sale5: true, badges: ["hit", "ny"], blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Снежколеп", weight: 65, photo: "snowball", photos: ["snowball"], desc: "Популярная модель, которая быстро делает идеальный снежок.", sale5: true, badges: ["ny"], blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Елочная игрушка 1", weight: 10, photo: "toy1", photos: ["toy1"], desc: "Елочная игрушка: 2 части соединяются, через дырку вешается верёвочка, и вешается на ёлку.", sale5: true, badges: ["ny"], blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Елочная игрушка 2", weight: 10, photo: "toy2", photos: ["toy2"], desc: "Елочная игрушка: 2 части соединяются, через дырку вешается верёвочка, и вешается на ёлку.", sale5: true, badges: ["ny"], blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Елочная игрушка 3", weight: 10, photo: "toy3", photos: ["toy3"], desc: "Елочная игрушка: 2 части соединяются, через дырку вешается верёвочка, и вешается на ёлку.", sale5: true, badges: ["ny"], blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Елочная игрушка 4", weight: 10, photo: "toy4", photos: ["toy4"], desc: "Елочная игрушка: 2 части соединяются, через дырку вешается верёвочка, и вешается на ёлку.", sale5: true, badges: ["ny"], blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Елочная игрушка 5", weight: 10, photo: "toy5", photos: ["toy5"], desc: "Елочная игрушка: 2 части соединяются, через дырку вешается верёвочка, и вешается на ёлку.", sale5: true, badges: ["ny"], blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Елочная игрушка 6", weight: 10, photo: "toy6", photos: ["toy6"], desc: "Елочная игрушка: 2 части соединяются, через дырку вешается верёвочка, и вешается на ёлку.", sale5: true, badges: ["ny"], blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Елочная игрушка 7", weight: 10, photo: "toy7", photos: ["toy7"], desc: "Елочная игрушка: 2 части соединяются, через дырку вешается верёвочка, и вешается на ёлку.", sale5: true, badges: ["ny"], blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Елочная игрушка 8", weight: 10, photo: "toy8", photos: ["toy8"], desc: "Елочная игрушка: 2 части соединяются, через дырку вешается верёвочка, и вешается на ёлку.", sale5: true, badges: ["ny"], blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Елочная игрушка 9", weight: 10, photo: "toy9", photos: ["toy9"], desc: "Елочная игрушка: 2 части соединяются, через дырку вешается верёвочка, и вешается на ёлку.", sale5: true, badges: ["ny"], blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Елочная игрушка 10", weight: 10, photo: "toy10", photos: ["toy10"], desc: "Елочная игрушка: 2 части соединяются, через дырку вешается верёвочка, и вешается на ёлку.", sale5: true, badges: ["ny"], blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Елочная игрушка 11", weight: 10, photo: "toy11", photos: ["toy11"], desc: "Елочная игрушка: 2 части соединяются, через дырку вешается верёвочка, и вешается на ёлку.", sale5: true, badges: ["ny"], blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Елочная игрушка 12", weight: 10, photo: "toy12", photos: ["toy12"], desc: "Елочная игрушка: 2 части соединяются, через дырку вешается верёвочка, и вешается на ёлку.", sale5: true, badges: ["ny"], blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Комплект формочек для печенья", weight: 50, photo: "cookie", photos: ["cookie"], desc: "Несколько формочек для печенья: раскатывается тесто, формочкой придавливаешь тесто — получается вырезка, которая отправляется в печь, и получается красивая печенька.", sale5: true, badges: ["ny"], blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Брелок дракон", weight: 10, photo: "dragon", photos: ["dragon"], desc: "Брелок в виде маленького дракончика — цепляется на связку ключей, рюкзак и т.п.", blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Подставка для геймпадов", weight: 35, photo: "padstand", photos: ["padstand"], desc: "Красивая подставка для игровых геймпадов PlayStation 5/4/3, Xbox One, 360, Series и других приставок.", blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Подставка для телефона", weight: 35, photo: "phonestand", photos: ["phonestand"], desc: "Подставка для телефона: можно поставить вертикально или горизонтально — удобно, когда ешь или когда телефон на зарядке.", blueStock: 0, lightBlueStock: 0, sales: 0 }
];

// === КОНЕЦ ЧАСТИ 1/5 ===
// =====================================================================
//  script.js — Часть 2/5
//  Цена (cost/обычная/скорости/абьюз), абьюз-баннер, каталог,
//  страница модели, страница заказа
// =====================================================================

// ---------- РАСЧЁТ ЦЕНЫ ----------
// себестоимость = вес × ставка_пластика
// обычная цена  = себестоимость × 2.5
// итог          = обычная × mult(скорости)
// при абьюзе:   mult = 1 (все скорости = обычная), затем −percent%
// пол:          не ниже себестоимость × 1.1
function calcPriceInfo(p, colorName, speedName) {
  const color = COLORS.find(c => c.name === colorName) || COLORS[0];
  const speed = SPEEDS.find(s => s.name === speedName) || SPEEDS[2]; // "Обычная"

  const cost = p.weight * color.rate;          // себестоимость
  const base = cost * PRICE_MULTIPLIER;        // цена обычной

  const mult = ABUSE.active ? 1 : speed.mult;
  let price = base * mult;

  if (ABUSE.active) {
    price = price * (1 - ABUSE.percent / 100);
  }

  // Пол — не ниже себестоимости × 1.1
  const floor = cost * MIN_MARKUP;
  if (price < floor) price = floor;
  if (price < MIN_PRICE) price = MIN_PRICE;

  return {
    cost: cost,          // себестоимость
    base: base,          // цена обычной до абьюза
    price: Math.round(price),
    abuse: ABUSE.active
  };
}

function calcPrice(p, colorName, speedName) {
  return calcPriceInfo(p, colorName, speedName).price;
}

function basePrice(p) {
  return calcPrice(p, COLORS[0].name, "Обычная");
}

function priceRowHTML(p) {
  const base = basePrice(p);

  // Обычный случай с постоянной скидкой −5%
  if (p.sale5 && !ABUSE.active) {
    const oldPrice = Math.max(base + 2, Math.round(base / 0.95));
    return '<span class="old-price">' + fmt(oldPrice) + ' ₽</span> ' +
           '<span class="price">' + fmt(base) + ' ₽</span> ' +
           '<span class="discount">скидка −5%</span>';
  }

  // Абьюз активен — показываем «старая обычная / новая со скидкой»
  if (ABUSE.active) {
    const oldP = Math.round(calcPriceInfo(p, COLORS[0].name, "Обычная").base);
    return '<span class="old-price">' + fmt(oldP) + ' ₽</span> ' +
           '<span class="price">' + fmt(base) + ' ₽</span> ' +
           '<span class="discount">🔥 −' + ABUSE.percent + '%</span>';
  }

  return '<span class="price">' + fmt(base) + ' ₽</span>';
}

// =====================================================================
//  АБЬЮЗ-РЕЖИМ
// =====================================================================

async function loadAbuseState() {
  const res = await sb.from("abuse_mode").select("*").eq("id", 1).single();

  if (res.error || !res.data) {
    ABUSE.active = false;
    ABUSE.message = "";
    return;
  }

  const row = res.data;
  const now = Date.now();
  const exp = row.expires_at ? new Date(row.expires_at).getTime() : 0;

  ABUSE.message = row.message || ""; // <-- новое: подтягиваем сообщение

  if (row.active && exp > now) {
    ABUSE.active = true;
    ABUSE.percent = row.percent || 35;
    ABUSE.expiresAt = exp;
    startAbuseBanner();
  } else {
    ABUSE.active = false;
    ABUSE.expiresAt = 0;
    stopAbuseBanner();
    if (row.active && exp <= now) {
      await sb.from("abuse_mode").update({ active: false, expires_at: null }).eq("id", 1);
    }
  }
}

function startAbuseBanner() {
  let banner = document.getElementById("abuse-banner");

  if (!banner) {
    banner = document.createElement("div");
    banner.id = "abuse-banner";
    banner.className = "abuse-banner";
    document.body.appendChild(banner);
  }

  banner.style.display = "flex";

  // <-- новое: пересобираем содержимое с блоком сообщения
  banner.innerHTML =
    '<div class="abuse-message" id="abuse-message"></div>' +
    '<div class="abuse-row">' +
      '<span>🔥 АБЬЮЗ: −' + ABUSE.percent + '% на всё! Все скорости по цене обычной</span>' +
      '<span class="abuse-timer" id="abuse-timer">--:--</span>' +
    '</div>';

  const msgEl = document.getElementById("abuse-message");
  if (msgEl) {
    msgEl.textContent = ABUSE.message || "";
    msgEl.style.display = ABUSE.message ? "block" : "none";
  }

  document.body.classList.add("abuse-active");

  if (ABUSE.timerId) clearInterval(ABUSE.timerId);
  updateAbuseTimer();
  ABUSE.timerId = setInterval(updateAbuseTimer, 1000);

  if (ABUSE.particleTimer) clearInterval(ABUSE.particleTimer);
  ABUSE.particleTimer = setInterval(spawnAbuseParticle, 180);
  spawnAbuseParticle();

  // <-- новое: опрос сообщения
  if (ABUSE.msgTimer) clearInterval(ABUSE.msgTimer);
  ABUSE.msgTimer = setInterval(refreshAbuseMessage, 5000);
}

function stopAbuseBanner() {
  const banner = document.getElementById("abuse-banner");
  if (banner) banner.style.display = "none";

  if (ABUSE.timerId) { clearInterval(ABUSE.timerId); ABUSE.timerId = null; }
  if (ABUSE.particleTimer) { clearInterval(ABUSE.particleTimer); ABUSE.particleTimer = null; }

  // <-- новое: чистим интервал сообщения
  if (ABUSE.msgTimer) { clearInterval(ABUSE.msgTimer); ABUSE.msgTimer = null; }

  document.body.classList.remove("abuse-active");
}

function updateAbuseTimer() {
  const el = document.getElementById("abuse-timer");
  const left = Math.max(0, ABUSE.expiresAt - Date.now());

  if (left <= 0) {
    ABUSE.active = false;
    stopAbuseBanner();
    sb.from("abuse_mode").update({ active: false, expires_at: null }).eq("id", 1);

    if (document.getElementById("admin-abuse-status")) renderAbuseAdminStatus();
    if (typeof renderCatalog === "function") renderCatalog();
    if (typeof renderCart === "function") renderCart();
    return;
  }

  if (el) {
    const totalSec = Math.floor(left / 1000);
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    el.textContent = String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }

  if (document.getElementById("admin-abuse-status")) renderAbuseAdminStatus();
}

// <-- новое: опрос сообщения с сервера
async function refreshAbuseMessage() {
  const res = await sb.from("abuse_mode").select("message").eq("id", 1).single();
  if (!res.data) return;

  ABUSE.message = res.data.message || "";

  const el = document.getElementById("abuse-message");
  if (el) {
    el.textContent = ABUSE.message;
    el.style.display = ABUSE.message ? "block" : "none";
  }
}

// <-- новое: отправка сообщения из админки
window.sendAbuseMessage = async function() {
  if (!CURRENT_USER || CURRENT_USER.user_metadata.nick !== ADMIN_NICK) {
    alert("Только админ может отправлять сообщения.");
    return;
  }

  const input = document.getElementById("admin-abuse-msg");
  const text = input ? input.value.trim() : "";

  const res = await sb.from("abuse_mode").update({ message: text }).eq("id", 1);
  if (res.error) {
    alert("Ошибка: " + res.error.message);
    return;
  }

  ABUSE.message = text;

  const el = document.getElementById("abuse-message");
  if (el) {
    el.textContent = text;
    el.style.display = text ? "block" : "none";
  }

  logAction("abuse_msg", "Сообщение абьюза: " + (text || "(пусто)"));
  alert("Сообщение отправлено!");
};

function spawnAbuseParticle() {
  if (!ABUSE.active) return;

  const emojis = ["🔥", "💥", "⚡", "🎉", "💰", "🎁", "⭐"];
  const em = emojis[Math.floor(Math.random() * emojis.length)];

  const p = document.createElement("div");
  p.className = "abuse-particle";
  p.textContent = em;
  p.style.left = Math.floor(Math.random() * 100) + "vw";
  p.style.animationDuration = (4 + Math.random() * 4) + "s, 3s";
  p.style.fontSize = (16 + Math.random() * 16) + "px";

  document.body.appendChild(p);
  setTimeout(() => p.remove(), 9000);
}

async function toggleAbuseMode() {
  if (!CURRENT_USER || CURRENT_USER.user_metadata.nick !== ADMIN_NICK) {
    alert("Только админ может управлять абьюз-режимом.");
    return;
  }

  if (ABUSE.active) {
    await sb.from("abuse_mode")
      .update({ active: false, expires_at: null })
      .eq("id", 1);

    ABUSE.active = false;
    stopAbuseBanner();
    logAction("abuse_off", "Абьюз выключен");
    alert("Абьюз выключен.");
  } else {
const exp = new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString();

    const res = await sb.from("abuse_mode")
      .upsert({
        id: 1,
        active: true,
        expires_at: exp,
        percent: 35
      }, { onConflict: "id" })
      .select()
      .single();

    if (res.error) {
      alert("Ошибка при включении абьюза: " + res.error.message);
      return;
    }

    ABUSE.active = true;
    ABUSE.percent = res.data.percent || 35;
    ABUSE.expiresAt = new Date(res.data.expires_at).getTime();
    ABUSE.message = res.data.message || ""; // <-- новое: сообщение из БД

    startAbuseBanner();
    logAction("abuse_on", "Абьюз включён на 4 часа, −" + ABUSE.percent + "%");
    alert("🔥 Абьюз включён на 4 часа!");
  }

  if (document.getElementById("admin-abuse-status")) renderAbuseAdminStatus();
  if (typeof renderCatalog === "function") renderCatalog();
  if (typeof renderCart === "function") renderCart();
}

function renderAbuseAdminStatus() {
  const el = document.getElementById("admin-abuse-status");
  const btn = document.getElementById("admin-abuse-toggle");
  if (!el || !btn) return;

  if (ABUSE.active) {
    const left = Math.max(0, ABUSE.expiresAt - Date.now());
    const min = Math.floor(left / 60000);
    const sec = Math.floor((left % 60000) / 1000);

    el.innerHTML =
      '<p>🔥 <b>Активен!</b> Осталось: ' +
      String(min).padStart(2, "0") + ":" + String(sec).padStart(2, "0") + '</p>' +
      '<p>Скидка: −' + ABUSE.percent + '% на все товары. Все скорости по цене обычной.</p>';

    btn.textContent = "Выключить досрочно";
  } else {
    el.innerHTML =
      "<p>Режим выключен. При включении: скидка 35% на всё, все скорости = цена обычной. Длительность: 1 час.</p>";
    btn.textContent = "Включить на 1 час";
  }

  // <-- новое: показываем поле сообщения только при активном абьюзе
  const wrap = document.getElementById("admin-abuse-msg-wrap");
  if (wrap) wrap.style.display = ABUSE.active ? "block" : "none";

  const msgInput = document.getElementById("admin-abuse-msg");
  if (msgInput && ABUSE.active && document.activeElement !== msgInput) {
    msgInput.value = ABUSE.message || "";
  }
}
// =====================================================================
//  ЛОГ ДЕЙСТВИЙ
// =====================================================================
async function logAction(action, details) {
  const actor = CURRENT_USER ? CURRENT_USER.user_metadata.nick : "Гость";
  await sb.from("action_log").insert([{ actor: actor, action: action, details: details || "" }]);
}

// =====================================================================
//  КАТАЛОГ
// =====================================================================
function getSortedProducts() {
  const searchInput = document.getElementById("catalog-search");
  const q = searchInput ? searchInput.value : "";

  let arr = products.filter(p => fuzzyMatch(p.title, q));

  if (filterMode === "new") arr = arr.filter(p => p.isNew);
  if (filterMode === "hit") arr = arr.filter(p => (p.badges && p.badges.includes("hit")) || (p.sales || 0) >= 3);
  if (filterMode === "ny") arr = arr.filter(p => p.badges && p.badges.includes("ny"));

  return arr;
}

function renderCatalog() {
  const grid = document.getElementById("catalog-grid");
  if (!grid) return;

  grid.innerHTML = "";
  const arr = getSortedProducts();
  const favs = getFavorites();

  if (arr.length === 0) {
    grid.innerHTML = '<p class="no-results">Ничего не нашлось 🤷 Попробуй другое название!</p>';
    const btn = document.getElementById("more-catalog"); if (btn) btn.style.display = "none";
    const cnt = document.getElementById("catalog-counter"); if (cnt) cnt.textContent = "";
    return;
  }

  const shown = arr.slice(0, visibleCount);

  shown.forEach((p, i) => {
    const card = document.createElement("div");
    card.className = "card" + (i === shown.length - 1 && visibleCount < arr.length ? " dim" : "");
    card.style.animationDelay = (i * 0.06) + "s";
    card.onclick = () => openModel(p.title);

    let badges = "";
    if (p.isNew) badges += '<span class="badge new">НОВИНКА</span>';
    if (p.badges && p.badges.includes("hit")) badges += '<span class="badge hit">ХИТ</span>';
    if (p.badges && p.badges.includes("ny")) badges += '<span class="badge ny">НОВОГОДНЕЕ</span>';

    const isFav = favs.includes(p.title) ? "active" : "";
    const views = modelViewsCache[p.title] || 0;

    card.innerHTML =
      '<button class="fav-btn ' + isFav + '" onclick="event.stopPropagation(); toggleFavorite(\'' + p.title.replace(/'/g, "\\'") + '\', this)">♥</button>' +
      '<div class="badges">' + badges + '</div>' +
      '<div class="photo">' + photoImg(p.photo) +
        '<div class="view-badge">👁 ' + views + '</div>' +
      '</div>' +
      '<div class="info">' +
        '<h3>' + p.title + '</h3>' +
        '<div class="weight">⚖️ ' + p.weight + ' г</div>' +
        '<div class="price-row">' + priceRowHTML(p) + '</div>' +
        '<div class="price-note">за белый пластик</div>' +
        '<button class="btn" onclick="event.stopPropagation(); openOrder(\'' + p.title.replace(/'/g, "\\'") + '\')">Купить</button>' +
      '</div>';

    grid.appendChild(card);
  });

  const cnt = document.getElementById("catalog-counter");
  if (cnt) cnt.textContent = "Показано " + Math.min(visibleCount, arr.length) + " из " + arr.length;

  const btn = document.getElementById("more-catalog");
  if (btn) {
    btn.style.display = visibleCount >= arr.length ? "none" : "inline-block";
    btn.textContent = "↓ Показать ещё " + Math.min(BATCH, arr.length - visibleCount);
  }
}

function setFilter(mode, btn) {
  filterMode = mode;
  visibleCount = BATCH;
  document.querySelectorAll("[data-filter]").forEach(b => b.classList.toggle("active", b === btn));
  renderCatalog();
}

function showMoreCatalog() {
  visibleCount = Math.min(visibleCount + BATCH, getSortedProducts().length);
  renderCatalog();
}

// =====================================================================
//  СТРАНИЦА МОДЕЛИ
// =====================================================================
function setMainPhoto(name, thumbEl) {
  const el = document.getElementById("model-photo");
  if (!el) return;

  el.innerHTML = name ? photoImg(name) : "";
  document.querySelectorAll("#model-thumbs .thumb").forEach(t => t.classList.remove("active"));
  if (thumbEl) thumbEl.classList.add("active");
}

function openModel(title) {
  const p = products.find(x => x.title === title);
  if (!p) return;

  currentModel = p;
  incrementView(p.title);

  document.getElementById("model-title").textContent = p.title;
  document.getElementById("model-price-row").innerHTML = priceRowHTML(p);
  document.getElementById("model-weight").textContent = "⚖️ Вес: " + p.weight + " г";
  document.getElementById("model-desc").textContent = p.desc || "Описание скоро появится.";

  document.getElementById("model-small-warn").style.display =
    p.weight <= SMALL_MODEL_GRAMS ? "block" : "none";

  document.getElementById("model-buy-btn").onclick = () => openOrder(p.title);

  const thumbsWrap = document.getElementById("model-thumbs");
  thumbsWrap.innerHTML = "";
  const allPhotos = (p.photos && p.photos.length) ? p.photos : [p.photo];

  for (let i = 0; i < 4; i++) {
    const t = document.createElement("div");
    t.className = "thumb";
    if (allPhotos[i]) {
      t.innerHTML = photoImg(allPhotos[i]);
      t.onclick = () => setMainPhoto(allPhotos[i], t);
      if (i === 0) t.classList.add("active");
    } else {
      t.classList.add("empty");
    }
    thumbsWrap.appendChild(t);
  }

  setMainPhoto(allPhotos[0], thumbsWrap.querySelector(".thumb:not(.empty)"));

  hideAllPages();
  document.getElementById("model-page").style.display = "block";
  document.getElementById("model-page").scrollIntoView({ behavior: "smooth" });
}

function closeModel() {
  document.getElementById("model-page").style.display = "none";
  document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
}

function hideAllPages() {
  const pages = ["model-page", "order-page", "cart-page", "receipt-page", "my-orders-page"];
  pages.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = "none";
  });
}

// =====================================================================
//  СТРАНИЦА ЗАКАЗА (выбор цвета и скорости)
// =====================================================================
function buildColorBlocks() {
  const block = document.getElementById("color-block");
  if (!block || !currentModel) return;

  const avail = COLORS.filter(c => !c.onlyFor || c.onlyFor.includes(currentModel.title));

  block.innerHTML = avail.map(c => {
    if (c.limited) {
      const stock = currentModel[c.stockKey] || 0;
      if (stock === 0) {
        return '<label class="speed-variant" style="opacity:.55;">' +
          '<input type="radio" name="color" value="' + c.name + '" disabled> ' +
          '<b>' + c.name + ' — ' + fmtRate(c.rate) + ' ₽/г</b>' +
          '<small>Распродано</small></label>';
      }
      return '<label class="speed-variant">' +
        '<input type="radio" name="color" value="' + c.name + '" onchange="updateTotal()"> ' +
        '<b>' + c.name + ' — ' + fmtRate(c.rate) + ' ₽/г</b>' +
        '<small>Осталось: ' + stock + ' шт.</small></label>';
    }
    const isChecked = (c.name === "Белый") ? " checked" : "";
    return '<label class="speed-variant">' +
      '<input type="radio" name="color" value="' + c.name + '"' + isChecked + ' onchange="updateTotal()"> ' +
      '<b>' + c.name + ' — ' + fmtRate(c.rate) + ' ₽/г</b>' +
      '<small>' + (c.note || "") + '</small></label>';
  }).join("");
}

function buildChoiceBlocks() {
  const el = document.getElementById("speed-block");
  if (!el) return;

  el.innerHTML = SPEEDS.map(s => {
    const isChecked = (s.name === "Обычная") ? " checked" : "";
    const abuseNote = (ABUSE.active && s.name !== "Обычная")
      ? ' <span style="color:#4caf50; font-weight:bold;">(по цене обычной)</span>'
      : "";

    return '<label class="speed-variant">' +
      '<input type="radio" name="speed" value="' + s.name + '"' + isChecked + ' onchange="updateTotal()"> ' +
      '<b>' + s.name + ' (' + s.pct + '%) × ' + fmtRate(s.mult) + '</b>' + abuseNote +
      '<small>' + s.note + '</small></label>';
  }).join("");
}

function updateTotal() {
  const p = currentModel;
  const box = document.getElementById("total-box");
  const warn = document.getElementById("fast-warn");
  if (!p || !box) return;

  const colorName = document.querySelector('input[name="color"]:checked')?.value || COLORS[0].name;
  const speedName = document.querySelector('input[name="speed"]:checked')?.value || "Обычная";

  const color = COLORS.find(c => c.name === colorName);
  const speed = SPEEDS.find(s => s.name === speedName);

  const info = calcPriceInfo(p, colorName, speedName);

  if (warn) {
    warn.classList.toggle("show",
      p.weight <= SMALL_MODEL_GRAMS && (speed.name === "Быстрая" || speed.name === "Очень быстрая")
    );
  }

  box.style.display = "block";

  let html = "";
  html += '<div class="line"><span>Модель: ' + p.title + ' (' + p.weight + ' г)</span><span></span></div>';
  html += '<div class="line"><span>Пластик: ' + color.name + ' — ' + fmtRate(color.rate) + ' ₽/г</span><span>' + fmt(Math.round(info.cost)) + ' ₽</span></div>';

  if (ABUSE.active) {
    html += '<div class="line"><span>🔥 Абьюз: все скорости = обычная, скидка −' + ABUSE.percent + '%</span><span style="color:#e65100;">активен</span></div>';
  } else {
    const multPct = Math.round((speed.mult - 1) * 100);
    html += '<div class="line"><span>Скорость: ' + speed.name + ' (' + speed.pct + '%) × ' + fmtRate(speed.mult) + '</span><span>' + (multPct > 0 ? "+" : "") + multPct + '%</span></div>';
  }

  if (p.sale5 && !ABUSE.active) {
    html += '<div class="line"><span>Постоянная скидка −5%</span><span style="color:#66bb6a;">уже в цене</span></div>';
  }

  html += '<div class="line total"><span>Цена этой модели:</span><span style="color:var(--accent-dark);">' + fmt(info.price) + ' ₽</span></div>';

  box.innerHTML = html;
}

function openOrder(title) {
  currentModel = products.find(x => x.title === title);
  const nameEl = document.getElementById("order-product-name");
  if (!nameEl) return;

  nameEl.textContent = "Модель: " + title;

  hideAllPages();
  document.getElementById("order-page").style.display = "block";

  buildColorBlocks();
  buildChoiceBlocks();

  document.getElementById("order-page").scrollIntoView({ behavior: "smooth" });
  updateTotal();
}

function attachOrderForm() {
  const f = document.getElementById("order-form");
  if (!f) return;

  f.addEventListener("submit", function(e) {
    e.preventDefault();
    if (!currentModel) return;

    const colorName = document.querySelector('input[name="color"]:checked')?.value || COLORS[0].name;
    const speedName = document.querySelector('input[name="speed"]:checked')?.value || "Обычная";

    const existing = cart.find(it =>
      it.title === currentModel.title &&
      it.color === colorName &&
      it.speed === speedName
    );

    if (existing) {
      existing.qty = (existing.qty || 1) + 1;
    } else {
      cart.push({
        title: currentModel.title,
        color: colorName,
        speed: speedName,
        qty: 1
      });
    }

    saveCart();
    updateCartCount();
    openCart();
    alert("🛒 Добавлено в корзину!");
  });
}

// === КОНЕЦ ЧАСТИ 2/5 ===
// =====================================================================
//  script.js — Часть 3/5
//  Корзина, промокоды (включая gift через БД), оплата с cost_total/abuse
// =====================================================================

// ---------- ЗАГРУЗКА КОРЗИНЫ ИЗ localStorage ----------
try {
  cart = JSON.parse(localStorage.getItem("my_cart") || "[]");
} catch (e) {
  cart = [];
}
cart.forEach(it => { if (!it.qty) it.qty = 1; });

// ---------- СОХРАНЕНИЕ / СЧЁТЧИК ----------
function saveCart() {
  localStorage.setItem("my_cart", JSON.stringify(cart));
}

function updateCartCount() {
  const n = cart.reduce((sum, it) => sum + (it.qty || 1), 0);
  const el = document.getElementById("cart-count");
  if (el) {
    el.textContent = n;
    el.style.display = n ? "inline-block" : "none";
  }
}

// ---------- ОТКРЫТИЕ / ЗАКРЫТИЕ ----------
function openCart() {
  hideAllPages();
  const cartPage = document.getElementById("cart-page");
  if (!cartPage) return;
  cartPage.style.display = "block";
  renderCart();
  cartPage.scrollIntoView({ behavior: "smooth" });
}

function closeCart() {
  const cartPage = document.getElementById("cart-page");
  if (cartPage) cartPage.style.display = "none";
  const cat = document.getElementById("catalog");
  if (cat) cat.scrollIntoView({ behavior: "smooth" });
}

// ---------- ИЗМЕНЕНИЕ КОЛИЧЕСТВА ----------
function removeFromCart(index) {
  cart.splice(index, 1);
  saveCart();
  updateCartCount();
  renderCart();
}

function incQty(index) {
  const it = cart[index];
  if (!it) return;
  it.qty = (it.qty || 1) + 1;
  saveCart();
  updateCartCount();
  renderCart();
}

function decQty(index) {
  const it = cart[index];
  if (!it) return;
  if ((it.qty || 1) > 1) {
    it.qty = (it.qty || 1) - 1;
    saveCart();
    updateCartCount();
    renderCart();
  } else {
    removeFromCart(index);
  }
}

// ---------- ЧАЕВЫЕ ----------
function setTip(amount) {
  tipAmount = amount;
  const note = document.getElementById("tip-note");
  if (note) note.textContent = "Чаевые: " + amount + " ₽";

  document.querySelectorAll(".tip-btn").forEach(b => {
    const isZero = (b.textContent === "Без чаевых");
    b.classList.toggle("active",
      isZero ? amount === 0 : b.textContent === amount + " ₽"
    );
  });

  updateCart();
}

// ---------- ТЕЛЕФОН ----------
function formatPhone(input) {
  let d = input.value.replace(/\D/g, "");
  if (d.startsWith("8")) d = "7" + d.slice(1);
  if (!d.startsWith("7")) d = "7" + d;
  d = d.slice(0, 11);

  let out = "+7";
  if (d.length > 1) out += " (" + d.slice(1, 4);
  if (d.length >= 5) out += ") " + d.slice(4, 7);
  if (d.length >= 8) out += "-" + d.slice(7, 9);
  if (d.length >= 10) out += "-" + d.slice(9, 11);

  input.value = out;
}

// =====================================================================
//  ПРОМОКОДЫ
// =====================================================================
// Логика:
//   • second — многоразовый, складывается, −5% на курьера.
//   • 2027 / bebra / LauerUp — из массива PROMOCODES, −5%, «помечаются» в localStorage.
//   • gift — из таблицы promocodes в БД, одноразовый, −25%.
//     Проверка used при применении. Пометка used в момент оплаты (атомарно).

function getUsedPromosLocal() {
  if (!CURRENT_USER) return [];
  try {
    return JSON.parse(
      localStorage.getItem("used_promos_" + norm(CURRENT_USER.user_metadata.nick)) || "[]"
    );
  } catch (e) { return []; }
}

function markPromoUsedLocal(code) {
  if (!CURRENT_USER) return;
  const used = getUsedPromosLocal();
  if (!used.includes(code.toLowerCase())) {
    used.push(code.toLowerCase());
    localStorage.setItem(
      "used_promos_" + norm(CURRENT_USER.user_metadata.nick),
      JSON.stringify(used)
    );
  }
}

async function applyPromoBtn() {
  const input = document.getElementById("promo-input");
  const status = document.getElementById("promo-status");
  if (!input || !status) return;

  const raw = input.value.trim();
  if (!raw) {
    status.textContent = "";
    status.className = "promo-status";
    return;
  }

  const low = raw.toLowerCase();

  // ---- second ----
  if (low === "second") {
    secondApplied = true;
    status.textContent = "✅ second: −5% на курьера (складывается с другими)";
    status.className = "promo-status ok";
    input.value = "";
    renderPromoChips();
    updateCart();
    return;
  }

  // ---- Сначала пробуем БД (gift и любые будущие) ----
  try {
    const dbRes = await sb.from("promocodes")
      .select("*")
      .eq("code", low)
      .eq("active", true)
      .single();

    if (dbRes.data) {
      const row = dbRes.data;

      if (row.used) {
        status.textContent = "❌ Промокод " + row.code + " уже использован";
        status.className = "promo-status bad";
        return;
      }

      appliedPromoCode = row.code;
      appliedPromoPercent = row.percent;

      status.textContent = "✅ Промокод " + row.code + ": −" + row.percent + "%";
      status.className = "promo-status ok";
      input.value = "";
      renderPromoChips();
      updateCart();
      return;
    }
  } catch (e) {
    // .single() может кинуть ошибку, если не найдено — это нормально, идём дальше
  }

  // ---- Fallback: массив PROMOCODES ----
  const found = PROMOCODES.find(p => p.code.toLowerCase() === low);
  if (!found) {
    status.textContent = "❌ Промокод не найден.";
    status.className = "promo-status bad";
    return;
  }

  if (getUsedPromosLocal().includes(found.code.toLowerCase())) {
    status.textContent = "❌ Этот промокод уже использован.";
    status.className = "promo-status bad";
    return;
  }

  appliedPromoCode = found.code;
  appliedPromoPercent = found.percent;

  status.textContent = "✅ Промокод " + found.code + ": −" + found.percent + "%";
  status.className = "promo-status ok";
  input.value = "";
  renderPromoChips();
  updateCart();
}

function renderPromoChips() {
  const wrap = document.getElementById("promo-chips");
  if (!wrap) return;

  let h = "";

  if (appliedPromoCode) {
    h += '<span class="promo-chip">' + appliedPromoCode +
         ' −' + appliedPromoPercent + '%' +
         '<button type="button" onclick="clearPromo()">✕</button></span>';
  }

  if (secondApplied) {
    h += '<span class="promo-chip">second −' + SECOND_PERCENT + '% курьер' +
         '<button type="button" onclick="clearSecond()">✕</button></span>';
  }

  wrap.innerHTML = h;
}

function clearPromo() {
  appliedPromoCode = null;
  appliedPromoPercent = 0;
  renderPromoChips();
  updateCart();
}

function clearSecond() {
  secondApplied = false;
  renderPromoChips();
  updateCart();
}

function activePromo() {
  if (!appliedPromoCode) return null;
  return {
    code: appliedPromoCode,
    percent: appliedPromoPercent
  };
}

// =====================================================================
//  СУММЫ КОРЗИНЫ
// =====================================================================
function cartSums() {
  let subtotal = 0;
  let promoBase = 0;
  let costTotal = 0;
  const lines = [];

  cart.forEach(it => {
    const p = products.find(x => x.title === it.title);
    const qty = it.qty || 1;
    const unit = p ? calcPrice(p, it.color, it.speed) : 0;
    const price = unit * qty;

    subtotal += price;
    if (p) {
      promoBase += price;
      const c = COLORS.find(c => c.name === it.color) || COLORS[0];
      costTotal += p.weight * c.rate * qty;
    }

    lines.push(
      '<div class="line">' +
        '<span>' + it.title + ' (' + it.color + ', ' + it.speed + ') ×' + qty + '</span>' +
        '<span>' + fmt(price) + ' ₽</span>' +
      '</div>'
    );
  });

  return {
    subtotal: subtotal,
    promoBase: promoBase,
    costTotal: Math.round(costTotal),
    lines: lines
  };
}

// =====================================================================
//  РЕНДЕР КОРЗИНЫ
// =====================================================================
function renderCart() {
  const wrap = document.getElementById("cart-items");
  const checkout = document.getElementById("cart-checkout");
  if (!wrap || !checkout) return;

  if (cart.length === 0) {
    wrap.innerHTML = '<p class="cart-empty">Корзина пуста 🛒<br>Выбери модель в каталоге и добавь её!</p>';
    checkout.style.display = "none";
    return;
  }

  checkout.style.display = "block";

  wrap.innerHTML = cart.map((it, i) => {
    const p = products.find(x => x.title === it.title);
    const qty = it.qty || 1;
    const price = p ? calcPrice(p, it.color, it.speed) * qty : 0;

    return '<div class="cart-item">' +
      '<div class="ci-info">' +
        '<b>' + it.title + '</b>' +
        '<small>' + (p ? p.weight + ' г · ' : '') + it.color + ' · ' + it.speed + '</small>' +
      '</div>' +
      '<div class="ci-qty">' +
        '<button type="button" onclick="decQty(' + i + ')">−</button>' +
        '<span>' + qty + '</span>' +
        '<button type="button" onclick="incQty(' + i + ')">+</button>' +
      '</div>' +
      '<span class="ci-price">' + fmt(price) + ' ₽</span>' +
      '<button type="button" class="ci-del" onclick="removeFromCart(' + i + ')">✕</button>' +
    '</div>';
  }).join("");

  updateCart();
}

function updateCart() {
  if (cart.length === 0) return;

  const box = document.getElementById("cart-total-box");
  const payBtn = document.getElementById("cart-pay-btn");
  if (!box) return;

  const sums = cartSums();
  const promo = activePromo();

  let afterPromo = sums.subtotal;
  let promoLine = "";

  if (promo) {
    const disc = Math.round(sums.promoBase * promo.percent / 100);
    afterPromo = sums.subtotal - disc;
    promoLine = '<div class="line">' +
      '<span>Промокод ' + promo.code + ': −' + promo.percent + '%</span>' +
      '<span style="color:#66bb6a;">−' + fmt(disc) + ' ₽</span>' +
    '</div>';
  }

  const pickup = document.querySelector('input[name="pickup"]:checked')?.value || "";
  const isCourier = pickup.includes("Курьер");
  const courierFinal = isCourier
    ? (secondApplied ? Math.round(COURIER_PRICE * (1 - SECOND_PERCENT / 100)) : COURIER_PRICE)
    : 0;

  const total = afterPromo + courierFinal + tipAmount;

  box.innerHTML = sums.lines.join("") +
    '<div class="line"><span>Сумма за модели</span><span>' + fmt(sums.subtotal) + ' ₽</span></div>' +
    promoLine +
    '<div class="line"><span>' +
      (isCourier ? 'Курьер' + (secondApplied ? ' · second −' + SECOND_PERCENT + '%' : '') : 'Самовывоз (школа №65)') +
    '</span><span>' + (isCourier ? '+' + fmt(courierFinal) : '0') + ' ₽</span></div>' +
    '<div class="line"><span>Чаевые</span><span>+' + fmt(tipAmount) + ' ₽</span></div>' +
    '<div class="line total"><span>Итого:</span><span style="color:var(--accent-dark);">' + fmt(total) + ' ₽</span></div>';

  if (payBtn) payBtn.textContent = "Оплатить · " + fmt(total) + " ₽";
}

// ====================================================================
//  ОПЛАТА (с cost_total и abuse_applied)
// =====================================================================
async function payCart() {
  const fioEl = document.getElementById("f-fio");
  const phoneEl = document.getElementById("f-phone");
  const fio = fioEl ? fioEl.value.trim() : "";
  const phone = phoneEl ? phoneEl.value.trim() : "";

  if (!fio || phone.replace(/\D/g, "").length < 11) {
    alert("Заполни имя и номер телефона — иначе мы не сможем связаться!");
    return;
  }

  const addressEl = document.getElementById("f-address");
  const commentEl = document.getElementById("f-comment");

  const pickup = document.querySelector('input[name="pickup"]:checked')?.value || "Самовывоз";
  const isCourier = pickup.includes("Курьер");

  if (isCourier) {
    const addr = addressEl ? addressEl.value.trim() : "";
    if (!addr) {
      alert("Для доставки курьером укажи адрес дома!");
      if (addressEl) addressEl.focus();
      return;
    }
  }

  // ---- Капча + согласие ----
  const payQ = document.getElementById("pay-captcha-q");
  const payA = document.getElementById("pay-captcha-a");
  if (payQ && payA) {
    if (!document.getElementById("pay-agree")?.checked) {
      alert("Нужно согласиться с условиями заказа и оплаты.");
      return;
    }
    if (payA.value.trim() !== payQ.dataset.answer) {
      alert("❌ Неверный ответ на проверку. Попробуй ещё раз.");
      if (typeof refreshPayCaptcha === "function") refreshPayCaptcha();
      return;
    }
  }

  const sums = cartSums();
  const promo = activePromo();
  const disc = promo ? Math.round(sums.promoBase * promo.percent / 100) : 0;

  // ---- Скидка 40% в день рождения ----
  let birthdayDiscount = 0;
  if (CURRENT_USER) {
    const pRes = await sb.from("profiles")
      .select("birthday")
      .eq("user_id", CURRENT_USER.id)
      .single();

    if (pRes.data && pRes.data.birthday) {
      const b = new Date(pRes.data.birthday);
      const now = new Date();
      if (b.getDate() === now.getDate() && b.getMonth() === now.getMonth()) {
        birthdayDiscount = Math.round(sums.subtotal * 0.4);
      }
    }
  }

  const courierFinal = isCourier
    ? (secondApplied ? Math.round(COURIER_PRICE * (1 - SECOND_PERCENT / 100)) : COURIER_PRICE)
    : 0;

  const total = Math.max(0, sums.subtotal - disc - birthdayDiscount + courierFinal + tipAmount);
  const user = CURRENT_USER;
  const nick = user ? user.user_metadata.nick : null;

  // ---- Промокод из БД (gift): атомарная проверка used ----
  let dbPromoUsed = false;
  if (promo) {
    const arrPromo = PROMOCODES.find(p => p.code.toLowerCase() === promo.code.toLowerCase());
    if (!arrPromo) {
      const upd = await sb.from("promocodes")
        .update({
          used: true,
          used_by: nick || "Гость",
          used_at: new Date().toISOString()
        })
        .eq("code", promo.code)
        .eq("used", false)
        .select();

      if (upd.error) {
        alert("Ошибка проверки промокода: " + upd.error.message);
        return;
      }

      if (!upd.data || upd.data.length === 0) {
        alert("Промокод «" + promo.code + "» уже использован! Убери его из корзины и попробуй снова.");
        return;
      }

      dbPromoUsed = true;
    }
  }

  const orderData = {
    client_nick: nick || "Гость",
    client_phone: phone,
    items: cart.map(it => {
      const p = products.find(x => x.title === it.title);
      const qty = it.qty || 1;
      return {
        title: it.title,
        color: it.color,
        speed: it.speed,
        qty: qty,
        price: (p ? calcPrice(p, it.color, it.speed) : 0) * qty
      };
    }),
    subtotal: sums.subtotal,
    promoCode: promo ? promo.code : null,
    promoDisc: disc + birthdayDiscount,
    secondApplied: secondApplied,
    pickup: pickup,
    courierFinal: courierFinal,
    tip: tipAmount,
    total: total,
    fio: fio,
    phone: phone,
    address: isCourier ? addressEl.value.trim() : "",
    comment: commentEl ? commentEl.value : "",
    userNick: nick,
    pickup_type: isCourier ? "courier" : "pickup",
    status: "pending",
    cost_total: sums.costTotal,
    abuse_applied: ABUSE.active,
    birthday_disc: birthdayDiscount
  };

  const res = await sb.from("orders").insert([orderData]).select().single();

  if (res.error) {
    alert("Ошибка при создании заказа: " + res.error.message);
    return;
  }

  orderData.id = res.data.id;
  localStorage.setItem("last_order", JSON.stringify(orderData));

  if (promo && !dbPromoUsed) {
    markPromoUsedLocal(promo.code);
  }

  logAction("order_created", "Заказ №" + res.data.id.slice(0, 6) + " на " + total + " ₽");
  markDailyFlag("order");
  await awardTickets(2, "Заказ");

  // ---- Уведомление в чат ----
  await sb.from("chat_messages").insert([{
    nick: "🤖 Система",
    text: "Новый заказ №" + res.data.id.slice(0, 6) + " на сумму " + total + " ₽ от " + (nick || "Гость")
  }]);

  cart = [];
  saveCart();
  tipAmount = 0;
  appliedPromoCode = null;
  appliedPromoPercent = 0;
  secondApplied = false;
  updateCartCount();

  window.location.href = "checkout.html";
}


// === КОНЕЦ ЧАСТИ 3/5 ===
// =====================================================================
//  script.js — Часть 4/5
//  Авторизация, аватарки, уведомления, отзывы, работа, админка (начало)
// =====================================================================

// =====================================================================
//  АВТОРИЗАЦИЯ
// =====================================================================
window.openAuth = function() {
  const m = document.getElementById("auth-modal");
  if (!m) return;
  m.classList.add("open");
  switchAuthTab(CURRENT_USER ? "login" : "reg");
};

function closeAuth() {
  const m = document.getElementById("auth-modal");
  if (m) m.classList.remove("open");
}

function switchAuthTab(t) {
  const tl = document.getElementById("tab-login");
  const tr = document.getElementById("tab-reg");
  const al = document.getElementById("auth-login");
  const ar = document.getElementById("auth-reg");

  if (tl) tl.classList.toggle("active", t === "login");
  if (tr) tr.classList.toggle("active", t === "reg");
  if (al) al.style.display = t === "login" ? "block" : "none";
  if (ar) ar.style.display = t === "reg" ? "block" : "none";
}

function validNick(n) {
  return /^[A-Za-zА-Яа-яЁё0-9_\- ]{3,20}$/.test(n);
}

async function doRegister() {
  const nickEl  = document.getElementById("reg-nick");
  const phoneEl = document.getElementById("reg-phone");
  const emailEl = document.getElementById("reg-email");
  const p1El    = document.getElementById("reg-pass");
  const p2El    = document.getElementById("reg-pass2");
  const errEl   = document.getElementById("reg-err");

  if (!nickEl || !phoneEl || !emailEl || !p1El || !p2El || !errEl) return;

  const nick  = nickEl.value.trim();
  const phone = phoneEl.value.trim();
  const email = emailEl.value.trim();
  const p1    = p1El.value;
  const p2    = p2El.value;

  if (!validNick(nick)) { errEl.textContent = "Ник: 3–20 символов, буквы/цифры/пробел/_/-"; return; }
  if (phone.replace(/\D/g, "").length < 11) { errEl.textContent = "Проверь номер телефона."; return; }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { errEl.textContent = "Проверь почту."; return; }
  if (p1.length < 6) { errEl.textContent = "Пароль — минимум 6 символов."; return; }
  if (p1 !== p2) { errEl.textContent = "Пароли не совпадают."; return; }
    // ---- Капча + согласие ----
  const regQ = document.getElementById("reg-captcha-q");
  const regA = document.getElementById("reg-captcha-a");
  if (regQ && regA) {
    if (!document.getElementById("reg-agree")?.checked) {
      errEl.textContent = "Нужно согласиться с условиями и политикой конфиденциальности.";
      return;
    }
    if (regA.value.trim() !== regQ.dataset.answer) {
      errEl.textContent = "❌ Неверный ответ на проверку. Попробуй ещё раз.";
      refreshRegCaptcha();
      return;
    }
  }
  const btn = document.querySelector("#auth-reg .btn");
  const oldText = btn.textContent;
  btn.textContent = "Создаём...";
  btn.disabled = true;

  const res = await sb.auth.signUp({
    email: email,
    password: p1,
    options: { data: { nick: nick, phone: phone } }
  });

  if (res.error) {
    btn.textContent = oldText;
    btn.disabled = false;
    errEl.textContent = "Ошибка: " + res.error.message;
    return;
  }

      if (res.data.user) {
    const birthdayEl = document.getElementById("reg-birthday");
    const birthday = (birthdayEl && birthdayEl.value) ? birthdayEl.value : null;

    await sb.from("profiles").insert([{
      user_id: res.data.user.id,
      nick: nick,
      role: "client",
      email: email,
      birthday: birthday
    }]);

    const loginRes = await sb.auth.signInWithPassword({
      email: email,
      password: p1
    });

    btn.textContent = oldText;
    btn.disabled = false;

    if (loginRes.error) {
      errEl.textContent = "Аккаунт создан, но войти не удалось: " + loginRes.error.message;
      return;
    }

    alert("🎉 Аккаунт создан! Ник «" + nick + "» закреплён за тобой.");
    closeAuth();
    if (document.getElementById("job-auth-required")) renderJobsPage();
  }
}

async function doLogin() {
  const emailEl = document.getElementById("login-nick");
  const passEl  = document.getElementById("login-pass");
  const errEl   = document.getElementById("login-err");

  if (!emailEl || !passEl || !errEl) return;

  const email = emailEl.value.trim();
  const pass  = passEl.value;

  if (!email || !pass) {
    errEl.textContent = "Введи почту и пароль.";
    return;
  }

  const btn = document.querySelector("#auth-login .btn");
  const oldText = btn.textContent;
  btn.textContent = "Входим...";
  btn.disabled = true;

  const res = await sb.auth.signInWithPassword({
    email: email,
    password: pass
  });

  btn.textContent = oldText;
  btn.disabled = false;

  if (res.error) {
    errEl.textContent = "❌ Неверная почта или пароль.";
    return;
  }

  closeAuth();
  alert("С возвращением, " + (res.data.user.user_metadata.nick || "друг") + "! 👋");
  if (document.getElementById("job-auth-required")) renderJobsPage();
}

async function logout() {
  await sb.auth.signOut();
  alert("Вышел из аккаунта. До встречи!");
  if (document.getElementById("job-auth-required")) renderJobsPage();
}

async function handleAvatarUpload(input) {
  if (!CURRENT_USER) {
    alert("Войди в аккаунт, чтобы менять аватарку!");
    return;
  }
  const file = input.files[0];
  if (!file) return;

  const fileName = CURRENT_USER.id + "_" + Date.now() + "." + file.name.split(".").pop();

  const uploadRes = await sb.storage.from("avatars").upload(fileName, file);
  if (uploadRes.error) {
    alert("Ошибка загрузки: " + uploadRes.error.message);
    return;
  }

  const urlRes = sb.storage.from("avatars").getPublicUrl(fileName);
  const publicUrl = urlRes.data.publicUrl;

  await sb.from("profiles").update({ avatar_url: publicUrl }).eq("user_id", CURRENT_USER.id);
  await sb.auth.updateUser({ data: { avatar_url: publicUrl } });

  CURRENT_USER.user_metadata.avatar_url = publicUrl;
  updateAuthUI();
  alert("Аватарка обновлена!");
}

function updateAuthUI() {
  const label = document.getElementById("auth-user-label");
  const btn   = document.getElementById("auth-btn");
  const out   = document.getElementById("auth-out");
  const cartLink = document.querySelector(".cart-link");

  if (CURRENT_USER) {
    const nick   = CURRENT_USER.user_metadata?.nick || CURRENT_USER.email;
    const avatar = CURRENT_USER.user_metadata?.avatar_url;

    // Кнопка «Мои заказы»
    if (cartLink && !document.getElementById("my-orders-nav-btn")) {
      const myOrdersBtn = document.createElement("a");
      myOrdersBtn.id = "my-orders-nav-btn";
      myOrdersBtn.className = "cart-link";
      myOrdersBtn.style.marginRight = "10px";
      myOrdersBtn.href = "my-orders.html";
      myOrdersBtn.innerHTML = "📦 Мои заказы";
      cartLink.parentNode.insertBefore(myOrdersBtn, cartLink);
    }

    if (label) {
      label.style.display = "flex";
      label.style.alignItems = "center";
      label.style.gap = "8px";
      label.style.cursor = "pointer";
      label.onclick = function() {
        const inp = document.getElementById("avatar-upload");
        if (inp) inp.click();
      };
      if (avatar) {
        label.innerHTML = '<img src="' + avatar + '" style="width:32px;height:32px;border-radius:50%;object-fit:cover;"> <span>' + nick + '</span>';
      } else {
        label.innerHTML = "👤 " + nick;
      }
    }
    if (btn) btn.textContent = "Аккаунт";
    if (out) out.style.display = "inline-block";
  } else {
    if (document.getElementById("my-orders-nav-btn")) {
      document.getElementById("my-orders-nav-btn").remove();
    }
    if (label) { label.style.display = "none"; label.innerHTML = ""; }
    if (btn) btn.textContent = "Войти";
    if (out) out.style.display = "none";
  }

  // Форма отзыва
  const hint = document.getElementById("review-auth-hint");
  const ok   = document.getElementById("review-auth-ok");
  if (hint && ok) {
    if (CURRENT_USER) {
      hint.style.display = "none";
      ok.style.display = "block";
      const revNick = document.getElementById("review-nick");
      if (revNick) revNick.textContent = CURRENT_USER.user_metadata.nick;
    } else {
      hint.style.display = "block";
      ok.style.display = "none";
    }
  }

  // Ссылка «Админка» — только для ADMIN_NICK
  const existingAdminLink = document.getElementById("admin-nav-link");
  if (CURRENT_USER && CURRENT_USER.user_metadata.nick === ADMIN_NICK) {
    if (!existingAdminLink) {
      const nav = document.querySelector("nav");
      if (nav) {
        const a = document.createElement("a");
        a.id = "admin-nav-link";
        a.href = "admin.html";
        a.textContent = "👑 Админка";
        a.style.color = "red";
        a.style.fontWeight = "bold";
        nav.appendChild(a);
      }
    }
  } else {
    if (existingAdminLink) existingAdminLink.remove();
  }
}

// =====================================================================
//  УВЕДОМЛЕНИЯ (красные кружочки)
// =====================================================================
async function checkNotifications() {
  // Чат
  const chatReq = await sb.from("chat_messages")
    .select("created_at")
    .order("created_at", { ascending: false })
    .limit(1);

  if (chatReq.data && chatReq.data.length > 0) {
    const lastChatTime = new Date(chatReq.data[0].created_at).getTime();
    const lastRead = parseInt(localStorage.getItem("last_chat_read") || "0");

    if (lastChatTime > lastRead && window.location.pathname.indexOf("chat.html") === -1) {
      showBadge("nav-link-chat", "!");
    } else {
      hideBadge("nav-link-chat");
    }
  }

  // Работа (сообщения от админа)
  if (CURRENT_USER && CURRENT_USER.user_metadata.nick !== ADMIN_NICK) {
    const nick = CURRENT_USER.user_metadata.nick;
    const msgsReq = await sb.from("worker_messages")
      .select("created_at")
      .eq("worker_nick", nick)
      .eq("sender", "admin")
      .order("created_at", { ascending: false })
      .limit(1);

    if (msgsReq.data && msgsReq.data.length > 0) {
      const lastMsgTime = new Date(msgsReq.data[0].created_at).getTime();
      const lastRead = parseInt(localStorage.getItem("last_work_read") || "0");

      if (lastMsgTime > lastRead && window.location.pathname.indexOf("jobs.html") === -1) {
        showBadge("nav-link-jobs", "!");
      } else {
        hideBadge("nav-link-jobs");
      }
    }
  }

  // Заказы (для админа)
  if (document.getElementById("admin-orders-badge")) {
    const ordReq = await sb.from("orders").select("id").eq("status", "pending");
    const badge = document.getElementById("admin-orders-badge");
    if (ordReq.data && ordReq.data.length > 0) {
      badge.textContent = ordReq.data.length;
      badge.style.display = "inline-block";
    } else {
      badge.style.display = "none";
    }
  }
}

function showBadge(linkId, text) {
  const nav = document.querySelector("nav");
  if (!nav) return;
  nav.querySelectorAll("a").forEach(a => {
    if (a.getAttribute("href").includes(linkId.replace("nav-link-", ""))) {
      let b = a.querySelector(".nav-badge");
      if (!b) {
        b = document.createElement("span");
        b.className = "nav-badge";
        a.appendChild(b);
      }
      b.textContent = text;
      b.style.display = "inline-block";
    }
  });
}

function hideBadge(linkId) {
  const nav = document.querySelector("nav");
  if (!nav) return;
  nav.querySelectorAll("a").forEach(a => {
    if (a.getAttribute("href").includes(linkId.replace("nav-link-", ""))) {
      const b = a.querySelector(".nav-badge");
      if (b) b.style.display = "none";
    }
  });
}

// =====================================================================
//  ОТЗЫВЫ
// =====================================================================
async function renderReviews() {
  const grid = document.getElementById("reviews-grid");
  if (!grid) return;

  const res = await sb.from("reviews").select("*").order("created_at", { ascending: false });
  if (res.error) return;

  grid.innerHTML = "";
  const all = res.data.filter(r => starFilter === 0 || r.stars === starFilter);
  const shown = all.slice(0, visibleReviews);
  const isAdmin = CURRENT_USER && CURRENT_USER.user_metadata.nick === ADMIN_NICK;
  const myVotes = JSON.parse(localStorage.getItem("my_review_votes") || "{}");

  if (all.length === 0) {
    grid.innerHTML = '<p class="no-results">Пока нет отзывов с такой оценкой — будь первым!</p>';
  }

  shown.forEach(r => {
    const div = document.createElement("div");
    div.className = "review";
    const starsHtml = r.stars == null
      ? '<div class="stars empty">☆☆☆☆☆</div>'
      : '<div class="stars">' + "★".repeat(r.stars) + "☆".repeat(5 - r.stars) + '</div>';
    const delBtn = isAdmin
      ? '<button onclick="deleteReview(\'' + r.id + '\')" style="float:right; background:none; border:none; color:#ef5350; cursor:pointer;">✕</button>'
      : "";
    const vote = myVotes[r.id] || "";
    const likeClass = vote === "like" ? "active" : "";
    const dislikeClass = vote === "dislike" ? "active" : "";

    div.innerHTML = starsHtml + delBtn +
      '<div class="text">«' + (r.text || "") + '»</div>' +
      '<div class="author">' + (r.nick || "Гость") + '</div>' +
      '<div class="review-likes">' +
        '<button class="like-btn ' + likeClass + '" onclick="voteReview(\'' + r.id + '\', \'like\')">👍 ' + (r.likes || 0) + '</button>' +
        '<button class="dislike-btn ' + dislikeClass + '" onclick="voteReview(\'' + r.id + '\', \'dislike\')">👎 ' + (r.dislikes || 0) + '</button>' +
      '</div>';
    grid.appendChild(div);
  });

  const wrap = document.getElementById("reviews-more-wrap");
  if (wrap) wrap.style.display = visibleReviews >= all.length ? "none" : "block";
}

window.voteReview = async function(id, type) {
  let myVotes = JSON.parse(localStorage.getItem("my_review_votes") || "{}");
  if (myVotes[id]) { alert("Ты уже голосовал за этот отзыв!"); return; }
  myVotes[id] = type;
  localStorage.setItem("my_review_votes", JSON.stringify(myVotes));

  const res = await sb.from("reviews").select("likes, dislikes").eq("id", id).single();
  if (type === "like") {
    await sb.from("reviews").update({ likes: (res.data.likes || 0) + 1 }).eq("id", id);
  } else {
    await sb.from("reviews").update({ dislikes: (res.data.dislikes || 0) + 1 }).eq("id", id);
  }
  renderReviews();
};

window.deleteReview = async function(id) {
  if (!confirm("Удалить этот отзыв?")) return;
  await sb.from("reviews").delete().eq("id", id);
  renderReviews();
};

function setStarFilter(v, btn) {
  starFilter = v;
  document.querySelectorAll("[data-star]").forEach(b => b.classList.toggle("active", b === btn));
  renderReviews();
}

function showMoreReviews() {
  visibleReviews += 6;
  renderReviews();
}

function setStars(n) {
  myStars = n;
  document.querySelectorAll("#star-input button").forEach((b, i) => b.classList.toggle("on", i < n));
}

async function submitReview() {
  if (await isCurrentUserMuted()) {
  alert("Вы заглушены (мут). Подождите или обратитесь к админу.");
  return;
}
  if (!CURRENT_USER) { alert("Войди в аккаунт, чтобы оставить отзыв!"); return; }
  const textEl = document.getElementById("r-text");
  if (!textEl) return;
  const text = textEl.value.trim();

  if (!text || myStars < 1 || myStars > 5) {
    alert("Напиши текст отзыва и поставь оценку (1–5 звёзд).");
    return;
  }

  const res = await sb.from("reviews").insert([{
    nick: CURRENT_USER.user_metadata.nick,
    stars: myStars,
    text: text
  }]);

  if (res.error) { alert("Ошибка отправки: " + res.error.message); return; }

  textEl.value = "";
  myStars = 0;
  document.querySelectorAll("#star-input button").forEach(b => b.classList.remove("on"));
  alert("Спасибо за отзыв! ⭐");
  markDailyFlag("chat");
  await awardTickets(1, "Отзыв");
}

// =====================================================================
//  РАБОТА (JOBS.HTML)
// =====================================================================
async function getCurrentProfile() {
  if (!CURRENT_USER) return null;
  const res = await sb.from("profiles").select("*").eq("user_id", CURRENT_USER.id).single();
  CURRENT_PROFILE = res.data;
  return res.data;
}

async function renderJobsPage() {
  const authHint = document.getElementById("job-auth-required");
  const selection = document.getElementById("job-selection");
  const dashes = {
    advertiser: document.getElementById("job-dashboard-advertiser"),
    courier:    document.getElementById("job-dashboard-courier"),
    seller:     document.getElementById("job-dashboard-seller")
  };

  if (!authHint || !selection) return;

  authHint.style.display = "none";
  selection.style.display = "none";
  Object.values(dashes).forEach(d => { if (d) d.style.display = "none"; });

  if (!CURRENT_USER) {
    authHint.style.display = "block";
    return;
  }

  const profile = await getCurrentProfile();
  const job = profile && profile.job ? profile.job : null;

  if (!job) {
    selection.style.display = "block";
    return;
  }

  if (dashes[job]) dashes[job].style.display = "block";
  if (job === "courier") initCourierOrders();
  initWorkerChat();

  localStorage.setItem("last_work_read", Date.now());
  hideBadge("nav-link-jobs");
}

async function joinJob(job) {
  if (!CURRENT_USER) { openAuth(); return; }
  const profile = await getCurrentProfile();
  if (!profile) return;

  const res = await sb.from("profiles").update({ job: job }).eq("id", profile.id);
  if (res.error) { alert("Ошибка: " + res.error.message); return; }

  renderJobsPage();
  const names = { advertiser: "Рекламщик 📢", courier: "Курьер 🚚", seller: "Продавец 🧑‍💼" };
  alert("Поздравляем! Ты теперь " + (names[job] || job));
}

async function leaveJob() {
  if (!CURRENT_USER || !confirm("Уволиться?")) return;
  const profile = await getCurrentProfile();
  if (profile) {
    await sb.from("profiles").update({ job: null }).eq("id", profile.id);
  }

  if (ordersChannel) { sb.removeChannel(ordersChannel); ordersChannel = null; }
  if (workerChatChannel) { sb.removeChannel(workerChatChannel); workerChatChannel = null; }

  renderJobsPage();
}

function calcCourierFee() {
  const base = 60;
  const d = document.getElementById("calc-damage")?.checked ? -20 : 0;
  const f = document.getElementById("calc-fast")?.checked ? 15 : 0;
  const w = document.getElementById("calc-weather")?.checked ? 7 : 0;
  const h = document.getElementById("calc-heavy")?.checked ? 10 : 0;
  const el = document.getElementById("courier-fee-result");
  if (el) el.textContent = fmt(Math.max(0, base + d + f + w + h)) + " ₽";
}

async function initCourierOrders() {
  const list = document.getElementById("courier-orders-list");
  if (!list) return;
  const profile = await getCurrentProfile();
  if (!profile) return;

  async function loadOrders() {
    const res = await sb.from("orders")
      .select("*")
      .eq("pickup_type", "courier")
      .order("created_at", { ascending: false });

    list.innerHTML = "";

    if (!res.data || res.data.length === 0) {
      list.innerHTML = '<p style="color:var(--text-sec);">Пока нет новых заказов.</p>';
      return;
    }

    res.data.forEach(o => {
      const isMine = o.claimed_by === profile.id;
      const isOther = o.claimed_by && !isMine;
      const isDone = o.status === "done" || o.status === "shipping";

      const div = document.createElement("div");
      div.className = "cart-item";
      div.style.marginBottom = "10px";
      div.style.opacity = (isOther || isDone) ? "0.5" : "1";

      let statusHtml = "";
      if (isDone) {
        statusHtml = '<div style="color:#4caf50;">Выполнен</div>';
      } else if (isOther) {
        statusHtml = '<div style="color:#ef5350;">Занят</div>';
      } else if (isMine) {
        statusHtml = '<div style="color:#4caf50;font-weight:bold;">Везёшь ты</div>';
      } else {
        statusHtml = '<button class="btn" onclick="claimOrder(\'' + o.id + '\')">Взять</button>';
      }

      if (isOther) div.style.textDecoration = "line-through";

      const itemNames = o.items.map(i => i.title).join(", ");
      div.innerHTML = '<div style="flex:1;"><b>' + itemNames + '</b><br><small>' + (o.address || "—") + '</small></div><div>' + statusHtml + '</div>';
      list.appendChild(div);
    });
  }

  window.claimOrder = async function(id) {
    const res = await sb.from("orders")
      .update({ status: "shipping", claimed_by: profile.id })
      .eq("id", id)
      .eq("status", "printing")
      .select();

    if (res.data.length === 0) {
      alert("Заказ еще не готов к доставке (или уже взят другим курьером)!");
    }
  };

  if (ordersChannel) sb.removeChannel(ordersChannel);
  ordersChannel = sb.channel("orders")
    .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, loadOrders)
    .subscribe();

  loadOrders();
}

async function initWorkerChat() {
  const boxes = document.querySelectorAll(".worker-chat-box");
  if (boxes.length === 0) return;
  const nick = CURRENT_USER ? CURRENT_USER.user_metadata.nick : null;
  if (!nick) return;

  async function loadMsgs() {
    const res = await sb.from("worker_messages")
      .select("*")
      .eq("worker_nick", nick)
      .order("created_at");

    boxes.forEach(box => {
      box.innerHTML = "";
      if (!res.data || res.data.length === 0) {
        box.innerHTML = '<p style="color:var(--text-sec);font-size:.85rem;">Нет сообщений от админа.</p>';
        return;
      }
      res.data.forEach(m => {
        const isMe = m.sender === "worker";
        const time = new Date(m.created_at).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
        const div = document.createElement("div");
        div.style.alignSelf = isMe ? "flex-end" : "flex-start";
        div.style.background = isMe ? "#ff9800" : "#4caf50";
        div.style.color = isMe ? "#1a1a2e" : "#fff";
        div.style.padding = "6px 10px";
        div.style.borderRadius = "10px";
        div.style.fontSize = ".9rem";
        div.innerHTML = '<div>' + escapeHTML(m.text) + '</div><div style="font-size:.7rem; opacity:0.7; text-align:right;">' + time + '</div>';
        box.appendChild(div);
      });
      box.scrollTop = box.scrollHeight;
    });
  }

  window.sendWorkerMessage = async function() {
    const inputs = document.querySelectorAll(".worker-chat-input");
    let text = "";
    inputs.forEach(i => { if (i.value.trim()) text = i.value.trim(); });
    if (!text) return;

    await sb.from("worker_messages").insert([{ worker_nick: nick, sender: "worker", text: text }]);
    inputs.forEach(i => { i.value = ""; });
  };

  if (workerChatChannel) sb.removeChannel(workerChatChannel);
  workerChatChannel = sb.channel("worker-" + nick)
    .on("postgres_changes", { event: "*", schema: "public", table: "worker_messages", filter: "worker_nick=eq." + nick }, loadMsgs)
    .subscribe();

  loadMsgs();
}

// =====================================================================
//  АДМИНКА — переключение вкладок
// =====================================================================
// =====================================================================
//  АДМИНКА — переключение вкладок
// =====================================================================
window.showAdminTab = function(tab, btnEl) {
  const ids = [
    "dashboard", "orders", "workers", "chats",
    "promocodes", "abuse", "prices", "reviews",
    "content", "log", "users", "giveaways"
  ];

  ids.forEach(id => {
    const el = document.getElementById("admin-tab-" + id);
    if (el) el.style.display = (id === tab) ? "block" : "none";
  });

  document.querySelectorAll("#admin-tabs .admin-tab").forEach(b => b.classList.remove("active"));
  if (btnEl) btnEl.classList.add("active");

  if (tab === "dashboard")  renderAdminDashboard();
  if (tab === "orders")     renderAdminOrders();
  if (tab === "workers")    renderAdminWorkers();
  if (tab === "chats")      renderAdminChatsList();
  if (tab === "promocodes") renderAdminPromocodes();
  if (tab === "abuse")      renderAbuseAdminStatus();
  if (tab === "reviews")    renderAdminReviews();
  if (tab === "content")    renderAdminContent();
  if (tab === "log")        renderAdminLog();
  if (tab === "users")      renderAdminUsers();
  if (tab === "giveaways")  renderAdminGiveaways();
};

async function renderAdminUsers() {
  const list = document.getElementById("admin-users-list");
  if (!list) return;

  const res = await sb.from("profiles").select("*").order("created_at", { ascending: false });
  if (!res.data) { list.innerHTML = "<p>Нет пользователей.</p>"; return; }

  list.innerHTML = "";
  for (const p of res.data) {
    const ord = await sb.from("orders").select("id").eq("userNick", p.nick);
    const orderCount = ord.data ? ord.data.length : 0;

    const div = document.createElement("div");
    div.className = "cart-item";
    div.style.flexDirection = "column";
    div.style.alignItems = "stretch";
    div.style.gap = "8px";

    const isMuted = p.muted_until && new Date(p.muted_until).getTime() > Date.now();

    div.innerHTML =
      '<div style="display:flex;gap:12px;align-items:center;">' +
        (p.avatar_url ? '<img src="' + p.avatar_url + '" style="width:40px;height:40px;border-radius:50%;object-fit:cover;">' : '👤') +
        '<div>' +
          '<b>' + p.nick + '</b> ' + (p.job ? '· ' + p.job : '') +
          (p.banned ? ' <span style="color:#ef5350;">[БАН]</span>' : '') +
          (isMuted ? ' <span style="color:#ff9800;">[МУТ до ' + new Date(p.muted_until).toLocaleTimeString("ru-RU", {hour:"2-digit",minute:"2-digit"}) + ']</span>' : '') +
          '<br><small style="color:var(--text-sec);">' + (p.email || "—") + ' · заказов: ' + orderCount + ' · ДР: ' + (p.birthday || "—") + '</small>' +
        '</div>' +
      '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;">' +
        '<button class="btn" style="padding:4px 10px;font-size:.8rem;" onclick="adminToggleBan(\'' + p.id + '\', ' + !p.banned + ')">' + (p.banned ? 'Разбанить' : 'Забанить') + '</button>' +
        '<button class="btn" style="padding:4px 10px;font-size:.8rem;background:#ff9800;" onclick="adminMuteUser(\'' + p.id + '\')">Мут 1 час</button>' +
        '<button class="btn" style="padding:4px 10px;font-size:.8rem;background:#777;" onclick="adminUnmuteUser(\'' + p.id + '\')">Снять мут</button>' +
      '</div>';
    list.appendChild(div);
  }
}

window.adminToggleBan = async function(profileId, banned) {
  const reason = banned ? prompt("Причина бана (видна пользователю):", "Нарушение правил") || "" : "";
  await sb.from("profiles").update({ banned: banned, ban_reason: reason }).eq("id", profileId);
  logAction("ban", (banned ? "Забанен: " : "Разбанен: ") + profileId.slice(0,6));
  renderAdminUsers();
};

window.adminMuteUser = async function(profileId) {
  const until = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  await sb.from("profiles").update({ muted_until: until, mute_reason: "Спам / нарушение" }).eq("id", profileId);
  renderAdminUsers();
};

window.adminUnmuteUser = async function(profileId) {
  await sb.from("profiles").update({ muted_until: null, mute_reason: null }).eq("id", profileId);
  renderAdminUsers();
};
// =====================================================================
//  АДМИНКА — инициализация (при загрузке admin.html)
// =====================================================================
async function initAdminPage() {
  if (!document.getElementById("admin-worker-list")) return;
  renderAdminDashboard();
}

// =====================================================================
//  АДМИНКА — ДАШБОРД
// =====================================================================
async function renderAdminDashboard() {
  const res = await sb.from("orders").select("*");
  if (res.error || !res.data) return;

  const orders = res.data;
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const weekStart = Date.now() - 7 * 24 * 60 * 60 * 1000;

  let todayRev = 0, weekRev = 0, todayCount = 0, weekCount = 0, todayMargin = 0;

  orders.forEach(o => {
    const t = new Date(o.created_at).getTime();
    const total = o.total || 0;
    const cost = o.cost_total || 0;

    if (t >= todayStart) {
      todayRev += total;
      todayCount++;
      todayMargin += (total - cost);
    }
    if (t >= weekStart) {
      weekRev += total;
      weekCount++;
    }
  });

  const set = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  set("stat-today-rev", fmt(todayRev) + " ₽");
  set("stat-week-rev", fmt(weekRev) + " ₽");
  set("stat-today-orders", String(todayCount));
  set("stat-week-orders", String(weekCount));
  set("stat-today-margin", fmt(Math.round(todayMargin)) + " ₽");
  set("stat-avg-check", weekCount > 0 ? fmt(Math.round(weekRev / weekCount)) + " ₽" : "—");

  // Топ-3 модели
  const modelCount = {};
  orders.forEach(o => {
    if (!o.items) return;
    o.items.forEach(it => {
      modelCount[it.title] = (modelCount[it.title] || 0) + (it.qty || 1);
    });
  });

  const top = Object.entries(modelCount).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const topEl = document.getElementById("admin-top-models");
  if (topEl) {
    if (top.length === 0) {
      topEl.innerHTML = '<p style="color:var(--text-sec);">Пока нет заказов.</p>';
    } else {
      topEl.innerHTML = top.map((item, i) =>
        '<div style="padding:8px 0; border-bottom:1px solid var(--border); display:flex; justify-content:space-between;">' +
          '<span>' + (i + 1) + '. ' + item[0] + '</span>' +
          '<b>' + item[1] + ' шт.</b>' +
        '</div>'
      ).join("");
    }
  }
}

// =====================================================================
//  АДМИНКА — ЗАКАЗЫ (Озон-стайл)
// =====================================================================
async function renderAdminOrders() {
  const list = document.getElementById("admin-orders-list");
  if (!list) return;

  const res = await sb.from("orders").select("*").order("created_at", { ascending: false });
  if (!res.data || res.data.length === 0) {
    list.innerHTML = "<p>Заказов пока нет.</p>";
    return;
  }

  list.innerHTML = res.data.map(o => {
    let statusColor = "#ff9800";
    let statusText = "Ожидает печати";
    let btnHtml = "";

    if (o.status === "pending") {
      btnHtml = '<button class="btn" onclick="updateOrderStatus(\'' + o.id + '\', \'printing\')">Взять заказ (Печать)</button>';
    } else if (o.status === "printing") {
      statusColor = "#2196f3";
      statusText = "Печать";
      btnHtml = '<button class="btn" style="background:#4caf50;color:#fff;" onclick="updateOrderStatus(\'' + o.id + '\', \'shipping\')">Напечатано?</button>';
    } else if (o.status === "shipping") {
      statusColor = "#9c27b0";
      statusText = o.pickup_type === "courier" ? "Курьер едет" : "Отвозка в школу";
      btnHtml = '<button class="btn" onclick="updateOrderStatus(\'' + o.id + '\', \'done\')">Завершено</button>';
    } else if (o.status === "done") {
      statusColor = "#4caf50";
      statusText = "Завершён";
      btnHtml = '<span style="color:gray; font-weight:bold;">Завершён</span>';
    }

    const isGray = o.status === "done" ? "opacity:0.5;" : "";
    const itemsStr = (o.items || []).map(i => i.title + " (" + i.color + ")").join(", ");
    const date = new Date(o.created_at).toLocaleString("ru-RU");

    const marginInfo = (o.cost_total && o.total) ? 
      '<div style="font-size:.85rem; color:#66bb6a; margin-bottom:5px;"><b>Маржа:</b> ' + fmt(o.total - o.cost_total) + ' ₽ (себест.: ' + fmt(o.cost_total) + ' ₽)</div>' : "";

    return '<div style="background:var(--card-bg); border:1px solid var(--border); padding:15px; border-radius:10px; margin-bottom:10px; ' + isGray + '">' +
      '<div style="display:flex; justify-content:space-between; margin-bottom:10px; flex-wrap:wrap;">' +
        '<div>' +
          '<b>Заказ №' + o.id.slice(0, 6) + '</b> от ' + date + '<br>' +
          '<span style="font-size:.9rem; color:var(--text-sec);">Клиент: <b>' + (o.fio || "—") + '</b> (' + (o.phone || "—") + ')</span><br>' +
          '<span style="font-size:.9rem; color:var(--text-sec);">Ник: ' + (o.userNick || "Гость") + '</span>' +
        '</div>' +
        '<span style="color:' + statusColor + '; font-weight:bold; background:' + statusColor + '22; padding:4px 10px; border-radius:20px; height:fit-content;">' + statusText + '</span>' +
      '</div>' +
      '<div style="font-size:.9rem; margin-bottom:5px;"><b>Состав:</b> ' + itemsStr + '</div>' +
      '<div style="font-size:.9rem; margin-bottom:5px;"><b>Сумма:</b> <span style="color:var(--accent-dark); font-weight:bold;">' + fmt(o.total || 0) + ' ₽</span> (Чаевые: ' + (o.tip || 0) + ' ₽)</div>' +
      marginInfo +
      (o.abuse_applied ? '<div style="font-size:.85rem; color:#e65100; margin-bottom:5px;"><b>🔥 Абьюз применён</b></div>' : '') +
      '<div style="font-size:.9rem; margin-bottom:5px;"><b>Способ:</b> ' + (o.pickup || "—") + (o.address ? " (Адрес: " + o.address + ")" : "") + '</div>' +
      (o.comment ? '<div style="font-size:.9rem; margin-bottom:5px; color:#ef5350;"><b>Комментарий:</b> ' + o.comment + '</div>' : '') +
      '<div style="margin-top:15px; border-top:1px solid var(--border); padding-top:15px; display:flex; justify-content:flex-end;">' +
        btnHtml +
      '</div>' +
    '</div>';
  }).join("");
}

window.updateOrderStatus = async function(id, newStatus) {
  const res = await sb.from("orders").update({ status: newStatus }).eq("id", id);
  if (res.error) { alert("Ошибка: " + res.error.message); return; }
  logAction("order_status", "Заказ " + id.slice(0, 6) + " → " + newStatus);
  renderAdminOrders();
  checkNotifications();
};

// =====================================================================
//  АДМИНКА — РАБОТНИКИ
// =====================================================================
async function renderAdminWorkers() {
  const list = document.getElementById("admin-worker-list");
  if (!list) return;

  const res = await sb.from("profiles").select("*").neq("job", null);
  list.innerHTML = "";

  if (!res.data || res.data.length === 0) {
    list.innerHTML = "<p>Нет работников.</p>";
    return;
  }

  res.data.forEach(p => {
    const div = document.createElement("div");
    div.className = "cart-item";
    div.innerHTML =
      '<div><b>' + p.nick + '</b><br><small>' + p.job + '</small></div>' +
      '<button class="btn" style="background:#ef5350; padding:6px 12px; font-size:.8rem;" onclick="fireWorker(\'' + p.id + '\', \'' + p.nick + '\')">Уволить</button>';
    list.appendChild(div);
  });
}

window.fireWorker = async function(id, nick) {
  if (!confirm("Уволить " + nick + "?")) return;
  await sb.from("profiles").update({ job: null }).eq("id", id);
  logAction("worker_fired", "Уволен: " + nick);
  renderAdminWorkers();
};

// =====================================================================
//  АДМИНКА — СПИСОК ЧАТОВ
// =====================================================================
async function renderAdminChatsList() {
  const chatList = document.getElementById("admin-chat-list");
  if (!chatList) return;

  const res = await sb.from("profiles").select("*").neq("job", null);
  chatList.innerHTML = "";

  if (!res.data || res.data.length === 0) {
    chatList.innerHTML = "<p>Нет работников.</p>";
    return;
  }

  res.data.forEach(p => {
    const div = document.createElement("div");
    div.className = "cart-item";
    div.style.cursor = "pointer";
    div.innerHTML = '<div><b>' + p.nick + '</b></div>';
    div.onclick = () => openAdminChat(p.nick);
    chatList.appendChild(div);
  });
}

window.openAdminChat = async function(nick) {
  currentChatWorker = nick;
  const titleEl = document.getElementById("admin-chat-title");
  if (titleEl) titleEl.textContent = "Чат с " + nick;

  const box = document.getElementById("admin-chat-messages");
  box.innerHTML = "Загрузка...";

  async function loadMsgs() {
    const res = await sb.from("worker_messages")
      .select("*")
      .eq("worker_nick", nick)
      .order("created_at");

    box.innerHTML = "";
    if (!res.data || res.data.length === 0) {
      box.innerHTML = '<p style="color:var(--text-sec);">Нет сообщений.</p>';
      return;
    }

    res.data.forEach(m => {
      const isAdmin = m.sender === "admin";
      const time = new Date(m.created_at).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
      const div = document.createElement("div");
      div.style.alignSelf = isAdmin ? "flex-end" : "flex-start";
      div.style.background = isAdmin ? "#ff9800" : "#4caf50";
      div.style.color = isAdmin ? "#1a1a2e" : "#fff";
      div.style.padding = "8px 12px";
      div.style.borderRadius = "10px";
      div.style.maxWidth = "75%";
      div.innerHTML = '<div>' + escapeHTML(m.text) + '</div><div style="font-size:.75rem; opacity:0.7; text-align:right;">' + time + '</div>';
      box.appendChild(div);
    });
    box.scrollTop = box.scrollHeight;
  }

  window.sendAdminMessage = async function() {
    const input = document.getElementById("admin-chat-input");
    const text = input.value.trim();
    if (!text) return;
    await sb.from("worker_messages").insert([{ worker_nick: currentChatWorker, sender: "admin", text: text }]);
    input.value = "";
  };

  if (adminChatChannel) sb.removeChannel(adminChatChannel);
  adminChatChannel = sb.channel("admin-" + nick)
    .on("postgres_changes", { event: "*", schema: "public", table: "worker_messages", filter: "worker_nick=eq." + nick }, loadMsgs)
    .subscribe();

  loadMsgs();
};

// =====================================================================
//  АДМИНКА — ПРОМОКОДЫ
// =====================================================================
async function renderAdminPromocodes() {
  const list = document.getElementById("admin-promocodes-list");
  if (!list) return;

  const res = await sb.from("promocodes").select("*").order("code");
  if (!res.data || res.data.length === 0) {
    list.innerHTML = "<p>Промокодов нет.</p>";
    return;
  }

  list.innerHTML = '<div style="display:grid; grid-template-columns:120px 80px 100px 1fr auto; gap:10px; padding:10px; border-bottom:1px solid var(--border); font-weight:bold; font-size:.85rem;">' +
    '<div>КОД</div><div>%</div><div>Использован</div><div>Кем</div><div></div></div>' +
  res.data.map(r =>
    '<div style="display:grid; grid-template-columns:120px 80px 100px 1fr auto; gap:10px; padding:10px; border-bottom:1px solid var(--border); align-items:center;">' +
      '<b>' + r.code + '</b>' +
      '<span>' + r.percent + '%</span>' +
      '<span style="color:' + (r.used ? "#ef5350" : "#4caf50") + ';">' + (r.used ? "Да" : "Нет") + '</span>' +
      '<span style="color:var(--text-sec); font-size:.85rem;">' + (r.used_by || "—") + '</span>' +
      '<button class="btn" style="background:#ef5350; padding:4px 10px; font-size:.8rem;" onclick="deletePromo(\'' + r.code + '\')">✕</button>' +
    '</div>'
  ).join("");
}

window.createPromo = async function() {
  const codeEl = document.getElementById("new-promo-code");
  const pctEl  = document.getElementById("new-promo-percent");
  const code = codeEl.value.trim().toLowerCase();
  const percent = parseInt(pctEl.value);

  if (!code || !percent || percent < 1 || percent > 99) {
    alert("Введи код и процент (1–99)");
    return;
  }

  const res = await sb.from("promocodes").insert([{
    code: code,
    percent: percent,
    used: false,
    active: true
  }]);

  if (res.error) {
    alert("Ошибка: " + res.error.message);
    return;
  }

  codeEl.value = "";
  pctEl.value = "";
  renderAdminPromocodes();
  logAction("promo_created", "Создан промокод " + code + " на " + percent + "%");
};

window.deletePromo = async function(code) {
  if (!confirm("Удалить промокод " + code + "?")) return;
  await sb.from("promocodes").delete().eq("code", code);
  renderAdminPromocodes();
};

// =====================================================================
//  АДМИНКА — ОТЗЫВЫ
// =====================================================================
async function renderAdminReviews() {
  const list = document.getElementById("admin-reviews-list");
  if (!list) return;

  const res = await sb.from("reviews").select("*").order("created_at", { ascending: false });
  if (!res.data || res.data.length === 0) {
    list.innerHTML = "<p>Отзывов нет.</p>";
    return;
  }

  list.innerHTML = res.data.map(r =>
    '<div style="background:var(--chip-bg); padding:12px; border-radius:10px; margin-bottom:10px; display:flex; justify-content:space-between; gap:12px; align-items:center;">' +
      '<div>' +
        '<b>' + (r.nick || "Гость") + '</b> · ' + (r.stars || 0) + '★<br>' +
        '<span style="color:var(--text-sec); font-size:.9rem;">' + (r.text || "") + '</span>' +
      '</div>' +
      '<button class="btn" style="background:#ef5350; padding:6px 12px; font-size:.8rem;" onclick="adminDeleteReview(\'' + r.id + '\')">Удалить</button>' +
    '</div>'
  ).join("");
}

window.adminDeleteReview = async function(id) {
  if (!confirm("Удалить отзыв?")) return;
  await sb.from("reviews").delete().eq("id", id);
  renderAdminReviews();
  logAction("review_deleted", "Удалён отзыв " + id.slice(0, 6));
};

// =====================================================================
//  АДМИНКА — КОНТЕНТ
// =====================================================================
async function renderAdminContent() {
  const list = document.getElementById("admin-content-list");
  if (!list) return;

  const res = await sb.from("site_content").select("*");
  if (!res.data || res.data.length === 0) {
    list.innerHTML = "<p>Записей нет.</p>";
    return;
  }

  list.innerHTML = res.data.map(r =>
    '<div style="background:var(--chip-bg); padding:10px; border-radius:8px; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center; gap:10px;">' +
      '<div><b>' + r.key + '</b>: <span style="color:var(--text-sec);">' + (r.value || "") + '</span></div>' +
      '<button class="btn" style="background:#ef5350; padding:4px 10px; font-size:.8rem;" onclick="deleteContent(\'' + r.key + '\')">✕</button>' +
    '</div>'
  ).join("");
}

window.saveContent = async function() {
  const keyEl = document.getElementById("new-content-key");
  const valEl = document.getElementById("new-content-value");
  const key = keyEl.value.trim();
  const value = valEl.value.trim();

  if (!key) { alert("Введи ключ"); return; }

  const res = await sb.from("site_content").upsert([{ key: key, value: value }]);
  if (res.error) { alert("Ошибка: " + res.error.message); return; }

  keyEl.value = "";
  valEl.value = "";
  renderAdminContent();
  logAction("content_saved", "Сохранён ключ: " + key);
};

window.deleteContent = async function(key) {
  if (!confirm("Удалить " + key + "?")) return;
  await sb.from("site_content").delete().eq("key", key);
  renderAdminContent();
};

// =====================================================================
//  АДМИНКА — ЛОГ
// =====================================================================
async function renderAdminLog() {
  const list = document.getElementById("admin-log-list");
  if (!list) return;

  const res = await sb.from("action_log").select("*").order("created_at", { ascending: false }).limit(100);
  if (!res.data || res.data.length === 0) {
    list.innerHTML = "<p>Лог пуст.</p>";
    return;
  }

  list.innerHTML = res.data.map(l => {
    const date = new Date(l.created_at).toLocaleString("ru-RU");
    return '<div style="padding:8px 0; border-bottom:1px solid var(--border); font-size:.85rem;">' +
      '<b>' + date + '</b> · <span style="color:var(--accent-dark);">' + l.actor + '</span><br>' +
      '<span style="color:var(--text-sec);">' + l.action + ': ' + (l.details || "") + '</span>' +
    '</div>';
  }).join("");
}

// =====================================================================
//  КОМАНДА (about.html)
// =====================================================================
async function renderTeam() {
  const couriersEl = document.getElementById("team-couriers");
  const sellersEl  = document.getElementById("team-sellers");
  const advEl      = document.getElementById("team-advertisers");

  if (!couriersEl && !sellersEl && !advEl) return;

  const res = await sb.from("team_members").select("*").order("order_index");
  if (!res.data || res.data.length === 0) return; // оставляем заглушки из HTML

  const byRole = { courier: [], seller: [], advertiser: [] };
  res.data.forEach(m => {
    if (byRole[m.role]) byRole[m.role].push(m);
  });

  function renderBlock(el, items) {
    if (!el || items.length === 0) return;
    el.innerHTML = items.map(m =>
      '<div class="team-card">' +
        '<div class="team-photo">' +
          (m.photo_url ? '<img src="' + m.photo_url + '" alt="">' : "📷") +
        '</div>' +
        '<b>' + (m.name || "Без имени") + '</b>' +
        '<small>' + (m.description || "") + '</small>' +
      '</div>'
    ).join("");
  }

  renderBlock(couriersEl, byRole.courier);
  renderBlock(sellersEl, byRole.seller);
  renderBlock(advEl, byRole.advertiser);
}

// === КОНЕЦ ЧАСТИ 4/5 ===
// =====================================================================
//  script.js — Часть 5/5
//  Избранное, просмотры, чат, чек, мои заказы, тема, анимации, init
// =====================================================================

// =====================================================================
//  ИЗБРАННОЕ (дополнение: в части 1 этих функций не было)
// =====================================================================
function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem("my_favorites") || "[]");
  } catch (e) {
    return [];
  }
}

function toggleFavorite(title, btnEl) {
  let favs = getFavorites();

  if (favs.includes(title)) {
    favs = favs.filter(t => t !== title);
    btnEl.classList.remove("active");
  } else {
    favs.push(title);
    btnEl.classList.add("active");
  }

  localStorage.setItem("my_favorites", JSON.stringify(favs));
}

// =====================================================================
//  ПРОСМОТРЫ (дополнение: в части 1 этих функций не было)
// =====================================================================
async function loadModelViews() {
  const res = await sb.from("model_views").select("*");

  if (res.data) {
    res.data.forEach(v => {
      modelViewsCache[v.title] = v.views;
    });
  }

  if (res.error) {
    console.error("Ошибка загрузки просмотров:", res.error.message);
  }
}

async function incrementView(title) {
  const current = modelViewsCache[title] || 0;
  modelViewsCache[title] = current + 1;

  const res = await sb.from("model_views").upsert(
    { title: title, views: current + 1 },
    { onConflict: "title" }
  );

  if (res.error) {
    console.error("Ошибка сохранения просмотра:", res.error.message);
  }
}

// =====================================================================
//  ОБЩИЙ ЧАТ
// =====================================================================
// =====================================================================
//  ОБЩИЙ ЧАТ
// =====================================================================
async function renderChatLive() {
  const box = document.getElementById("chat-messages");
  if (!box) return;

  const res = await sb.from("chat_messages")
    .select("*")
    .order("created_at", { ascending: true })
    .limit(100);

  if (res.error) {
    console.error(res.error);
    return;
  }

  box.innerHTML = "";

  if (!res.data || res.data.length === 0) {
    box.innerHTML = '<p style="text-align:center; color:var(--text-sec); padding:30px 10px;">Пока никто не писал. Будь первым! 👋</p>';
    return;
  }

  const defaultColors = ["#ff9800", "#4caf50", "#9c27b0", "#03a9f4", "#e91e63", "#607d8b"];
  const isAdmin = CURRENT_USER && CURRENT_USER.user_metadata.nick === ADMIN_NICK;

  res.data.forEach(function(m) {
    const isMine = CURRENT_USER && m.nick === CURRENT_USER.user_metadata.nick;
    const canEdit = isMine && !m.deleted;

    const div = document.createElement("div");
    div.style.display = "flex";
    div.style.gap = "10px";

    const time = new Date(m.created_at).toLocaleTimeString("ru-RU", {
      hour: "2-digit",
      minute: "2-digit"
    });

    let avatarHtml = "";
    if (m.avatar_url) {
      avatarHtml = '<img src="' + m.avatar_url + '" style="width:36px;height:36px;border-radius:50%;object-fit:cover;flex-shrink:0;">';
    } else {
      const initials = (m.nick || "?").slice(0, 1).toUpperCase();
      let color = defaultColors[hashStr(m.nick || "x") % defaultColors.length];
      if (m.nick && m.nick.startsWith("Гость")) {
        const g = getGuestInfo();
        color = (m.nick === g.nick) ? g.color : defaultColors[hashStr(m.nick) % defaultColors.length];
      }
      avatarHtml = '<div style="width:36px;height:36px;border-radius:50%;background:' + color +
        ';display:flex;align-items:center;justify-content:center;font-weight:bold;color:#fff;flex-shrink:0;">' +
        initials + '</div>';
    }

    let actions = "";
    if (canEdit) {
      actions += '<button onclick="editChatMsg(\'' + m.id + '\')" style="background:none;border:none;color:#ff9800;cursor:pointer;margin-left:5px;" title="Редактировать">✏</button>';
      actions += '<button onclick="deleteChatMsg(\'' + m.id + '\')" style="background:none;border:none;color:#ef5350;cursor:pointer;font-weight:bold;margin-left:5px;" title="Удалить">✕</button>';
    } else if (isAdmin && !m.deleted) {
      actions += '<button onclick="deleteChatMsg(\'' + m.id + '\')" style="background:none;border:none;color:#ef5350;cursor:pointer;font-weight:bold;margin-left:5px;" title="Удалить">✕</button>';
    }

    let badge = "";
    if (m.nick === ADMIN_NICK) {
      badge = ' <span style="background:#ff9800;color:#000;font-size:.7rem;padding:1px 4px;border-radius:4px;">ADMIN</span>';
    }

    let content = "";
    if (m.deleted) {
      content = '<div style="background:var(--chip-bg);border-radius:10px;padding:8px 12px;margin-top:4px;font-style:italic;color:var(--text-sec);">Сообщение удалено</div>';
    } else {
      if (m.text) {
        content += '<div style="background:var(--chip-bg);border-radius:10px;padding:8px 12px;margin-top:4px;max-width:520px;word-break:break-word;">' +
          escapeHTML(m.text) +
          (m.edited ? ' <span style="font-size:.75rem;color:var(--text-sec);">(изменено)</span>' : '') +
          '</div>';
      }
      if (m.image_url) {
        content += '<img src="' + m.image_url + '" style="max-width:300px;border-radius:10px;margin-top:4px;display:block;">';
      }
      if (m.audio_url) {
        content += '<audio controls src="' + m.audio_url + '" style="margin-top:4px;max-width:300px;"></audio>';
      }
    }

    const nickHtml = (typeof openUserProfile === "function")
      ? '<b style="color:var(--accent-dark);cursor:pointer;" onclick="openUserProfile(\'' + String(m.nick || "").replace(/'/g, "\\'") + '\')">' + (m.nick || "Гость") + '</b>'
      : '<b style="color:var(--accent-dark);">' + (m.nick || "Гость") + '</b>';

    div.innerHTML =
      avatarHtml +
      '<div>' +
        '<div style="font-size:.85rem;color:var(--text-sec);">' +
          nickHtml + badge + ' · ' + time + actions +
        '</div>' +
        content +
      '</div>';

    box.appendChild(div);
  });

  box.scrollTop = box.scrollHeight;
  localStorage.setItem("last_chat_read", Date.now());
  hideBadge("nav-link-chat");
}

async function sendChatMessage() {
  const input = document.getElementById("chat-input");
  if (!input) return;

  const text = input.value.trim();
  if (!text) return;

  if (typeof isCurrentUserMuted === "function" && await isCurrentUserMuted()) {
    alert("Вы заглушены (мут). Подождите или обратитесь к админу.");
    return;
  }

  // антиспам: 5 одинаковых сообщений подряд
  if (CURRENT_USER) {
    const recent = await sb.from("chat_messages")
      .select("text")
      .eq("nick", CURRENT_USER.user_metadata.nick)
      .order("created_at", { ascending: false })
      .limit(5);

    if (recent.data && recent.data.length === 5 && recent.data.every(function(r) { return r.text === text; })) {
      const until = new Date(Date.now() + 20 * 60 * 1000).toISOString();
      await sb.from("profiles").update({ muted_until: until, mute_reason: "Спам" }).eq("user_id", CURRENT_USER.id);
      alert("Вы заглушены на 20 минут за спам.");
      return;
    }
  }

  let nick, avatar;
  if (CURRENT_USER) {
    nick = CURRENT_USER.user_metadata.nick;
    avatar = CURRENT_USER.user_metadata.avatar_url || null;
  } else {
    const guest = getGuestInfo();
    nick = guest.nick;
    avatar = null;
  }

  const res = await sb.from("chat_messages").insert([{
    nick: nick,
    text: text,
    avatar_url: avatar
  }]);

  if (res.error) {
    alert("Ошибка отправки: " + res.error.message);
    return;
  }

  input.value = "";
  await renderChatLive();
}

function attachChatEnter() {
  const input = document.getElementById("chat-input");
  if (!input) return;

  input.addEventListener("keydown", function(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendChatMessage();
    }
  });
}

window.editChatMsg = async function(id) {
  const res = await sb.from("chat_messages").select("text, nick").eq("id", id).single();
  if (!res.data) return;
  if (!CURRENT_USER || res.data.nick !== CURRENT_USER.user_metadata.nick) {
    alert("Только автор может редактировать.");
    return;
  }

  const newText = prompt("Новый текст:", res.data.text || "");
  if (newText === null) return;

  await sb.from("chat_messages").update({ text: newText.trim(), edited: true }).eq("id", id);
  await renderChatLive();
};

window.deleteChatMsg = async function(id) {
  if (!confirm("Удалить это сообщение?")) return;
  await sb.from("chat_messages").update({ deleted: true }).eq("id", id);
  await renderChatLive();
};

async function sendChatImage(input) {
  const file = input.files[0];
  if (!file) return;

  if (typeof isCurrentUserMuted === "function" && await isCurrentUserMuted()) {
    alert("Вы заглушены.");
    input.value = "";
    return;
  }

  const fileName = "chat_" + Date.now() + "." + file.name.split(".").pop();
  const up = await sb.storage.from("chat-files").upload(fileName, file);
  if (up.error) { alert("Ошибка загрузки: " + up.error.message); return; }

  const url = sb.storage.from("chat-files").getPublicUrl(fileName).data.publicUrl;
  const nick = CURRENT_USER ? CURRENT_USER.user_metadata.nick : getGuestInfo().nick;
  const avatar = CURRENT_USER ? (CURRENT_USER.user_metadata.avatar_url || null) : null;

  await sb.from("chat_messages").insert([{ nick: nick, text: "", image_url: url, avatar_url: avatar }]);
  input.value = "";
  await renderChatLive();
  (async function() {
  if (!CURRENT_USER) return;
  const today = new Date().toISOString().slice(0, 10);
  const key = "chat_ticket_" + CURRENT_USER.id + "_" + today;
  if (localStorage.getItem(key)) return;
  localStorage.setItem(key, "1");
  await awardTickets(1, "Сообщение в чате");
})();
}

let voiceRecorder = null, voiceChunks = [], isRecording = false;

async function toggleVoiceRecord() {
  if (isRecording) {
    voiceRecorder.stop();
    return;
  }

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    alert("Микрофон недоступен");
    return;
  }

  if (typeof isCurrentUserMuted === "function" && await isCurrentUserMuted()) {
    alert("Вы заглушены.");
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    voiceRecorder = new MediaRecorder(stream);
    voiceChunks = [];

    voiceRecorder.ondataavailable = function(e) { voiceChunks.push(e.data); };

    voiceRecorder.onstop = async function() {
      isRecording = false;
      const btn = document.getElementById("chat-voice-btn");
      if (btn) btn.textContent = "🎤";
      stream.getTracks().forEach(function(t) { t.stop(); });

      const blob = new Blob(voiceChunks, { type: "audio/webm" });
      const fileName = "voice_" + Date.now() + ".webm";
      const up = await sb.storage.from("chat-files").upload(fileName, blob);
      if (up.error) { alert("Ошибка: " + up.error.message); return; }

      const url = sb.storage.from("chat-files").getPublicUrl(fileName).data.publicUrl;
      const nick = CURRENT_USER ? CURRENT_USER.user_metadata.nick : getGuestInfo().nick;
      const avatar = CURRENT_USER ? (CURRENT_USER.user_metadata.avatar_url || null) : null;

      await sb.from("chat_messages").insert([{ nick: nick, text: "", audio_url: url, avatar_url: avatar }]);
      await renderChatLive();
    };

    voiceRecorder.start();
    isRecording = true;
    const btn = document.getElementById("chat-voice-btn");
    if (btn) btn.textContent = "⏹";
  } catch (e) {
    alert("Не удалось начать запись: " + e.message);
  }
}

async function loadPinnedMessage() {
  const el = document.getElementById("chat-pinned");
  if (!el) return;

  const res = await sb.from("pinned_messages").select("*").order("created_at", { ascending: false }).limit(1);

  if (res.data && res.data.length > 0) {
    el.style.display = "block";
    el.innerHTML = '📌 <b>Закреплено:</b> ' + escapeHTML(res.data[0].text) +
      (CURRENT_USER && CURRENT_USER.user_metadata.nick === ADMIN_NICK
        ? ' <button onclick="deletePinned(\'' + res.data[0].id + '\')" style="background:none;border:none;color:#ef5350;cursor:pointer;">✕</button>'
        : '');
  } else {
    el.style.display = "none";
  }
}

window.deletePinned = async function(id) {
  await sb.from("pinned_messages").delete().eq("id", id);
  loadPinnedMessage();
};

// =====================================================================
//  CHECKOUT (страница чека)
// =====================================================================
function renderCheckout() {
  const cont = document.getElementById("checkout-container");
  if (!cont) return;

  let order = null;

  try {
    order = JSON.parse(localStorage.getItem("last_order") || "null");
  } catch (e) {
    order = null;
  }

  if (!order) {
    cont.innerHTML =
      '<div style="grid-column:1/-1;text-align:center;padding:40px;background:var(--card-bg);border-radius:16px;">' +
        '<h2>Заказ не найден</h2>' +
        '<p style="color:var(--text-sec);margin:12px 0;">Сначала собери корзину.</p>' +
        '<a class="btn" href="index.html">← В каталог</a>' +
      '</div>';
    return;
  }

  const noEl = document.getElementById("receipt-no");
  if (noEl) noEl.textContent = "№ " + order.id.slice(0, 8);

  const itemsEl = document.getElementById("receipt-items");
  if (itemsEl) {
    itemsEl.innerHTML = order.items.map(function(it) {
      return '<div style="display:flex;justify-content:space-between;border-bottom:1px solid var(--border);padding:6px 0;">' +
        '<span>' + it.title + ' (' + it.color + ', ' + it.speed + ')' +
          (it.qty > 1 ? " ×" + it.qty : "") + '</span>' +
        '<b>' + fmt(it.price) + ' ₽</b>' +
      '</div>';
    }).join("");
  }

  const totalEl = document.getElementById("receipt-total");
  if (totalEl) totalEl.textContent = fmt(order.subtotal) + " ₽";

  const promoEl = document.getElementById("receipt-promo");
  if (promoEl) {
    promoEl.innerHTML = order.promoCode && order.promoDisc > 0
      ? "<span>Промокод " + order.promoCode + ":</span><b>−" + fmt(order.promoDisc) + " ₽</b>"
      : "";
  }

  const courEl = document.getElementById("receipt-courier");
  if (courEl) {
    courEl.innerHTML = "<span>Доставка:</span><b>" +
      (order.courierFinal > 0
        ? "+" + fmt(order.courierFinal) + " ₽" + (order.secondApplied ? " (second −5%)" : "")
        : "самовывоз") +
      "</b>";
  }

  const tipsEl = document.getElementById("receipt-tips");
  if (tipsEl) tipsEl.textContent = (order.tip || 0) + " ₽";

  const finalEl = document.getElementById("receipt-final");
  if (finalEl) finalEl.textContent = fmt(order.total) + " ₽";

  const pickupEl = document.getElementById("receipt-pickup");
  if (pickupEl) pickupEl.textContent = order.pickup || "—";

  const custEl = document.getElementById("receipt-customer");
  if (custEl) {
    custEl.textContent = (order.fio || "") + " · " + (order.phone || "") +
      (order.userNick ? " · ник: " + order.userNick : "");
  }

  lastOrderTotal = order.total;

  const payAmt = document.getElementById("pay-amount");
  if (payAmt) payAmt.textContent = fmt(order.total) + " ₽";

  const payLink = document.getElementById("pay-link");
  if (payLink) payLink.href = PAY_LINK;

  const qrWrap = document.getElementById("pay-qr");
  if (qrWrap && !qrWrap.dataset.loaded) {
    qrWrap.innerHTML = photoImg("qr");
    qrWrap.dataset.loaded = "1";
  }
}

function copyAmount() {
  const text = String(lastOrderTotal);
  const done = () => alert("Сумма " + fmt(lastOrderTotal) + " ₽ скопирована! 📋");

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done);
  } else {
    const tmp = document.createElement("textarea");
    tmp.value = text;
    document.body.appendChild(tmp);
    tmp.select();
    document.execCommand("copy");
    document.body.removeChild(tmp);
    done();
  }
}

// =====================================================================
//  МОИ ЗАКАЗЫ (my-orders.html)
// =====================================================================
async function renderMyOrdersPage() {
  const list = document.getElementById("my-orders-list");
  if (!list) return;

  if (!CURRENT_USER) {
    list.innerHTML = '<p style="text-align:center; padding:30px;">Войди в аккаунт, чтобы увидеть свои заказы.</p>';
    return;
  }

  const res = await sb.from("orders")
    .select("*")
    .eq("userNick", CURRENT_USER.user_metadata.nick)
    .order("created_at", { ascending: false });

  if (res.error) {
    list.innerHTML = "Ошибка загрузки заказов";
    return;
  }

  if (!res.data || res.data.length === 0) {
    list.innerHTML = '<p style="color:var(--text-sec); text-align:center; padding:30px;">У тебя пока нет заказов.</p>';
    return;
  }

  list.innerHTML = res.data.map(function(o) {
    let statusColor = "#ff9800";
    let statusText = "Обработка заказа";

    if (o.status === "printing") {
      statusColor = "#2196f3";
      statusText = "Печать";
    } else if (o.status === "shipping") {
      statusColor = "#9c27b0";
      statusText = o.pickup_type === "courier" ? "Курьер едет" : "Отвозка в школу";
    } else if (o.status === "done") {
      statusColor = "#4caf50";
      statusText = "Завершено";
    }

    const itemsStr = (o.items || []).map(i => i.title).join(", ");
    const date = new Date(o.created_at).toLocaleDateString("ru-RU");

    return '<div style="background:var(--card-bg); border:1px solid var(--border); padding:15px; border-radius:10px; margin-bottom:10px;">' +
      '<div style="display:flex; justify-content:space-between; margin-bottom:10px; flex-wrap:wrap; gap:10px;">' +
        '<b style="color:var(--text-main);">Заказ от ' + date + '</b>' +
        '<span style="color:' + statusColor + '; font-weight:bold; background:' + statusColor + '22; padding:4px 10px; border-radius:20px;">' +
          statusText +
        '</span>' +
      '</div>' +
      '<div style="font-size:.9rem; color:var(--text-sec); margin-bottom:5px;"><b>Состав:</b> ' + itemsStr + '</div>' +
      '<div style="font-size:.9rem; color:var(--text-sec); margin-bottom:5px;"><b>Сумма:</b> <span style="color:var(--accent-dark); font-weight:bold;">' + fmt(o.total || 0) + ' ₽</span></div>' +
      '<div style="font-size:.9rem; color:var(--text-sec);"><b>Способ:</b> ' + (o.pickup || "—") + '</div>' +
    '</div>';
  }).join("");
}

// =====================================================================
//  ТЕМА И АНИМАЦИЯ
// =====================================================================
function applyTheme() {
  const dark = localStorage.getItem("theme") === "dark";
  document.body.classList.toggle("dark-mode", dark);

  const t = document.getElementById("theme-toggle");
  if (t) t.textContent = dark ? "☀️" : "🌙";
}

function toggleTheme() {
  const dark = document.body.classList.toggle("dark-mode");
  const t = document.getElementById("theme-toggle");
  if (t) t.textContent = dark ? "☀️" : "🌙";
  localStorage.setItem("theme", dark ? "dark" : "light");
}

function applyAnim() {
  const off = localStorage.getItem("anim") === "off";
  document.body.classList.toggle("no-anim", off);

  const b = document.getElementById("anim-toggle");
  if (b) b.textContent = off ? "⏸" : "✨";
}

function toggleAnim() {
  const off = !document.body.classList.contains("no-anim");
  localStorage.setItem("anim", off ? "off" : "on");
  applyAnim();
}

// =====================================================================
//  АНИМАЦИИ ПРИ СКРОЛЛЕ
// =====================================================================
function setupScrollAnimations() {
  const els = document.querySelectorAll(".animate-on-scroll");
  if (!els.length) return;

  if (!("IntersectionObserver" in window)) {
    els.forEach(el => el.classList.add("visible"));
    return;
  }

  const io = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

  els.forEach(function(el) {
    io.observe(el);
  });
}

function setupScrollBar() {
  const bar = document.getElementById("scroll-progress");
  const topBtn = document.getElementById("to-top");

  function onScroll() {
    if (bar) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const pct = h > 0 ? (window.scrollY / h) * 100 : 0;
      bar.style.width = pct + "%";
    }

    if (topBtn) {
      if (window.scrollY > 400) topBtn.classList.add("show");
      else topBtn.classList.remove("show");
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

// =====================================================================
//  ИНИЦИАЛИЗАЦИЯ
// =====================================================================
async function init() {
  if (CURRENT_USER) {
  const pRes = await sb.from("profiles").select("banned,ban_reason").eq("user_id", CURRENT_USER.id).single();
  if (pRes.data && pRes.data.banned) {
    document.body.innerHTML =
      '<div style="padding:60px;text-align:center;font-family:Arial;">' +
        '<h1>🚫 Доступ ограничен</h1>' +
        '<p style="color:#666;margin-top:12px;">' + (pRes.data.ban_reason || "Вы забанены.") + '</p>' +
        '<p style="margin-top:12px;">Вопросы: <a href="tel:+79615965566">+7 961 596 55 66</a></p>' +
      '</div>';
    return;
  }
}
  // --- Создаём модалку входа, если её нет на странице ---
  if (!document.getElementById("auth-modal")) {
    const modalHtml = `
      <div class="modal" id="auth-modal" onclick="if(event.target===this)closeAuth()">
        <div class="modal-box">
          <div class="modal-tabs">
            <button class="modal-tab active" id="tab-login" onclick="switchAuthTab('login')">Войти</button>
            <button class="modal-tab" id="tab-reg" onclick="switchAuthTab('reg')">Регистрация</button>
          </div>
          <div id="auth-login">
            <h3>Вход 👋</h3>
            <p class="modal-sub">Введи почту и пароль.</p>
            <label class="f-label">Почта (Email)</label>
            <input type="email" id="login-nick" placeholder="Твоя почта">
            <label class="f-label">Пароль</label>
            <input type="password" id="login-pass" placeholder="Твой пароль">
            <div class="err" id="login-err"></div>
            <div class="modal-actions">
              <button class="btn" onclick="doLogin()">Войти</button>
              <button class="btn btn-secondary" onclick="closeAuth()">Отмена</button>
            </div>
          </div>
          <div id="auth-reg" style="display:none;">
            <h3>Регистрация 🎉</h3>
            <p class="modal-sub">Ник выбирается один раз и <b>не меняется никогда</b>.</p>
            <label class="f-label">Ник (уникальный, навсегда)</label>
            <input type="text" id="reg-nick" placeholder="Например: PrinterMaster">
            <label class="f-label">Телефон</label>
            <input type="tel" id="reg-phone" placeholder="+7 (961) 596-55-66" oninput="formatPhone(this)">
            <label class="f-label">Почта (Email)</label>
            <input type="email" id="reg-email" placeholder="ivan@mail.ru">
            <label class="f-label">Пароль (минимум 6 символов)</label>
            <input type="password" id="reg-pass" placeholder="Придумай пароль">
            <label class="f-label">Повтори пароль</label>
            <input type="password" id="reg-pass2" placeholder="Ещё раз">
            <div class="err" id="reg-err"></div>
            <div class="modal-actions">
              <button class="btn" onclick="doRegister()">Создать аккаунт</button>
              <button class="btn btn-secondary" onclick="closeAuth()">Отмена</button>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML("beforeend", modalHtml);
  }

  // --- Скрытый input для аватарки ---
  if (!document.getElementById("avatar-upload")) {
    const inp = document.createElement("input");
    inp.type = "file";
    inp.id = "avatar-upload";
    inp.accept = "image/*";
    inp.style.display = "none";
    inp.onchange = function() { handleAvatarUpload(this); };
    document.body.appendChild(inp);
  }

  // --- Базовые штуки ---
  applyTheme();
  applyAnim();
  setupScrollAnimations();
  setupScrollBar();
  attachOrderForm();
  attachChatEnter();
  updateCartCount();

    // --- Каталог и отзывы рисуем СРАЗУ, не дожидаясь сети ---
  updateAuthUI();
  if (document.getElementById("catalog-grid")) renderCatalog();
  if (document.getElementById("reviews-grid")) {
    renderReviews();
    sb.channel("reviews-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "reviews" }, renderReviews)
      .subscribe();
  }

  // --- Авторизация (в try/catch, чтобы ошибка сети не обрушила init) ---
  try {
    sb.auth.onAuthStateChange(function(event, session) {
      CURRENT_USER = session ? session.user : null;
      updateAuthUI();
    });

    const sessionRes = await sb.auth.getSession();
    if (sessionRes.data.session) CURRENT_USER = sessionRes.data.session.user;

    if (CURRENT_USER) {
      const pRes = await sb.from("profiles").select("banned,ban_reason").eq("user_id", CURRENT_USER.id).single();
      if (pRes.data && pRes.data.banned) {
        document.body.innerHTML =
          '<div style="padding:60px;text-align:center;font-family:Arial;">' +
            '<h1>🚫 Доступ ограничен</h1>' +
            '<p style="color:#666;margin-top:12px;">' + (pRes.data.ban_reason || "Вы забанены.") + '</p>' +
            '<p style="margin-top:12px;">Вопросы: <a href="tel:+79615965566">+7 961 596 55 66</a></p>' +
          '</div>';
        return;
      }
    }
  } catch (e) { console.error("auth init:", e); }

  // --- Абьюз и просмотры: тоже в try/catch, не блокируют остальное ---
  try { await loadAbuseState(); } catch (e) { console.error("abuse:", e); }
  try { await loadModelViews(); } catch (e) { console.error("views:", e); }

  updateAuthUI();
  checkNotifications();

  // перерисовать каталог, если абьюз/просмотры подтянулись и цены изменились
  if (document.getElementById("catalog-grid")) renderCatalog();
  // --- Работа ---
  if (document.getElementById("job-auth-required")) {
    await renderJobsPage();
  }

  // --- Чат ---
  if (document.getElementById("chat-messages")) {
    await renderChatLive();
    chatChannel = sb.channel("chat-live")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_messages" }, function(payload) {
        if (CURRENT_USER && payload.new.nick === CURRENT_USER.user_metadata.nick) {
          return;
        }
        checkNotifications();
        renderChatLive();
        let badge = "";
if (m.nick === ADMIN_NICK) badge = ' <span style="background:#ff9800;color:#000;font-size:.7rem;padding:1px 4px;border-radius:4px;">ADMIN</span>';
      })
      .subscribe();
  }

  // --- Чек ---
  if (document.getElementById("checkout-container")) {
    renderCheckout();
  }

  // --- Мои заказы ---
  if (document.getElementById("my-orders-list")) {
    renderMyOrdersPage();
  }

  // --- Команда (about.html) ---
  if (document.getElementById("team-couriers")) {
    renderTeam();
  }

  // --- Админка ---
  if (document.getElementById("admin-worker-list")) {
    if (!CURRENT_USER || CURRENT_USER.user_metadata.nick !== ADMIN_NICK) {
      alert("Доступ только для администратора");
      window.location.href = "index.html";
      return;
    }
    await initAdminPage();
  }
  ensureCaptcha();
  // --- Уведомления раз в 10 секунд ---
  setInterval(checkNotifications, 10000);
}
// =====================================================================
//  КАПЧА + СОГЛАСИЕ (инжектятся в формы через JS)
// =====================================================================
function ensureCaptcha() {
  // ---- РЕГИСТРАЦИЯ ----
  const regForm = document.getElementById("auth-reg");
  if (regForm && !document.getElementById("reg-captcha-wrap")) {
    const wrap = document.createElement("div");
    wrap.id = "reg-captcha-wrap";
    wrap.style.cssText = "margin-top:14px;";
    wrap.innerHTML =
      '<label class="f-label">Проверка: сколько будет <b id="reg-captcha-q">?</b></label>' +
      '<input type="text" id="reg-captcha-a" placeholder="Введи ответ" autocomplete="off" inputmode="numeric">' +
      '<label style="display:flex; gap:8px; align-items:flex-start; margin-top:14px; font-size:.85rem; cursor:pointer;">' +
        '<input type="checkbox" id="reg-agree" style="width:auto; flex-shrink:0; margin-top:2px;">' +
        '<span>Я принимаю <a href="privacy.html" target="_blank" style="color:var(--accent-dark); font-weight:bold;">условия и политику конфиденциальности</a></span>' +
      '</label>';
    const actions = regForm.querySelector(".modal-actions");
    if (actions) regForm.insertBefore(wrap, actions);
  }
  const regQ = document.getElementById("reg-captcha-q");
  if (regQ && !regQ.dataset.answer) {
    const a = Math.floor(Math.random() * 9) + 1;
    const b = Math.floor(Math.random() * 9) + 1;
    regQ.textContent = a + " + " + b;
    regQ.dataset.answer = String(a + b);
  }

  // ---- ОПЛАТА (в корзине) ----
  const cartCheckout = document.getElementById("cart-checkout");
  if (cartCheckout && !document.getElementById("pay-captcha-wrap")) {
    const wrap = document.createElement("div");
    wrap.id = "pay-captcha-wrap";
    wrap.style.cssText = "margin-top:16px; padding:14px; background:var(--chip-bg); border-radius:10px; border:1px solid var(--border);";
    wrap.innerHTML =
      '<label style="display:flex; gap:8px; align-items:flex-start; font-size:.9rem; cursor:pointer;">' +
        '<input type="checkbox" id="pay-agree" style="width:auto; flex-shrink:0; margin-top:2px;">' +
        '<span><b>Подтверждаю:</b> я ознакомлен(а) с <a href="privacy.html" target="_blank" style="color:var(--accent-dark); font-weight:bold;">условиями заказа</a> и обязуюсь перевести точную сумму в течение 24 часов.</span>'
      '</label>' +
      '<label class="f-label" style="margin-top:12px;">Проверка: сколько будет <b id="pay-captcha-q">?</b></label>' +
      '<input type="text" id="pay-captcha-a" placeholder="Введи ответ" autocomplete="off" inputmode="numeric">';
    const payBtn = document.getElementById("cart-pay-btn");
    if (payBtn) cartCheckout.insertBefore(wrap, payBtn);
  }
  const payQ = document.getElementById("pay-captcha-q");
  if (payQ && !payQ.dataset.answer) {
    const a = Math.floor(Math.random() * 9) + 1;
    const b = Math.floor(Math.random() * 9) + 1;
    payQ.textContent = a + " + " + b;
    payQ.dataset.answer = String(a + b);
  }
}

function refreshRegCaptcha() {
  const regQ = document.getElementById("reg-captcha-q");
  if (!regQ) return;
  const a = Math.floor(Math.random() * 9) + 1;
  const b = Math.floor(Math.random() * 9) + 1;
  regQ.textContent = a + " + " + b;
  regQ.dataset.answer = String(a + b);
  const regA = document.getElementById("reg-captcha-a");
  if (regA) regA.value = "";
}

function refreshPayCaptcha() {
  const payQ = document.getElementById("pay-captcha-q");
  if (!payQ) return;
  const a = Math.floor(Math.random() * 9) + 1;
  const b = Math.floor(Math.random() * 9) + 1;
  payQ.textContent = a + " + " + b;
  payQ.dataset.answer = String(a + b);
  const payA = document.getElementById("pay-captcha-a");
  if (payA) payA.value = "";
}
function disableAutocomplete() {
  document.querySelectorAll("input, textarea").forEach(el => {
    el.setAttribute("autocomplete", "new-password");
    el.setAttribute("autocorrect", "off");
    el.setAttribute("autocapitalize", "off");
    el.setAttribute("spellcheck", "false");
  });
  document.querySelectorAll("form").forEach(f => {
    f.setAttribute("autocomplete", "off");
  });
}

async function isCurrentUserMuted() {
  if (!CURRENT_USER) return false;
  const res = await sb.from("profiles").select("muted_until").eq("user_id", CURRENT_USER.id).single();
  if (!res.data || !res.data.muted_until) return false;
  return new Date(res.data.muted_until).getTime() > Date.now();
}
// --- Отправка фото ---
async function sendChatImage(input) {
  const file = input.files[0];
  if (!file) return;
  if (await isCurrentUserMuted()) { alert("Вы заглушены."); input.value=""; return; }

  const fileName = "chat_" + Date.now() + "." + file.name.split(".").pop();
  const up = await sb.storage.from("chat-files").upload(fileName, file);
  if (up.error) { alert("Ошибка загрузки: " + up.error.message); return; }

  const url = sb.storage.from("chat-files").getPublicUrl(fileName).data.publicUrl;
  const nick = CURRENT_USER ? CURRENT_USER.user_metadata.nick : getGuestInfo().nick;
  const avatar = CURRENT_USER ? (CURRENT_USER.user_metadata.avatar_url || null) : null;

  await sb.from("chat_messages").insert([{ nick, text: "", image_url: url, avatar_url: avatar }]);
  input.value = "";
  await renderChatLive();
}
window.editChatMsg = async function(id) {
  const res = await sb.from("chat_messages").select("text, nick").eq("id", id).single();
  if (!res.data) return;
  if (!CURRENT_USER || res.data.nick !== CURRENT_USER.user_metadata.nick) { alert("Только автор может редактировать."); return; }

  const newText = prompt("Новый текст:", res.data.text || "");
  if (newText === null) return;
  await sb.from("chat_messages").update({ text: newText.trim(), edited: true }).eq("id", id);
  await renderChatLive();
};

window.deleteChatMsg = async function(id) {
  if (!confirm("Удалить это сообщение?")) return;
  await sb.from("chat_messages").update({ deleted: true }).eq("id", id);
  await renderChatLive();
};
async function loadPinnedMessage() {
  const el = document.getElementById("chat-pinned");
  if (!el) return;
  const res = await sb.from("pinned_messages").select("*").order("created_at", { ascending: false }).limit(1);
  if (res.data && res.data.length > 0) {
    el.style.display = "block";
    el.innerHTML = '📌 <b>Закреплено:</b> ' + escapeHTML(res.data[0].text) +
      (CURRENT_USER && CURRENT_USER.user_metadata.nick === ADMIN_NICK
        ? ' <button onclick="deletePinned(\'' + res.data[0].id + '\')" style="background:none;border:none;color:#ef5350;cursor:pointer;">✕</button>'
        : '');
  } else {
    el.style.display = "none";
  }
}
window.deletePinned = async function(id) {
  await sb.from("pinned_messages").delete().eq("id", id);
  loadPinnedMessage();
};
window.promptPin = async function() {
  const text = prompt("Текст закреплённого сообщения:");
  if (!text) return;
  await sb.from("pinned_messages").insert([{ text: text }]);
  alert("Закреплено!");
};
window.openUserProfile = async function(nick) {
  if (!nick) return;
  const pRes = await sb.from("profiles").select("*").eq("nick", nick).single();
  const ordRes = await sb.from("orders").select("id").eq("userNick", nick);
  const revRes = await sb.from("reviews").select("stars").eq("nick", nick);

  const orderCount = ordRes.data ? ordRes.data.length : 0;
  const avgStars = revRes.data && revRes.data.length ? (revRes.data.reduce((s,r)=>s+(r.stars||0),0) / revRes.data.length).toFixed(1) : "—";

  let modal = document.getElementById("user-profile-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "user-profile-modal";
    modal.className = "modal";
    modal.onclick = e => { if (e.target === modal) modal.classList.remove("open"); };
    modal.innerHTML = '<div class="modal-box" id="user-profile-box"></div>';
    document.body.appendChild(modal);
  }
  const box = document.getElementById("user-profile-box");
  box.innerHTML =
    '<h3>' + nick + '</h3>' +
    '<p class="modal-sub">' + (pRes.data?.job ? 'Роль: ' + pRes.data.job : 'Покупатель') + '</p>' +
    '<div style="line-height:1.8;">' +
      '<b>Заказов:</b> ' + orderCount + '<br>' +
      '<b>Средний рейтинг отзывов:</b> ' + avgStars + ' ★<br>' +
      '<b>Дата регистрации:</b> ' + (pRes.data?.created_at ? new Date(pRes.data.created_at).toLocaleDateString("ru-RU") : "—") +
    '</div>' +
    '<div class="modal-actions" style="margin-top:16px;">' +
      '<button class="btn btn-secondary" onclick="document.getElementById(\'user-profile-modal\').classList.remove(\'open\')">Закрыть</button>' +
    '</div>';
  modal.classList.add("open");
};
async function renderAdminGiveaways() {
  const list = document.getElementById("admin-giveaways-list");
  if (!list) return;

  const res = await sb.from("giveaways").select("*").order("created_at", { ascending: false });
  if (!res.data || res.data.length === 0) {
    list.innerHTML = "<p>Розыгрышей нет.</p>";
    return;
  }

  list.innerHTML = res.data.map(g => {
    const ent = g.status === "active"
      ? '<button class="btn" style="padding:6px 12px;font-size:.8rem;background:#4caf50;color:#fff;" onclick="pickWinner(\'' + g.id + '\')">Выбрать победителя</button>'
      : "";
    const winner = g.winner_nick ? ' · 🏆 ' + g.winner_nick : '';
    const status = g.status === "finished" ? "Завершён" : "Активен";
    const ends = new Date(g.ends_at).toLocaleString("ru-RU");
    return '<div style="background:var(--chip-bg);padding:12px;border-radius:10px;margin-bottom:10px;display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap;">' +
      '<div><b>' + escapeHTML(g.title) + '</b> · 🎁 ' + escapeHTML(g.prize) + '<br>' +
      '<small style="color:var(--text-sec);">' + status + ' · до ' + ends + winner + '</small></div>' +
      '<div style="display:flex;gap:6px;">' + ent +
        '<button class="btn" style="padding:6px 12px;font-size:.8rem;background:#ef5350;" onclick="deleteGiveaway(\'' + g.id + '\')">✕</button>' +
      '</div></div>';
  }).join("");
}

window.createGiveaway = async function() {
  const title = document.getElementById("gv-title").value.trim();
  const prize = document.getElementById("gv-prize").value.trim();
  const desc  = document.getElementById("gv-desc").value.trim();
  const img   = document.getElementById("gv-img").value.trim();
  const ends  = document.getElementById("gv-ends").value;

  if (!title || !prize || !ends) { alert("Заполни название, приз и дату окончания."); return; }

  const res = await sb.from("giveaways").insert([{
    title: title,
    prize: prize,
    description: desc,
    image_url: img,
    ends_at: new Date(ends).toISOString(),
    status: "active"
  }]);

  if (res.error) { alert("Ошибка: " + res.error.message); return; }
  logAction("giveaway_created", "Создан розыгрыш: " + title);
  renderAdminGiveaways();
};

window.pickWinner = async function(id) {
  if (!confirm("Выбрать случайного победителя? Розыгрыш будет завершён.")) return;

  const ent = await sb.from("giveaway_entries").select("user_nick").eq("giveaway_id", id);
  if (!ent.data || ent.data.length === 0) { alert("Нет участников."); return; }

  const winner = ent.data[Math.floor(Math.random() * ent.data.length)].user_nick;

  const res = await sb.from("giveaways").update({
    status: "finished",
    winner_nick: winner,
    winner_picked_at: new Date().toISOString()
  }).eq("id", id);

  if (res.error) { alert("Ошибка: " + res.error.message); return; }
  logAction("giveaway_winner", "Победитель " + winner + " в розыгрыше " + id.slice(0, 6));
  alert("🏆 Победитель: " + winner);
  renderAdminGiveaways();
};

window.deleteGiveaway = async function(id) {
  if (!confirm("Удалить розыгрыш и все его участия?")) return;
  await sb.from("giveaways").delete().eq("id", id);
  renderAdminGiveaways();
};
disableAutocomplete();
document.addEventListener("DOMContentLoaded", init);
// =====================================================================
//  НОВОГОДНИЙ СНЕГ (по умолчанию включён, отключается кнопкой ❄️)
// =====================================================================
(function() {
  const STORAGE_KEY = "snow";
  let canvas = null, ctx = null;
  let flakes = [];
  let rafId = null;
  let lastTime = 0;
  let running = false;

  function isOn() {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v === "off") return false;
    if (v === "on")  return true;
    // по умолчанию вкл, но уважаем «уменьшить движение»
    return !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function ensureCanvas() {
    if (canvas && ctx) return;
    canvas = document.getElementById("snow-canvas");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "snow-canvas";
      document.body.appendChild(canvas);
    }
    ctx = canvas.getContext("2d");
  }

  function resize() {
    ensureCanvas();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width  = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width  = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function makeFlake(fromTop) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const r = Math.random() * 2 + 1; // радиус 1–3 px
    return {
      x: Math.random() * w,
      y: fromTop ? -10 : Math.random() * h,
      r: r,
      // медленное падение: ~15–50 px/сек при 60fps
      vy: (0.25 + Math.random() * 0.55) * (0.7 + r / 4),
      drift: (Math.random() - 0.5) * 0.35,
      phase: Math.random() * Math.PI * 2,
      swing: 0.3 + Math.random() * 0.6,
      alpha: 0.55 + Math.random() * 0.45,
      rot: Math.random() * Math.PI * 2,
      rotV: (Math.random() - 0.5) * 0.02
    };
  }

  function fillFlakes() {
    const target = Math.max(50, Math.min(140, Math.floor(window.innerWidth / 12)));
    flakes = [];
    for (let i = 0; i < target; i++) flakes.push(makeFlake(false));
  }

  function drawFlake(f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.rot);
    ctx.globalAlpha = f.alpha;
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, f.r * 2.2);
    g.addColorStop(0,   "rgba(255,255,255,1)");
    g.addColorStop(0.5, "rgba(230,244,255,0.9)");
    g.addColorStop(1,   "rgba(200,230,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, f.r * 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function tick(t) {
    if (!running) return;
    const dt = Math.min(50, t - lastTime || 16);
    lastTime = t;
    const k = dt / 16.67;

    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.phase += 0.01 * k;
      f.x += (f.drift + Math.sin(f.phase) * f.swing) * k;
      f.y += f.vy * k;
      f.rot += f.rotV * k;

      if (f.y - 10 > h) { flakes[i] = makeFlake(true); continue; }
      if (f.x < -20)      f.x = w + 10;
      if (f.x > w + 20)   f.x = -10;

      drawFlake(f);
    }
    rafId = requestAnimationFrame(tick);
  }

  function start() {
    ensureCanvas();
    if (running) return;
    resize();
    if (flakes.length === 0) fillFlakes();
    running = true;
    lastTime = performance.now();
    document.body.classList.add("snow-on");
    rafId = requestAnimationFrame(tick);
  }

  function stop() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
    document.body.classList.remove("snow-on");
  }

  function updateBtn() {
    const btn = document.getElementById("snow-toggle");
    if (!btn) return;
    const on = isOn();
    btn.textContent = "❄️";
    btn.style.opacity = on ? "1" : "0.4";
    btn.title = on ? "Выключить снег" : "Включить снег";
  }

  function apply() {
    if (isOn()) start(); else stop();
    updateBtn();
  }

  window.toggleSnow = function() {
    localStorage.setItem(STORAGE_KEY, isOn() ? "off" : "on");
    apply();
  };

  function injectButton() {
    if (document.getElementById("snow-toggle")) return;
    const anchor = document.getElementById("anim-toggle");
    if (!anchor) return; // на страницах без шапки с кнопками (checkout/privacy) — просто без кнопки
    const btn = document.createElement("button");
    btn.id = "snow-toggle";
    btn.className = "auth-btn theme";
    btn.onclick = window.toggleSnow;
    btn.textContent = "❄️";
    anchor.parentNode.insertBefore(btn, anchor.nextSibling);
    updateBtn();
  }

  window.addEventListener("resize", function() {
    if (!running) return;
    resize();
    const target = Math.max(50, Math.min(140, Math.floor(window.innerWidth / 12)));
    while (flakes.length < target) flakes.push(makeFlake(false));
    while (flakes.length > target) flakes.pop();
  });

  document.addEventListener("visibilitychange", function() {
    if (document.hidden) {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; running = false; }
    } else if (isOn()) {
      start();
    }
  });

  function initSnow() {
    injectButton();
    apply();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSnow);
  } else {
    initSnow();
  }
})();