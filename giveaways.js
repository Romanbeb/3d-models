function trackVisit() {
  const uid = getCurrentUser() ? getCurrentUser().id : "guest";
  const key = "gw_visits_" + uid + "_" + today();
  const arr = JSON.parse(localStorage.getItem(key) || "[]");
  const page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  if (arr.indexOf(page) === -1) {
    arr.push(page);
    localStorage.setItem(key, JSON.stringify(arr));
  }
}
trackVisit();
// giveaways.js — Розыгрыши + авто-вставка ссылки в меню и вкладки в админку
(function () {
  if (typeof sb === "undefined") return;

  // ---------- Утилиты ----------
  window._gwEsc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m];
    });
  };
  const esc = window._gwEsc;

  function hash(str) {
    let h = 0;
    str = String(str || "");
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
    return Math.abs(h);
  }
  function fmt(n) { return Number(n || 0).toLocaleString("ru-RU"); }
  function today() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function startOfDayISO() {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.toISOString();
  }
  function formatLeft(ms) {
    const t = Math.floor(ms / 1000);
    const d = Math.floor(t / 86400);
    const h = Math.floor((t % 86400) / 3600);
    const m = Math.floor((t % 3600) / 60);
    if (d > 0) return d + " д " + h + " ч";
    if (h > 0) return h + " ч " + m + " мин";
    return m + " мин";
  }

  function getCurrentUser() {
    try { return CURRENT_USER; } catch (e) { return null; }
  }
  function getNick() {
    const u = getCurrentUser();
    return u && u.user_metadata ? u.user_metadata.nick : null;
  }

  // ---------- Авто-вставка ссылки в меню ----------
  function injectNavLink() {
    const nav = document.querySelector("header nav") || document.querySelector("nav");
    if (!nav) return;
    if (nav.querySelector('a[href="giveaways.html"]')) return;

    const a = document.createElement("a");
    a.href = "giveaways.html";
    a.textContent = "🎁 Розыгрыши";
    if (location.pathname.toLowerCase().indexOf("giveaways.html") !== -1) {
      a.className = "active";
    }

    // вставляем после "О нас", иначе — просто в конец
    const about = nav.querySelector('a[href="about.html"]');
    if (about && about.nextSibling) nav.insertBefore(a, about.nextSibling);
    else nav.appendChild(a);
  }

  // ---------- Задания дня ----------
  const TASK_POOL = [
  { id: "chat",    icon: "💬", title: "Напиши в общий чат",        desc: "Любое сообщение в чате",                 reward: 1, type: "auto",   flag: "chat",     link: "chat.html",          btn: "В чат" },
  { id: "tour",    icon: "🗺️", title: "Посмотри весь сайт",        desc: "Зайди на 3 разные страницы сайта",       reward: 2, type: "auto",   flag: "tour",     link: "index.html#catalog", btn: "В каталог" },
  { id: "job",     icon: "💼", title: "Устройся на работу",        desc: "Выбери профессию на странице «Работа»",  reward: 2, type: "auto",   flag: "job",      link: "jobs.html",          btn: "На работу" },
  { id: "order",   icon: "🛒", title: "Оформи заказ",              desc: "Любая модель из каталога",               reward: 2, type: "auto",   flag: "order",    link: "index.html#catalog", btn: "В каталог" },
  { id: "review",  icon: "⭐", title: "Оставь отзыв",              desc: "На любую модель",                        reward: 1, type: "auto",   flag: "review",   link: "index.html#reviews", btn: "К отзывам" },
  { id: "gw",      icon: "🎟", title: "Участвуй в розыгрыше",       desc: "Потрать 1 билет на любой розыгрыш",      reward: 1, type: "auto",   flag: "gw",       link: "giveaways.html",     btn: "К розыгрышам" },
  { id: "fav",     icon: "❤️", title: "Добавь модель в избранное", desc: "Нажми ♥ на любой карточке",              reward: 1, type: "auto",   flag: "fav",      link: "index.html#catalog", btn: "В каталог" },
  { id: "theme",   icon: "🌙", title: "Смени тему сайта",          desc: "Переключи светлую/тёмную тему",          reward: 1, type: "auto",   flag: "theme",    link: "#",                  btn: "Понятно" },
  { id: "faq",     icon: "❓", title: "Прочитай FAQ",              desc: "Ответы на частые вопросы",               reward: 1, type: "manual", flag: "",         link: "index.html#faq",     btn: "Получить билет" },
  { id: "about",   icon: "👥", title: "Познакомься с командой",    desc: "Загляни в раздел «О нас»",               reward: 1, type: "manual", flag: "",         link: "about.html",         btn: "Получить билет" },
  { id: "rules",   icon: "📜", title: "Прочитай правила",          desc: "Условия и политика сайта",               reward: 1, type: "manual", flag: "",         link: "privacy.html",       btn: "Получить билет" },
  { id: "catalog", icon: "🎨", title: "Изучи каталог",             desc: "Открой любую модель",                    reward: 1, type: "manual", flag: "",         link: "index.html#catalog", btn: "Получить билет" },
  { id: "max",     icon: "💌", title: "Вступи в MAX",              desc: "Наша группа в мессенджере",              reward: 2, type: "manual", flag: "",         link: "https://max.ru/join/Wza9NxAlynErloEqHFd30Bj4kgLXc-_XqNQD0vYl_Rk", btn: "Открыть MAX" },
  { id: "idea",    icon: "💡", title: "Предложи идею модели",      desc: "Напиши идею в MAX",                      reward: 2, type: "manual", flag: "",         link: "https://max.ru/join/Wza9NxAlynErloEqHFd30Bj4kgLXc-_XqNQD0vYl_Rk", btn: "Предложить" }
];

  function getDailyTasks() {
    const uid = getCurrentUser() ? getCurrentUser().id : "guest";
    const seed = hash(uid + "|" + today());
    const out = TASK_POOL.slice();
    let s = seed;
    for (let i = out.length - 1; i > 0; i--) {
      s = (s * 9301 + 49297) % 233280;
      const j = Math.floor((s / 233280) * (i + 1));
      const tmp = out[i]; out[i] = out[j]; out[j] = tmp;
    }
    return out.slice(0, 4);
  }

  function claimedKey(taskId) {
    const uid = getCurrentUser() ? getCurrentUser().id : "guest";
    return "gw_task_" + uid + "_" + today() + "_" + taskId;
  }
  function isClaimed(taskId) { return localStorage.getItem(claimedKey(taskId)) === "1"; }
  function markClaimed(taskId) { localStorage.setItem(claimedKey(taskId), "1"); }

  // ---------- Билеты ----------
  async function loadTickets() {
    const el = document.getElementById("my-tickets");
    const hint = document.getElementById("tickets-auth-hint");
    if (!el) return;

    if (!getCurrentUser()) {
      el.textContent = "0";
      if (hint) hint.style.display = "block";
      return;
    }
    if (hint) hint.style.display = "none";

    const res = await sb.from("profiles").select("tickets").eq("user_id", getCurrentUser().id).single();
    el.textContent = String((res.data && res.data.tickets) || 0);
  }

  async function awardTickets(amount, reason) {
    if (!getCurrentUser() || !amount) return false;
    const nick = getNick();
    const log = await sb.from("ticket_log").insert([{ user_nick: nick, amount: amount, reason: reason }]);
    if (log.error) { console.error(log.error); return false; }

    const p = await sb.from("profiles").select("tickets").eq("user_id", getCurrentUser().id).single();
    const cur = (p.data && p.data.tickets) || 0;

    const upd = await sb.from("profiles").update({ tickets: cur + amount }).eq("user_id", getCurrentUser().id);
    if (upd.error) { console.error(upd.error); return false; }

    await loadTickets();
    return true;
  }

