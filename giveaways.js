// =====================================================================
//  giveaways.js — Розыгрыши в стиле Ozon Морковск
//  4 задания в день, лента активных и завершённых с бесконечной загрузкой
// =====================================================================

const GW_PAGE_SIZE = 6;

let activeOffset = 0, finishedOffset = 0;
let activeHasMore = true, finishedHasMore = true;
let loadingActive = false, loadingFinished = false;
let activeIO = null, finishedIO = null;

// ---------- Пул заданий ----------
const TASK_POOL = [
  { id: "order",   icon: "🛒", title: "Оформи заказ",       desc: "Любая модель из каталога",       reward: 2, type: "auto",   flag: "order",  link: "index.html#catalog", btn: "В каталог" },
  { id: "review",  icon: "⭐", title: "Оставь отзыв",        desc: "На любую модель",                 reward: 1, type: "auto",   flag: "review", link: "index.html#reviews", btn: "К отзывам" },
  { id: "chat",    icon: "💬", title: "Напиши в чат",        desc: "Любое сообщение в общем чате",    reward: 1, type: "auto",   flag: "chat",   link: "chat.html",          btn: "В чат" },
  { id: "faq",     icon: "❓", title: "Прочитай FAQ",        desc: "Ответы на частые вопросы",        reward: 1, type: "manual", link: "index.html#faq",     btn: "Получить билет" },
  { id: "about",   icon: "👥", title: "Познакомься с командой", desc: "Кто мы и как работаем",        reward: 1, type: "manual", link: "about.html",         btn: "Получить билет" },
  { id: "max",     icon: "💌", title: "Вступи в MAX",        desc: "Наша группа в мессенджере",       reward: 2, type: "manual", link: "https://max.ru/join/Wza9NxAlynErloEqHFd30Bj4kgLXc-_XqNQD0vYl_Rk", btn: "Открыть MAX" },
  { id: "catalog", icon: "🎨", title: "Посмотри каталог",    desc: "Открой любую модель",             reward: 1, type: "manual", link: "index.html#catalog", btn: "Получить билет" },
  { id: "rules",   icon: "📜", title: "Прочитай правила",    desc: "Условия и политика",              reward: 1, type: "manual", link: "privacy.html",       btn: "Открыть" },
];

// ---------- Утилиты ----------
function gwDate() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

