// =====================================================================
//  1. НАСТРОЙКИ И КОНСТАНТЫ
// =====================================================================
const SUPABASE_URL = "https://mgpwkrbmsphlwdbbtvfn.supabase.co";
const SUPABASE_KEY = "sb_publishable_9L7aFTbolo46rOlp4QESag_Poc98FqK";
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const ADMIN_NICK = "Бебрежной"; // Твой ник для доступа в админку
const PAY_LINK = "https://www.tbank-online.com/rm/r_GhuHhUUkWc.rVJibcfGwS/2NsdO11374";

const COLORS = [
  { name: "Белый", rate: 1.1, note: "Классика — самый доступный вариант" },
  { name: "Синий", rate: 1.7, limited: true, stockKey: "blueStock", note: "Красивый глубокий цвет" },
  { name: "Голубой", rate: 1.2, limited: true, stockKey: "lightBlueStock", note: "Светлый нежный цвет" },
  { name: "Радужный", rate: 2.0, note: "Переливается всеми цветами" },
  { name: "Чёрный", rate: 1.5, note: "Глубокий матовый чёрный" },
  { name: "Оранжевый", rate: 1.6, note: "Яркий насыщенный оранжевый" },
  { name: "Прозрачный", rate: 1.4, note: "Эффект стекла" },
  { name: "Цветной", rate: 1.35, note: "Белый + оранжевый", onlyFor: ["Брелок снеговик", "Minecraft снеговик с тыквой"] }
];

const PRICE_MULTIPLIER = 2.5; // Множитель цены
const SPEEDS = [
  { name: "Медленно", adj: 0.40, note: "Максимальная детализация" },
  { name: "Обычная", adj: 0, note: "Стандарт" },
  { name: "Быстрая", adj: -0.20, note: "Детали проще" }
];

const PROMOCODES = [
  { code: "2027", percent: 5 },
  { code: "bebra", percent: 5 },
  { code: "LauerUp", percent: 5 }
];
const SECOND_PERCENT = 5;
const COURIER_PRICE = 59;
const SMALL_MODEL_GRAMS = 40;
const MIN_PRICE = 10;
const soldBase = 100;

// ---------- ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ ----------
let CURRENT_USER = null;
let CURRENT_PROFILE = null;
let cart = [], tipAmount = 0;
let appliedPromoCode = null, secondApplied = false;
let currentModel = null;
let filterMode = "all", visibleCount = 5; const BATCH = 5;
let starFilter = 0, visibleReviews = 6, myStars = 0;
let lastOrderTotal = 0;

// Каналы реального времени
let chatChannel = null;
let ordersChannel = null;
let workerChatChannel = null;
let adminChatChannel = null;
let currentChatWorker = null;

// =====================================================================
//  2. КАРТИНКИ И МОДЕЛИ
// =====================================================================
const IMG = "img/";
const IMG_EXTS = [".jpeg", ".jpg", ".png"];

function imgSrcs(name){ return IMG_EXTS.map(ext => IMG + name + ext); }
function photoImg(name){
  if(!name) return "";
  const all = imgSrcs(name);
  const rest = all.slice(1).join(",");
  return '<img src="'+all[0]+'" data-fb="'+rest+'" onerror="imgFallback(this)" alt="">';
}
function imgFallback(el){
  const list = (el.dataset.fb || "").split(",").filter(Boolean);
  if(list.length){ el.src = list.shift(); el.dataset.fb = list.join(","); }
  else { el.style.display = "none"; }
}

