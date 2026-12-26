// =====================================================================
//  giveaways.js — Розыгрыши в стиле «Морковск» (Ozon)
// =====================================================================
(function () {
  if (typeof sb === "undefined") return;

  // ---------- Утилиты ----------
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const hash = (s) => { let h=0; s=String(s||""); for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))|0; return Math.abs(h); };
  const fmt = (n) => Number(n || 0).toLocaleString("ru-RU");
  const today = () => { const d = new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); };
  const startOfDayISO = () => { const d = new Date(); d.setHours(0,0,0,0); return d.toISOString(); };
  const formatLeft = (ms) => {
    const t = Math.floor(ms/1000); const d=Math.floor(t/86400); const h=Math.floor((t%86400)/3600); const m=Math.floor((t%3600)/60);
    if (d>0) return d+" д "+h+" ч"; if (h>0) return h+" ч "+m+" мин"; return m+" мин";
  };

  // ---------- Пул заданий (адаптирован под сайт) ----------
  const TASK_POOL = [
    { id:"order",   icon:"🛒", title:"Оформи заказ",           desc:"Любая модель из каталога",       reward:2, type:"auto",   flag:"order",  link:"index.html#catalog", btn:"В каталог" },
    { id:"review",  icon:"⭐", title:"Оставь отзыв",           desc:"На любую модель",                 reward:1, type:"auto",   flag:"review", link:"index.html#reviews", btn:"К отзывам" },
    { id:"chat",    icon:"💬", title:"Напиши в чат",           desc:"Любое сообщение в общем чате",    reward:1, type:"auto",   flag:"chat",   link:"chat.html",          btn:"В чат" },
    { id:"faq",     icon:"❓", title:"Прочитай FAQ",           desc:"Ответы на частые вопросы",        reward:1, type:"manual", link:"index.html#faq",     btn:"Получить билет" },
    { id:"about",   icon:"👥", title:"Познакомься с командой", desc:"Кто мы и как работаем",           reward:1, type:"manual", link:"about.html",         btn:"Получить билет" },
    { id:"max",     icon:"💌", title:"Вступи в MAX",           desc:"Наша группа в мессенджере",       reward:2, type:"manual", link:"https://max.ru/join/Wza9NxAlynErloEqHFd30Bj4kgLXc-_XqNQD0vYl_Rk", btn:"Открыть MAX" },
    { id:"catalog", icon:"🎨", title:"Посмотри каталог",       desc:"Открой любую модель",             reward:1, type:"manual", link:"index.html#catalog", btn:"Получить билет" },
    { id:"rules",   icon:"📜", title:"Прочитай правила",       desc:"Условия и политика",              reward:1, type:"manual", link:"privacy.html",       btn:"Открыть" },
  ];

  function getDailyTasks() {
    const uid = (typeof CURRENT_USER !== "undefined" && CURRENT_USER) ? CURRENT_USER.id : "guest";
    const seed = hash(uid + "|" + today());
    const out = TASK_POOL.slice(); let s = seed;
    for (let i = out.length-1; i>0; i--) { s=(s*9301+49297)%233280; const j=Math.floor((s/233280)*(i+1)); [out[i],out[j]]=[out[j],out[i]]; }
    return out.slice(0,4);
  }

  const claimedKey = (taskId) => { const uid=(typeof CURRENT_USER!=="undefined"&&CURRENT_USER)?CURRENT_USER.id:"guest"; return "gw_task_"+uid+"_"+today()+"_"+taskId; };
  const isClaimed = (taskId) => localStorage.getItem(claimedKey(taskId)) === "1";
  const markClaimed = (taskId) => localStorage.setItem(claimedKey(taskId), "1");

  // ---------- Билеты ----------
  async function loadTickets() {
    const el = document.getElementById("my-tickets");
    const hint = document.getElementById("tickets-auth-hint");
    if (!el) return;
    if (typeof CURRENT_USER === "undefined" || !CURRENT_USER) { el.textContent="0"; if (hint) hint.style.display="block"; return; }
    if (hint) hint.style.display="none";
    const res = await sb.from("profiles").select("tickets").eq("user_id", CURRENT_USER.id).single();
    el.textContent = String((res.data && res.data.tickets) || 0);
  }

  async function awardTickets(amount, reason) {
    if (typeof CURRENT_USER === "undefined" || !CURRENT_USER || !amount) return false;
    const nick = CURRENT_USER.user_metadata?.nick;
    const log = await sb.from("ticket_log").insert([{ user_nick: nick, amount, reason }]);
    if (log.error) { console.error(log.error); return false; }
    const p = await sb.from("profiles").select("tickets").eq("user_id", CURRENT_USER.id).single();
    const cur = (p.data && p.data.tickets) || 0;
    const upd = await sb.from("profiles").update({ tickets: cur + amount }).eq("user_id", CURRENT_USER.id);
    if (upd.error) { console.error(upd.error); return false; }
    await loadTickets();
    return true;
  }

  // ---------- Проверка автозаданий ----------
  async function isAutoDone(task) {
    if (typeof CURRENT_USER === "undefined" || !CURRENT_USER) return false;
    const nick = CURRENT_USER.user_metadata?.nick;
    const start = startOfDayISO();
    try {
      if (task.flag === "order") { const r = await sb.from("orders").select("id").eq("userNick", nick).gte("created_at", start).limit(1); return !!(r.data && r.data.length); }
      if (task.flag === "review") { const r = await sb.from("reviews").select("id").eq("nick", nick).gte("created_at", start).limit(1); return !!(r.data && r.data.length); }
      if (task.flag === "chat") { const r = await sb.from("chat_messages").select("id").eq("nick", nick).gte("created_at", start).limit(1); return !!(r.data && r.data.length); }
    } catch (e) { console.error(e); }
    return false;
  }

  // ---------- Рендер заданий ----------
  async function renderTasks() {
    const grid = document.getElementById("tasks-grid");
    const prog = document.getElementById("tasks-progress");
    if (!grid) return;
    if (typeof CURRENT_USER === "undefined" || !CURRENT_USER) {
      grid.innerHTML = '<div class="gw-empty">🔒 Войди в аккаунт, чтобы получать билеты за задания.</div>';
      if (prog) prog.textContent = "";
      return;
    }
    const tasks = getDailyTasks();
    const doneMap = {};
    for (const t of tasks) if (t.type === "auto") doneMap[t.id] = await isAutoDone(t);
    const claimedCount = tasks.filter(t => isClaimed(t.id)).length;
    if (prog) prog.textContent = "Получено " + claimedCount + " из " + tasks.length;
    grid.innerHTML = "";
    tasks.forEach(task => {
      const card = document.createElement("div");
      card.className = "gw-task";
      const claimed = isClaimed(task.id);
      const autoDone = task.type === "auto" ? !!doneMap[task.id] : true;
      let btn;
      if (claimed) { card.classList.add("done"); btn = '<button disabled>✅ Получено</button>'; }
      else if (task.type === "auto" && !autoDone) btn = '<button onclick="window.location.href=\''+task.link+'\'">'+task.btn+' →</button>';
      else btn = '<button onclick="window.claimTask(\''+task.id+'\')">🎟 Получить '+task.reward+' билет'+(task.reward>1?"а":"")+'</button>';
      card.innerHTML =
        '<div style="font-size:2.4rem;">'+task.icon+'</div>' +
        '<div style="font-size:1.15rem;font-weight:bold;">'+task.title+'</div>' +
        '<div style="font-size:.9rem;color:var(--text-sec);flex:1;">'+task.desc+'</div>' +
        '<div style="align-self:flex-start;background:var(--nav-hover);border:1px solid var(--accent);color:var(--accent-dark);font-weight:bold;font-size:.85rem;padding:4px 10px;border-radius:20px;">🎟 +'+task.reward+'</div>' +
        btn;
      grid.appendChild(card);
    });
  }

  window.claimTask = async function(taskId) {
    if (typeof CURRENT_USER === "undefined" || !CURRENT_USER) { if (typeof openAuth==="function") openAuth(); return; }
    const task = getDailyTasks().find(t => t.id === taskId);
    if (!task || isClaimed(taskId)) return;
    if (task.type === "auto" && !(await isAutoDone(task))) { alert("Сначала выполни задание: " + task.title); return; }
    const btn = document.querySelector('.gw-task button[onclick*="'+taskId+'"]');
    if (btn) { btn.disabled=true; btn.textContent="Начисляем..."; }
    const ok = await awardTickets(task.reward, "Задание: " + task.title);
    if (!ok) { alert("Не удалось начислить билеты."); if (btn) { btn.disabled=false; btn.textContent="🎟 Получить"; } return; }
    markClaimed(taskId);
    if (task.type === "manual" && task.link) setTimeout(() => { if (task.link.indexOf("http")===0) window.open(task.link,"_blank"); else window.location.href=task.link; }, 300);
    renderTasks();
  };

  // ---------- Лента розыгрышей (бесконечная загрузка) ----------
  const PAGE = 6;
  let activeOff=0, finOff=0, activeMore=true, finMore=true, loadAct=false, loadFin=false;

  function sentinel(which, loading, text) {
    const el = document.getElementById(which+"-sentinel");
    if (!el) return;
    el.innerHTML = loading ? '<span class="gw-spinner"></span> Загружаем ещё...' : (text || "");
  }

  async function entriesMap(ids) {
    const map = {};
    if (!ids.length) return map;
    const res = await sb.from("giveaway_entries").select("giveaway_id, user_nick").in("giveaway_id", ids);
    if (res.data) res.data.forEach(e => {
      if (!map[e.giveaway_id]) map[e.giveaway_id] = { count:0, mine:false };
      map[e.giveaway_id].count++;
      if (typeof CURRENT_USER !== "undefined" && CURRENT_USER && e.user_nick === CURRENT_USER.user_metadata?.nick) map[e.giveaway_id].mine = true;
    });
    return map;
  }

  function buildCard(g, finished, entry) {
    const card = document.createElement("div");
    card.className = "gw-card" + (finished && g.winner_nick ? " winner" : "");
    const ends = new Date(g.ends_at).getTime();
    const left = Math.max(0, ends - Date.now());
    let cta;
    if (finished) cta = g.winner_nick ? '<div class="gw-card-winner">🏆 Победитель: '+esc(g.winner_nick)+'</div>' : '<div class="gw-card-winner" style="background:var(--chip-bg);color:var(--text-sec);">Победитель не выбран</div>';
    else if (entry && entry.mine) cta = '<div class="gw-card-participating">✅ Ты участвуешь</div>';
    else cta = '<button class="gw-card-cta" onclick="window.enterGiveaway(\''+g.id+'\')">🎟 Участвовать · 1 билет</button>';
    const timerHtml = finished ? '<span>Завершён</span>' : '<span>⏳ <span class="gw-timer" data-ends="'+ends+'">'+formatLeft(left)+'</span></span>';
    card.innerHTML =
      '<div class="gw-card-img">'+(g.image_url?'<img src="'+g.image_url+'" alt="">':"🎁")+'</div>' +
      '<div class="gw-card-body">' +
        '<div style="font-size:1.2rem;font-weight:bold;">'+esc(g.title)+'</div>' +
        '<div style="color:var(--accent-dark);font-weight:bold;background:var(--nav-hover);padding:6px 12px;border-radius:8px;align-self:flex-start;">🎁 '+esc(g.prize)+'</div>' +
        (g.description?'<div style="font-size:.9rem;color:var(--text-sec);line-height:1.5;">'+esc(g.description)+'</div>':'') +
        '<div style="display:flex;justify-content:space-between;font-size:.85rem;color:var(--text-sec);padding-top:6px;border-top:1px dashed var(--border);">'+timerHtml+'<span>👥 '+(entry?entry.count:0)+'</span></div>' +
        cta +
      '</div>';
    return card;
  }

  async function loadActive(reset) {
    if (loadAct || (!reset && !activeMore)) return;
    const grid = document.getElementById("giveaways-active"); if (!grid) return;
    if (reset) { activeOff=0; activeMore=true; grid.innerHTML=""; }
    loadAct=true; sentinel("active", true);
    const { data, error } = await sb.from("giveaways").select("*").eq("status","active").gt("ends_at", new Date().toISOString()).order("ends_at",{ascending:true}).range(activeOff, activeOff+PAGE-1);
    loadAct=false;
    if (error) { sentinel("active", false, ""); if (activeOff===0) grid.innerHTML='<div class="gw-empty">⚠️ Не удалось загрузить.</div>'; activeMore=false; return; }
    if (!data || !data.length) { activeMore=false; sentinel("active", false, ""); if (activeOff===0) grid.innerHTML='<div class="gw-empty">🎁 Пока нет активных розыгрышей.</div>'; return; }
    const map = await entriesMap(data.map(g=>g.id));
    data.forEach(g => grid.appendChild(buildCard(g, false, map[g.id]||{count:0,mine:false})));
    activeOff += data.length; if (data.length < PAGE) activeMore=false;
    sentinel("active", false, activeMore ? "" : (activeOff>0?"Это все активные розыгрыши":""));
  }

  async function loadFinished(reset) {
    if (loadFin || (!reset && !finMore)) return;
    const grid = document.getElementById("giveaways-finished"); if (!grid) return;
    if (reset) { finOff=0; finMore=true; grid.innerHTML=""; }
    loadFin=true; sentinel("finished", true);
    const nowIso = new Date().toISOString();
    const { data, error } = await sb.from("giveaways").select("*").or("status.eq.finished,ends_at.lte."+nowIso).order("ends_at",{ascending:false}).range(finOff, finOff+PAGE-1);
    loadFin=false;
    if (error) { sentinel("finished", false, ""); if (finOff===0) grid.innerHTML='<div class="gw-empty">⚠️ Не удалось загрузить.</div>'; finMore=false; return; }
    if (!data || !data.length) { finMore=false; sentinel("finished", false, ""); if (finOff===0) grid.innerHTML='<div class="gw-empty">🏆 Пока нет завершённых.</div>'; return; }
    const map = await entriesMap(data.map(g=>g.id));
    data.forEach(g => grid.appendChild(buildCard(g, true, map[g.id]||{count:0,mine:false})));
    finOff += data.length; if (data.length < PAGE) finMore=false;
    sentinel("finished", false, finMore ? "" : (finOff>0?"Это все завершённые розыгрыши":""));
  }

  // ---------- Участие ----------
  window.enterGiveaway = async function(id) {
    if (typeof CURRENT_USER === "undefined" || !CURRENT_USER) { if (typeof openAuth==="function") openAuth(); return; }
    const nick = CURRENT_USER.user_metadata?.nick;
    const p = await sb.from("profiles").select("tickets").eq("user_id", CURRENT_USER.id).single();
    const cur = (p.data && p.data.tickets) || 0;
    if (cur < 1) { alert("Не хватает билетов! Выполни задания дня."); return; }
    const g = await sb.from("giveaways").select("id,status,ends_at").eq("id", id).single();
    if (!g.data || g.data.status !== "active" || new Date(g.data.ends_at).getTime() <= Date.now()) { alert("Розыгрыш уже завершён."); return; }
    const ins = await sb.from("giveaway_entries").insert([{ giveaway_id:id, user_nick:nick, tickets:1 }]);
    if (ins.error) { alert("Ты уже участвуешь!"); return; }
    await sb.from("profiles").update({ tickets: cur-1 }).eq("user_id", CURRENT_USER.id);
    await sb.from("ticket_log").insert([{ user_nick:nick, amount:-1, reason:"Вход в розыгрыш" }]);
    await loadTickets();
    loadActive(true);
  };

  // ---------- Таймеры ----------
  setInterval(() => {
    document.querySelectorAll(".gw-timer[data-ends]").forEach(el => {
      const left = Math.max(0, parseInt(el.dataset.ends,10) - Date.now());
      el.textContent = formatLeft(left);
      if (left <= 0) { loadActive(true); loadFinished(true); }
    });
  }, 1000);

  // ---------- Наблюдатели ----------
  if ("IntersectionObserver" in window) {
    const aS = document.getElementById("active-sentinel");
    const fS = document.getElementById("finished-sentinel");
    if (aS) new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && activeMore && !loadAct) loadActive(false); }), { rootMargin:"200px" }).observe(aS);
    if (fS) new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && finMore && !loadFin) loadFinished(false); }), { rootMargin:"200px" }).observe(fS);
  }

  // ---------- Старт ----------
  async function initGW() {
    if (!document.getElementById("giveaways-active")) return;

    // Подтягиваем сессию, если script.js ещё не успел
    if (typeof CURRENT_USER === "undefined" || !CURRENT_USER) {
      try { const s = await sb.auth.getSession(); if (s.data && s.data.session) CURRENT_USER = s.data.session.user; } catch (e) {}
    }

    await loadTickets();
    await renderTasks();
    await loadActive(true);
    await loadFinished(true);

    sb.channel("gw-live")
      .on("postgres_changes", { event:"*", schema:"public", table:"giveaways" }, () => { loadActive(true); loadFinished(true); })
      .on("postgres_changes", { event:"*", schema:"public", table:"giveaway_entries" }, () => loadActive(true))
      .subscribe();

    sb.auth.onAuthStateChange(async (ev, session) => {
      CURRENT_USER = session ? session.user : null;
      await loadTickets(); await renderTasks();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initGW);
  else initGW();
})();