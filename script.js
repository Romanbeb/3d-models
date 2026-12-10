// =====================================================================
//  НАСТРОЙКИ
// =====================================================================
const DB_URL = "https://api.npoint.io/4fff80724bad0428564d";
const PAY_LINK = "https://www.tbank-online.com/rm/r_GhuHhUUkWc.rVJibcfGwS/2NsdO11374";

const COLORS = [
  { name: "Белый",      rate: 1.1, note: "Классика — самый доступный вариант" },
  { name: "Синий",      rate: 1.7, limited: true, stockKey: "blueStock", note: "Красивый глубокий цвет — остались последние остатки" },
  { name: "Голубой",    rate: 1.2, limited: true, stockKey: "lightBlueStock", note: "Светлый нежный цвет — есть только у выбранных моделей" },
  { name: "Радужный",   rate: 2.0, note: "Переливается всеми цветами — дорого, но эффектно" },
  { name: "Чёрный",     rate: 1.5, note: "Глубокий матовый чёрный" },
  { name: "Оранжевый",  rate: 1.6, note: "Яркий насыщенный оранжевый" },
  { name: "Прозрачный", rate: 1.4, note: "Прозрачный пластик — эффект стекла" },
  { name: "Цветной",    rate: 1.35, note: "Белый + оранжевый, половина на половину", onlyFor: ["Брелок снеговик", "Minecraft снеговик с тыквой"] }
];
const PRICE_MULTIPLIER = 3;
const SPEEDS = [
  { name: "Медленно", adj: 0.40,  note: "50% скорости, вдвое дольше, максимальная детализация — +40%" },
  { name: "Обычная",  adj: 0,     note: "100% скорости — стандарт, без изменений" },
  { name: "Быстрая",  adj: -0.20, note: "200% скорости, вдвое быстрее, детали проще — −20%" }
];
const PROMOCODES = [
  { code: "2027",    percent: 5 },
  { code: "bebra",   percent: 5 },
  { code: "LauerUp", percent: 5 }
];
const SECOND_PERCENT = 5;
const COURIER_PRICE = 59;
const SMALL_MODEL_GRAMS = 40;
const MIN_PRICE = 10;
const soldBase = 100;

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

// ---------- МОДЕЛИ ----------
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
  { title:"Мини игра - Fast Sling Puck", weight:55, photo:"sling", photos:["sling","sling1","sling2","sling3"], isNew:true, desc:"Азартная игра на двоих: натягиваешь фишку резинкой и выстреливаешь её на половину соперника.", blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Брелок снеговик", weight:10, photo:"snowkey", photos:["snowkey","snowkey1","snowkey2","snowkey3"], desc:"Брелок в стиле Minecraft со сменными головами.", sale5:true, badges:["ny"], blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Minecraft снеговик с тыквой", weight:10, photo:"snowpump", photos:["snowpump","snowpump1","snowpump2","snowpump3"], desc:"Статуэтка снеговика из Minecraft с тыквой на голове.", sale5:true, badges:["ny"], blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Minecraft снеговик без тыквы", weight:10, photo:"snowplain", photos:["snowplain","snowplain1","snowplain2","snowplain3"], desc:"Статуэтка снеговика из Minecraft без тыквы.", sale5:true, badges:["hit","ny"], blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Снежколеп", weight:65, photo:"snowball", photos:["snowball","snowball1","snowball2","snowball3"], desc:"Популярная модель, которая быстро делает идеальный снежок.", sale5:true, badges:["ny"], blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Елочная игрушка 1", weight:10, photo:"toy1", photos:["toy1"], desc:"Елочная игрушка: 2 части соединяются, через дырку вешается верёвочка.", sale5:true, badges:["ny"], blueStock:0, lightBlueStock:0, sales:0 },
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
  { title:"Комплект формочек для печенья", weight:50, photo:"cookie", photos:["cookie","cookie1","cookie2","cookie3"], desc:"Несколько формочек для печенья.", sale5:true, badges:["ny"], blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Брелок дракон", weight:10, photo:"dragon", photos:["dragon","dragon1","dragon2","dragon3"], desc:"Брелок в виде маленького дракончика.", blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Подставка для геймпадов", weight:35, photo:"padstand", photos:["padstand","padstand1","padstand2","padstand3"], desc:"Красивая подставка для игровых геймпадов.", blueStock:0, lightBlueStock:0, sales:0 },
  { title:"Подставка для телефона", weight:35, photo:"phonestand", photos:["phonestand","phonestand1","phonestand2","phonestand3"], desc:"Подставка для телефона.", blueStock:0, lightBlueStock:0, sales:0 }
];

