// fix.js — автономная загрузка чата, отзывов и заказов (не зависит от init())
(async function () {
  if (typeof sb === "undefined") return;

  try {
    if (typeof CURRENT_USER !== "undefined" && !CURRENT_USER) {
      const s = await sb.auth.getSession();
      if (s.data && s.data.session) CURRENT_USER = s.data.session.user;
    }
  } catch (e) {}

  const ADMIN = typeof ADMIN_NICK !== "undefined" ? ADMIN_NICK : "Бебрежной";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const hash = (s) => { let h=0; s=String(s||""); for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))|0; return Math.abs(h); };

  // ---------- ЧАТ ----------
  async function renderChat() {
    const box = document.getElementById("chat-messages");
    if (!box) return;
    const res = await sb.from("chat_messages").select("*").order("created_at", { ascending: true }).limit(100);
    if (res.error) {
      box.innerHTML = '<p style="color:#ef5350;text-align:center;padding:20px;">Ошибка чата: ' + esc(res.error.message) + '</p>';
      return;
    }
    box.innerHTML = "";
    if (!res.data || res.data.length === 0) {
      box.innerHTML = '<p style="text-align:center; color:var(--text-sec); padding:30px 10px;">Пока никто не писал. Будь первым! 👋</p>';
      return;
    }
    const colors = ["#ff9800","#4caf50","#9c27b0","#03a9f4","#e91e63","#607d8b"];
    const isAdmin = CURRENT_USER && CURRENT_USER.user_metadata?.nick === ADMIN;

    res.data.forEach(m => {
      const isMine = CURRENT_USER && m.nick === CURRENT_USER.user_metadata?.nick;
      const canEdit = isMine && !m.deleted;
      const div = document.createElement("div");
      div.style.display = "flex"; div.style.gap = "10px";
      const time = new Date(m.created_at).toLocaleTimeString("ru-RU", {hour:"2-digit", minute:"2-digit"});
      let avatar = "";
      if (m.avatar_url) avatar = '<img src="' + m.avatar_url + '" style="width:36px;height:36px;border-radius:50%;object-fit:cover;flex-shrink:0;">';
      else {
        const init = (m.nick || "?").slice(0,1).toUpperCase();
        const col = colors[hash(m.nick || "x") % colors.length];
        avatar = '<div style="width:36px;height:36px;border-radius:50%;background:' + col + ';display:flex;align-items:center;justify-content:center;font-weight:bold;color:#fff;flex-shrink:0;">' + init + '</div>';
      }
      let actions = "";
      if (canEdit) {
        actions += '<button onclick="editChatMsg(\'' + m.id + '\')" style="background:none;border:none;color:#ff9800;cursor:pointer;margin-left:5px;">✏</button>';
        actions += '<button onclick="deleteChatMsg(\'' + m.id + '\')" style="background:none;border:none;color:#ef5350;cursor:pointer;font-weight:bold;margin-left:5px;">✕</button>';
      } else if (isAdmin && !m.deleted) {
        actions += '<button onclick="deleteChatMsg(\'' + m.id + '\')" style="background:none;border:none;color:#ef5350;cursor:pointer;font-weight:bold;margin-left:5px;">✕</button>';
      }
      let badge = m.nick === ADMIN ? ' <span style="background:#ff9800;color:#000;font-size:.7rem;padding:1px 4px;border-radius:4px;">ADMIN</span>' : "";
      let content = "";
      if (m.deleted) content = '<div style="background:var(--chip-bg);border-radius:10px;padding:8px 12px;margin-top:4px;font-style:italic;color:var(--text-sec);">Сообщение удалено</div>';
      else {
        if (m.text) content += '<div style="background:var(--chip-bg);border-radius:10px;padding:8px 12px;margin-top:4px;max-width:520px;word-break:break-word;">' + esc(m.text) + (m.edited ? ' <span style="font-size:.75rem;color:var(--text-sec);">(изменено)</span>' : '') + '</div>';
        if (m.image_url) content += '<img src="' + m.image_url + '" style="max-width:300px;border-radius:10px;margin-top:4px;display:block;">';
        if (m.audio_url) content += '<audio controls src="' + m.audio_url + '" style="margin-top:4px;max-width:300px;"></audio>';
      }
      div.innerHTML = avatar + '<div><div style="font-size:.85rem;color:var(--text-sec);"><b style="color:var(--accent-dark);">' + esc(m.nick || "Гость") + '</b>' + badge + ' · ' + time + actions + '</div>' + content + '</div>';
      box.appendChild(div);
    });
    box.scrollTop = box.scrollHeight;
  }

  window.renderChatLive = renderChat;

  window.sendChatMessage = async function () {
    const input = document.getElementById("chat-input");
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;
    const nick = CURRENT_USER ? CURRENT_USER.user_metadata?.nick : (typeof getGuestInfo === "function" ? getGuestInfo().nick : "Гость");
    const avatar = CURRENT_USER ? (CURRENT_USER.user_metadata?.avatar_url || null) : null;
    const res = await sb.from("chat_messages").insert([{ nick, text, avatar_url: avatar }]);
    if (res.error) { alert("Ошибка отправки: " + res.error.message); return; }
    input.value = "";
    await renderChat();
  };

  window.editChatMsg = async function(id) {
    const res = await sb.from("chat_messages").select("text, nick").eq("id", id).single();
    if (!res.data) return;
    if (!CURRENT_USER || res.data.nick !== CURRENT_USER.user_metadata?.nick) { alert("Только автор может редактировать."); return; }
    const newText = prompt("Новый текст:", res.data.text || "");
    if (newText === null) return;
    await sb.from("chat_messages").update({ text: newText.trim(), edited: true }).eq("id", id);
    await renderChat();
  };

  window.deleteChatMsg = async function(id) {
    if (!confirm("Удалить это сообщение?")) return;
    await sb.from("chat_messages").update({ deleted: true }).eq("id", id);
    await renderChat();
  };

  if (document.getElementById("chat-messages")) {
    await renderChat();
    sb.channel("chat-live-fix")
      .on("postgres_changes", { event: "*", schema: "public", table: "chat_messages" }, () => renderChat())
      .subscribe();
  }

  // ---------- ОТЗЫВЫ ----------
  let starFilterFix = 0, visibleReviewsFix = 6, myStarsFix = 0;

  async function renderReviewsFix() {
    const grid = document.getElementById("reviews-grid");
    if (!grid) return;
    const res = await sb.from("reviews").select("*").order("created_at", { ascending: false });
    if (res.error) {
      grid.innerHTML = '<p style="color:#ef5350;text-align:center;padding:20px;grid-column:1/-1;">Ошибка отзывов: ' + esc(res.error.message) + '</p>';
      return;
    }
    grid.innerHTML = "";
    const all = (res.data || []).filter(r => starFilterFix === 0 || r.stars === starFilterFix);
    const shown = all.slice(0, visibleReviewsFix);
    const isAdmin = CURRENT_USER && CURRENT_USER.user_metadata?.nick === ADMIN;
    const myVotes = JSON.parse(localStorage.getItem("my_review_votes") || "{}");

    if (all.length === 0) {
      grid.innerHTML = '<p class="no-results">Пока нет отзывов — будь первым!</p>';
    }
    shown.forEach(r => {
      const div = document.createElement("div");
      div.className = "review";
      const stars = r.stars ? "★".repeat(r.stars) + "☆".repeat(5 - r.stars) : "☆☆☆☆☆";
      const vote = myVotes[r.id] || "";
      div.innerHTML =
        '<div class="stars' + (r.stars ? '' : ' empty') + '">' + stars + '</div>' +
        (isAdmin ? '<button onclick="deleteReview(\'' + r.id + '\')" style="float:right;background:none;border:none;color:#ef5350;cursor:pointer;">✕</button>' : '') +
        '<div class="text">«' + esc(r.text || "") + '»</div>' +
        '<div class="author">' + esc(r.nick || "Гость") + '</div>' +
        '<div class="review-likes">' +
          '<button class="' + (vote === 'like' ? 'active' : '') + '" onclick="voteReview(\'' + r.id + '\',\'like\')">👍 ' + (r.likes || 0) + '</button>' +
          '<button class="' + (vote === 'dislike' ? 'active' : '') + '" onclick="voteReview(\'' + r.id + '\',\'dislike\')">👎 ' + (r.dislikes || 0) + '</button>' +
        '</div>';
      grid.appendChild(div);
    });
    const wrap = document.getElementById("reviews-more-wrap");
    if (wrap) wrap.style.display = visibleReviewsFix >= all.length ? "none" : "block";
  }

  window.renderReviews = renderReviewsFix;
  window.setStarFilter = function(v, btn) {
    starFilterFix = v;
    document.querySelectorAll("[data-star]").forEach(b => b.classList.toggle("active", b === btn));
    renderReviewsFix();
  };
  window.showMoreReviews = function() { visibleReviewsFix += 6; renderReviewsFix(); };
  window.setStars = function(n) {
    myStarsFix = n;
    document.querySelectorAll("#star-input button").forEach((b, i) => b.classList.toggle("on", i < n));
  };
  window.submitReview = async function() {
    if (!CURRENT_USER) { alert("Войди в аккаунт!"); return; }
    const textEl = document.getElementById("r-text");
    const text = textEl ? textEl.value.trim() : "";
    if (!text || myStarsFix < 1 || myStarsFix > 5) { alert("Напиши отзыв и поставь звёзды (1–5)."); return; }
    const res = await sb.from("reviews").insert([{ nick: CURRENT_USER.user_metadata?.nick, stars: myStarsFix, text }]);
    if (res.error) { alert("Ошибка: " + res.error.message); return; }
    if (textEl) textEl.value = "";
    myStarsFix = 0;
    document.querySelectorAll("#star-input button").forEach(b => b.classList.remove("on"));
    alert("Спасибо за отзыв! ⭐");
    renderReviewsFix();
  };
  window.voteReview = async function(id, type) {
    let votes = JSON.parse(localStorage.getItem("my_review_votes") || "{}");
    if (votes[id]) { alert("Ты уже голосовал!"); return; }
    votes[id] = type; localStorage.setItem("my_review_votes", JSON.stringify(votes));
    const cur = await sb.from("reviews").select("likes,dislikes").eq("id", id).single();
    if (type === "like") await sb.from("reviews").update({ likes: (cur.data?.likes || 0) + 1 }).eq("id", id);
    else await sb.from("reviews").update({ dislikes: (cur.data?.dislikes || 0) + 1 }).eq("id", id);
    renderReviewsFix();
  };
  window.deleteReview = async function(id) {
    if (!confirm("Удалить отзыв?")) return;
    await sb.from("reviews").delete().eq("id", id);
    renderReviewsFix();
  };

  if (document.getElementById("reviews-grid")) {
    await renderReviewsFix();
    sb.channel("reviews-fix")
      .on("postgres_changes", { event: "*", schema: "public", table: "reviews" }, renderReviewsFix)
      .subscribe();
  }

  // ---------- МОИ ЗАКАЗЫ ----------
  if (document.getElementById("my-orders-list")) {
    const list = document.getElementById("my-orders-list");
    if (!CURRENT_USER) list.innerHTML = '<p style="text-align:center;padding:30px;">Войди в аккаунт, чтобы увидеть заказы.</p>';
    else {
      const res = await sb.from("orders").select("*").eq("userNick", CURRENT_USER.user_metadata?.nick).order("created_at", { ascending: false });
      if (res.error) list.innerHTML = "Ошибка: " + esc(res.error.message);
      else if (!res.data || !res.data.length) list.innerHTML = '<p style="color:var(--text-sec);text-align:center;padding:30px;">Заказов пока нет.</p>';
      else list.innerHTML = res.data.map(o => {
        const st = o.status === "done" ? "Завершено" : o.status === "shipping" ? "Доставка" : o.status === "printing" ? "Печать" : "Обработка";
        return '<div style="background:var(--card-bg);border:1px solid var(--border);padding:15px;border-radius:10px;margin-bottom:10px;">' +
          '<b>Заказ от ' + new Date(o.created_at).toLocaleDateString("ru-RU") + '</b> · <span>' + st + '</span><br>' +
          '<small>' + (o.items || []).map(i => i.title).join(", ") + '</small><br>' +
          '<b>Сумма: ' + fmt(o.total || 0) + ' ₽</b></div>';
      }).join("");
    }
  }
})();
// Быстрый показ секций + запуск UI до ожидания сети
document.addEventListener("DOMContentLoaded", function () {
  setTimeout(function () {
    document.querySelectorAll(".animate-on-scroll").forEach(function (el) {
      el.classList.add("visible");
    });
  }, 800);
});