function gwShuffle(arr, seed) {
  const out = arr.slice();
  let s = seed;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function getDailyTasks() {
  const userId = CURRENT_USER ? CURRENT_USER.id : "guest";
  const seed = hashStr(userId + "|" + gwDate());
  return gwShuffle(TASK_POOL, seed).slice(0, 4);
}

function taskClaimedKey(taskId) {
  const userId = CURRENT_USER ? CURRENT_USER.id : "guest";
  return "gw_task_" + userId + "_" + gwDate() + "_" + taskId;
}

function isTaskClaimed(taskId) {
  return localStorage.getItem(taskClaimedKey(taskId)) === "1";
}

function markTaskClaimed(taskId) {
  localStorage.setItem(taskClaimedKey(taskId), "1");
}

// Флаги действий (ставятся в script.js при заказе/отзыве/чате)
function hasDailyFlag(flag) {
  if (!CURRENT_USER) return false;
  return localStorage.getItem(flag + "_" + CURRENT_USER.id + "_" + gwDate()) === "1";
}

// ---------- Билеты ----------
async function loadMyTickets() {
  const el = document.getElementById("my-tickets");
  const hint = document.getElementById("tickets-auth-hint");
  if (!el) return;

  if (!CURRENT_USER) {
    el.textContent = "0";
    if (hint) hint.style.display = "block";
    return;
  }
  if (hint) hint.style.display = "none";

  const res = await sb.from("profiles").select("tickets").eq("user_id", CURRENT_USER.id).single();
  el.textContent = String((res.data && res.data.tickets) || 0);
}

async function awardTickets(amount, reason) {
  if (!CURRENT_USER || !amount) return false;
  const nick = CURRENT_USER.user_metadata.nick;

  const logRes = await sb.from("ticket_log").insert([{ user_nick: nick, amount, reason }]);
  if (logRes.error) { console.error(logRes.error); return false; }

  const p = await sb.from("profiles").select("tickets").eq("user_id", CURRENT_USER.id).single();
  const cur = (p.data && p.data.tickets) || 0;

  const upd = await sb.from("profiles").update({ tickets: cur + amount }).eq("user_id", CURRENT_USER.id);
  if (upd.error) { console.error(upd.error); return false; }

  await loadMyTickets();
  return true;
}

// =====================================================================
//  ЗАДАНИЯ ДНЯ
// =====================================================================
async function renderTasks() {
  const grid = document.getElementById("tasks-grid");
  const prog = document.getElementById("tasks-progress");
  if (!grid) return;

  if (!CURRENT_USER) {
    grid.innerHTML = '<div class="gw-empty"><span class="gw-empty-emoji">🔒</span>Войди в аккаунт, чтобы получать билеты за задания.</div>';
    if (prog) prog.textContent = "";
    return;
  }

  const tasks = getDailyTasks();
  const claimedCount = tasks.filter(t => isTaskClaimed(t.id)).length;
  if (prog) prog.textContent = "Выполнено " + claimedCount + " из " + tasks.length;

  grid.innerHTML = "";

  tasks.forEach(task => {
    const card = document.createElement("div");
    card.className = "gw-task";
    const claimed = isTaskClaimed(task.id);
    const autoDone = task.type === "auto" && hasDailyFlag(task.flag);

    let btn;
    if (claimed) {
      card.classList.add("done");
      btn = '<button disabled>✅ Получено</button>';
    } else if (task.type === "auto" && !autoDone) {
      btn = '<button onclick="window.location.href=\'' + task.link + '\'">' + task.btn + ' →</button>';
    } else {
      btn = '<button onclick="claimTask(\'' + task.id + '\')">🎟 Получить ' + task.reward + ' билет' + (task.reward > 1 ? "а" : "") + '</button>';
    }

    card.innerHTML =
      '<div class="gw-task-icon">' + task.icon + '</div>' +
      '<div class="gw-task-title">' + task.title + '</div>' +
      '<div class="gw-task-desc">' + task.desc + '</div>' +
      '<div class="gw-task-reward">🎟 +' + task.reward + '</div>' +
      btn;

    grid.appendChild(card);
  });
}

window.claimTask = async function(taskId) {
  if (!CURRENT_USER) { openAuth(); return; }

  const tasks = getDailyTasks();
  const task = tasks.find(t => t.id === taskId);
  if (!task) return;
  if (isTaskClaimed(taskId)) return;

  if (task.type === "auto" && !hasDailyFlag(task.flag)) {
    alert("Сначала выполни задание: " + task.title);
    return;
  }

  const btn = document.querySelector('.gw-task button[onclick*="' + taskId + '"]');
  if (btn) { btn.disabled = true; btn.textContent = "Начисляем..."; }

  const ok = await awardTickets(task.reward, "Задание: " + task.title);
  if (!ok) {
    alert("Не удалось начислить билеты. Попробуй ещё раз.");
    if (btn) { btn.disabled = false; btn.textContent = "🎟 Получить " + task.reward + " билетов"; }
    return;
  }

  markTaskClaimed(taskId);

  // Если у manual-задания есть ссылка — открываем после получения
  if (task.type === "manual" && task.link) {
    setTimeout(() => {
      if (task.link.startsWith("http")) window.open(task.link, "_blank");
      else window.location.href = task.link;
    }, 300);
  }

  renderTasks();
};

// =====================================================================
//  ЛЕНТА РОЗЫГРЫШЕЙ (infinite scroll)
// =====================================================================
function showSentinel(which, loading, text) {
  const el = document.getElementById(which + "-sentinel");
  if (!el) return;
  if (loading) {
    el.innerHTML = '<span class="gw-spinner"></span> Загружаем ещё...';
  } else {
    el.innerHTML = text || "";
  }
}

async function loadEntriesBatch(ids) {
  if (!ids.length) return {};
  const res = await sb.from("giveaway_entries").select("giveaway_id, user_nick").in("giveaway_id", ids);
  const map = {};
  if (res.data) {
    res.data.forEach(e => {
      if (!map[e.giveaway_id]) map[e.giveaway_id] = { count: 0, mine: false };
      map[e.giveaway_id].count++;
      if (CURRENT_USER && e.user_nick === CURRENT_USER.user_metadata.nick) {
        map[e.giveaway_id].mine = true;
      }
    });
  }
  return map;
}

function buildGiveawayCard(g, finished, entry) {
  const card = document.createElement("div");
  card.className = "gw-card" + (finished && g.winner_nick ? " winner" : "");

  const ends = new Date(g.ends_at).getTime();
  const left = Math.max(0, ends - Date.now());

  let cta;
  if (finished) {
    cta = g.winner_nick
      ? '<div class="gw-card-winner">🏆 Победитель: ' + escapeHTML(g.winner_nick) + '</div>'
      : '<div class="gw-card-winner" style="background:var(--chip-bg);color:var(--text-sec);">Победитель не выбран</div>';
  } else if (entry && entry.mine) {
    cta = '<div class="gw-card-participating">✅ Ты участвуешь</div>';
  } else {
    cta = '<button class="gw-card-cta" onclick="enterGiveaway(\'' + g.id + '\')">🎟 Участвовать · 1 билет</button>';
  }

  const timerHtml = finished
    ? '<span>Завершён</span>'
    : '<span>⏳ <span class="gw-timer" data-ends="' + ends + '">' + formatLeft(left) + '</span></span>';

  card.innerHTML =
    '<div class="gw-card-img">' +
      (g.image_url ? '<img src="' + g.image_url + '" alt="">' : "🎁") +
    '</div>' +
    '<div class="gw-card-body">' +
      '<div class="gw-card-title">' + escapeHTML(g.title) + '</div>' +
      '<div class="gw-card-prize">🎁 ' + escapeHTML(g.prize) + '</div>' +
      (g.description ? '<div class="gw-card-desc">' + escapeHTML(g.description) + '</div>' : '') +
      '<div class="gw-card-meta">' +
        timerHtml +
        '<span>👥 ' + (entry ? entry.count : 0) + '</span>' +
      '</div>' +
      cta +
    '</div>';

  return card;
}

function formatLeft(ms) {
  const total = Math.floor(ms / 1000);
  const d = Math.floor(total / 86400);
  const h = Math.floor((total % 86400) / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (d > 0) return d + " д " + h + " ч";
  if (h > 0) return h + " ч " + m + " мин";
  if (m > 0) return m + " мин " + s + " с";
  return s + " с";
}

async function loadActiveGiveaways(reset) {
  if (loadingActive) return;
  if (!reset && !activeHasMore) return;

  const grid = document.getElementById("giveaways-active");
  if (!grid) return;

  if (reset) {
    activeOffset = 0;
    activeHasMore = true;
    grid.innerHTML = "";
  }

  loadingActive = true;
  showSentinel("active", true);

  const { data, error } = await sb.from("giveaways")
    .select("*")
    .eq("status", "active")
    .gt("ends_at", new Date().toISOString())
    .order("ends_at", { ascending: true })
    .range(activeOffset, activeOffset + GW_PAGE_SIZE - 1);

  loadingActive = false;

  if (error) {
    console.error(error);
    showSentinel("active", false, "");
    if (activeOffset === 0) {
      grid.innerHTML = '<div class="gw-empty"><span class="gw-empty-emoji">⚠️</span>Не удалось загрузить розыгрыши.<br><small style="opacity:.7;">Проверь, что SQL для таблиц giveaways / giveaway_entries применён в Supabase.</small></div>';
    }
    activeHasMore = false;
    return;
  }

  if (!data || data.length === 0) {
    activeHasMore = false;
    showSentinel("active", false, "");
    if (activeOffset === 0) {
      grid.innerHTML = '<div class="gw-empty"><span class="gw-empty-emoji">🎁</span>Пока нет активных розыгрышей.<br>Заходи позже — скоро что-то будет!</div>';
    }
    return;
  }

  const entriesMap = await loadEntriesBatch(data.map(g => g.id));
  data.forEach(g => grid.appendChild(buildGiveawayCard(g, false, entriesMap[g.id] || { count: 0, mine: false })));

  activeOffset += data.length;
  if (data.length < GW_PAGE_SIZE) activeHasMore = false;

  showSentinel("active", false, activeHasMore ? "" : (activeOffset > 0 ? "Это все активные розыгрыши" : ""));
}

async function loadFinishedGiveaways(reset) {
  if (loadingFinished) return;
  if (!reset && !finishedHasMore) return;

  const grid = document.getElementById("giveaways-finished");
  if (!grid) return;

  if (reset) {
    finishedOffset = 0;
    finishedHasMore = true;
    grid.innerHTML = "";
  }

  loadingFinished = true;
  showSentinel("finished", true);

  const nowIso = new Date().toISOString();
  const { data, error } = await sb.from("giveaways")
    .select("*")
    .or("status.eq.finished,ends_at.lte." + nowIso)
    .order("ends_at", { ascending: false })
    .range(finishedOffset, finishedOffset + GW_PAGE_SIZE - 1);

  loadingFinished = false;

  if (error) {
    console.error(error);
    showSentinel("finished", false, "");
    if (finishedOffset === 0) {
      grid.innerHTML = '<div class="gw-empty"><span class="gw-empty-emoji">⚠️</span>Не удалось загрузить завершённые розыгрыши.</div>';
    }
    finishedHasMore = false;
    return;
  }

  if (!data || data.length === 0) {
    finishedHasMore = false;
    showSentinel("finished", false, "");
    if (finishedOffset === 0) {
      grid.innerHTML = '<div class="gw-empty"><span class="gw-empty-emoji">🏆</span>Пока нет завершённых розыгрышей.</div>';
    }
    return;
  }

  const entriesMap = await loadEntriesBatch(data.map(g => g.id));
  data.forEach(g => grid.appendChild(buildGiveawayCard(g, true, entriesMap[g.id] || { count: 0, mine: false })));

  finishedOffset += data.length;
  if (data.length < GW_PAGE_SIZE) finishedHasMore = false;

  showSentinel("finished", false, finishedHasMore ? "" : (finishedOffset > 0 ? "Это все завершённые розыгрыши" : ""));
}

// ---------- Участие в розыгрыше ----------
window.enterGiveaway = async function(id) {
  if (!CURRENT_USER) { openAuth(); return; }

  const nick = CURRENT_USER.user_metadata.nick;

  const p = await sb.from("profiles").select("tickets").eq("user_id", CURRENT_USER.id).single();
  const cur = (p.data && p.data.tickets) || 0;

  if (cur < 1) {
    alert("Не хватает билетов! Выполни задания дня — и получи билеты.");
    return;
  }

  // Проверка существования розыгрыша
  const g = await sb.from("giveaways").select("id, status, ends_at").eq("id", id).single();
  if (!g.data) { alert("Розыгрыш не найден."); return; }
  if (g.data.status !== "active" || new Date(g.data.ends_at).getTime() <= Date.now()) {
    alert("Розыгрыш уже завершён.");
    return;
  }

  const ins = await sb.from("giveaway_entries").insert([{
    giveaway_id: id,
    user_nick: nick,
    tickets: 1
  }]);

  if (ins.error) {
    alert("Ты уже участвуешь в этом розыгрыше!");
    return;
  }

  await sb.from("profiles").update({ tickets: cur - 1 }).eq("user_id", CURRENT_USER.id);
  await sb.from("ticket_log").insert([{ user_nick: nick, amount: -1, reason: "Вход в розыгрыш" }]);

  await loadMyTickets();
  loadActiveGiveaways(true);
};

// ---------- Тиканье таймеров ----------
function tickTimers() {
  document.querySelectorAll(".gw-timer[data-ends]").forEach(el => {
    const ends = parseInt(el.dataset.ends);
    const left = Math.max(0, ends - Date.now());
    el.textContent = formatLeft(left);
    if (left <= 0) {
      // Автообновление когда истёк
      setTimeout(() => {
        loadActiveGiveaways(true);
        loadFinishedGiveaways(true);
      }, 1500);
    }
  });
}

// ---------- Наблюдатели ----------
function setupInfiniteScroll() {
  if (!("IntersectionObserver" in window)) return;

  const activeSentinel = document.getElementById("active-sentinel");
  const finishedSentinel = document.getElementById("finished-sentinel");

  if (activeSentinel) {
    activeIO = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting && activeHasMore && !loadingActive) loadActiveGiveaways(false);
      });
    }, { rootMargin: "200px" });
    activeIO.observe(activeSentinel);
  }

  if (finishedSentinel) {
    finishedIO = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting && finishedHasMore && !loadingFinished) loadFinishedGiveaways(false);
      });
    }, { rootMargin: "200px" });
    finishedIO.observe(finishedSentinel);
  }
}

