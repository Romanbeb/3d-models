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
// Обычные промокоды — одноразовые, не суммируются между собой
const PROMOCODES = [
  { code: "2027",    percent: 5 },
  { code: "bebra",   percent: 5 },
  { code: "LauerUp", percent: 5 }
];
const SECOND_PERCENT = 5;   // second — скидка на курьера, многоразовый, суммируется
const COURIER_PRICE = 59;
const SMALL_MODEL_GRAMS = 40;
const MIN_PRICE = 10;
const soldBase = 100;

// ---------- КАРТИНКИ ----------
const IMG = "img/";
const IMG_EXTS = [".jpeg", ".jpg", ".png"];
function imgSrcs(name){ return IMG_EXTS.map(ext => IMG + name + ext); }
function photoImg(name, extra){
  if(!name) return "";
  const all = imgSrcs(name);
  const rest = all.slice(1).join(",");
  return '<img src="'+all[0]+'" data-fb="'+rest+'" onerror="imgFallback(this)" alt=""'+(extra||'')+'>';
}
function imgFallback(el){
  const list = (el.dataset.fb || "").split(",").filter(Boolean);
  if(list.length){ el.src = list.shift(); el.dataset.fb = list.join(","); }
  else { el.style.display = "none"; }
}

// ---------- МОДЕЛИ ----------
// sale5: true — постоянная скидка 5% (как у яйца), показывается у цены
// badges: ['hit'] / ['ny'] — дополнительные отметки
// isNew: true — бейдж «Новинка»
const products = [
  { title: "Драконье яйцо", weight: 140, photo: "egg", photos: ["egg","egg1","egg2","egg3"],
    desc: "Подвижное яйцо, сегменты плавно скользят друг по другу при повороте. Залипательная вещь.",
    sale5: true, blueStock: 1, lightBlueStock: 0, sales: 0 },
  { title: "Раскладная катана", weight: 100, photo: "katana", photos: ["katana","katana1","katana2","katana3"],
    desc: "Складывающаяся катана. Раскладывается одним взмахом руки.",
    blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Волчок", weight: 40, photo: "top", photos: ["top","top1","top2","top3"],
    desc: "Волчок включает в себя: рукоятку, гайку с зацепом и две палочки. Собирается без клея.",
    blueStock: 1, lightBlueStock: 1, sales: 0 },
  { title: "Свисток", weight: 10, photo: "whistle", photos: ["whistle","whistle1","whistle2","whistle3"],
    desc: "Свистит очень громко — проверено. Пластика уходит минимум, поэтому он такой дешёвый.",
    blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Звездочка", weight: 30, photo: "star", photos: ["star","star1","star2","star3"],
    desc: "Звёздочка: модель в звёздообразной форме, которая прикольно движется.",
    blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Елочка", weight: 25, photo: "tree", photos: ["tree","tree1","tree2","tree3"],
    desc: "Две детали проходят сквозь друг друга. Залипательно и успокаивает.",
    sale5: true, badges: ["ny"], blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Бесконечный куб", weight: 35, photo: "infcube", photos: ["infcube","infcube1","infcube2","infcube3"],
    desc: "Куб, который можно выворачивать вечно. Классика антистрессов.",
    blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Куб", weight: 30, photo: "cube", photos: ["cube","cube1","cube2","cube3"],
    desc: "Жмёшь — куб складывается в ромб, жмёшь ещё — возвращается. Приятное ощущение.",
    blueStock: 1, lightBlueStock: 1, sales: 0 },
  { title: "Кольца", weight: 25, photo: "axis", photos: ["axis","axis1","axis2","axis3"],
    desc: "Кольца держатся друг на друге без клея и свободно крутятся. Компактный фиджет для рук.",
    blueStock: 1, lightBlueStock: 1, sales: 0 },
  { title: "Пружинное яйцо", weight: 15, photo: "springegg", photos: ["springegg","springegg1","springegg2","springegg3"],
    desc: "Пружина в форме яйца: сжимается и расправляется обратно. Лёгкая и прикольная в руках.",
    sale5: true, badges: ["hit"], blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Подставка для учебников", weight: 65, photo: "stand", photos: ["stand","stand1","stand2","stand3"], isNew: true,
    desc: "Держит книгу или учебник. Устойчивая, не занимает весь стол.",
    blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Мини игра - Fast Sling Puck", weight: 55, photo: "sling", photos: ["sling","sling1","sling2","sling3"], isNew: true,
    desc: "Азартная игра на двоих: натягиваешь фишку резинкой и выстреливаешь её на половину соперника. Кто первым очистил свою сторону — победил. Резинки в комплект не входят.",
    blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Брелок снеговик", weight: 10, photo: "snowkey", photos: ["snowkey","snowkey1","snowkey2","snowkey3"],
    desc: "Брелок в стиле Minecraft со сменными головами: с тыквой, без тыквы и с дырочкой для подвеса.",
    sale5: true, badges: ["ny"], blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Minecraft снеговик с тыквой", weight: 10, photo: "snowpump", photos: ["snowpump","snowpump1","snowpump2","snowpump3"],
    desc: "Статуэтка снеговика из Minecraft с тыквой на голове. Устойчиво стоит на столе.",
    sale5: true, badges: ["ny"], blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Minecraft снеговик без тыквы", weight: 10, photo: "snowplain", photos: ["snowplain","snowplain1","snowplain2","snowplain3"],
    desc: "Статуэтка снеговика из Minecraft без тыквы.",
    sale5: true, badges: ["hit","ny"], blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Снежколеп", weight: 65, photo: "snowball", photos: ["snowball","snowball1","snowball2","snowball3"],
    desc: "Популярная модель, которая быстро делает идеальный снежок.",
    sale5: true, badges: ["ny"], blueStock: 0, lightBlueStock: 0, sales: 0 },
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
  { title: "Комплект формочек для печенья", weight: 50, photo: "cookie", photos: ["cookie","cookie1","cookie2","cookie3"],
    desc: "Несколько формочек для печенья: раскатывается тесто, формочкой придавливаешь тесто — получается вырезка, которая отправляется в печь, и получается красивая печенька.",
    sale5: true, badges: ["ny"], blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Брелок дракон", weight: 10, photo: "dragon", photos: ["dragon","dragon1","dragon2","dragon3"],
    desc: "Брелок в виде маленького дракончика — цепляется на связку ключей, рюкзак и т.п.",
    blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Подставка для геймпадов", weight: 35, photo: "padstand", photos: ["padstand","padstand1","padstand2","padstand3"],
    desc: "Красивая подставка для игровых геймпадов PlayStation 5/4/3, Xbox One, 360, Series и других приставок.",
    blueStock: 0, lightBlueStock: 0, sales: 0 },
  { title: "Подставка для телефона", weight: 35, photo: "phonestand", photos: ["phonestand","phonestand1","phonestand2","phonestand3"],
    desc: "Подставка для телефона: можно поставить вертикально или горизонтально — удобно, когда ешь или когда телефон на зарядке.",
    blueStock: 0, lightBlueStock: 0, sales: 0 }
];