async function isAutoDone(task) {
  if (!getCurrentUser()) return false;
  const nick = getNick();
  const uid = getCurrentUser().id;
  const start = startOfDayISO();
  try {
    if (task.flag === "order") {
      const r = await sb.from("orders").select("id").eq("userNick", nick).gte("created_at", start).limit(1);
      return !!(r.data && r.data.length);
    }
    if (task.flag === "review") {
      const r = await sb.from("reviews").select("id").eq("nick", nick).gte("created_at", start).limit(1);
      return !!(r.data && r.data.length);
    }
    if (task.flag === "chat") {
      const r = await sb.from("chat_messages").select("id").eq("nick", nick).gte("created_at", start).limit(1);
      return !!(r.data && r.data.length);
    }
    if (task.flag === "job") {
      const r = await sb.from("profiles").select("job").eq("user_id", uid).single();
      return !!(r.data && r.data.job);
    }
    if (task.flag === "gw") {
      const r = await sb.from("giveaway_entries").select("id").eq("user_nick", nick).gte("created_at", start).limit(1);
      return !!(r.data && r.data.length);
    }
    if (task.flag === "tour") {
      const key = "gw_visits_" + uid + "_" + today();
      const arr = JSON.parse(localStorage.getItem(key) || "[]");
      return arr.length >= 3;
    }
    if (task.flag === "fav") {
      const favs = JSON.parse(localStorage.getItem("my_favorites") || "[]");
      return favs.length > 0;
    }
    if (task.flag === "theme") {
      return localStorage.getItem("theme") === "dark" || localStorage.getItem("theme") === "light";
    }
  } catch (e) {
    console.error(e);
  }
  return false;
}

  // ---------- Рендер заданий ----------
  async function renderTasks() {
    const grid = document.getElementById("tasks-grid");
    const prog = document.getElementById("tasks-progress");
    if (!grid) return;

    if (!getCurrentUser()) {
      grid.innerHTML = '<div class="gw-empty" style="grid-column:1/-1;text-align:center;padding:30px;color:var(--text-sec);">🔒 Войди в аккаунт, чтобы получать билеты за задания.</div>';
      if (prog) prog.textContent = "";
      return;
    }

    const tasks = getDailyTasks();
    const doneMap = {};
    for (const t of tasks) {
      if (t.type === "auto") doneMap[t.id] = await isAutoDone(t);
    }

    const claimedCount = tasks.filter(function (t) { return isClaimed(t.id); }).length;
    if (prog) prog.textContent = "Получено " + claimedCount + " из " + tasks.length;

    grid.innerHTML = "";

    tasks.forEach(function (task) {
      const card = document.createElement("div");
      card.className = "gw-task";
      const claimed = isClaimed(task.id);
      const autoDone = task.type === "auto" ? !!doneMap[task.id] : true;

      let btn;
      if (claimed) {
        card.classList.add("done");
        btn = '<button disabled>✅ Получено</button>';
      } else if (task.type === "auto" && !autoDone) {
        btn = '<button onclick="window.location.href=\'' + task.link + '\'">' + task.btn + ' →</button>';
      } else {
        btn = '<button onclick="window.claimTask(\'' + task.id + '\')">🎟 Получить ' + task.reward + ' билет' + (task.reward > 1 ? "а" : "") + '</button>';
      }

      card.innerHTML =
        '<div style="font-size:2.4rem;">' + task.icon + '</div>' +
        '<div style="font-size:1.15rem;font-weight:bold;">' + task.title + '</div>' +
        '<div style="font-size:.9rem;color:var(--text-sec);flex:1;">' + task.desc + '</div>' +
        '<div style="align-self:flex-start;background:var(--nav-hover);border:1px solid var(--accent);color:var(--accent-dark);font-weight:bold;font-size:.85rem;padding:4px 10px;border-radius:20px;">🎟 +' + task.reward + '</div>' +
        btn;

      grid.appendChild(card);
    });
  }

  window.claimTask = async function (taskId) {
    if (!getCurrentUser()) {
      if (typeof window.openAuth === "function") window.openAuth();
      return;
    }
    const task = getDailyTasks().find(function (t) { return t.id === taskId; });
    if (!task || isClaimed(taskId)) return;

    if (task.type === "auto" && !(await isAutoDone(task))) {
      alert("Сначала выполни задание: " + task.title);
      return;
    }

    const btn = document.querySelector('.gw-task button[onclick*="' + taskId + '"]');
    if (btn) { btn.disabled = true; btn.textContent = "Начисляем..."; }

    const ok = await awardTickets(task.reward, "Задание: " + task.title);
    if (!ok) {
      alert("Не удалось начислить билеты. Проверь SQL для таблицы ticket_log / profiles.tickets.");
      if (btn) { btn.disabled = false; btn.textContent = "🎟 Получить"; }
      return;
    }

    markClaimed(taskId);

    if (task.type === "manual" && task.link) {
      setTimeout(function () {
        if (task.link.indexOf("http") === 0) window.open(task.link, "_blank");
        else window.location.href = task.link;
      }, 300);
    }

    renderTasks();
  };

  // ---------- Лента розыгрышей ----------
  const PAGE = 6;
  let activeOff = 0, finOff = 0, activeMore = true, finMore = true, loadAct = false, loadFin = false;

  function sentinel(which, loading, text) {
    const el = document.getElementById(which + "-sentinel");
    if (!el) return;
    el.innerHTML = loading ? '<span class="gw-spinner" style="display:inline-block;width:20px;height:20px;border:3px solid var(--border);border-top-color:var(--accent);border-radius:50%;animation:gw-spin .8s linear infinite;"></span> Загружаем ещё...' : (text || "");
  }

  async function entriesMap(ids) {
    const map = {};
    if (!ids.length) return map;
    const res = await sb.from("giveaway_entries").select("giveaway_id, user_nick").in("giveaway_id", ids);
    if (res.data) {
      res.data.forEach(function (e) {
        if (!map[e.giveaway_id]) map[e.giveaway_id] = { count: 0, mine: false };
        map[e.giveaway_id].count++;
        if (getNick() && e.user_nick === getNick()) map[e.giveaway_id].mine = true;
      });
    }
    return map;
  }

  function buildCard(g, finished, entry) {
    const card = document.createElement("div");
    card.className = "gw-card" + (finished && g.winner_nick ? " winner" : "");

    const ends = new Date(g.ends_at).getTime();
    const left = Math.max(0, ends - Date.now());

    let cta;
    if (finished) {
      cta = g.winner_nick
        ? '<div class="gw-card-winner">🏆 Победитель: ' + esc(g.winner_nick) + '</div>'
        : '<div class="gw-card-winner" style="background:var(--chip-bg);color:var(--text-sec);">Победитель не выбран</div>';
    } else if (entry && entry.mine) {
      cta = '<div class="gw-card-participating">✅ Ты участвуешь</div>';
    } else {
      cta = '<button class="gw-card-cta" onclick="window.enterGiveaway(\'' + g.id + '\')">🎟 Участвовать · 1 билет</button>';
    }

    const timerHtml = finished
      ? '<span>Завершён</span>'
      : '<span>⏳ <span class="gw-timer" data-ends="' + ends + '">' + formatLeft(left) + '</span></span>';

    card.innerHTML =
      '<div class="gw-card-img">' + (g.image_url ? '<img src="' + g.image_url + '" alt="">' : "🎁") + '</div>' +
      '<div class="gw-card-body">' +
        '<div style="font-size:1.2rem;font-weight:bold;">' + esc(g.title) + '</div>' +
        '<div style="color:var(--accent-dark);font-weight:bold;background:var(--nav-hover);padding:6px 12px;border-radius:8px;align-self:flex-start;">🎁 ' + esc(g.prize) + '</div>' +
        (g.description ? '<div style="font-size:.9rem;color:var(--text-sec);line-height:1.5;">' + esc(g.description) + '</div>' : '') +
        '<div style="display:flex;justify-content:space-between;font-size:.85rem;color:var(--text-sec);padding-top:6px;border-top:1px dashed var(--border);">' + timerHtml + '<span>👥 ' + (entry ? entry.count : 0) + '</span></div>' +
        cta +
      '</div>';
    return card;
  }

  async function loadActive(reset) {
    if (loadAct || (!reset && !activeMore)) return;
    const grid = document.getElementById("giveaways-active");
    if (!grid) return;

    if (reset) { activeOff = 0; activeMore = true; grid.innerHTML = ""; }

    loadAct = true;
    sentinel("active", true);

    const res = await sb.from("giveaways")
      .select("*")
      .eq("status", "active")
      .gt("ends_at", new Date().toISOString())
      .order("ends_at", { ascending: true })
      .range(activeOff, activeOff + PAGE - 1);

    loadAct = false;

    if (res.error) {
      console.error(res.error);
      sentinel("active", false, "");
      if (activeOff === 0) grid.innerHTML = '<div class="gw-empty" style="grid-column:1/-1;text-align:center;padding:30px;">⚠️ Ошибка: ' + esc(res.error.message) + '</div>';
      activeMore = false;
      return;
    }

    if (!res.data || !res.data.length) {
      activeMore = false;
      sentinel("active", false, "");
      if (activeOff === 0) grid.innerHTML = '<div class="gw-empty" style="grid-column:1/-1;text-align:center;padding:30px;color:var(--text-sec);">🎁 Пока нет активных розыгрышей.</div>';
      return;
    }

    const map = await entriesMap(res.data.map(function (g) { return g.id; }));
    res.data.forEach(function (g) { grid.appendChild(buildCard(g, false, map[g.id] || { count: 0, mine: false })); });

    activeOff += res.data.length;
    if (res.data.length < PAGE) activeMore = false;
    sentinel("active", false, activeMore ? "" : (activeOff > 0 ? "Это все активные розыгрыши" : ""));
  }

  async function loadFinished(reset) {
    if (loadFin || (!reset && !finMore)) return;
    const grid = document.getElementById("giveaways-finished");
    if (!grid) return;

    if (reset) { finOff = 0; finMore = true; grid.innerHTML = ""; }

    loadFin = true;
    sentinel("finished", true);

    const nowIso = new Date().toISOString();
    const res = await sb.from("giveaways")
      .select("*")
      .or("status.eq.finished,ends_at.lte." + nowIso)
      .order("ends_at", { ascending: false })
      .range(finOff, finOff + PAGE - 1);

    loadFin = false;

    if (res.error) {
      console.error(res.error);
      sentinel("finished", false, "");
      if (finOff === 0) grid.innerHTML = '<div class="gw-empty" style="grid-column:1/-1;text-align:center;padding:30px;">⚠️ Ошибка: ' + esc(res.error.message) + '</div>';
      finMore = false;
      return;
    }

    if (!res.data || !res.data.length) {
      finMore = false;
      sentinel("finished", false, "");
      if (finOff === 0) grid.innerHTML = '<div class="gw-empty" style="grid-column:1/-1;text-align:center;padding:30px;color:var(--text-sec);">🏆 Пока нет завершённых.</div>';
      return;
    }

    const map = await entriesMap(res.data.map(function (g) { return g.id; }));
    res.data.forEach(function (g) { grid.appendChild(buildCard(g, true, map[g.id] || { count: 0, mine: false })); });

    finOff += res.data.length;
    if (res.data.length < PAGE) finMore = false;
    sentinel("finished", false, finMore ? "" : (finOff > 0 ? "Это все завершённые розыгрыши" : ""));
  }

  window.enterGiveaway = async function (id) {
    if (!getCurrentUser()) {
      if (typeof window.openAuth === "function") window.openAuth();
      return;
    }
    const nick = getNick();
    const p = await sb.from("profiles").select("tickets").eq("user_id", getCurrentUser().id).single();
    const cur = (p.data && p.data.tickets) || 0;
    if (cur < 1) { alert("Не хватает билетов! Выполни задания дня."); return; }

    const g = await sb.from("giveaways").select("id,status,ends_at").eq("id", id).single();
    if (!g.data || g.data.status !== "active" || new Date(g.data.ends_at).getTime() <= Date.now()) {
      alert("Розыгрыш уже завершён.");
      return;
    }

    const ins = await sb.from("giveaway_entries").insert([{ giveaway_id: id, user_nick: nick, tickets: 1 }]);
    if (ins.error) { alert("Ты уже участвуешь!"); return; }

    await sb.from("profiles").update({ tickets: cur - 1 }).eq("user_id", getCurrentUser().id);
    await sb.from("ticket_log").insert([{ user_nick: nick, amount: -1, reason: "Вход в розыгрыш" }]);

    await loadTickets();
    loadActive(true);
  };

  setInterval(function () {
    document.querySelectorAll(".gw-timer[data-ends]").forEach(function (el) {
      const left = Math.max(0, parseInt(el.dataset.ends, 10) - Date.now());
      el.textContent = formatLeft(left);
      if (left <= 0) { loadActive(true); loadFinished(true); }
    });
  }, 1000);

  // =====================================================================
  //  АДМИНКА РОЗЫГРЫШЕЙ (авто-вставка вкладки)
  // =====================================================================