const baseReviews = [
  { id:"rbase1", stars:null, name:"Здесь будет настоящий отзыв", text:"Купил модель? Войди и напиши пару слов." },
  { id:"rbase2", stars:null, name:"Здесь будет настоящий отзыв", text:"Твой отзыв появится здесь — плюс один лайк другим помогает выбрать." }
];

// =====================================================================
//  УТИЛИТЫ
// =====================================================================
const fmt = n => n.toLocaleString("ru-RU");
const fmtRate = n => String(n).replace(".", ",");
const dbReady = () => DB_URL && !DB_URL.includes("ВСТАВЬ");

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
    const old = Math.round(base / 0.95);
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

// =====================================================================
//  КАТАЛОГ
// =====================================================================
let filterMode = "all", visibleCount = 5;
const BATCH = 5;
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
    grid.innerHTML = '<p class="no-results">Ничего не нашлось 🤷 Попробуй другое название или напиши идею в группу в MAX!</p>';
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
    card.innerHTML =
      badgeWrap +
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

// =====================================================================
//  СТРАНИЦА МОДЕЛИ
// =====================================================================
let currentModel = null;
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
  document.getElementById("model-desc").textContent = p.desc || "Описание скоро появится.";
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
//  СТРАНИЦА ЗАКАЗА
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
    '<div class="line"><span>Пластик: '+color.name+' — '+p.weight+' г × '+fmtRate(color.rate)+' ₽/г × '+PRICE_MULTIPLIER+'</span><span>'+fmt(plasticCost)+' ₽</span></div>' +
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
    saveCart(); updateCartCount(); openCart();
    alert("🛒 Добавлено в корзину!");
  });
}

// =====================================================================
//  КОРЗИНА
// =====================================================================
let cart = [], tipAmount = 0;
let appliedPromoCode = null, secondApplied = false;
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

// ---------- ТЕЛЕФОН ----------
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

// ---------- БАЗА (отзывы) ----------
let shopData = { reviews: [], ideas: [], modelRatings: {}, reviewRatings: {}, views: {} };
async function refreshFromServer(){
  if(!dbReady()) return;
  try {
    const res = await fetch(DB_URL);
    if(res.ok){
      const data = await res.json();
      if(data && typeof data === "object"){
        shopData.reviews = Array.isArray(data.reviews) ? data.reviews : [];
        shopData.ideas = Array.isArray(data.ideas) ? data.ideas : [];
        shopData.modelRatings = data.modelRatings || {};
        shopData.reviewRatings = data.reviewRatings || {};
        shopData.views = data.views || {};
      }
    }
  } catch(e){}
}
async function pushToServer(mutate){
  if(!dbReady()) return;
  await refreshFromServer();
  mutate();
  try {
    await fetch(DB_URL, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(shopData) });
  } catch(e){}
}