// ---------- Инициализация ----------
async function initGiveawaysPage() {
  if (!document.getElementById("giveaways-active")) return;

  await loadMyTickets();
  await renderTasks();
  await loadActiveGiveaways(true);
  await loadFinishedGiveaways(true);

  setupInfiniteScroll();

  // Тикеры
  setInterval(tickTimers, 1000);

  // Realtime: новые/изменённые розыгрыши и участия
  sb.channel("giveaways-live")
    .on("postgres_changes", { event: "*", schema: "public", table: "giveaways" }, () => {
      loadActiveGiveaways(true);
      loadFinishedGiveaways(true);
    })
    .on("postgres_changes", { event: "*", schema: "public", table: "giveaway_entries" }, () => {
      loadActiveGiveaways(true);
    })
    .subscribe();

  // При смене авторизации — перерисовать задания и билеты
  sb.auth.onAuthStateChange(async (event, session) => {
    CURRENT_USER = session ? session.user : null;
    if (typeof updateAuthUI === "function") updateAuthUI();
    await loadMyTickets();
    await renderTasks();
  });
}
// =====================================================================
//  АДМИНКА РОЗЫГРЫШЕЙ
// =====================================================================
async function renderAdminGiveaways() {
  const list = document.getElementById("admin-giveaways-list");
  if (!list) return;

  list.innerHTML = '<p style="color:var(--text-sec);">Загрузка...</p>';

  const res = await sb.from("giveaways").select("*").order("created_at", { ascending: false });

  if (res.error) {
    console.error(res.error);
    list.innerHTML = '<p style="color:#ef5350;">Ошибка загрузки: ' + escapeHTML(res.error.message) +
      '<br><small style="color:var(--text-sec);">Проверь, что таблица giveaways создана в Supabase (SQL из сообщения выше).</small></p>';
    return;
  }

  if (!res.data || res.data.length === 0) {
    list.innerHTML = '<p style="color:var(--text-sec);">Розыгрышей пока нет. Создай первый выше.</p>';
    return;
  }

  const results = await Promise.all(res.data.map(async g => {
    const ent = await sb.from("giveaway_entries").select("id").eq("giveaway_id", g.id);
    return { g, count: ent.data ? ent.data.length : 0 };
  }));

  list.innerHTML = results.map(({ g, count }) => {
    const isActive = g.status === "active" && new Date(g.ends_at).getTime() > Date.now();
    const statusText = isActive ? "🔥 Активен" : "🏁 Завершён";
    const ends = new Date(g.ends_at).toLocaleString("ru-RU");
    const winner = g.winner_nick ? ' · 🏆 ' + escapeHTML(g.winner_nick) : "";

    return '<div style="background:var(--chip-bg);padding:14px;border-radius:12px;margin-bottom:10px;display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap;">' +
      '<div>' +
        '<b>' + escapeHTML(g.title) + '</b> · 🎁 ' + escapeHTML(g.prize) + '<br>' +
        '<small style="color:var(--text-sec);">' + statusText + ' · до ' + ends + ' · 👥 ' + count + winner + '</small>' +
      '</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
        (isActive ? '<button class="btn" style="padding:6px 12px;font-size:.8rem;background:#4caf50;color:#fff;" onclick="pickWinner(\'' + g.id + '\')">Выбрать победителя</button>' : '') +
        '<button class="btn" style="padding:6px 12px;font-size:.8rem;background:#ef5350;" onclick="deleteGiveaway(\'' + g.id + '\')">✕</button>' +
      '</div>' +
    '</div>';
  }).join("");
}