const products = [
  { title:"Драконье яйцо", weight:140, photo:"egg", photos:["egg","egg1","egg2","egg3"], desc:"Подвижное яйцо, сегменты плавно скользят друг по другу при повороте. Залипательная вещь.", sale5:true, blueStock:1, lightBlueStock:0, sales:0 },
  { title:"Раскладная катана", weight:100, photo:"katana", photos:["katana","katana1","katana2","katana3"], desc:"Складывающаяся катана. Раскладывается одним взмахом руки.", blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Волчок", weight:40, photo:"top", photos:["top","top1","top2","top3"], desc:"Волчок включает в себя: рукоятку, гайку с зацепом и две палочки. Собирается без клея.", blueStock:1, lightBlueStock:1, sales:0 },
  { title:"Свисток", weight:10, photo:"whistle", photos:["whistle","whistle1","whistle2","whistle3"], desc:"Свистит очень громко — проверено. Пластика уходит минимум, поэтому он такой дешёвый.", blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Звездочка", weight:30, photo:"star", photos:["star","star1","star2","star3"], desc:"Звёздочка: модель в звёздообразной форме, которая прикольно движется.", blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Елочка", weight:25, photo:"tree", photos:["tree","tree1","tree2","tree3"], desc:"Две детали проходят сквозь друг друга. Залипательно и успокаивает.", sale5:true, badges:["ny"], blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Бесконечный куб", weight:35, photo:"infcube", photos:["infcube","infcube1","infcube2","infcube3"], desc:"Куб, который можно выворачивать вечно. Классика антистрессов.", blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Куб", weight:30, photo:"cube", photos:["cube","cube1","cube2","cube3"], desc:"Жмёшь — куб складывается в ромб, жмёшь ещё — возвращается.", blueStock:1, lightBlueStock:1, sales:0 },
  { title:"Кольца", weight:25, photo:"axis", photos:["axis","axis1","axis2","axis3"], desc:"Кольца держатся друг на друге без клея и свободно крутятся.", blueStock:1, lightBlueStock:1, sales:0 },
  { title:"Пружинное яйцо", weight:15, photo:"springegg", photos:["springegg","springegg1","springegg2","springegg3"], desc:"Пружина в форме яйца: сжимается и расправляется обратно.", sale5:true, badges:["hit"], blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Подставка для учебников", weight:65, photo:"stand", photos:["stand","stand1","stand2","stand3"], isNew:true, desc:"Держит книгу или учебник. Устойчивая, не занимает весь стол.", blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Мини игра - Fast Sling Puck", weight:55, photo:"sling", photos:["sling","sling1","sling2","sling3"], isNew:true, desc:"Азартная игра на двоих.", blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Брелок снеговик", weight:10, photo:"snowkey", photos:["snowkey","snowkey1","snowkey2","snowkey3"], desc:"Брелок в стиле Minecraft.", sale5:true, badges:["ny"], blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Minecraft снеговик с тыквой", weight:10, photo:"snowpump", photos:["snowpump","snowpump1","snowpump2","snowpump3"], desc:"Статуэтка снеговика.", sale5:true, badges:["ny"], blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Minecraft снеговик без тыквы", weight:10, photo:"snowplain", photos:["snowplain","snowplain1","snowplain2","snowplain3"], desc:"Статуэтка снеговика.", sale5:true, badges:["hit","ny"], blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Снежколеп", weight:65, photo:"snowball", photos:["snowball","snowball1","snowball2","snowball3"], desc:"Популярная модель.", sale5:true, badges:["ny"], blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Елочная игрушка 1", weight:10, photo:"toy1", photos:["toy1"], desc:"Елочная игрушка.", sale5:true, badges:["ny"], blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Елочная игрушка 2", weight:10, photo:"toy2", photos:["toy2"], desc:"Елочная игрушка.", sale5:true, badges:["ny"], blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Елочная игрушка 3", weight:10, photo:"toy3", photos:["toy3"], desc:"Елочная игрушка.", sale5:true, badges:["ny"], blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Елочная игрушка 4", weight:10, photo:"toy4", photos:["toy4"], desc:"Елочная игрушка.", sale5:true, badges:["ny"], blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Елочная игрушка 5", weight:10, photo:"toy5", photos:["toy5"], desc:"Елочная игрушка.", sale5:true, badges:["ny"], blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Елочная игрушка 6", weight:10, photo:"toy6", photos:["toy6"], desc:"Елочная игрушка.", sale5:true, badges:["ny"], blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Елочная игрушка 7", weight:10, photo:"toy7", photos:["toy7"], desc:"Елочная игрушка.", sale5:true, badges:["ny"], blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Елочная игрушка 8", weight:10, photo:"toy8", photos:["toy8"], desc:"Елочная игрушка.", sale5:true, badges:["ny"], blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Елочная игрушка 9", weight:10, photo:"toy9", photos:["toy9"], desc:"Елочная игрушка.", sale5:true, badges:["ny"], blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Елочная игрушка 10", weight:10, photo:"toy10", photos:["toy10"], desc:"Елочная игрушка.", sale5:true, badges:["ny"], blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Елочная игрушка 11", weight:10, photo:"toy11", photos:["toy11"], desc:"Елочная игрушка.", sale5:true, badges:["ny"], blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Елочная игрушка 12", weight:10, photo:"toy12", photos:["toy12"], desc:"Елочная игрушка.", sale5:true, badges:["ny"], blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Комплект формочек", weight:50, photo:"cookie", photos:["cookie","cookie1","cookie2","cookie3"], desc:"Формочки для печенья.", sale5:true, badges:["ny"], blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Брелок дракон", weight:10, photo:"dragon", photos:["dragon","dragon1","dragon2","dragon3"], desc:"Брелок-дракончик.", blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Подставка для геймпадов", weight:35, photo:"padstand", photos:["padstand","padstand1","padstand2","padstand3"], desc:"Подставка для геймпадов.", blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Подставка для телефона", weight:35, photo:"phonestand", photos:["phonestand","phonestand1","phonestand2","phonestand3"], desc:"Подставка для телефона.", blueStock:0, lightBlueStock:0, sales:0 }
];

// =====================================================================
//  3. УТИЛИТЫ
// =====================================================================
const fmt = n => n.toLocaleString("ru-RU");
const fmtRate = n => String(n).replace(".", ",");

function calcPrice(p, colorName, speedName){
  const color = COLORS.find(c => c.name === colorName) || COLORS[0];
  const speed = SPEEDS.find(s => s.name === speedName) || SPEEDS[1];
  const raw = Math.round(p.weight * color.rate * PRICE_MULTIPLIER);
  return Math.max(MIN_PRICE, Math.round(raw * (1 + speed.adj)));
}

function basePrice(p){ return calcPrice(p, COLORS[0].name, "Обычная"); }

function priceRowHTML(p){
  const base = basePrice(p);
  if(p.sale5){
    const old = Math.max(base + 2, Math.round(base / 0.95));
    return '<span class="old-price">'+fmt(old)+' ₽</span> <span class="price">'+fmt(base)+' ₽</span> <span class="discount">скидка −5%</span>';
  }
  return '<span class="price">'+fmt(base)+' ₽</span>';
}

function norm(s){ return (s || "").toLowerCase().replace(/ё/g, "е").trim(); }

function lev(a, b){
  const m = a.length, n = b.length;
  const d = Array.from({length:m+1}, () => new Array(n+1).fill(0));
  for(let i=0;i<=m;i++) d[i][0]=i;
  for(let j=0;j<=n;j++) d[0][j]=j;
  for(let i=1;i<=m;i++)
    for(let j=1;j<=n;j++)
      d[i][j]=Math.min(d[i-1][j]+1, d[i][j-1]+1, d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
  return d[m][n];
}

function fuzzyMatch(name, query){
  const n = norm(name), q = norm(query);
  if(!q) return true;
  if(n.includes(q)) return true;
  const qW = q.split(/\s+/).filter(Boolean), nW = n.split(/\s+/).filter(Boolean);
  return qW.some(t => nW.some(w => t.length <= 3 ? w.startsWith(t) : lev(w, t) <= Math.max(1, Math.floor(t.length / 4))));
}

function hashStr(s){ let h = 0; for(let i=0;i<s.length;i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
function escapeHTML(s){ return String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c])); }

// =====================================================================
//  4. КАТАЛОГ И СТРАНИЦА МОДЕЛИ
// =====================================================================
function getSortedProducts(){
  const q = document.getElementById("catalog-search")?.value || "";
  let arr = products.filter(p => fuzzyMatch(p.title, q));
  if(filterMode === "new") arr = arr.filter(p => p.isNew);
  if(filterMode === "hit") arr = arr.filter(p => (p.badges && p.badges.includes("hit")) || (p.sales || 0) >= 3);
  if(filterMode === "ny")  arr = arr.filter(p => p.badges && p.badges.includes("ny"));
  return arr;
}

function renderCatalog(){
  const grid = document.getElementById("catalog-grid");
  if(!grid) return;
  grid.innerHTML = "";
  const arr = getSortedProducts();
  
  if(arr.length === 0){
    grid.innerHTML = '<p class="no-results">Ничего не нашлось 🤷 Попробуй другое название!</p>';
    const btn = document.getElementById("more-catalog"); if(btn) btn.style.display = "none";
    const cnt = document.getElementById("catalog-counter"); if(cnt) cnt.textContent = "";
    return;
  }
  
  const shown = arr.slice(0, visibleCount);
  shown.forEach((p, i) => {
    const card = document.createElement("div");
    card.className = "card" + (i === shown.length - 1 && visibleCount < arr.length ? " dim" : "");
    card.style.animationDelay = (i * 0.06) + "s";
    card.onclick = () => openModel(p.title);
    let badges = "";
    if(p.isNew) badges += '<span class="badge new">НОВИНКА</span>';
    if(p.badges && p.badges.includes("hit")) badges += '<span class="badge hit">ХИТ</span>';
    else if((p.sales || 0) >= 3) badges += '<span class="badge hit">ХИТ</span>';
    if(p.badges && p.badges.includes("ny")) badges += '<span class="badge ny">НОВОГОДНЕЕ</span>';
    const badgeWrap = badges ? '<div class="badges">' + badges + '</div>' : "";
    
    card.innerHTML = badgeWrap +
      '<div class="photo">' + photoImg(p.photo) + '</div>' +
      '<div class="info"><h3>' + p.title + '</h3>' +
      '<div class="weight">⚖️ ' + p.weight + ' г' + (p.blueStock ? ' · 💙 есть в синем' : '') + (p.lightBlueStock ? ' · 🩵 есть в голубом' : '') + '</div>' +
      '<div class="price-row">' + priceRowHTML(p) + '</div>' +
      '<div class="price-note">за белый пластик · обычная скорость</div>' +
      '<button class="btn" onclick="event.stopPropagation(); openOrder(\'' + p.title.replace(/'/g, "\\'") + '\')">Купить</button></div>';
    grid.appendChild(card);
  });
  
  const cnt = document.getElementById("catalog-counter");
  if(cnt) cnt.textContent = "Показано " + Math.min(visibleCount, arr.length) + " из " + arr.length;
  const btn = document.getElementById("more-catalog");
  if(btn){
    btn.style.display = visibleCount >= arr.length ? "none" : "inline-block";
    btn.textContent = "↓ Показать ещё " + Math.min(BATCH, arr.length - visibleCount);
  }
}

function setFilter(mode, btn){
  filterMode = mode; visibleCount = BATCH;
  document.querySelectorAll("[data-filter]").forEach(b => b.classList.toggle("active", b === btn));
  renderCatalog();
}

function showMoreCatalog(){
  visibleCount = Math.min(visibleCount + BATCH, getSortedProducts().length);
  renderCatalog();
}

function setMainPhoto(name, thumbEl){
  const el = document.getElementById("model-photo");
  if(!el) return;
  el.innerHTML = name ? photoImg(name) : "";
  document.querySelectorAll("#model-thumbs .thumb").forEach(t => t.classList.remove("active"));
  if(thumbEl) thumbEl.classList.add("active");
}

function openModel(title){
  const p = products.find(x => x.title === title);
  if(!p) return;
  currentModel = p;
  document.getElementById("model-title").textContent = p.title;
  document.getElementById("model-price-row").innerHTML = priceRowHTML(p);
  document.getElementById("model-weight").textContent = "⚖️ Вес: " + p.weight + " г";
  document.getElementById("model-desc").textContent = p.desc || "";
  document.getElementById("model-small-warn").style.display = p.weight <= SMALL_MODEL_GRAMS ? "block" : "none";
  document.getElementById("model-buy-btn").onclick = () => openOrder(p.title);
  
  const thumbsWrap = document.getElementById("model-thumbs");
  thumbsWrap.innerHTML = "";
  const allPhotos = (p.photos && p.photos.length) ? p.photos : [p.photo];
  for(let i=0;i<4;i++){
    const t = document.createElement("div");
    t.className = "thumb";
    if(allPhotos[i]){
      t.innerHTML = photoImg(allPhotos[i]);
      t.onclick = () => setMainPhoto(allPhotos[i], t);
      if(i === 0) t.classList.add("active");
    } else { t.classList.add("empty"); }
    thumbsWrap.appendChild(t);
  }
  setMainPhoto(allPhotos[0], thumbsWrap.querySelector(".thumb:not(.empty)"));
  hideAllPages();
  document.getElementById("model-page").style.display = "block";
  document.getElementById("model-page").scrollIntoView({ behavior: "smooth" });
}

function closeModel(){
  document.getElementById("model-page").style.display = "none";
  document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
}

function hideAllPages(){
  ["model-page","order-page","cart-page","receipt-page"].forEach(id => {
    const el = document.getElementById(id); if(el) el.style.display = "none";
  });
}

// =====================================================================
//  5. СТРАНИЦА ЗАКАЗА (ВЫБОР ЦВЕТА И СКОРОСТИ)
// =====================================================================
function buildColorBlocks(){
  const block = document.getElementById("color-block");
  if(!block || !currentModel) return;
  const avail = COLORS.filter(c => !c.onlyFor || c.onlyFor.includes(currentModel.title));
  block.innerHTML = avail.map(c => {
    if(c.limited){
      const stock = currentModel[c.stockKey] || 0;
      if(stock === 0){
        return '<label class="speed-variant" style="opacity:.55;"><input type="radio" name="color" value="'+c.name+'" disabled> <b>'+c.name+' — '+fmtRate(c.rate)+' ₽ за грамм</b><small>Нет в наличии в этом пластике — распродано</small></label>';
      }
      return '<label class="speed-variant"><input type="radio" name="color" value="'+c.name+'" onchange="updateTotal()"> <b>'+c.name+' — '+fmtRate(c.rate)+' ₽ за грамм</b><small>⚠️ Последняя распродажа! Осталось: '+stock+' шт.</small></label>';
    }
    return '<label class="speed-variant"><input type="radio" name="color" value="'+c.name+'"'+(c.name==="Белый"?" checked":"")+' onchange="updateTotal()"> <b>'+c.name+' — '+fmtRate(c.rate)+' ₽ за грамм</b><small>'+c.note+'</small></label>';
  }).join("");
}

function buildChoiceBlocks(){
  const el = document.getElementById("speed-block");
  if(!el) return;
  el.innerHTML = SPEEDS.map(s => {
    const pct = Math.round(Math.abs(s.adj) * 100);
    const label = s.adj > 0 ? "+"+pct+"%" : s.adj < 0 ? "−"+pct+"%" : "без изменений";
    return '<label class="speed-variant"><input type="radio" name="speed" value="'+s.name+'"'+(s.name==="Обычная"?" checked":"")+' onchange="updateTotal()"> <b>'+s.name+' ('+label+')</b><small>'+s.note+'</small></label>';
  }).join("");
}

function updateTotal(){
  const p = currentModel, box = document.getElementById("total-box"), warn = document.getElementById("fast-warn");
  if(!p || !box) return;
  
  const colorName = document.querySelector('input[name="color"]:checked')?.value || COLORS[0].name;
  const speedName = document.querySelector('input[name="speed"]:checked')?.value || "Обычная";
  const color = COLORS.find(c => c.name === colorName), speed = SPEEDS.find(s => s.name === speedName);
  const plasticCost = Math.round(p.weight * color.rate * PRICE_MULTIPLIER);
  const withSpeed = Math.max(MIN_PRICE, Math.round(plasticCost * (1 + speed.adj)));
  const total = calcPrice(p, colorName, speedName), diff = withSpeed - plasticCost;
  
  if(warn) warn.classList.toggle("show", p.weight <= SMALL_MODEL_GRAMS && speed.name === "Быстрая");
  box.style.display = "block";
  
  box.innerHTML =
    '<div class="line"><span>Модель: '+p.title+' ('+p.weight+' г)</span><span></span></div>' +
    '<div class="line"><span>Пластик: '+color.name+' — '+p.weight+' г × '+fmtRate(color.rate)+' ₽/г × '+fmtRate(PRICE_MULTIPLIER)+'</span><span>'+fmt(plasticCost)+' ₽</span></div>' +
    (color.limited ? '<div class="line"><span style="color:#ef5350;">⚠️ Последняя распродажа. Осталось: '+(p[color.stockKey]||0)+' шт.</span><span></span></div>' : "") +
    '<div class="line"><span>Скорость: '+speed.name+'</span><span>'+(diff>0?"+":diff<0?"−":"")+(diff!==0?fmt(Math.abs(diff))+" ₽":"0 ₽")+'</span></div>' +
    (p.sale5 ? '<div class="line"><span>Скидка на модель: '+fmt(Math.round(basePrice(p)/0.95))+' → '+fmt(basePrice(p))+' ₽</span><span style="color:#ef5350;">уже в цене</span></div>' : "") +
    '<div class="line total"><span>Цена этой модели:</span><span style="color:var(--accent-dark);">'+fmt(total)+' ₽</span></div>';
}

function openOrder(title){
  currentModel = products.find(x => x.title === title);
  const nameEl = document.getElementById("order-product-name");
  if(!nameEl) return;
  nameEl.textContent = "Модель: " + title;
  hideAllPages();
  document.getElementById("order-page").style.display = "block";
  buildColorBlocks();
  buildChoiceBlocks();
  document.getElementById("order-page").scrollIntoView({ behavior: "smooth" });
  updateTotal();
}

function attachOrderForm(){
  const f = document.getElementById("order-form");
  if(!f) return;
  f.addEventListener("submit", function(e){
    e.preventDefault();
    if(!currentModel) return;
    
    const colorName = document.querySelector('input[name="color"]:checked')?.value || COLORS[0].name;
    const speedName = document.querySelector('input[name="speed"]:checked')?.value || "Обычная";
    const chosenColor = COLORS.find(c => c.name === colorName);
    const existing = cart.find(it => it.title === currentModel.title && it.color === colorName && it.speed === speedName);
    
    if(chosenColor && chosenColor.limited){
      const other = cart.find(it => it.color === colorName && it.title !== currentModel.title);
      if(other){ alert("💙 Пластик «"+colorName+"» — последние остатки! В одном заказе можно взять только одну модель в этом цвете."); return; }
      const stock = currentModel[chosenColor.stockKey] || 0;
      const cur = existing ? (existing.qty || 1) : 0;
      if(cur >= stock){ alert("В пластике «"+colorName+"» осталось только "+stock+" шт."); return; }
    }
    
    if(existing){ existing.qty = (existing.qty || 1) + 1; }
    else { cart.push({ title: currentModel.title, color: colorName, speed: speedName, qty: 1 }); }
    
    saveCart(); 
    updateCartCount(); 
    openCart();
    alert("🛒 Добавлено в корзину!");
  });
}

// =====================================================================
//  6. КОРЗИНА
// =====================================================================
try { cart = JSON.parse(localStorage.getItem("my_cart") || "[]"); } catch(e){ cart = []; }
cart.forEach(it => { if(!it.qty) it.qty = 1; });

function saveCart(){ localStorage.setItem("my_cart", JSON.stringify(cart)); }

function updateCartCount(){
  const n = cart.reduce((s, it) => s + (it.qty || 1), 0);
  const el = document.getElementById("cart-count");
  if(el){ el.textContent = n; el.style.display = n ? "inline-block" : "none"; }
}

function openCart(){
  hideAllPages();
  const cartPage = document.getElementById("cart-page");
  if(!cartPage) return;
  cartPage.style.display = "block";
  renderCart();
  cartPage.scrollIntoView({ behavior: "smooth" });
}

function closeCart(){
  const cartPage = document.getElementById("cart-page");
  if(cartPage) cartPage.style.display = "none";
  const cat = document.getElementById("catalog");
  if(cat) cat.scrollIntoView({ behavior: "smooth" });
}

function removeFromCart(i){ cart.splice(i, 1); saveCart(); updateCartCount(); renderCart(); }

function incQty(i){
  const it = cart[i]; if(!it) return;
  const p = products.find(x => x.title === it.title);
  const c = COLORS.find(c => c.name === it.color);
  if(c && c.limited && p){
    const stock = p[c.stockKey] || 0;
    if((it.qty || 1) >= stock){ alert("В пластике «"+it.color+"» осталось только "+stock+" шт."); return; }
  }
  it.qty = (it.qty || 1) + 1; saveCart(); updateCartCount(); renderCart();
}

function decQty(i){
  const it = cart[i]; if(!it) return;
  if((it.qty || 1) > 1){ it.qty = (it.qty || 1) - 1; saveCart(); updateCartCount(); renderCart(); }
  else { removeFromCart(i); }
}

function setTip(amount){
  tipAmount = amount;
  const note = document.getElementById("tip-note");
  if(note) note.textContent = "Чаевые: " + amount + " ₽";
  document.querySelectorAll(".tip-btn").forEach(b => {
    const isZero = b.textContent === "Без чаевых";
    b.classList.toggle("active", isZero ? amount === 0 : b.textContent === amount + " ₽");
  });
  updateCart();
}

function formatPhone(input){
  let d = input.value.replace(/\D/g, "");
  if(d.startsWith("8")) d = "7" + d.slice(1);
  if(!d.startsWith("7")) d = "7" + d;
  d = d.slice(0, 11);
  let out = "+7";
  if(d.length > 1) out += " (" + d.slice(1, 4);
  if(d.length >= 5) out += ") " + d.slice(4, 7);
  if(d.length >= 8) out += "-" + d.slice(7, 9);
  if(d.length >= 10) out += "-" + d.slice(9, 11);
  input.value = out;
}

function getUsedPromos(){
  if(!CURRENT_USER) return [];
  try { return JSON.parse(localStorage.getItem("used_promos_" + norm(CURRENT_USER.user_metadata.nick)) || "[]"); } catch(e){ return []; }
}

function markPromoUsed(code){
  if(!CURRENT_USER) return;
  const used = getUsedPromos();
  if(!used.includes(code.toLowerCase())){ 
    used.push(code.toLowerCase()); 
    localStorage.setItem("used_promos_" + norm(CURRENT_USER.user_metadata.nick), JSON.stringify(used)); 
  }
}

function applyPromoBtn(){
  const input = document.getElementById("promo-input");
  const status = document.getElementById("promo-status");
  if(!input || !status) return;
  const raw = input.value.trim();
  if(!raw){ status.textContent = ""; status.className = "promo-status"; return; }
  const low = raw.toLowerCase();
  
  if(low === "second"){
    secondApplied = true;
    status.textContent = "✅ second: −5% на курьера (складывается с другими)";
    status.className = "promo-status ok";
    input.value = "";
    renderPromoChips(); updateCart();
    return;
  }
  
  const found = PROMOCODES.find(p => p.code.toLowerCase() === low);
  if(!found){ status.textContent = "❌ Промокод не найден."; status.className = "promo-status bad"; return; }
  if(getUsedPromos().includes(found.code.toLowerCase())){
    status.textContent = "❌ Этот промокод уже использован."; status.className = "promo-status bad"; return;
  }
  appliedPromoCode = found.code;
  status.textContent = "✅ Промокод "+found.code+": −"+found.percent+"% на заказ";
  status.className = "promo-status ok";
  input.value = "";
  renderPromoChips(); updateCart();
}

function renderPromoChips(){
  const wrap = document.getElementById("promo-chips"); if(!wrap) return;
  let h = "";
  if(appliedPromoCode){
    const pr = PROMOCODES.find(p => p.code === appliedPromoCode);
    if(pr) h += '<span class="promo-chip">'+pr.code+' −'+pr.percent+'%<button type="button" onclick="clearPromo()">✕</button></span>';
  }
  if(secondApplied){
    h += '<span class="promo-chip">second −'+SECOND_PERCENT+'% курьер<button type="button" onclick="clearSecond()">✕</button></span>';
  }
  wrap.innerHTML = h;
}

function clearPromo(){ appliedPromoCode = null; renderPromoChips(); updateCart(); }
function clearSecond(){ secondApplied = false; renderPromoChips(); updateCart(); }
function activePromo(){ return PROMOCODES.find(p => p.code === appliedPromoCode) || null; }

function cartSums(){
  let subtotal = 0, promoBase = 0;
  const lines = cart.map(it => {
    const p = products.find(x => x.title === it.title);
    const qty = it.qty || 1;
    const unit = p ? calcPrice(p, it.color, it.speed) : 0;
    const price = unit * qty;
    subtotal += price;
    if(p) promoBase += price;
    return '<div class="line"><span>'+it.title+' ('+it.color+', '+it.speed+') ×'+qty+'</span><span>'+fmt(price)+' ₽</span></div>';
  });
  return { subtotal, promoBase, lines };
}

function renderCart(){
  const wrap = document.getElementById("cart-items"), checkout = document.getElementById("cart-checkout");
  if(!wrap || !checkout) return;
  
  if(cart.length === 0){
    wrap.innerHTML = '<p class="cart-empty">Корзина пуста 🛒<br>Выбери модель в каталоге и добавь её!</p>';
    checkout.style.display = "none";
    return;
  }
  
  checkout.style.display = "block";
  wrap.innerHTML = cart.map((it, i) => {
    const p = products.find(x => x.title === it.title);
    const qty = it.qty || 1;
    const price = p ? calcPrice(p, it.color, it.speed) * qty : 0;
    return '<div class="cart-item"><div class="ci-info"><b>'+it.title+'</b><small>'+
      (p ? p.weight + " г · " : "") + it.color + ' пластик · ' + it.speed + '</small></div>' +
      '<div class="ci-qty"><button type="button" onclick="decQty('+i+')">−</button><span>'+qty+'</span><button type="button" onclick="incQty('+i+')">+</button></div>' +
      '<span class="ci-price">'+fmt(price)+' ₽</span>' +
      '<button type="button" class="ci-del" onclick="removeFromCart('+i+')">✕</button></div>';
  }).join("");
  updateCart();
}

function updateCart(){
  if(cart.length === 0) return;
  const box = document.getElementById("cart-total-box"), payBtn = document.getElementById("cart-pay-btn");
  if(!box) return;
  
  const { subtotal, promoBase, lines } = cartSums();
  const promo = activePromo();
  let afterPromo = subtotal, promoLine = "";
  
  if(promo){
    const disc = Math.round(promoBase * promo.percent / 100);
    afterPromo = subtotal - disc;
    promoLine = '<div class="line"><span>Промокод '+promo.code+': −'+promo.percent+'%</span><span style="color:#66bb6a;">−'+fmt(disc)+' ₽</span></div>';
  }
  
  const pickup = document.querySelector('input[name="pickup"]:checked')?.value || "";
  const isCourier = pickup.includes("Курьер");
  const courierFinal = isCourier ? (secondApplied ? Math.round(COURIER_PRICE * (1 - SECOND_PERCENT/100)) : COURIER_PRICE) : 0;
  const total = afterPromo + courierFinal + tipAmount;
  
  box.innerHTML = lines.join("") +
    '<div class="line"><span>Сумма за модели</span><span>'+fmt(subtotal)+' ₽</span></div>' + promoLine +
    '<div class="line"><span>'+(isCourier ? "Курьер"+(secondApplied?" · second −"+SECOND_PERCENT+"%":"") : "Заберу у школы №65")+'</span><span>'+(isCourier ? "+"+fmt(courierFinal) : "0")+' ₽</span></div>' +
    '<div class="line"><span>Чаевые</span><span>+'+fmt(tipAmount)+' ₽</span></div>' +
    '<div class="line total"><span>Итого к оплате:</span><span style="color:var(--accent-dark);">'+fmt(total)+' ₽</span></div>';
  if(payBtn) payBtn.textContent = "Перейти к оплате · " + fmt(total) + " ₽";
}

// =====================================================================
//  7. ОПЛАТА И ЗАКАЗ (В БАЗУ SUPABASE)
// =====================================================================
async function payCart(){
  const fioEl = document.getElementById("f-fio"), phoneEl = document.getElementById("f-phone");
  const fio = fioEl ? fioEl.value.trim() : "";
  const phone = phoneEl ? phoneEl.value.trim() : "";
  
  if(!fio || phone.replace(/\D/g, "").length < 11){ 
    alert("Заполни имя и номер телефона — иначе мы не сможем связаться!"); 
    return; 
  }
  
  const addressEl = document.getElementById("f-address");
  const commentEl = document.getElementById("f-comment");
  const pickup = document.querySelector('input[name="pickup"]:checked')?.value || "Заберу у школы №65 (бесплатно)";
  const isCourier = pickup.includes("Курьер");
  
  if (isCourier) {
    const addr = addressEl ? addressEl.value.trim() : "";
    if (!addr) {
      alert("Для доставки курьером укажи адрес дома — иначе курьер не знает, куда ехать!");
      if(addressEl) addressEl.focus();
      return;
    }
  }

  const { subtotal, promoBase } = cartSums();
  const promo = activePromo();
  const disc = promo ? Math.round(promoBase * promo.percent / 100) : 0;
  const courierFinal = isCourier ? (secondApplied ? Math.round(COURIER_PRICE * (1 - SECOND_PERCENT/100)) : COURIER_PRICE) : 0;
  const total = subtotal - disc + courierFinal + tipAmount;
  const user = CURRENT_USER;
  
  const orderData = {
    client_nick: user ? user.user_metadata.nick : "Гость",
    client_phone: phone,
    items: cart.map(it => {
      const p = products.find(x => x.title === it.title);
      const qty = it.qty || 1;
      return { title: it.title, color: it.color, speed: it.speed, qty, price: (p ? calcPrice(p, it.color, it.speed) : 0) * qty };
    }),
    subtotal: subtotal, 
    promoCode: promo ? promo.code : null, 
    promoDisc: disc, 
    secondApplied,
    pickup: pickup, 
    courierFinal: courierFinal, 
    tip: tipAmount, 
    total: total,
    fio: fio, 
    phone: phone, 
    address: isCourier ? addressEl.value.trim() : "", 
    comment: commentEl ? commentEl.value : "",
    userNick: user ? user.user_metadata.nick : null,
    pickup_type: isCourier ? "courier" : "pickup",
    status: "pending"
  };

  if(promo) markPromoUsed(promo.code);

  const { data: orderRow, error } = await sb.from("orders").insert([orderData]).select().single();
  
  if (error) {
    console.error(error);
    alert("Ошибка при создании заказа: " + error.message);
    return;
  }

  orderData.id = orderRow.id;
  localStorage.setItem("last_order", JSON.stringify(orderData));
  
  cart = []; saveCart(); tipAmount = 0; appliedPromoCode = null; secondApplied = false;
  updateCartCount();
  
  window.location.href = "checkout.html";
}

// =====================================================================
//  8. АККАУНТЫ (SUPABASE AUTH)
// =====================================================================
function openAuth(){
  const m = document.getElementById("auth-modal"); if(!m) return;
  m.classList.add("open");
  switchAuthTab(CURRENT_USER ? "login" : "reg");
}

function closeAuth(){ const m = document.getElementById("auth-modal"); if(m) m.classList.remove("open"); }

function switchAuthTab(t){
  const tl = document.getElementById("tab-login"), tr = document.getElementById("tab-reg");
  const al = document.getElementById("auth-login"), ar = document.getElementById("auth-reg");
  if(tl) tl.classList.toggle("active", t === "login");
  if(tr) tr.classList.toggle("active", t === "reg");
  if(al) al.style.display = t === "login" ? "block" : "none";
  if(ar) ar.style.display = t === "reg" ? "block" : "none";
}

function validNick(n){ return /^[A-Za-zА-Яа-яЁё0-9_\- ]{3,20}$/.test(n); }

async function doRegister(){
  const nick  = document.getElementById("reg-nick").value.trim();
  const phone = document.getElementById("reg-phone").value.trim();
  const email = document.getElementById("reg-email").value.trim();
  const p1 = document.getElementById("reg-pass").value;
  const p2 = document.getElementById("reg-pass2").value;
  const err = document.getElementById("reg-err");
  
  if(!validNick(nick)){ err.textContent = "Ник: 3–20 символов, буквы/цифры/пробел/_/-"; return; }
  if(phone.replace(/\D/g, "").length < 11){ err.textContent = "Проверь номер телефона."; return; }
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ err.textContent = "Проверь почту."; return; }
  if(p1.length < 6){ err.textContent = "Пароль — минимум 6 символов (требование базы)."; return; }
  if(p1 !== p2){ err.textContent = "Пароли не совпадают."; return; }
  
  const btn = document.querySelector("#auth-reg .btn");
  const oldText = btn.textContent;
  btn.textContent = "Создаём...";
  btn.disabled = true;

  const { data, error } = await sb.auth.signUp({
    email: email,
    password: p1,
    options: { data: { nick: nick, phone: phone } }
  });

  btn.textContent = oldText;
  btn.disabled = false;

  if (error) { err.textContent = "Ошибка: " + error.message; return; }

  if (data.user) {
    await sb.from("profiles").insert([{ user_id: data.user.id, nick: nick, role: "client" }]);
    alert("🎉 Аккаунт создан! Ник «"+nick+"» закреплён за тобой. Проверь почту для подтверждения.");
    closeAuth();
    if(document.getElementById("job-auth-required")) renderJobsPage();
  }
}

async function doLogin(){
  const email = document.getElementById("login-nick").value.trim();
  const pass = document.getElementById("login-pass").value;
  const err  = document.getElementById("login-err");
  
  if(!email || !pass){ err.textContent = "Введи почту и пароль."; return; }
  
  const btn = document.querySelector("#auth-login .btn");
  const oldText = btn.textContent;
  btn.textContent = "Входим...";
  btn.disabled = true;

  const { data, error } = await sb.auth.signInWithPassword({ email: email, password: pass });

  btn.textContent = oldText;
  btn.disabled = false;

  if (error) { err.textContent = "❌ Ошибка: неверная почта или пароль."; return; }

  closeAuth();
  alert("С возвращением, " + (data.user.user_metadata.nick || "друг") + "! 👋");
  if(document.getElementById("job-auth-required")) renderJobsPage();
}

async function logout(){
  await sb.auth.signOut();
  alert("Вышел из аккаунта. До встречи!");
  if(document.getElementById("job-auth-required")) renderJobsPage();
}

function updateAuthUI(){
  const label = document.getElementById("auth-user-label");
  const btn = document.getElementById("auth-btn");
  const out = document.getElementById("auth-out");
  
  if(CURRENT_USER){
    const nick = CURRENT_USER.user_metadata?.nick || CURRENT_USER.email;
    if(label){ label.style.display = "inline"; label.textContent = "👤 " + nick; }
    if(btn){ btn.textContent = "Аккаунт"; }
    if(out){ out.style.display = "inline-block"; }
  } else {
    if(label){ label.style.display = "none"; label.textContent = ""; }
    if(btn){ btn.textContent = "Войти"; }
    if(out){ out.style.display = "none"; }
  }
  
  const hint = document.getElementById("review-auth-hint"), ok = document.getElementById("review-auth-ok");
  if(hint && ok){
    if(CURRENT_USER){ 
      hint.style.display = "none"; 
      ok.style.display = "block"; 
      document.getElementById("review-nick").textContent = CURRENT_USER.user_metadata.nick; 
    } else { 
      hint.style.display = "block"; 
      ok.style.display = "none"; 
    }
  }

  // Показываем ссылку на Админку, если это твой ник
  if(CURRENT_USER && CURRENT_USER.user_metadata.nick === ADMIN_NICK) {
    if(!document.getElementById("admin-nav-link")) {
      const nav = document.querySelector("nav");
      if(nav) {
        const a = document.createElement("a");
        a.id = "admin-nav-link";
        a.href = "admin.html";
        a.textContent = "👑 Админка";
        a.style.color = "red";
        a.style.fontWeight = "bold";
        nav.appendChild(a);
      }
    }
  }
}

// =====================================================================
//  9. ТЕМА И АНИМАЦИЯ
// =====================================================================
function applyTheme(){
  const dark = localStorage.getItem("theme") === "dark";
  document.body.classList.toggle("dark-mode", dark);
  const t = document.getElementById("theme-toggle"); if(t) t.textContent = dark ? "☀️" : "🌙";
}
function toggleTheme(){
  const dark = document.body.classList.toggle("dark-mode");
  const t = document.getElementById("theme-toggle"); if(t) t.textContent = dark ? "☀️" : "🌙";
  localStorage.setItem("theme", dark ? "dark" : "light");
}
function applyAnim(){
  const off = localStorage.getItem("anim") === "off";
  document.body.classList.toggle("no-anim", off);
  const b = document.getElementById("anim-toggle"); if(b) b.textContent = off ? "⏸" : "✨";
}
function toggleAnim(){
  const off = !document.body.classList.contains("no-anim");
  localStorage.setItem("anim", off ? "off" : "on");
  applyAnim();
}

// =====================================================================
//  10. ОТЗЫВЫ
// =====================================================================
async function renderReviews(){
  const grid = document.getElementById("reviews-grid"); if(!grid) return;
  
  const { data: reviews, error } = await sb.from("reviews").select("*").order("created_at", { ascending: false });
  if(error) { console.error("Ошибка загрузки отзывов:", error); return; }

  grid.innerHTML = "";
  const all = reviews.filter(r => starFilter === 0 || r.stars === starFilter);
  const shown = all.slice(0, visibleReviews);
  
  if(all.length === 0) grid.innerHTML = '<p class="no-results">Пока нет отзывов с такой оценкой — будь первым!</p>';
  
  shown.forEach(r => {
    const div = document.createElement("div");
    div.className = "review";
    const starsHtml = r.stars == null ? '<div class="stars empty">☆☆☆☆☆</div>' : '<div class="stars">' + "★".repeat(r.stars) + "☆".repeat(5 - r.stars) + '</div>';
    div.innerHTML = starsHtml + '<div class="text">«' + (r.text || "") + '»</div><div class="author">' + (r.nick || "Гость") + '</div>';
    grid.appendChild(div);
  });
  
  const wrap = document.getElementById("reviews-more-wrap");
  if(wrap) wrap.style.display = visibleReviews >= all.length ? "none" : "block";
}

function setStarFilter(v, btn){
  starFilter = v;
  document.querySelectorAll("[data-star]").forEach(b => b.classList.toggle("active", b === btn));
  renderReviews();
}

function showMoreReviews(){ visibleReviews += 6; renderReviews(); }

function setStars(n){
  myStars = n;
  document.querySelectorAll("#star-input button").forEach((b, i) => b.classList.toggle("on", i < n));
}

async function submitReview(){
  if(!CURRENT_USER){ alert("Войди в аккаунт, чтобы оставить отзыв."); return; }
  const text = document.getElementById("r-text").value.trim();
  if(!text){ alert("Напиши текст отзыва."); return; }
  if(myStars < 1 || myStars > 5){ alert("Поставь оценку звёздами."); return; }
  
  const { error } = await sb.from("reviews").insert([{ nick: CURRENT_USER.user_metadata.nick, stars: myStars, text: text }]);
  if(error){ alert("Ошибка отправки: " + error.message); return; }

  document.getElementById("r-text").value = "";
  myStars = 0;
  document.querySelectorAll("#star-input button").forEach(b => b.classList.remove("on"));
  alert("Спасибо за отзыв! ⭐");
}

// =====================================================================
//  11. РАБОТА И КУРЬЕР
// =====================================================================
async function getCurrentProfile(){
  if(!CURRENT_USER) return null;
  const { data } = await sb.from("profiles").select("*").eq("user_id", CURRENT_USER.id).single();
  CURRENT_PROFILE = data;
  return data;
}

async function renderJobsPage(){
  const authHint = document.getElementById("job-auth-required");
  const selection = document.getElementById("job-selection");
  const dashes = {
    advertiser: document.getElementById("job-dashboard-advertiser"),
    courier:    document.getElementById("job-dashboard-courier"),
    seller:     document.getElementById("job-dashboard-seller")
  };
  if(!authHint || !selection) return;
  
  authHint.style.display = "none";
  selection.style.display = "none";
  Object.values(dashes).forEach(d => { if(d) d.style.display = "none"; });
  
  if(!CURRENT_USER){
    authHint.style.display = "block";
    return;
  }
  
  const profile = await getCurrentProfile();
  const job = profile && profile.job ? profile.job : null;
  
  if(!job){
    selection.style.display = "block";
    return;
  }
  
  if(dashes[job]) dashes[job].style.display = "block";
  
  if(job === "courier") initCourierOrders();
  initWorkerChat(); // Инициализируем чат с админом для любого работника
}

async function joinJob(job){
  if(!CURRENT_USER){ openAuth(); return; }
  const profile = await getCurrentProfile();
  if(!profile){ alert("Профиль не найден."); return; }
  
  const { error } = await sb.from("profiles").update({ job: job }).eq("id", profile.id);
  if(error){ alert("Ошибка: " + error.message); return; }
  
  renderJobsPage();
  const names = { advertiser: "Рекламщик 📢", courier: "Курьер 🚚", seller: "Продавец 🧑‍💼" };
  alert("Поздравляем! Ты теперь " + (names[job] || job));
}

async function leaveJob(){
  if(!CURRENT_USER) return;
  if(!confirm("Уволиться?")) return;
  const profile = await getCurrentProfile();
  if(profile){ await sb.from("profiles").update({ job: null }).eq("id", profile.id); }
  
  if(ordersChannel){ sb.removeChannel(ordersChannel); ordersChannel = null; }
  if(workerChatChannel){ sb.removeChannel(workerChatChannel); workerChatChannel = null; }
  renderJobsPage();
}

function calcCourierFee(){
  const base = 60;
  const damage = document.getElementById("calc-damage")?.checked ? -20 : 0;
  const fast   = document.getElementById("calc-fast")?.checked ? 15 : 0;
  const weather= document.getElementById("calc-weather")?.checked ? 7 : 0;
  const heavy  = document.getElementById("calc-heavy")?.checked ? 10 : 0;
  const total = Math.max(0, base + damage + fast + weather + heavy);
  const el = document.getElementById("courier-fee-result");
  if(el) el.textContent = fmt(total) + " ₽";
}

async function initCourierOrders(){
  const list = document.getElementById("courier-orders-list"); if(!list) return;
  const profile = await getCurrentProfile(); if(!profile) return;

  async function loadOrders(){
    const { data, error } = await sb.from("orders").select("*").eq("pickup_type", "courier").order("created_at", { ascending: false });
    if(error){ console.error(error); return; }
    renderOrders(data);
  }

  function renderOrders(orders){
    list.innerHTML = "";
    if(!orders || orders.length === 0){
      list.innerHTML = '<p style="color:var(--text-sec);">Пока нет новых заказов.</p>';
      return;
    }

    orders.forEach(o => {
      const isMine = o.claimed_by === profile.id;
      const isClaimedByOther = o.claimed_by && !isMine;
      const isDone = o.status === 'done';

      const div = document.createElement("div");
      div.className = "cart-item";
      div.style.marginBottom = "10px";
      div.style.opacity = (isClaimedByOther || isDone) ? "0.5" : "1";

      let statusHtml = "";
      if(isDone){
        statusHtml = `<div style="color:#4caf50;font-weight:bold;">Выполнен</div>`;
      } else if(isClaimedByOther){
        statusHtml = `<div style="color:#ef5350;font-weight:bold;">Взял курьер поближе</div>`;
        div.style.textDecoration = "line-through";
      } else if(isMine){
        statusHtml = `<button class="btn" style="background:#4caf50;color:#fff;" onclick="doneOrder('${o.id}')">Завершить</button>`;
      } else {
        statusHtml = `<button class="btn" onclick="claimOrder('${o.id}')">Взять заказ</button>`;
      }

      const itemNames = o.items.map(i => i.title).join(", ");
      div.innerHTML = `<div style="flex:1;"><b>${itemNames}</b><br><small style="color:var(--text-sec);">Куда: ${o.address || "—"}</small><br><small style="color:var(--text-sec);">Кому: ${o.fio} (${o.client_phone}) · Сумма: ${o.total} ₽</small></div><div>${statusHtml}</div>`;
      list.appendChild(div);
    });
  }

  window.claimOrder = async function(orderId){
    const { data, error } = await sb.from("orders").update({ status: "claimed", claimed_by: profile.id, claimed_at: new Date().toISOString() }).eq("id", orderId).eq("status", "pending").select();
    if(error){ alert("Ошибка: " + error.message); return; }
    if(data.length === 0) alert("Этот заказ уже взял другой курьер!");
  };

  window.doneOrder = async function(orderId){
    await sb.from("orders").update({ status: "done" }).eq("id", orderId);
  };

  if(ordersChannel) sb.removeChannel(ordersChannel);
  ordersChannel = sb.channel("orders-channel").on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () => { loadOrders(); }).subscribe();
  loadOrders();
}