// ---------- ПРОМОКОДЫ ----------
function getUsedPromos(){
  const u = getCurrentUser();
  if(!u) return [];
  try { return JSON.parse(localStorage.getItem("used_promos_" + norm(u.nick)) || "[]"); } catch(e){ return []; }
}
function markPromoUsed(code){
  const u = getCurrentUser(); if(!u) return;
  const used = getUsedPromos();
  if(!used.includes(code.toLowerCase())){ used.push(code.toLowerCase()); localStorage.setItem("used_promos_" + norm(u.nick), JSON.stringify(used)); }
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

// ---------- ОПЛАТА → РЕДИРЕКТ НА checkout.html ----------
function payCart(){
  const fioEl = document.getElementById("f-fio"), phoneEl = document.getElementById("f-phone");
  const fio = fioEl ? fioEl.value.trim() : "";
  const phone = phoneEl ? phoneEl.value.trim() : "";
  if(!fio || phone.replace(/\D/g, "").length < 11){ alert("Заполни имя и номер телефона — иначе мы не сможем связаться!"); return; }
  const addressEl = document.getElementById("f-address"), commentEl = document.getElementById("f-comment");
  const { subtotal, promoBase } = cartSums();
  const promo = activePromo();
  const disc = promo ? Math.round(promoBase * promo.percent / 100) : 0;
  const pickup = document.querySelector('input[name="pickup"]:checked')?.value || "Заберу у школы №65 (бесплатно)";
  const isCourier = pickup.includes("Курьер");
  const courierFinal = isCourier ? (secondApplied ? Math.round(COURIER_PRICE * (1 - SECOND_PERCENT/100)) : COURIER_PRICE) : 0;
  const total = subtotal - disc + courierFinal + tipAmount;
  const user = getCurrentUser();
  const order = {
    id: "3D-" + Date.now().toString().slice(-6),
    date: new Date().toISOString(),
    items: cart.map(it => {
      const p = products.find(x => x.title === it.title);
      const qty = it.qty || 1;
      return { title: it.title, color: it.color, speed: it.speed, qty, price: (p ? calcPrice(p, it.color, it.speed) : 0) * qty };
    }),
    subtotal, promoCode: promo ? promo.code : null, promoDisc: disc, secondApplied,
    pickup, courierFinal, tip: tipAmount, total,
    fio, phone, address: addressEl ? addressEl.value : "", comment: commentEl ? commentEl.value : "",
    userNick: user ? user.nick : null
  };
  if(promo) markPromoUsed(promo.code);
  localStorage.setItem("last_order", JSON.stringify(order));
  cart = []; saveCart(); tipAmount = 0; appliedPromoCode = null; secondApplied = false;
  updateCartCount();
  window.location.href = "checkout.html";
}

// =====================================================================
//  АККАУНТЫ
// =====================================================================
function getAccounts(){ try { return JSON.parse(localStorage.getItem("acc_db") || "{}"); } catch(e){ return {}; } }
function saveAccounts(a){ localStorage.setItem("acc_db", JSON.stringify(a)); }
function getCurrentUser(){ try { return JSON.parse(localStorage.getItem("acc_current") || "null"); } catch(e){ return null; } }
function setCurrentUser(u){ if(u) localStorage.setItem("acc_current", JSON.stringify(u)); else localStorage.removeItem("acc_current"); }
function hashPass(s){ let h = 5381; for(let i=0;i<s.length;i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return "h" + h.toString(16); }
function openAuth(){
  const m = document.getElementById("auth-modal"); if(!m) return;
  m.classList.add("open");
  switchAuthTab(getCurrentUser() ? "login" : "reg");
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
function doRegister(){
  const nick  = document.getElementById("reg-nick").value.trim();
  const phone = document.getElementById("reg-phone").value.trim();
  const email = document.getElementById("reg-email").value.trim();
  const p1 = document.getElementById("reg-pass").value;
  const p2 = document.getElementById("reg-pass2").value;
  const err = document.getElementById("reg-err");
  if(!validNick(nick)){ err.textContent = "Ник: 3–20 символов, буквы/цифры/пробел/_/-"; return; }
  if(phone.replace(/\D/g, "").length < 11){ err.textContent = "Проверь номер телефона."; return; }
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ err.textContent = "Проверь почту."; return; }
  if(p1.length < 4){ err.textContent = "Пароль — минимум 4 символа."; return; }
  if(p1 !== p2){ err.textContent = "Пароли не совпадают."; return; }
  const accs = getAccounts();
  const key = norm(nick);
  if(accs[key]){ err.textContent = "Ник «"+nick+"» уже занят."; return; }
  accs[key] = { nick, phone, email, pass: hashPass(p1), created: new Date().toLocaleDateString("ru-RU"), job: null };
  saveAccounts(accs); setCurrentUser(accs[key]); updateAuthUI(); closeAuth();
  alert("🎉 Аккаунт создан! Ник «"+nick+"» закреплён за тобой.");
  if(document.getElementById("job-auth-required")) renderJobsPage();
}
function doLogin(){
  const nick = document.getElementById("login-nick").value.trim();
  const pass = document.getElementById("login-pass").value;
  const err  = document.getElementById("login-err");
  const acc = getAccounts()[norm(nick)];
  if(!acc){ err.textContent = "Такой ник не зарегистрирован на этом устройстве."; return; }
  if(!pass){ err.textContent = "Введи пароль."; return; }
  if(acc.pass !== hashPass(pass)){ err.textContent = "❌ Неверный пароль."; return; }
  setCurrentUser(acc); updateAuthUI(); closeAuth();
  alert("С возвращением, " + acc.nick + "! 👋");
  if(document.getElementById("job-auth-required")) renderJobsPage();
}
function logout(){
  setCurrentUser(null); updateAuthUI();
  alert("Вышел из аккаунта. До встречи!");
  if(document.getElementById("job-auth-required")) renderJobsPage();
}
function updateAuthUI(){
  const user = getCurrentUser();
  const label = document.getElementById("auth-user-label");
  const btn = document.getElementById("auth-btn");
  const out = document.getElementById("auth-out");
  if(label){ label.style.display = user ? "inline" : "none"; label.textContent = user ? "👤 " + user.nick : ""; }
  if(btn){ btn.textContent = user ? "Аккаунт" : "Войти"; }
  if(out){ out.style.display = user ? "inline-block" : "none"; }
  const hint = document.getElementById("review-auth-hint"), ok = document.getElementById("review-auth-ok");
  if(hint && ok){
    if(user){ hint.style.display = "none"; ok.style.display = "block"; document.getElementById("review-nick").textContent = user.nick; }
    else { hint.style.display = "block"; ok.style.display = "none"; }
  }
}

// =====================================================================
//  ТЕМА / АНИМАЦИЯ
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
//  ОТЗЫВЫ
// =====================================================================
let starFilter = 0, visibleReviews = 6, myStars = 0;
function getMyReviews(){
  try {
    const arr = JSON.parse(localStorage.getItem("my_reviews") || "[]");
    let changed = false;
    arr.forEach((r, i) => {
      if(!r.id){ r.id = "rlocal" + Date.now().toString(36) + "_" + i; changed = true; }
    });
    if(changed) localStorage.setItem("my_reviews", JSON.stringify(arr));
    return arr;
  } catch(e){ return []; }
}
function getAllReviews(){ return getMyReviews().concat(shopData.reviews, baseReviews); }
function setStarFilter(v, btn){
  starFilter = v;
  document.querySelectorAll("[data-star]").forEach(b => b.classList.toggle("active", b === btn));
  renderReviews();
}
function showMoreReviews(){ visibleReviews += 6; renderReviews(); }
function renderReviews(){
  const grid = document.getElementById("reviews-grid"); if(!grid) return;
  grid.innerHTML = "";
  const all = getAllReviews().filter(r => starFilter === 0 || r.stars === starFilter);
  const shown = all.slice(0, visibleReviews);
  if(all.length === 0) grid.innerHTML = '<p class="no-results">Пока нет отзывов с такой оценкой — будь первым!</p>';
  shown.forEach(r => {
    const div = document.createElement("div");
    div.className = "review";
    const starsHtml = r.stars == null ? '<div class="stars empty">☆☆☆☆☆</div>' : '<div class="stars">' + "★".repeat(r.stars) + "☆".repeat(5 - r.stars) + '</div>';
    div.innerHTML = starsHtml +
      '<div class="text">«' + (r.text || "") + '»</div>' +
      '<div class="author">' + (r.name || "Гость") + '</div>' +
      (r.date ? '<div class="date">' + r.date + '</div>' : '');
    grid.appendChild(div);
  });
  const wrap = document.getElementById("reviews-more-wrap");
  if(wrap) wrap.style.display = visibleReviews >= all.length ? "none" : "block";
}
function setStars(n){
  myStars = n;
  document.querySelectorAll("#star-input button").forEach((b, i) => b.classList.toggle("on", i < n));
}
function submitReview(){
  const user = getCurrentUser();
  if(!user){ alert("Войди в аккаунт, чтобы оставить отзыв."); return; }
  const text = document.getElementById("r-text").value.trim();
  if(!text){ alert("Напиши текст отзыва."); return; }
  if(myStars < 1 || myStars > 5){ alert("Поставь оценку звёздами."); return; }
  const my = getMyReviews();
  my.unshift({ id: "rlocal" + Date.now().toString(36), stars: myStars, name: user.nick, text, date: new Date().toLocaleDateString("ru-RU") });
  localStorage.setItem("my_reviews", JSON.stringify(my));
  document.getElementById("r-text").value = "";
  myStars = 0;
  document.querySelectorAll("#star-input button").forEach(b => b.classList.remove("on"));
  renderReviews();
  alert("Спасибо за отзыв! ⭐");
}

// =====================================================================
//  РАБОТА (jobs.html)
// =====================================================================
function renderJobsPage(){
  const authHint = document.getElementById("job-auth-required");
  const selection = document.getElementById("job-selection");
  const dashes = {
    advertiser: document.getElementById("job-dashboard-advertiser"),
    courier:    document.getElementById("job-dashboard-courier"),
    seller:     document.getElementById("job-dashboard-seller")
  };
  if(!authHint || !selection) return;
  const user = getCurrentUser();
  authHint.style.display = "none";
  selection.style.display = "none";
  Object.values(dashes).forEach(d => { if(d) d.style.display = "none"; });
  if(!user){
    authHint.style.display = "block";
    return;
  }
  const acc = getAccounts()[norm(user.nick)];
  const job = acc && acc.job ? acc.job : null;
  if(!job){
    selection.style.display = "block";
    return;
  }
  if(dashes[job]) dashes[job].style.display = "block";
  if(job === "courier" && typeof calcCourierFee === "function") calcCourierFee();
}
function joinJob(job){
  const user = getCurrentUser();
  if(!user){ openAuth(); return; }
  const accs = getAccounts();
  const key = norm(user.nick);
  if(!accs[key]){ alert("Аккаунт не найден — войди заново."); return; }
  accs[key].job = job;
  saveAccounts(accs);
  setCurrentUser(accs[key]);
  renderJobsPage();
  const names = { advertiser: "Рекламщик 📢", courier: "Курьер 🚚", seller: "Продавец 🧑‍💼" };
  alert("Поздравляем! Ты теперь " + (names[job] || job) + ". Добро пожаловать в команду!");
}
function leaveJob(){
  const user = getCurrentUser(); if(!user) return;
  if(!confirm("Уволиться и вернуться к выбору профессии?")) return;
  const accs = getAccounts();
  const key = norm(user.nick);
  if(accs[key]){
    accs[key].job = null;
    saveAccounts(accs);
    setCurrentUser(accs[key]);
  }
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

// =====================================================================
//  ЧАТ (chat.html) — через npoint + localStorage + синк между вкладками
// =====================================================================
const CHAT_POLL_MS = 4000;
let chatPolling = null;
let chatLastJSON = "";

function hashStr(s){ let h = 0; for(let i=0;i<s.length;i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
function escapeHTML(s){
  return String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
}

function getLocalChat(){
  try { return JSON.parse(localStorage.getItem("chat_messages") || "[]"); } catch(e){ return []; }
}
function saveLocalChat(arr){
  try { localStorage.setItem("chat_messages", JSON.stringify(arr)); } catch(e){}
}

async function fetchChatFromServer(){
  if(!dbReady()) return null;
  try {
    const res = await fetch(DB_URL + "?_=" + Date.now());
    if(!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data.chat) ? data.chat : [];
  } catch(e){ return null; }
}

async function pushChatToServer(msg){
  if(!dbReady()) return false;
  try {
    const res = await fetch(DB_URL + "?_=" + Date.now());
    let data = {};
    if(res.ok){ data = await res.json() || {}; }
    if(!Array.isArray(data.chat)) data.chat = [];
    data.chat.push(msg);
    if(data.chat.length > 200) data.chat = data.chat.slice(-200);
    await fetch(DB_URL, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    return true;
  } catch(e){ return false; }
}

function renderChatMessages(msgs){
  const box = document.getElementById("chat-messages");
  if(!box) return;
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
    div.innerHTML =
      '<div style="width:36px;height:36px;border-radius:50%;background:'+color+';display:flex;align-items:center;justify-content:center;font-weight:bold;color:#fff;flex-shrink:0;">'+initials+'</div>' +
      '<div><div style="font-size:.85rem;color:var(--text-sec);"><b style="color:var(--accent-dark);">'+(m.nick||"Гость")+'</b> · '+(m.time||"")+'</div>' +
      '<div style="background:var(--chip-bg);border-radius:10px;padding:8px 12px;margin-top:4px;max-width:520px;word-break:break-word;">'+escapeHTML(m.text||"")+'</div></div>';
    box.appendChild(div);
  });
  box.scrollTop = box.scrollHeight;
}

async function renderChatLive(){
  if(!document.getElementById("chat-messages")) return;
  let msgs = await fetchChatFromServer();
  if(msgs === null){
    msgs = getLocalChat();
  } else {
    saveLocalChat(msgs);
  }
  const json = JSON.stringify(msgs);
  if(json === chatLastJSON) return;
  chatLastJSON = json;
  renderChatMessages(msgs);
}

async function sendChatMessage(){
  const input = document.getElementById("chat-input"); if(!input) return;
  const text = input.value.trim();
  if(!text) return;
  const user = getCurrentUser();
  const nick = user ? user.nick : "Гость";
  const now = new Date();
  const time = String(now.getHours()).padStart(2,"0")+":"+String(now.getMinutes()).padStart(2,"0");
  const msg = { id: "m"+Date.now()+"_"+Math.random().toString(36).slice(2,6), nick, text, time };

  const local = getLocalChat();
  local.push(msg);
  saveLocalChat(local);
  chatLastJSON = "";
  renderChatMessages(local);

  const ok = await pushChatToServer(msg);
  if(!ok){
    console.warn("Чат: не удалось сохранить на сервере, сообщение только в localStorage.");
  }

  input.value = "";
  chatLastJSON = "";
  await renderChatLive();
}

function startChatPolling(){
  if(chatPolling) clearInterval(chatPolling);
  chatPolling = setInterval(renderChatLive, CHAT_POLL_MS);
}

function attachChatEnter(){
  const input = document.getElementById("chat-input");
  if(!input) return;
  input.addEventListener("keydown", e => {
    if(e.key === "Enter" && !e.shiftKey){ e.preventDefault(); sendChatMessage(); }
  });
}

window.addEventListener("storage", (e) => {
  if(e.key === "chat_messages" && document.getElementById("chat-messages")){
    chatLastJSON = "";
    renderChatLive();
  }
});

// =====================================================================
//  CHECKOUT (checkout.html)
// =====================================================================
let lastOrderTotal = 0;
function renderCheckout(){
  const cont = document.getElementById("checkout-container");
  if(!cont) return;
  let order = null;
  try { order = JSON.parse(localStorage.getItem("last_order") || "null"); } catch(e){ order = null; }
  if(!order){
    cont.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;background:var(--card-bg);border-radius:16px;">' +
      '<h2>Заказ не найден</h2><p style="color:var(--text-sec);margin:12px 0;">Похоже, ты попал сюда по прямой ссылке. Сначала собери корзину.</p>' +
      '<a class="btn" href="index.html">← В каталог</a></div>';
    return;
  }
  const noEl = document.getElementById("receipt-no"); if(noEl) noEl.textContent = "№ " + order.id;
  const itemsEl = document.getElementById("receipt-items");
  if(itemsEl){
    itemsEl.innerHTML = order.items.map(it =>
      '<div style="display:flex;justify-content:space-between;border-bottom:1px solid var(--border);padding:6px 0;">' +
      '<span>'+ it.title +' ('+ it.color +', '+ it.speed +')'+(it.qty>1?" ×"+it.qty:"")+'</span><b>'+ fmt(it.price) +' ₽</b></div>'
    ).join("");
  }
  document.getElementById("receipt-total").textContent = fmt(order.subtotal) + " ₽";
  const promoEl = document.getElementById("receipt-promo");
  if(promoEl) promoEl.innerHTML = order.promoCode && order.promoDisc > 0
    ? "<span>Промокод "+order.promoCode+":</span><b>−"+fmt(order.promoDisc)+" ₽</b>"
    : "";
  const courEl = document.getElementById("receipt-courier");
  if(courEl) courEl.innerHTML = "<span>Доставка:</span><b>" +
    (order.courierFinal > 0
      ? "+"+fmt(order.courierFinal)+" ₽"+(order.secondApplied?" (second −5%)":"")
      : "самовывоз") + "</b>";
  document.getElementById("receipt-tips").textContent = (order.tip || 0) + " ₽";
  document.getElementById("receipt-final").textContent = fmt(order.total) + " ₽";
  document.getElementById("receipt-pickup").textContent = order.pickup || "—";
  document.getElementById("receipt-customer").textContent = order.fio + " · " + order.phone + (order.userNick ? " · ник: " + order.userNick : "");
  lastOrderTotal = order.total;
  const payAmt = document.getElementById("pay-amount"); if(payAmt) payAmt.textContent = fmt(order.total) + " ₽";
  const payLink = document.getElementById("pay-link"); if(payLink) payLink.href = PAY_LINK;
  const qrWrap = document.getElementById("pay-qr");
  if(qrWrap && !qrWrap.dataset.loaded){
    qrWrap.innerHTML = photoImg("qr");
    qrWrap.dataset.loaded = "1";
  }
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
//  АНИМАЦИИ ПОЯВЛЕНИЯ ПРИ СКРОЛЛЕ
// =====================================================================
function setupScrollAnimations(){
  const els = document.querySelectorAll(".animate-on-scroll");
  if(!els.length) return;
  if(!("IntersectionObserver" in window)){
    els.forEach(el => el.classList.add("visible"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){ entry.target.classList.add("visible"); io.unobserve(entry.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  els.forEach(el => io.observe(el));
}

// =====================================================================
//  ПРОКРУТКА / СТРЕЛКА ВВЕРХ
// =====================================================================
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
//  ИНИЦИАЛИЗАЦИЯ
// =====================================================================
async function init(){
  applyTheme();
  applyAnim();
  updateAuthUI();
  updateCartCount();
  setupScrollAnimations();
  setupScrollBar();
  attachOrderForm();
  attachChatEnter();

  // Каталог (только index.html)
  if(document.getElementById("catalog-grid")){
    await refreshFromServer();
    renderCatalog();
    renderReviews();
  }

  // Страница работы
  if(document.getElementById("job-auth-required")){
    renderJobsPage();
  }

  // Чат
  if(document.getElementById("chat-messages")){
    await renderChatLive();
    startChatPolling();
  }

  // Checkout
  if(document.getElementById("checkout-container")){
    renderCheckout();
  }

  // Обновим "продано моделей"
  const soldEl = document.getElementById("sold-stat");
  if(soldEl){
    const sold = products.reduce((s, p) => s + (p.sales || 0), 0) + soldBase;
    soldEl.querySelector("b").textContent = sold;
  }
}

document.addEventListener("DOMContentLoaded", init);