window.renderAdminGiveaways = async function () {
  const list = document.getElementById("admin-giveaways-list");
  if (!list) return;

  list.innerHTML = '<p style="color:var(--text-sec);">Загрузка...</p>';

  try {
    const res = await sb.from("giveaways").select("*").order("created_at", { ascending: false });
    if (res.error) {
      list.innerHTML = '<p style="color:#ef5350;">Ошибка загрузки: ' + esc(res.error.message) + '</p>';
      return;
    }
    if (!res.data || !res.data.length) {
      list.innerHTML = '<p style="color:var(--text-sec);">Розыгрышей пока нет. Создай первый выше.</p>';
      return;
    }

    let html = "";
    for (const g of res.data) {
      let count = 0;
      try {
        const ent = await sb.from("giveaway_entries").select("id").eq("giveaway_id", g.id);
        count = ent.data ? ent.data.length : 0;
      } catch (e) {}

      const isActive = g.status === "active" && new Date(g.ends_at).getTime() > Date.now();
      const ends = new Date(g.ends_at).toLocaleString("ru-RU");
      const winner = g.winner_nick ? ' · 🏆 ' + esc(g.winner_nick) : "";

      html += '<div style="background:var(--chip-bg);padding:14px;border-radius:12px;margin-bottom:10px;display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap;">' +
        '<div><b>' + esc(g.title) + '</b> · 🎁 ' + esc(g.prize) + '<br>' +
        '<small style="color:var(--text-sec);">' + (isActive ? '🔥 Активен' : '🏁 Завершён') + ' · до ' + ends + ' · 👥 ' + count + winner + '</small></div>' +
        '<div style="display:flex;gap:6px;">' +
          (isActive ? '<button class="btn" style="padding:6px 12px;font-size:.8rem;background:#4caf50;color:#fff;" onclick="window.pickWinner(\'' + g.id + '\')">Выбрать победителя</button>' : '') +
          '<button class="btn" style="padding:6px 12px;font-size:.8rem;background:#ef5350;" onclick="window.deleteGiveaway(\'' + g.id + '\')">✕</button>' +
        '</div></div>';
    }
    list.innerHTML = html;
  } catch (e) {
    list.innerHTML = '<p style="color:#ef5350;">Ошибка: ' + esc(e.message || e) + '</p>';
  }
};

  window.createGiveaway = async function () {
    const titleEl = document.getElementById("gv-title");
    const prizeEl = document.getElementById("gv-prize");
    const descEl  = document.getElementById("gv-desc");
    const imgEl   = document.getElementById("gv-img");
    const endsEl  = document.getElementById("gv-ends");

    const title = titleEl.value.trim();
    const prize = prizeEl.value.trim();
    const ends  = endsEl.value;

    if (!title || !prize || !ends) { alert("Заполни название, приз и дату окончания."); return; }

    const res = await sb.from("giveaways").insert([{
      title: title,
      prize: prize,
      description: descEl.value.trim(),
      image_url: imgEl.value.trim(),
      ends_at: new Date(ends).toISOString(),
      status: "active"
    }]);

    if (res.error) { alert("Ошибка: " + res.error.message); return; }

    titleEl.value = ""; prizeEl.value = ""; descEl.value = ""; imgEl.value = ""; endsEl.value = "";
    if (typeof window.logAction === "function") window.logAction("giveaway_created", "Создан розыгрыш: " + title);
    window.renderAdminGiveaways();
    alert("Розыгрыш создан!");
  };

  window.pickWinner = async function (id) {
    if (!confirm("Выбрать случайного победителя?")) return;

    const ent = await sb.from("giveaway_entries").select("user_nick").eq("giveaway_id", id);
    if (!ent.data || !ent.data.length) { alert("Нет участников."); return; }

    const winner = ent.data[Math.floor(Math.random() * ent.data.length)].user_nick;

    const res = await sb.from("giveaways").update({
      status: "finished",
      winner_nick: winner,
      winner_picked_at: new Date().toISOString()
    }).eq("id", id);

    if (res.error) { alert("Ошибка: " + res.error.message); return; }
    if (typeof window.logAction === "function") window.logAction("giveaway_winner", "Победитель " + winner);
    alert("🏆 Победитель: " + winner);
    window.renderAdminGiveaways();
  };

  window.deleteGiveaway = async function (id) {
    if (!confirm("Удалить розыгрыш и все участия?")) return;
    await sb.from("giveaways").delete().eq("id", id);
    window.renderAdminGiveaways();
  };

  function injectAdminTab() {
    const tabs = document.getElementById("admin-tabs");
    if (!tabs) return; // мы не на странице админки

    if (!tabs.querySelector('[data-tab="giveaways"]')) {
      const btn = document.createElement("button");
      btn.className = "admin-tab";
      btn.setAttribute("data-tab", "giveaways");
      btn.textContent = "🎁 Розыгрыши";
      btn.onclick = function () { window.showAdminTab("giveaways", this); };
      tabs.appendChild(btn);
    }

    const container = tabs.parentElement;
    if (container && !document.getElementById("admin-tab-giveaways")) {
      const panel = document.createElement("div");
      panel.id = "admin-tab-giveaways";
      panel.className = "admin-panel";
      panel.style.display = "none";
      panel.innerHTML =
        '<h3>🎁 Розыгрыши</h3>' +
        '<p class="speed-note">Создавай розыгрыши и выбирай победителя.</p>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:18px;">' +
          '<input type="text" id="gv-title" placeholder="Название" style="min-width:200px;margin:0;">' +
          '<input type="text" id="gv-prize" placeholder="Приз" style="min-width:180px;margin:0;">' +
          '<input type="text" id="gv-desc" placeholder="Описание" style="min-width:200px;margin:0;">' +
          '<input type="text" id="gv-img" placeholder="URL картинки" style="min-width:200px;margin:0;">' +
          '<input type="datetime-local" id="gv-ends" style="margin:0;">' +
          '<button class="btn" onclick="window.createGiveaway()">Создать</button>' +
        '</div>' +
        '<div id="admin-giveaways-list"><p style="color:var(--text-sec);">Загрузка...</p></div>';
      container.appendChild(panel);
    }

    if (typeof window.showAdminTab === "function" && !window._gwShowTabPatched) {
      const orig = window.showAdminTab;
      window.showAdminTab = function (tab, btnEl) {
        if (tab === "giveaways") {
          document.querySelectorAll(".admin-panel").forEach(function (p) {
            if (p.id !== "admin-tab-giveaways") p.style.display = "none";
          });
          const gw = document.getElementById("admin-tab-giveaways");
          if (gw) gw.style.display = "block";
          document.querySelectorAll("#admin-tabs .admin-tab").forEach(function (b) { b.classList.remove("active"); });
          if (btnEl) btnEl.classList.add("active");
          else {
            const b = document.querySelector('#admin-tabs [data-tab="giveaways"]');
            if (b) b.classList.add("active");
          }
          window.renderAdminGiveaways();
          return;
        }
        const gw = document.getElementById("admin-tab-giveaways");
        if (gw) gw.style.display = "none";
        return orig ? orig.call(this, tab, btnEl) : undefined;
      };
      window._gwShowTabPatched = true;
    }

    window.renderAdminGiveaways();
  }

  // ---------- Запуск на странице розыгрышей ----------
  async function initGWPage() {
    if (!document.getElementById("giveaways-active")) return;

    if (!getCurrentUser()) {
      try {
        const s = await sb.auth.getSession();
        if (s.data && s.data.session) CURRENT_USER = s.data.session.user;
      } catch (e) {}
    }

    await loadTickets();
    await renderTasks();
    await loadActive(true);
    await loadFinished(true);

    sb.channel("gw-live-v2")
      .on("postgres_changes", { event: "*", schema: "public", table: "giveaways" }, function () { loadActive(true); loadFinished(true); })
      .on("postgres_changes", { event: "*", schema: "public", table: "giveaway_entries" }, function () { loadActive(true); })
      .subscribe();

    sb.auth.onAuthStateChange(async function (ev, session) {
      CURRENT_USER = session ? session.user : null;
      await loadTickets();
      await renderTasks();
    });

    const aS = document.getElementById("active-sentinel");
    const fS = document.getElementById("finished-sentinel");
    if (aS && "IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting && activeMore && !loadAct) loadActive(false); });
      }, { rootMargin: "200px" }).observe(aS);
    }
    if (fS && "IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting && finMore && !loadFin) loadFinished(false); });
      }, { rootMargin: "200px" }).observe(fS);
    }
  }

  function start() {
    injectNavLink();
    injectAdminTab();
    initGWPage();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();