// =====================================================================
//  12. ЧАТ С АДМИНОМ (ДЛЯ РАБОТНИКОВ)
// =====================================================================
async function initWorkerChat(){
  // Находим все элементы чата на странице (они внутри кабинетов)
  const boxes = document.querySelectorAll(".worker-chat-box");
  if(boxes.length === 0) return;
  
  const nick = CURRENT_USER ? CURRENT_USER.user_metadata.nick : null;
  if(!nick) return;

  async function loadMsgs(){
    const { data, error } = await sb.from("worker_messages").select("*").eq("worker_nick", nick).order("created_at", { ascending: true });
    if(error) return;
    
    boxes.forEach(box => {
      box.innerHTML = "";
      if(data.length === 0){
        box.innerHTML = '<p style="color:var(--text-sec);font-size:.85rem;text-align:center;margin-top:20px;">Нет сообщений от админа.</p>';
        return;
      }
      data.forEach(m => {
        const isMe = m.sender === "worker";
        const time = new Date(m.created_at).toLocaleTimeString("ru-RU",{hour:'2-digit',minute:'2-digit'});
        const div = document.createElement("div");
        div.style.alignSelf = isMe ? "flex-end" : "flex-start";
        div.style.background = isMe ? "#ff9800" : "#4caf50";
        div.style.color = isMe ? "#1a1a2e" : "#fff";
        div.style.padding = "6px 10px";
        div.style.borderRadius = "10px";
        div.style.maxWidth = "85%";
        div.style.fontSize = ".9rem";
        div.innerHTML = `<div>${escapeHTML(m.text)}</div><div style="font-size:.7rem; opacity:0.7; text-align:right; margin-top:4px;">${time}</div>`;
        box.appendChild(div);
      });
      box.scrollTop = box.scrollHeight;
    });
  }

  window.sendWorkerMessage = async function(){
    // Находим инпут, который относится к активному кабинету
    const inputs = document.querySelectorAll(".worker-chat-input");
    let text = "";
    inputs.forEach(inp => { if(inp.value.trim() !== "") text = inp.value.trim(); });
    if(!text) return;

    await sb.from("worker_messages").insert([{ worker_nick: nick, sender: "worker", text: text }]);
    inputs.forEach(inp => inp.value = "");
  };

  if(workerChatChannel) sb.removeChannel(workerChatChannel);
  workerChatChannel = sb.channel("worker-chat-" + nick).on("postgres_changes",{event:"*",schema:"public",table:"worker_messages",filter:`worker_nick=eq.${nick}`},()=>{loadMsgs();}).subscribe();
  loadMsgs();
}

