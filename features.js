// =====================================================================
//  features.js — Колесо, Модель дня, Достижения, Рефералы, Таймлапс
// =====================================================================
(function () {
  if (typeof sb === "undefined") return;

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const todayStr = () => { const d = new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); };
  const getUser = () => (typeof CURRENT_USER !== "undefined" ? CURRENT_USER : null);
  const getNick = () => { const u = getUser(); return u && u.user_metadata ? u.user_metadata.nick : null; };
  const hash = (str) => { let h=0; str=String(str||""); for(let i=0;i<str.length;i++) h=(h*31+str.charCodeAt(i))|0; return Math.abs(h); };

  // =====================================================================
  //  1. МОДЕЛЬ ДНЯ (скидка 15%)
  // =====================================================================
  function getModelOfDay() {
    if (typeof products === "undefined" || !products.length) return null;
    const date = todayStr();
    const idx = hash(date) % products.length;
    return products[idx];
  }

  // Оборачиваем расчёт цены, чтобы скидка работала везде (каталог, корзина, чек)
  if (typeof window.calcPriceInfo === "function") {
    const origCalc = window.calcPriceInfo;
    window.calcPriceInfo = function (p, colorName, speedName) {
      const res = origCalc(p, colorName, speedName);
      const mod = getModelOfDay();
      if (p && mod && p.title === mod.title) {
        res.price = Math.round(res.price * 0.85);
        res.dayDisc = true;
      }
      return res;
    };
  }

  if (typeof window.priceRowHTML === "function") {
    const origRow = window.priceRowHTML;
    window.priceRowHTML = function (p) {
      const mod = getModelOfDay();
      const html = origRow(p);
      if (p && mod && p.title === mod.title) {
        return html + ' <span class="discount" style="background:#ff9800;color:#000;margin-left:4px;">🔥 Модель дня −15%</span>';
      }
      return html;
    };
  }

  function injectModelOfDay() {
    const catalog = document.getElementById("catalog");
    if (!catalog || document.getElementById("model-of-day-box")) return;
    const mod = getModelOfDay();
    if (!mod) return;

    const box = document.createElement("div");
    box.id = "model-of-day-box";
    box.style.cssText = "max-width:900px;margin:0 auto 24px;padding:18px;background:var(--hero-bg);border:2px solid var(--accent);border-radius:16px;display:flex;align-items:center;gap:18px;flex-wrap:wrap;";
    const oldPrice = typeof basePrice === "function" ? basePrice(mod) : 0;
    const newPrice = Math.round(oldPrice * 0.85);

    box.innerHTML =
      '<div style="width:90px;height:90px;border-radius:12px;overflow:hidden;background:var(--photo-bg);flex-shrink:0;">' +
        (typeof photoImg === "function" ? photoImg(mod.photo) : "") +
      '</div>' +
      '<div style="flex:1;min-width:200px;">' +
        '<div style="font-size:.85rem;color:var(--accent-dark);font-weight:bold;">🔥 МОДЕЛЬ ДНЯ · СКИДКА 15%</div>' +
        '<h3 style="margin:4px 0;">' + esc(mod.title) + '</h3>' +
        '<div style="font-size:.9rem;color:var(--text-sec);margin-bottom:6px;">' + esc(mod.desc || "") + '</div>' +
        '<div><span class="old-price">' + oldPrice + ' ₽</span> <b style="color:var(--accent-dark);font-size:1.2rem;">' + newPrice + ' ₽</b></div>' +
      '</div>' +
      '<button class="btn" onclick="openOrder(\'' + mod.title.replace(/'/g, "\\'") + '\')">Купить со скидкой</button>';

    const searchWrap = catalog.querySelector(".search-wrap");
    if (searchWrap) catalog.insertBefore(box, searchWrap);
    else catalog.appendChild(box);
  }

  // =====================================================================
  //  2. КОЛЕСО ФОРТУНЫ (на giveaways.html)
  // =====================================================================
  const WHEEL_PRIZES = [1, 2, 0, 3, 1, 5]; // билеты
  let spinning = false;

  function buildWheelSVG() {
    const colors = ["#ff9800", "#4caf50", "#9e9e9e", "#ff5722", "#2196f3", "#9c27b0"];
    const n = WHEEL_PRIZES.length;
    const step = 360 / n;
    let paths = "";
    for (let i = 0; i < n; i++) {
      const a1 = (i * step - 90) * Math.PI / 180;
      const a2 = ((i + 1) * step - 90) * Math.PI / 180;
      const x1 = 110 + 100 * Math.cos(a1), y1 = 110 + 100 * Math.sin(a1);
      const x2 = 110 + 100 * Math.cos(a2), y2 = 110 + 100 * Math.sin(a2);
      const mid = (i * step + step / 2 - 90) * Math.PI / 180;
      const tx = 110 + 62 * Math.cos(mid), ty = 110 + 62 * Math.sin(mid);
      const label = WHEEL_PRIZES[i] === 0 ? "0" : "+" + WHEEL_PRIZES[i];
      paths += '<path d="M110,110 L' + x1.toFixed(1) + ',' + y1.toFixed(1) + ' A100,100 0 0,1 ' + x2.toFixed(1) + ',' + y2.toFixed(1) + ' Z" fill="' + colors[i] + '" stroke="#fff" stroke-width="2"/>';
      paths += '<text x="' + tx.toFixed(1) + '" y="' + ty.toFixed(1) + '" text-anchor="middle" dominant-baseline="middle" fill="#fff" font-weight="bold" font-size="15" transform="rotate(' + (i * step + step / 2) + ',' + tx.toFixed(1) + ',' + ty.toFixed(1) + ')">' + label + '</text>';
    }
    return '<svg id="wheel-svg" width="220" height="220" viewBox="0 0 220 220" style="transition:transform 4s cubic-bezier(.17,.67,.12,.99);display:block;margin:0 auto;">' +
      paths +
      '<circle cx="110" cy="110" r="22" fill="#1a1a2e" stroke="#ff9800" stroke-width="3"/>' +
      '<text x="110" y="115" text-anchor="middle" fill="#ff9800" font-weight="bold" font-size="14">🎟</text></svg>';
  }

  function injectWheel() {
    const activeSection = document.getElementById("giveaways-active");
    if (!activeSection || document.getElementById("gw-wheel-section")) return;

    const sec = document.createElement("section");
    sec.id = "gw-wheel-section";
    sec.className = "gw-section animate-on-scroll";
    sec.style.cssText = "max-width:1100px;margin:40px auto;padding:0 20px;";
    sec.innerHTML =
      '<h2 style="text-align:center;margin-bottom:8px;">🎡 Колесо фортуны</h2>' +
      '<p style="text-align:center;color:var(--text-sec);margin-bottom:20px;">1 бесплатное вращение в день — выиграй от 1 до 5 билетов!</p>' +
      '<div style="max-width:460px;margin:0 auto;background:var(--card-bg);border:2px solid var(--border);border-radius:20px;padding:24px;text-align:center;">' +
        '<div style="position:relative;width:220px;margin:0 auto 16px;">' +
          '<div style="position:absolute;top:-10px;left:50%;transform:translateX(-50%);font-size:1.8rem;z-index:2;">🔻</div>' +
          '<div id="wheel-wrap">' + buildWheelSVG() + '</div>' +
        '</div>' +
        '<button class="btn" id="wheel-spin-btn" onclick="window.spinWheel()">Крутить колесо</button>' +
        '<div id="wheel-result" style="margin-top:12px;font-weight:bold;min-height:1.4em;"></div>' +
      '</div>';

    const tasksSection = document.getElementById("tasks-grid")?.closest("section");
    if (tasksSection && tasksSection.parentNode) {
      tasksSection.parentNode.insertBefore(sec, tasksSection);
    } else {
      activeSection.parentNode.insertBefore(sec, activeSection);
    }
  }

  window.spinWheel = async function () {
    if (spinning) return;
    if (!getUser()) { if (typeof openAuth === "function") openAuth(); return; }

    const btn = document.getElementById("wheel-spin-btn");
    const resEl = document.getElementById("wheel-result");
    const svg = document.getElementById("wheel-svg");
    if (!btn || !svg) return;

    const uid = getUser().id;
    const nick = getNick();
    const p = await sb.from("profiles").select("last_spin, tickets").eq("user_id", uid).single();
    if (p.error || !p.data) { alert("Ошибка профиля: " + (p.error?.message || "")); return; }

    if (p.data.last_spin === todayStr()) {
      alert("Сегодня ты уже крутил колесо! Приходи завтра.");
      return;
    }

    spinning = true;
    btn.disabled = true;
    if (resEl) resEl.textContent = "Крутим...";

    const idx = Math.floor(Math.random() * WHEEL_PRIZES.length);
    const prize = WHEEL_PRIZES[idx];
    const step = 360 / WHEEL_PRIZES.length;
    const targetDeg = 360 * 5 + (360 - (idx * step + step / 2));
    svg.style.transform = "rotate(" + targetDeg + "deg)";

    setTimeout(async () => {
      const curTickets = p.data.tickets || 0;
      await sb.from("profiles").update({
        last_spin: todayStr(),
        tickets: curTickets + prize
      }).eq("user_id", uid);

      if (prize > 0) {
        await sb.from("ticket_log").insert([{ user_nick: nick, amount: prize, reason: "Колесо фортуны" }]);
      }

      spinning = false;
      btn.disabled = false;
      if (resEl) resEl.textContent = prize > 0 ? "🎉 Выпало +" + prize + " билетов!" : "😅 Пусто. Попробуй завтра!";
      alert(prize > 0 ? "🎉 Поздравляю! Ты выиграл " + prize + " билетов!" : "😅 В этот раз пусто. Приходи завтра!");

      if (typeof loadTickets === "function") loadTickets();
      const tEl = document.getElementById("my-tickets");
      if (tEl) tEl.textContent = String(curTickets + prize);
    }, 4100);
  };

  // =====================================================================
  //  3. ДОСТИЖЕНИЯ
  // =====================================================================
  const ACHS = [
    { id: "first_order", icon: "📦", title: "Первый заказ",  desc: "Оформить первый заказ",          reward: 2 },
    { id: "reviewer",    icon: "⭐", title: "Критик",        desc: "Оставить 3 отзыва",              reward: 2 },
    { id: "chatty",      icon: "💬", title: "Душа чата",     desc: "Написать 10 сообщений в чат",    reward: 2 },
    { id: "worker",      icon: "💼", title: "Сотрудник",     desc: "Устроиться на работу",           reward: 3 },
    { id: "referrer",    icon: "🤝", title: "Зазывала",      desc: "Пригласить друга по ссылке",     reward: 3 },
    { id: "collector",   icon: "👑", title: "Коллекционер",  desc: "Оформить 5 заказов",             reward: 5 }
  ];

  async function checkAchievements() {
    if (!getUser()) return;
    const uid = getUser().id;
    const nick = getNick();

    const pRes = await sb.from("profiles").select("job, achievements, tickets").eq("user_id", uid).single();
    if (pRes.error || !pRes.data) return;

    const unlocked = Array.isArray(pRes.data.achievements) ? pRes.data.achievements.slice() : [];

    const [ordRes, revRes, chatRes, refRes] = await Promise.all([
      sb.from("orders").select("id").eq("userNick", nick),
      sb.from("reviews").select("id").eq("nick", nick),
      sb.from("chat_messages").select("id").eq("nick", nick),
      sb.from("referral_log").select("id").eq("referrer_nick", nick)
    ]);

    const counts = {
      orders: ordRes.data ? ordRes.data.length : 0,
      reviews: revRes.data ? revRes.data.length : 0,
      chats: chatRes.data ? chatRes.data.length : 0,
      refs: refRes.data ? refRes.data.length : 0,
job: !!(pRes.data.job && String(pRes.data.job).trim() && String(pRes.data.job).trim().toLowerCase() !== "null")
    };

    const shouldUnlock = {
      first_order: counts.orders >= 1,
      reviewer: counts.reviews >= 3,
      chatty: counts.chats >= 10,
      worker: counts.job,
      referrer: counts.refs >= 1,
      collector: counts.orders >= 5
    };

    const newly = [];
    let totalReward = 0;
    ACHS.forEach(a => {
      if (shouldUnlock[a.id] && !unlocked.includes(a.id)) {
        unlocked.push(a.id);
        newly.push(a);
        totalReward += a.reward;
      }
    });

    if (newly.length > 0) {
      const curTickets = pRes.data.tickets || 0;
      await sb.from("profiles").update({
        achievements: unlocked,
        tickets: curTickets + totalReward
      }).eq("user_id", uid);

      for (const a of newly) {
        await sb.from("ticket_log").insert([{ user_nick: nick, amount: a.reward, reason: "Достижение: " + a.title }]);
      }
      alert("🏆 Новое достижение: " + newly.map(a => a.title + " (+" + a.reward + " 🎟)").join(", "));
      if (typeof loadTickets === "function") loadTickets();
    }

    renderAchievementsUI(unlocked);
  }

  function renderAchievementsUI(unlocked) {
    const cont = document.getElementById("gw-achievements-box");
    if (!cont) return;
    unlocked = unlocked || [];
    cont.innerHTML = ACHS.map(a => {
      const ok = unlocked.includes(a.id);
      return '<div style="background:var(--chip-bg);border:2px solid ' + (ok ? "#4caf50" : "var(--border)") + ';border-radius:12px;padding:12px;text-align:center;opacity:' + (ok ? "1" : ".55") + ';">' +
        '<div style="font-size:1.8rem;">' + a.icon + '</div>' +
        '<div style="font-weight:bold;font-size:.95rem;">' + a.title + '</div>' +
        '<div style="font-size:.78rem;color:var(--text-sec);">' + a.desc + '</div>' +
        '<div style="font-size:.82rem;color:var(--accent-dark);font-weight:bold;margin-top:4px;">🎟 +' + a.reward + '</div>' +
      '</div>';
    }).join("");
  }

  function injectAchievementsBox() {
    const activeSection = document.getElementById("giveaways-active");
    if (!activeSection || document.getElementById("gw-achievements-box")) return;

    const sec = document.createElement("section");
    sec.className = "gw-section animate-on-scroll";
    sec.style.cssText = "max-width:1100px;margin:40px auto;padding:0 20px;";
    sec.innerHTML =
      '<h2 style="text-align:center;margin-bottom:8px;">🏆 Достижения</h2>' +
      '<p style="text-align:center;color:var(--text-sec);margin-bottom:20px;">Выполняй действия на сайте и получай билеты!</p>' +
      '<div id="gw-achievements-box" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px;"></div>';

    const wheelSec = document.getElementById("gw-wheel-section");
    if (wheelSec && wheelSec.parentNode) wheelSec.parentNode.insertBefore(sec, wheelSec.nextSibling);
    else activeSection.parentNode.insertBefore(sec, activeSection);
  }

  // =====================================================================
  //  4. РЕФЕРАЛЬНАЯ СИСТЕМА (?ref=ник)
  // =====================================================================
  function captureRef() {
    try {
      const params = new URLSearchParams(location.search);
      const ref = params.get("ref");
      if (ref && ref.trim()) {
        localStorage.setItem("pending_ref", ref.trim());
      }
    } catch (e) {}
  }

  async function processReferral() {
    if (!getUser()) return;
    const nick = getNick();
    const pending = localStorage.getItem("pending_ref");
    if (!pending || pending === nick) { localStorage.removeItem("pending_ref"); return; }

    const uid = getUser().id;
    const pRes = await sb.from("profiles").select("referred_by, tickets").eq("user_id", uid).single();
    if (pRes.error || !pRes.data) return;
    if (pRes.data.referred_by) { localStorage.removeItem("pending_ref"); return; }

    const refUser = await sb.from("profiles").select("user_id, tickets").eq("nick", pending).single();
    if (refUser.error || !refUser.data) { localStorage.removeItem("pending_ref"); return; }

    const ins = await sb.from("referral_log").insert([{ referrer_nick: pending, invited_nick: nick }]);
    if (ins.error) { localStorage.removeItem("pending_ref"); return; }

    await sb.from("profiles").update({ referred_by: pending }).eq("user_id", uid);

    const myTickets = (pRes.data.tickets || 0) + 2;
    const refTickets = (refUser.data.tickets || 0) + 2;

    await sb.from("profiles").update({ tickets: myTickets }).eq("user_id", uid);
    await sb.from("profiles").update({ tickets: refTickets }).eq("user_id", refUser.data.user_id);

    await sb.from("ticket_log").insert([
      { user_nick: nick, amount: 2, reason: "Приглашён по реферальной ссылке" },
      { user_nick: pending, amount: 2, reason: "Пригласил друга: " + nick }
    ]);

    localStorage.removeItem("pending_ref");
    alert("🎉 Бонус за приглашение: тебе и другу начислено по +2 билета!");
    if (typeof loadTickets === "function") loadTickets();
  }

  function injectReferralBox() {
    const wallet = document.querySelector(".gw-wallet");
    if (!wallet || document.getElementById("gw-ref-box")) return;

    const nick = getNick();
    if (!nick) return;

    const baseUrl = location.origin + location.pathname.replace(/[^/]*$/, "");
    const link = baseUrl + "?ref=" + encodeURIComponent(nick);

    const div = document.createElement("div");
    div.id = "gw-ref-box";
    div.style.cssText = "max-width:600px;margin:18px auto 0;padding:14px 18px;background:var(--card-bg);border:1px dashed var(--accent);border-radius:14px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center;";
    div.innerHTML =
      '<span style="font-weight:bold;font-size:.95rem;">🤝 Пригласи друга (+2 билета вам обоим):</span>' +
      '<input type="text" readonly value="' + esc(link) + '" style="flex:1;min-width:200px;padding:8px;font-size:.85rem;margin:0;" onclick="this.select()">' +
      '<button class="btn" style="padding:8px 14px;font-size:.9rem;" onclick="navigator.clipboard.writeText(this.previousElementSibling.value);this.textContent=\'Скопировано!\'">Копировать</button>';

    const hint = document.getElementById("tickets-auth-hint");
    if (hint && hint.parentNode) hint.parentNode.insertBefore(div, hint.nextSibling);
    else wallet.parentNode.insertBefore(div, wallet.nextSibling);
  }

  // =====================================================================
  //  5. ТАЙМЛАПС (на index.html)
  // =====================================================================
  function injectTimelapse() {
    if (!document.getElementById("catalog")) return; // только на главной
    if (document.getElementById("timelapse-section")) return;

    const sec = document.createElement("section");
    sec.id = "timelapse-section";
    sec.className = "animate-on-scroll";
    sec.style.cssText = "max-width:1100px;margin:40px auto;padding:0 20px;";
    sec.innerHTML =
      '<h2 style="text-align:center;margin-bottom:8px;">🎥 Как это печатается</h2>' +
      '<p class="section-sub" style="text-align:center;color:var(--text-sec);margin-bottom:20px;">Таймлапс печати одной из наших моделей</p>' +
      '<div style="max-width:800px;margin:0 auto;border-radius:16px;overflow:hidden;border:2px solid var(--border);background:#000;">' +
        '<video autoplay loop muted playsinline poster="img/sling.jpeg" style="width:100%;max-height:460px;display:block;object-fit:cover;">' +
          '<source src="img/timelapse.mp4" type="video/mp4">' +
          '<img src="img/sling.jpeg" alt="Таймлапс печати" style="width:100%;display:block;">' +
        '</video>' +
      '</div>';

    const reviews = document.getElementById("reviews");
    if (reviews && reviews.parentNode) reviews.parentNode.insertBefore(sec, reviews);
    else document.body.appendChild(sec);
  }

  // =====================================================================
  //  ЗАПУСК
  // =====================================================================
  async function initFeatures() {
    captureRef();

    injectModelOfDay();
    injectWheel();
    injectAchievementsBox();
    injectReferralBox();
    injectTimelapse();

    if (typeof renderCatalog === "function" && document.getElementById("catalog-grid")) {
      renderCatalog();
    }

    if (getUser()) {
      await processReferral();
      await checkAchievements();
    }

    // Реагируем на вход/выход
    try {
      sb.auth.onAuthStateChange(async (ev, session) => {
        CURRENT_USER = session ? session.user : null;
        if (CURRENT_USER) {
          await processReferral();
          await checkAchievements();
        }
        injectReferralBox();
      });
    } catch (e) {}
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initFeatures);
  else initFeatures();
})();