window.createGiveaway = async function() {
  const titleEl = document.getElementById("gv-title");
  const prizeEl = document.getElementById("gv-prize");
  const descEl  = document.getElementById("gv-desc");
  const imgEl   = document.getElementById("gv-img");
  const endsEl  = document.getElementById("gv-ends");

  const title = titleEl.value.trim();
  const prize = prizeEl.value.trim();
  const desc  = descEl.value.trim();
  const img   = imgEl.value.trim();
  const ends  = endsEl.value;

  if (!title || !prize || !ends) {
    alert("Заполни название, приз и дату окончания.");
    return;
  }

  const res = await sb.from("giveaways").insert([{
    title: title,
    prize: prize,
    description: desc,
    image_url: img,
    ends_at: new Date(ends).toISOString(),
    status: "active"
  }]);

  if (res.error) {
    alert("Ошибка: " + res.error.message);
    return;
  }

  titleEl.value = "";
  prizeEl.value = "";
  descEl.value = "";
  imgEl.value = "";
  endsEl.value = "";

  if (typeof logAction === "function") logAction("giveaway_created", "Создан розыгрыш: " + title);
  renderAdminGiveaways();
  alert("Розыгрыш создан!");
};

window.pickWinner = async function(id) {
  if (!confirm("Выбрать случайного победителя? Розыгрыш будет завершён.")) return;

  const ent = await sb.from("giveaway_entries").select("user_nick").eq("giveaway_id", id);
  if (!ent.data || ent.data.length === 0) {
    alert("Нет участников — победителя выбрать нельзя.");
    return;
  }

  const winner = ent.data[Math.floor(Math.random() * ent.data.length)].user_nick;

  const res = await sb.from("giveaways").update({
    status: "finished",
    winner_nick: winner,
    winner_picked_at: new Date().toISOString()
  }).eq("id", id);

  if (res.error) {
    alert("Ошибка: " + res.error.message);
    return;
  }

  if (typeof logAction === "function") logAction("giveaway_winner", "Победитель " + winner + " в розыгрыше " + id.slice(0, 6));
  alert("🏆 Победитель: " + winner);
  renderAdminGiveaways();
};

window.deleteGiveaway = async function(id) {
  if (!confirm("Удалить розыгрыш и все его участия?")) return;
  await sb.from("giveaways").delete().eq("id", id);
  renderAdminGiveaways();
};
document.addEventListener("DOMContentLoaded", initGiveawaysPage);