// =====================================================================
//  13. АДМИНКА
// =====================================================================
async function initAdminPage(){
  const list = document.getElementById("admin-worker-list");
  if(!list) return;

  async function loadWorkers(){
    const { data: profiles, error } = await sb.from("profiles").select("*").neq("job", null);
    if(error){ console.error(error); return; }
    
    list.innerHTML = "";
    if(profiles.length === 0){ list.innerHTML = "<p>Нет работников</p>"; return; }
    
    profiles.forEach(p => {
      const div = document.createElement("div");
      div.className = "cart-item";
      div.style.cursor = "pointer";
      div.innerHTML = `<div><b>${p.nick}</b><br><small>${p.job}</small></div>`;
      div.onclick = () => openAdminChat(p.nick);
      list.appendChild(div);
    });
  }

  window.openAdminChat = async function(nick){
    currentChatWorker = nick;
    document.getElementById("admin-chat-title").textContent = "Чат с " + nick;
    const box = document.getElementById("admin-chat-messages");
    box.innerHTML = "<p>Загрузка...</p>";

    async function loadMsgs(){
      const { data, error } = await sb.from("worker_messages").select("*").eq("worker_nick", nick).order("created_at", { ascending: true });
      if(error) return;
      
      box.innerHTML = "";
      if(data.length === 0){ box.innerHTML = '<p style="color:var(--text-sec);">Нет сообщений. Напиши задание!</p>'; return; }
      
      data.forEach(m => {
        const isAdmin = m.sender === "admin";
        const time = new Date(m.created_at).toLocaleTimeString("ru-RU",{hour:'2-digit',minute:'2-digit'});
        const div = document.createElement("div");
        div.style.alignSelf = isAdmin ? "flex-end" : "flex-start";
        div.style.background = isAdmin ? "#ff9800" : "#4caf50";
        div.style.color = isAdmin ? "#1a1a2e" : "#fff";
        div.style.padding = "8px 12px";
        div.style.borderRadius = "10px";
        div.style.maxWidth = "75%";
        div.innerHTML = `<div>${escapeHTML(m.text)}</div><div style="font-size:.75rem; opacity:0.7; text-align:right;">${time}</div>`;
        box.appendChild(div);
      });
      box.scrollTop = box.scrollHeight;
    }

    window.sendAdminMessage = async function(){
      const input = document.getElementById("admin-chat-input");
      const text = input.value.trim(); if(!text) return;
      await sb.from("worker_messages").insert([{ worker_nick: currentChatWorker, sender: "admin", text: text }]);
      input.value = "";
    };

    if(adminChatChannel) sb.removeChannel(adminChatChannel);
    adminChatChannel = sb.channel("admin-chat-" + nick).on("postgres_changes",{event:"*",schema:"public",table:"worker_messages",filter:`worker_nick=eq.${nick}`},()=>{loadMsgs();}).subscribe();
    loadMsgs();
  };

  loadWorkers();
}