const baseReviews = [
  { id: "rbase1", stars: null, name: "Здесь будет настоящий отзыв", text: "Купил модель? Войди и напиши пару слов." },
  { id: "rbase2", stars: null, name: "Здесь будет настоящий отзыв", text: "Твой отзыв появится здесь — плюс один лайк другим помогает выбрать." }
];

// =====================================================================
//  ЛОГИКА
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

// ---------- ПОИСК ----------
function norm(s){ return (s || "").toLowerCase().replace(/ё/g, "е").trim(); }
function lev(a, b){
  const m = a.length, n = b.length;
  const d = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for(let i = 0; i <= m; i++) d[i][0] = i;
  for(let j = 0; j <= n; j++) d[0][j] = j;
  for(let i = 1; i <= m; i++)
    for(let j = 1; j <= n; j++)
      d[i][j] = Math.min(d[i-1][j]+1, d[i][j-1]+1, d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
  return d[m][n];
}
function fuzzyMatch(name, query){
  const n = norm(name), q = norm(query);
  if(!q) return true;
  if(n.includes(q)) return true;
  const qW = q.split(/\s+/).filter(Boolean), nW = n.split(/\s+/).filter(Boolean);
  return qW.some(t => nW.some(w => t.length <= 3 ? w.startsWith(t) : lev(w, t) <= Math.max(1, Math.floor(t.length / 4))));
}

// ---------- КАТАЛОГ ----------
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
  grid.innerHTML = "";
  const arr = getSortedProducts();
  if(arr.length === 0){
    grid.innerHTML = '<p class="no-results">Ничего не нашлось 🤷 Попробуй другое название или напиши идею в группу в MAX!</p>';
    document.getElementById("more-catalog").style.display = "none";
    document.getElementById("catalog-counter").textContent = "";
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
  document.getElementById("catalog-counter").textContent = "Показано " + Math.min(visibleCount, arr.length) + " из " + arr.length;
  const btn = document.getElementById("more-catalog");
  btn.style.display = visibleCount >= arr.length ? "none" : "inline-block";
  btn.textContent = "↓ Показать ещё " + Math.min(BATCH, arr.length - visibleCount);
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

// ---------- СТРАНИЦА МОДЕЛИ ----------
let currentModel = null;
function setMainPhoto(name, thumbEl){
  const el = document.getElementById("model-photo");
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
  renderModelMeta(p);
  recordModelView(p);
  document.getElementById("model-small-warn").style.display = p.weight <= SMALL_MODEL_GRAMS ? "block" : "none";
  document.getElementById("model-buy-btn").onclick = () => openOrder(p.title);
  const thumbsWrap = document.getElementById("model-thumbs");
  thumbsWrap.innerHTML = "";
  const allPhotos = (p.photos && p.photos.length) ? p.photos : [p.photo];
  for(let i = 0; i < 4; i++){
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
  ["model-page","order-page","cart-page","receipt-page"].forEach(id => document.getElementById(id).style.display = "none");
}

// ---------- БЛОКИ ВЫБОРА ----------
function buildColorBlocks(){
  const block = document.getElementById("color-block");
  if(!currentModel) return;
  const avail = COLORS.filter(c => !c.onlyFor || c.onlyFor.includes(currentModel.title));
  block.innerHTML = avail.map(c => {
    if(c.limited){
      const stock = currentModel[c.stockKey] || 0;
      if(stock === 0){
        return '<label class="speed-variant" style="opacity:.55;"><input type="radio" name="color" value="'+c.name+'" disabled> <b>'+c.name+' — '+fmtRate(c.rate)+' ₽ за грамм</b><small>Нет в наличии в этом пластике — распродано</small></label>';
      }
      return '<label class="speed-variant"><input type="radio" name="color" value="'+c.name+'" onchange="updateTotal()"> <b>'+c.name+' — '+fmtRate(c.rate)+' ₽ за грамм</b><small>⚠️ Последняя распродажа модели в данном пластике! Осталось: '+stock+' шт.</small></label>';
    }
    return '<label class="speed-variant"><input type="radio" name="color" value="'+c.name+'"'+(c.name==="Белый"?" checked":"")+' onchange="updateTotal()"> <b>'+c.name+' — '+fmtRate(c.rate)+' ₽ за грамм</b><small>'+c.note+'</small></label>';
  }).join("");
}
function buildChoiceBlocks(){
  document.getElementById("speed-block").innerHTML = SPEEDS.map(s => {
    const pct = Math.round(Math.abs(s.adj) * 100);
    const label = s.adj > 0 ? "+"+pct+"%" : s.adj < 0 ? "−"+pct+"%" : "без изменений";
    return '<label class="speed-variant"><input type="radio" name="speed" value="'+s.name+'"'+(s.name==="Обычная"?" checked":"")+' onchange="updateTotal()"> <b>'+s.name+' ('+label+')</b><small>'+s.note+'</small></label>';
  }).join("");
}
function updateTotal(){
  const p = currentModel, box = document.getElementById("total-box"), warn = document.getElementById("fast-warn");
  if(!p){ box.style.display = "none"; return; }
  const colorName = document.querySelector('input[name="color"]:checked')?.value || COLORS[0].name;
  const speedName = document.querySelector('input[name="speed"]:checked')?.value || "Обычная";
  const color = COLORS.find(c => c.name === colorName), speed = SPEEDS.find(s => s.name === speedName);
  const plasticCost = Math.round(p.weight * color.rate * PRICE_MULTIPLIER);
  const withSpeed = Math.max(MIN_PRICE, Math.round(plasticCost * (1 + speed.adj)));
  const total = calcPrice(p, colorName, speedName), diff = withSpeed - plasticCost;
  warn.classList.toggle("show", p.weight <= SMALL_MODEL_GRAMS && speed.name === "Быстрая");
  box.style.display = "block";
  box.innerHTML =
    '<div class="line"><span>Модель: '+p.title+' ('+p.weight+' г)</span><span></span></div>' +
    '<div class="line"><span>Пластик: '+color.name+' — '+p.weight+' г × '+fmtRate(color.rate)+' ₽/г × '+PRICE_MULTIPLIER+'</span><span>'+fmt(plasticCost)+' ₽</span></div>' +
    (color.limited ? '<div class="line"><span style="color:#ef5350;">⚠️ Последняя распродажа модели в данном пластике. Осталось: '+(p[color.stockKey]||0)+' шт.</span><span></span></div>' : "") +
    '<div class="line"><span>Скорость: '+speed.name+'</span><span>'+(diff>0?"+":diff<0?"−":"")+(diff!==0?fmt(Math.abs(diff))+" ₽":"0 ₽")+'</span></div>' +
    (p.sale5 ? '<div class="line"><span>Скидка на модель: '+fmt(Math.round(basePrice(p)/0.95))+' → '+fmt(basePrice(p))+' ₽</span><span style="color:#ef5350;">уже в цене</span></div>' : "") +
    '<div class="line total"><span>Цена этой модели:</span><span style="color:var(--accent-dark);">'+fmt(total)+' ₽</span></div>';
}

// ---------- ЗАКАЗ ----------
function openOrder(title){
  currentModel = products.find(x => x.title === title);
  document.getElementById("order-product-name").textContent = "Модель: " + title;
  hideAllPages();
  document.getElementById("order-page").style.display = "block";
  buildColorBlocks();
  const s0 = [...document.querySelectorAll('input[name="speed"]')].find(r => r.value === "Обычная");
  if(s0) s0.checked = true;
  document.getElementById("order-page").scrollIntoView({ behavior: "smooth" });
  updateTotal();
}
document.getElementById("order-form").addEventListener("submit", function(e){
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
    if(cur >= stock){ alert("В пластике «"+colorName+"» осталось только "+stock+" шт. этой модели."); return; }
  }
  if(existing){ existing.qty = (existing.qty || 1) + 1; }
  else { cart.push({ title: currentModel.title, color: colorName, speed: speedName, qty: 1 }); }
  saveCart(); updateCartCount(); openCart();
  alert("🛒 Добавлено в корзину! Можно набрать ещё моделей.");
});

// ---------- КОРЗИНА ----------
let cart = [], tipAmount = 0;
let appliedPromoCode = null, secondApplied = false;
try { cart = JSON.parse(localStorage.getItem("my_cart") || "[]"); } catch(e){ cart = []; }
cart.forEach(it => { if(!it.qty) it.qty = 1; });
function saveCart(){ localStorage.setItem("my_cart", JSON.stringify(cart)); }
function updateCartCount(){
  const n = cart.reduce((s, it) => s + (it.qty || 1), 0);
  const el = document.getElementById("cart-count");
  el.textContent = n; el.style.display = n ? "inline-block" : "none";
}
function openCart(){
  hideAllPages();
  document.getElementById("cart-page").style.display = "block";
  renderCart();
  document.getElementById("cart-page").scrollIntoView({ behavior: "smooth" });
}
function closeCart(){
  document.getElementById("cart-page").style.display = "none";
  document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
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
  document.getElementById("tip-note").textContent = "Чаевые: " + amount + " ₽";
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

// ---------- ОБЩАЯ БАЗА ----------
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
  const u = getCurrentUser();
  if(!u) return;
  const used = getUsedPromos();
  if(!used.includes(code.toLowerCase())){ used.push(code.toLowerCase()); localStorage.setItem("used_promos_" + norm(u.nick), JSON.stringify(used)); }
}
function applyPromoBtn(){
  const raw = document.getElementById("promo-input").value.trim();
  const status = document.getElementById("promo-status");
  if(!raw){ status.textContent = ""; status.className = "promo-status"; return; }
  const low = raw.toLowerCase();
  if(low === "second"){
    secondApplied = true;
    status.textContent = "✅ second: −5% на курьера (складывается с другими промокодами)";
    status.className = "promo-status ok";
    document.getElementById("promo-input").value = "";
    renderPromoChips(); updateCart();
    return;
  }
  const found = PROMOCODES.find(p => p.code.toLowerCase() === low);
  if(!found){ status.textContent = "❌ Промокод не найден."; status.className = "promo-status bad"; return; }
  if(getUsedPromos().includes(found.code.toLowerCase())){
    status.textContent = "❌ Этот промокод уже использован (одноразовый)."; status.className = "promo-status bad"; return;
  }
  appliedPromoCode = found.code;
  status.textContent = "✅ Промокод "+found.code+": −"+found.percent+"% на заказ";
  status.className = "promo-status ok";
  document.getElementById("promo-input").value = "";
  renderPromoChips(); updateCart();
}
function renderPromoChips(){
  const wrap = document.getElementById("promo-chips");
  if(!wrap) return;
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
function activePromo(){
  return PROMOCODES.find(p => p.code === appliedPromoCode) || null;
}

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
  if(cart.length === 0){
    wrap.innerHTML = '<p class="cart-empty">Корзина пуста 🛒<br>Выбери модель в каталоге и добавь её — можно несколько сразу!</p>';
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
    '<div class="line"><span>Сумма за модели</span><span>'+fmt(subtotal)+' ₽</span></div>' +
    promoLine +
    '<div class="line"><span>'+(isCourier ? "Курьер (рядом со школой №65)"+(secondApplied?" · second −"+SECOND_PERCENT+"%":"") : "Заберу у школы №65")+'</span><span>'+(isCourier ? "+"+fmt(courierFinal) : "0")+' ₽</span></div>' +
    '<div class="line"><span>Чаевые</span><span>+'+fmt(tipAmount)+' ₽</span></div>' +
    '<div class="line total"><span>Итого к оплате:</span><span style="color:var(--accent-dark);">'+fmt(total)+' ₽</span></div>';
  payBtn.textContent = "Оплатить · " + fmt(total) + " ₽";
}

// ---------- ОПЛАТА ----------
let lastOrderTotal = 0;
function payCart(){
  const fio = document.getElementById("f-fio").value.trim();
  const phone = document.getElementById("f-phone").value.trim();
  if(!fio || phone.replace(/\D/g, "").length < 11){ alert("Заполни имя и номер телефона — иначе мы не сможем связаться с тобой!"); return; }
  const { subtotal, promoBase } = cartSums();
  const itemsHtml = cart.map(it => {
    const p = products.find(x => x.title === it.title);
    const qty = it.qty || 1;
    const price = p ? calcPrice(p, it.color, it.speed) * qty : 0;
    return '<div style="display:flex;justify-content:space-between;border-bottom:1px solid var(--border);padding:6px 0;"><span>'+it.title+' ('+it.color+', '+it.speed+')'+(qty>1?" ×"+qty:"")+'</span><b>'+fmt(price)+' ₽</b></div>';
  }).join("");
  const promo = activePromo();
  const disc = promo ? Math.round(promoBase * promo.percent / 100) : 0;
  const pickup = document.querySelector('input[name="pickup"]:checked')?.value || "";
  const isCourier = pickup.includes("Курьер");
  const courierFinal = isCourier ? (secondApplied ? Math.round(COURIER_PRICE * (1 - SECOND_PERCENT/100)) : COURIER_PRICE) : 0;
  const total = subtotal - disc + courierFinal + tipAmount;
  const no = "3D-" + Date.now().toString().slice(-6);
  document.getElementById("receipt-items").innerHTML = itemsHtml;
  document.getElementById("receipt-total").textContent = fmt(subtotal) + " ₽";
  document.getElementById("receipt-promo").innerHTML = promo && disc > 0 ? "<span>Промокод "+promo.code+":</span><b>−"+fmt(disc)+" ₽</b>" : "";
  document.getElementById("receipt-courier").innerHTML = "<span>Доставка:</span><b>"+(isCourier ? "+"+fmt(courierFinal)+" ₽"+(secondApplied?" (second −"+SECOND_PERCENT+"%)":"") : "самовывоз")+"</b>";
  document.getElementById("receipt-tips").textContent = tipAmount + " ₽";
  document.getElementById("receipt-final").textContent = fmt(total) + " ₽";
  document.getElementById("receipt-pickup").textContent = pickup;
  document.getElementById("receipt-customer").textContent = fio + " · " + phone + (getCurrentUser() ? " · ник: " + getCurrentUser().nick : "");
  document.getElementById("receipt-no").textContent = "№ " + no;
  lastOrderTotal = total;
  document.getElementById("pay-amount").textContent = fmt(total) + " ₽";
  document.getElementById("pay-link").href = PAY_LINK;
  const qrWrap = document.getElementById("pay-qr");
  if(!qrWrap.dataset.loaded){ qrWrap.innerHTML = photoImg("qr"); qrWrap.dataset.loaded = "1"; }
  if(promo) markPromoUsed(promo.code);
  hideAllPages();
  document.getElementById("receipt-page").style.display = "block";
  cart = []; saveCart(); tipAmount = 0; appliedPromoCode = null; secondApplied = false;
  document.getElementById("promo-input").value = "";
  document.getElementById("promo-status").textContent = "";
  renderPromoChips();
  document.getElementById("tip-note").textContent = "Чаевые: 0 ₽";
  document.querySelectorAll(".tip-btn").forEach(b => b.classList.remove("active"));
  updateCartCount();
  document.getElementById("receipt-page").scrollIntoView({ behavior: "smooth" });
}
function copyAmount(){
  const text = String(lastOrderTotal);
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(() => alert("Сумма " + fmt(lastOrderTotal) + " ₽ скопирована — вставь в приложении банка! 📋"));
  } else {
    const tmp = document.createElement("textarea");
    tmp.value = text; document.body.appendChild(tmp); tmp.select();
    document.execCommand("copy"); document.body.removeChild(tmp);
    alert("Сумма " + fmt(lastOrderTotal) + " ₽ скопирована — вставь в приложении банка! 📋");
  }
}
function closeReceipt(){
  document.getElementById("receipt-page").style.display = "none";
  document.getElementById("cart-page").style.display = "block";
  renderCart();
}

// ---------- АККАУНТЫ ----------
function getAccounts(){ try { return JSON.parse(localStorage.getItem("acc_db") || "{}"); } catch(e){ return {}; } }
function saveAccounts(a){ localStorage.setItem("acc_db", JSON.stringify(a)); }
function getCurrentUser(){ try { return JSON.parse(localStorage.getItem("acc_current") || "null"); } catch(e){ return null; } }
function setCurrentUser(u){ if(u) localStorage.setItem("acc_current", JSON.stringify(u)); else localStorage.removeItem("acc_current"); }
function hashPass(s){ let h = 5381; for(let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return "h" + h.toString(16); }
function openAuth(){ document.getElementById("auth-modal").classList.add("open"); switchAuthTab(getCurrentUser() ? "login" : "reg"); }
function closeAuth(){ document.getElementById("auth-modal").classList.remove("open"); }
function switchAuthTab(t){
  document.getElementById("tab-login").classList.toggle("active", t === "login");
  document.getElementById("tab-reg").classList.toggle("active", t === "reg");
  document.getElementById("auth-login").style.display = t === "login" ? "block" : "none";
  document.getElementById("auth-reg").style.display = t === "reg" ? "block" : "none";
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
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ err.textContent = "Проверь почту — что-то не так с адресом."; return; }
  if(p1.length < 4){ err.textContent = "Пароль — минимум 4 символа."; return; }
  if(p1 !== p2){ err.textContent = "Пароли не совпадают."; return; }
  const accs = getAccounts();
  const key = norm(nick);
  if(accs[key]){ err.textContent = "Ник «"+nick+"» уже занят — придумай другой."; return; }
  accs[key] = { nick, phone, email, pass: hashPass(p1), created: new Date().toLocaleDateString("ru-RU") };
  saveAccounts(accs); setCurrentUser(accs[key]); updateAuthUI(); closeAuth();
  alert("🎉 Аккаунт создан! Ник «"+nick+"» закреплён за тобой, а пароль — твой пропуск. Не теряй его!");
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
}
function logout(){ setCurrentUser(null); updateAuthUI(); alert("Вышел из аккаунта. До встречи!"); }
function updateAuthUI(){
  const user = getCurrentUser();
  document.getElementById("auth-user-label").style.display = user ? "inline" : "none";
  document.getElementById("auth-user-label").textContent = user ? "👤 " + user.nick : "";
  document.getElementById("auth-btn").textContent = user ? "Аккаунт" : "Войти";
  document.getElementById("auth-out").style.display = user ? "inline-block" : "none";
  const hint = document.getElementById("review-auth-hint"), ok = document.getElementById("review-auth-ok");
  if(user){ hint.style.display = "none"; ok.style.display = "block"; document.getElementById("review-nick").textContent = user.nick; }
  else { hint.style.display = "block"; ok.style.display = "none"; }
}

// ---------- ТЕМА И АНИМАЦИЯ ----------
function applyTheme(){
  const dark = localStorage.getItem("theme") === "dark";
  document.body.classList.toggle("dark-mode", dark);
  document.getElementById("theme-toggle").textContent = dark ? "☀️" : "🌙";
}
function toggleTheme(){
  const dark = document.body.classList.toggle("dark-mode");
  document.getElementById("theme-toggle").textContent = dark ? "☀️" : "🌙";
  localStorage.setItem("theme", dark ? "dark" : "light");
}
function applyAnim(){
  const off = localStorage.getItem("anim") === "off";
  document.body.classList.toggle("no-anim", off);
  const b = document.getElementById("anim-toggle");
  if(b) b.textContent = off ? "⏸" : "✨";
}
function toggleAnim(){
  const off = !document.body.classList.contains("no-anim");
  localStorage.setItem("anim", off ? "off" : "on");
  applyAnim();
}

// ---------- РЕАКЦИИ / ПРОСМОТРЫ ----------
function getMyReactions(){ try { return JSON.parse(localStorage.getItem("my_reactions") || "{}"); } catch(e){ return {}; } }
function saveMyReactions(m){ localStorage.setItem("my_reactions", JSON.stringify(m)); }
function hashStr(s){ let h = 0; for(let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
function reviewId(r){
  if(r.id) return r.id;
  return "r" + hashStr((r.name || "") + "|" + (r.text || "")) + "x" + hashStr(String(r.date || "") + String(r.stars));
}

// ---------- ОТЗЫВЫ ----------
function getMyReviews(){
  try {
    const arr = JSON.parse(localStorage.getItem("my_reviews") || "[]");
    let changed = false;
    arr.forEach((r, i) => {
      if(!r.id){ r.id = "rlocal" + Date.now().toString(36) + "_" + i + "_" + hashStr((r.name||"")+"|"+(r.text||"")); changed = true; }
    });
    if(changed) localStorage.setItem("my_reviews", JSON.stringify(arr));
    return arr;
  } catch(e){ return []; }
}
function getAllReviews(){ return getMyReviews().concat(shopData.reviews, baseReviews); }
function renderReviews(){
  const grid = document.getElementById("reviews-grid");
  grid.innerHTML = "";
  const all = getAllReviews().filter(r => starFilter === 0 || r.stars === starFilter);
  const shown = all.slice(0, visibleReviews);
  if(all.length === 0) grid.innerHTML = '<p class="no-results">Пока нет отзывов с такой оценкой — будь первым!</p>';
  shown.forEach(r => {
    const div = document.createElement("div");
    div.className = "review";
    const starsHtml = r.stars == null ? '<div class="stars empty">☆☆☆☆☆</div>' : '<div class="stars">' + "★".repeat(r.stars) + "☆".repeat(5 - r.stars) + '</div>';
    const rid = reviewId(r);
    const rx = (shopData.reviewRatings || {})[rid] || { like: 0, dislike: 0 };
    const mineR = (getMyReactions().review || {})[rid];
    div.innerHTML = starsHtml +
      '<div class="text">«' + r.text + '»</div>' +
      '<div class="review-react">' +
        '<button class="react-btn like' + (mineR === 'like' ? ' active' : '') + '" onclick="reactReview(\'' + rid + '\',\'like\')">👍 <span>' + fmt(rx.like) + '</span></button>' +
        '<button class="react-btn dislike' + (mineR === 'dislike' ? ' active' : '') + '" onclick="reactReview(\'' + rid + '\',\'dislike\')">👎 <span>' + fmt(rx.dislike) + '</span></button>' +
      '</div>' +
      '<div class="author">— ' + r.name + '</div>' + (r.date ? '<div class="date">' + r.date + '</div>' : '');
    grid.appendChild(div);
  });
  document.getElementById("reviews-more-wrap").style.display = visibleReviews >= all.length ? "none" : "block";
}
function setStarFilter(n, btn){
  starFilter = n; visibleReviews = REVIEW_BATCH;
  document.querySelectorAll("[data-star]").forEach(b => b.classList.toggle("active", b === btn));
  renderReviews();
}
function showMoreReviews(){ visibleReviews += REVIEW_BATCH; renderReviews(); }
let starFilter = 0, visibleReviews = 5;
const REVIEW_BATCH = 5;
let chosenStars = 0;
function setStars(n){
  chosenStars = n;
  document.querySelectorAll("#star-input button").forEach((b, i) => b.classList.toggle("on", i < n));
}
function submitReview(){
  const user = getCurrentUser();
  if(!user){ alert("Сначала войди в аккаунт — кнопка «Войти» наверху."); return; }
  const text = document.getElementById("r-text").value.trim();
  if(!text || chosenStars === 0){ alert("Поставь звёзды и напиши отзыв!"); return; }
  const review = { id: "r" + Date.now().toString(36) + Math.floor(Math.random() * 1000), stars: chosenStars, name: user.nick, text, date: new Date().toLocaleDateString("ru-RU") };
  const mine = getMyReviews();
  mine.unshift(review);
  localStorage.setItem("my_reviews", JSON.stringify(mine));
  pushToServer(() => shopData.reviews.unshift(review)).then(() => {
    document.getElementById("r-text").value = "";
    setStars(0);
    setStarFilter(0, document.querySelector('[data-star="0"]'));
    alert("Спасибо за отзыв, " + user.nick + "! ⭐ Он уже виден всем посетителям сайта.");
  });
}

async function recordModelView(p){
  try {
    const key = "viewed_" + p.title;
    if(sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    await pushToServer(() => { shopData.views[p.title] = (shopData.views[p.title] || 0) + 1; });
    renderModelMeta(p);
  } catch(e){}
}
function renderModelMeta(p){
  const meta = document.getElementById("model-meta");
  if(!meta) return;
  const rx = (shopData.modelRatings && shopData.modelRatings[p.title]) || { like: 0, dislike: 0 };
  const views = (shopData.views && shopData.views[p.title]) || 0;
  const mine = (getMyReactions().model || {})[p.title];
  meta.innerHTML =
    '<div class="views-line">👁 Просмотрено: <b>' + fmt(views) + '</b> раз</div>' +
    '<div class="reaction-bar">' +
      '<button class="react-btn like' + (mine === 'like' ? ' active' : '') + '" onclick="reactModel(\'' + p.title.replace(/'/g, "\\'") + '\',\'like\')">👍 <span>' + fmt(rx.like) + '</span></button>' +
      '<button class="react-btn dislike' + (mine === 'dislike' ? ' active' : '') + '" onclick="reactModel(\'' + p.title.replace(/'/g, "\\'") + '\',\'dislike\')">👎 <span>' + fmt(rx.dislike) + '</span></button>' +
    '</div>';
}
function deltaOf(oldV, newV, type){ let d = 0; if(oldV === type) d -= 1; if(newV === type) d += 1; return d; }
async function reactModel(title, type){
  const mine = getMyReactions();
  const m = mine.model || {};
  const oldV = m[title] || null;
  const newV = (oldV === type) ? null : type;
  if(newV) m[title] = newV; else delete m[title];
  mine.model = m; saveMyReactions(mine);
  const dLike = deltaOf(oldV, newV, 'like');
  const dDis = deltaOf(oldV, newV, 'dislike');
  await pushToServer(() => {
    const r = shopData.modelRatings[title] || { like: 0, dislike: 0 };
    r.like = Math.max(0, r.like + dLike);
    r.dislike = Math.max(0, r.dislike + dDis);
    shopData.modelRatings[title] = r;
  });
  renderModelMeta(products.find(x => x.title === title));
}
async function reactReview(rid, type){
  const mine = getMyReactions();
  const r = mine.review || {};
  const oldV = r[rid] || null;
  const newV = (oldV === type) ? null : type;
  if(newV) r[rid] = newV; else delete r[rid];
  mine.review = r; saveMyReactions(mine);
  const dLike = deltaOf(oldV, newV, 'like');
  const dDis = deltaOf(oldV, newV, 'dislike');
  await pushToServer(() => {
    const rr = shopData.reviewRatings[rid] || { like: 0, dislike: 0 };
    rr.like = Math.max(0, rr.like + dLike);
    rr.dislike = Math.max(0, rr.dislike + dDis);
    shopData.reviewRatings[rid] = rr;
  });
  renderReviews();
}

// ---------- СЧЁТЧИК ----------
function updateSoldStat(){
  const total = soldBase + products.reduce((s, p) => s + (p.sales || 0), 0);
  document.querySelector("#sold-stat b").textContent = total + "+";
}

// ---------- ПРОКРУТКА ----------
window.addEventListener("scroll", () => {
  const h = document.documentElement;
  const pct = h.scrollTop / (h.scrollHeight - h.clientHeight) * 100;
  document.getElementById("scroll-progress").style.width = pct + "%";
  document.getElementById("to-top").classList.toggle("show", h.scrollTop > 400);
});

// ---------- СТАРТ ----------
applyTheme();
applyAnim();
buildChoiceBlocks();
updateSoldStat();
updateCartCount();
updateAuthUI();
renderPromoChips();
renderCatalog();
renderReviews();
refreshFromServer().then(() => { renderReviews(); });