// =====================================================================
//  14. ОБЩИЙ ЧАТ
// =====================================================================
async function renderChatLive(){
  const box = document.getElementById("chat-messages"); if(!box) return;
  
  const { data: msgs, error } = await sb.from("chat_messages").select("*").order("created_at", { ascending: true }).limit(100);
  if(error){ console.error(error); return; }

  box.innerHTML = "";
  if(!msgs || msgs.length === 0){
    box.innerHTML = '<p style="text-align:center; color:var(--text-sec); padding:30px 10px;">Пока никто не писал. Будь первым! 👋</p>';
    return;
  }
  
  const colors = ["#ff9800","#4caf50","#9c27b0","#03a9f4","#e91e63","#607d8b"];
  msgs.forEach(m => {
    const initials = (m.nick || "?").slice(0,1).toUpperCase();
    const color = colors[hashStr(m.nick || "x") % colors.length];
    const div = document.createElement("div");
    div.style.display = "flex";
    div.style.gap = "10px";
    const time = new Date(m.created_at).toLocaleTimeString("ru-RU", {hour: '2-digit', minute:'2-digit'});
    div.innerHTML = '<div style="width:36px;height:36px;border-radius:50%;background:'+color+';display:flex;align-items:center;justify-content:center;font-weight:bold;color:#fff;flex-shrink:0;">'+initials+'</div>' +
      '<div><div style="font-size:.85rem;color:var(--text-sec);"><b style="color:var(--accent-dark);">'+(m.nick||"Гость")+'</b> · '+time+'</div>' +
      '<div style="background:var(--chip-bg);border-radius:10px;padding:8px 12px;margin-top:4px;max-width:520px;word-break:break-word;">'+escapeHTML(m.text||"")+'</div></div>';
    box.appendChild(div);
  });
  box.scrollTop = box.scrollHeight;
}

async function sendChatMessage(){
  const input = document.getElementById("chat-input"); if(!input) return;
  const text = input.value.trim(); if(!text) return;
  const nick = CURRENT_USER ? CURRENT_USER.user_metadata.nick : "Гость";
  
  const { error } = await sb.from("chat_messages").insert([{ nick: nick, text: text }]);
  if(error){ alert("Ошибка отправки: " + error.message); return; }

  input.value = "";
  await renderChatLive();
}

function attachChatEnter(){
  const input = document.getElementById("chat-input");
  if(!input) return;
  input.addEventListener("keydown", e => {
    if(e.key === "Enter" && !e.shiftKey){ e.preventDefault(); sendChatMessage(); }
  });
}

// =====================================================================
//  15. CHECKOUT (ЧЕК)
// =====================================================================
function renderCheckout(){
  const cont = document.getElementById("checkout-container"); if(!cont) return;
  let order = null;
  try { order = JSON.parse(localStorage.getItem("last_order") || "null"); } catch(e){ order = null; }
  
  if(!order){
    cont.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;background:var(--card-bg);border-radius:16px;"><h2>Заказ не найден</h2><p style="color:var(--text-sec);margin:12px 0;">Сначала собери корзину.</p><a class="btn" href="index.html">← В каталог</a></div>';
    return;
  }
  
  const noEl = document.getElementById("receipt-no"); if(noEl) noEl.textContent = "№ " + order.id.slice(0,8);
  const itemsEl = document.getElementById("receipt-items");
  if(itemsEl){
    itemsEl.innerHTML = order.items.map(it => '<div style="display:flex;justify-content:space-between;border-bottom:1px solid var(--border);padding:6px 0;"><span>'+it.title+' ('+it.color+', '+it.speed+')'+(it.qty>1?" ×"+it.qty:"")+'</span><b>'+fmt(it.price)+' ₽</b></div>').join("");
  }
  document.getElementById("receipt-total").textContent = fmt(order.subtotal) + " ₽";
  
  const promoEl = document.getElementById("receipt-promo");
  if(promoEl) promoEl.innerHTML = order.promoCode && order.promoDisc > 0 ? "<span>Промокод "+order.promoCode+":</span><b>−"+fmt(order.promoDisc)+" ₽</b>" : "";
  
  const courEl = document.getElementById("receipt-courier");
  if(courEl) courEl.innerHTML = "<span>Доставка:</span><b>" + (order.courierFinal > 0 ? "+"+fmt(order.courierFinal)+" ₽"+(order.secondApplied?" (second −5%)":"") : "самовывоз") + "</b>";
  
  document.getElementById("receipt-tips").textContent = (order.tip || 0) + " ₽";
  document.getElementById("receipt-final").textContent = fmt(order.total) + " ₽";
  document.getElementById("receipt-pickup").textContent = order.pickup || "—";
  document.getElementById("receipt-customer").textContent = order.fio + " · " + order.phone + (order.userNick ? " · ник: " + order.userNick : "");
  
  lastOrderTotal = order.total;
  const payAmt = document.getElementById("pay-amount"); if(payAmt) payAmt.textContent = fmt(order.total) + " ₽";
  const payLink = document.getElementById("pay-link"); if(payLink) payLink.href = PAY_LINK;
  const qrWrap = document.getElementById("pay-qr");
  if(qrWrap && !qrWrap.dataset.loaded){ qrWrap.innerHTML = photoImg("qr"); qrWrap.dataset.loaded = "1"; }
}

function copyAmount(){
  const text = String(lastOrderTotal);
  const done = () => alert("Сумма " + fmt(lastOrderTotal) + " ₽ скопирована! 📋");
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(done);
  } else {
    const tmp = document.createElement("textarea");
    tmp.value = text; document.body.appendChild(tmp); tmp.select();
    document.execCommand("copy"); document.body.removeChild(tmp);
    done();
  }
}

// =====================================================================
//  16. АНИМАЦИИ И СКРОЛЛ
// =====================================================================
function setupScrollAnimations(){
  const els = document.querySelectorAll(".animate-on-scroll");
  if(!els.length) return;
  if(!("IntersectionObserver" in window)){ els.forEach(el => el.classList.add("visible")); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){ entry.target.classList.add("visible"); io.unobserve(entry.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  els.forEach(el => io.observe(el));
}

function setupScrollBar(){
  const bar = document.getElementById("scroll-progress");
  const topBtn = document.getElementById("to-top");
  function onScroll(){
    if(bar){
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const pct = h > 0 ? (window.scrollY / h) * 100 : 0;
      bar.style.width = pct + "%";
    }
    if(topBtn){
      if(window.scrollY > 400) topBtn.classList.add("show");
      else topBtn.classList.remove("show");
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

// =====================================================================
//  17. ИНИЦИАЛИЗАЦИЯ ПРИ ЗАГРУЗКЕ
// =====================================================================
async function init(){
  applyTheme();
  applyAnim();
  setupScrollAnimations();
  setupScrollBar();
  attachOrderForm();
  attachChatEnter();
  updateCartCount();

  sb.auth.onAuthStateChange((event, session) => {
    CURRENT_USER = session ? session.user : null;
    updateAuthUI();
  });
  
  const { data: { session } } = await sb.auth.getSession();
  if(session) CURRENT_USER = session.user;
  updateAuthUI();

  if(document.getElementById("catalog-grid")){
    renderCatalog();
    renderReviews();
    sb.channel("reviews-live").on("postgres_changes", { event: "*", schema: "public", table: "reviews" }, () => renderReviews()).subscribe();
  }

  if(document.getElementById("job-auth-required")){
    await renderJobsPage();
  }

  if(document.getElementById("chat-messages")){
    await renderChatLive();
    chatChannel = sb.channel("chat-live").on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_messages" }, () => renderChatLive()).subscribe();
  }

  if(document.getElementById("checkout-container")){
    renderCheckout();
  }
  
  if(document.getElementById("admin-worker-list")) {
    initAdminPage();
  }

  const soldEl = document.getElementById("sold-stat");
  if(soldEl){
    const sold = products.reduce((s, p) => s + (p.sales || 0), 0) + soldBase;
    soldEl.querySelector("b").textContent = sold;
  }
}

document.addEventListener("DOMContentLoaded", init);