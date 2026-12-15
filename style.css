/* ===================================================== */
/*  ПЕРЕМЕННЫЕ (светлая тема)                            */
/* ===================================================== */
:root{
  --card-bg:#ffffff;
  --chip-bg:#f4f4f8;
  --input-bg:#ffffff;
  --border:#e0e0e6;
  --text-main:#1a1a2e;
  --text-sec:#666677;
  --nav-text:#1a1a2e;
  --nav-hover:#fff3e0;
  --header-bg:#ffffff;
  --hero-bg:linear-gradient(135deg,#ffffff,#fff2df);
  --hero-text:#1a1a2e;
  --hero-sub:#666677;
  --ticker-bg:linear-gradient(90deg,#fff3e0,#ffe0b2,#fff3e0);
  --ticker-text:#e65100;
  --footer-bg:#fffaf2;
  --footer-text:#555;
  --btn-dark-bg:#1a1a2e;
  --btn-dark-text:#ff9800;
  --accent:#ff9800;
  --accent-dark:#e65100;
  --photo-bg:#ececf2;
  --shadow:rgba(0,0,0,.1);
}

/* ===================================================== */
/*  ТЁМНАЯ ТЕМА                                          */
/* ===================================================== */
body.dark-mode{
  --card-bg:#1a1a1a;
  --chip-bg:#242424;
  --input-bg:#242424;
  --border:#3a3a3a;
  --text-main:#f5f5f5;
  --text-sec:#a8a8a8;
  --nav-text:#f5f5f5;
  --nav-hover:#2b2b2b;
  --header-bg:#111111;
  --hero-bg:linear-gradient(135deg,#161616,#1d1d1d);
  --hero-text:#f5f5f5;
  --hero-sub:#a8a8a8;
  --ticker-bg:linear-gradient(90deg,#2a1e0a,#3a2a10,#2a1e0a);
  --ticker-text:#ffcc80;
  --footer-bg:#0d0d0d;
  --footer-text:#a8a8a8;
  --btn-dark-bg:#ff9800;
  --btn-dark-text:#141414;
  --photo-bg:#2a2a2a;
  --shadow:rgba(0,0,0,.5);
}

/* ===================================================== */
/*  БАЗА                                                 */
/* ===================================================== */
*{margin:0;padding:0;box-sizing:border-box}
html{scroll-behavior:smooth}
body{
  font-family:Arial,sans-serif;
  color:var(--text-main);
  min-height:100vh;
  transition:color .3s;
  background-image:linear-gradient(120deg,#ffffff 0%,#fff7ea 25%,#eef3ff 50%,#fff7ea 75%,#ffffff 100%);
  background-size:300% 300%;
  background-attachment:fixed;
  animation:bgShift 10s ease infinite;
}
body.dark-mode{
  background-image:linear-gradient(120deg,#0a0a0a 0%,#141018 25%,#0e1218 50%,#141018 75%,#0a0a0a 100%);
}
@keyframes bgShift{
  0%{background-position:0% 50%}
  50%{background-position:100% 50%}
  100%{background-position:0% 50%}
}
body.no-anim{animation:none}
@media(prefers-reduced-motion:reduce){body{animation:none}}
a{text-decoration:none;color:inherit}

#scroll-progress{
  position:fixed;top:0;left:0;height:4px;
  background:linear-gradient(90deg,#ff9800,#ff5722);
  width:0;z-index:200;transition:width .1s;
}

/* ===================================================== */
/*  АНИМАЦИИ ПОЯВЛЕНИЯ                                   */
/* ===================================================== */
.animate-on-scroll{
  opacity:0;
  transform:translateY(28px);
  transition:opacity .7s ease-out,transform .7s ease-out;
  will-change:opacity,transform;
}
.animate-on-scroll.visible{
  opacity:1;
  transform:translateY(0);
}
@media(prefers-reduced-motion:reduce){
  .animate-on-scroll{opacity:1;transform:none;transition:none}
}

/* ===================================================== */
/*  ШАПКА                                                */
/* ===================================================== */
header{
  background:var(--header-bg);
  color:var(--nav-text);
  padding:12px 20px;
  position:sticky;top:0;z-index:100;
  box-shadow:0 2px 10px var(--shadow);
}
.menu{
  max-width:1100px;margin:0 auto;
  display:flex;align-items:center;gap:16px;flex-wrap:wrap;
}
.logo{font-size:1.3rem;font-weight:bold;color:var(--accent-dark)}
.menu nav{display:flex;gap:14px;flex-wrap:wrap}
.menu nav a{
  color:var(--nav-text);font-size:.9rem;
  padding:6px 8px;border-radius:6px;transition:.2s;
}
.menu nav a:hover{background:var(--nav-hover)}
.menu nav a.active{color:var(--accent-dark);font-weight:bold}

.menu .phone-link{
  font-weight:bold;color:var(--accent-dark);
  border:2px solid var(--accent);border-radius:8px;
  padding:6px 12px;transition:.2s;
}
.menu .phone-link:hover{background:var(--accent);color:#1a1a2e}

.cart-link{
  font-weight:bold;color:var(--nav-text);
  padding:6px 10px;border-radius:6px;cursor:pointer;
}
.cart-link:hover{background:var(--nav-hover)}

.cart-count{
  background:var(--accent);color:#1a1a2e;
  border-radius:10px;font-size:.75rem;
  padding:1px 7px;margin-left:4px;
}

.auth-box{display:flex;align-items:center;gap:8px}
.auth-btn{
  background:#4caf50;color:#fff;font-weight:bold;
  border:none;border-radius:8px;padding:7px 14px;
  cursor:pointer;transition:.2s;
}
.auth-btn:hover{background:#43a047}
.auth-btn.out{background:#777}
.auth-btn.theme{background:var(--btn-dark-bg);color:var(--btn-dark-text)}
.auth-user{color:var(--accent-dark);font-weight:bold;font-size:.9rem}

.nav-badge{
  background:#ef5350;color:#fff;border-radius:10px;
  padding:2px 6px;font-size:.75rem;margin-left:5px;
  display:none;font-weight:bold;vertical-align:middle;
}

/* ===================================================== */
/*  БЕГУЩАЯ СТРОКА                                       */
/* ===================================================== */
.ticker{
  background:var(--ticker-bg);color:var(--ticker-text);
  font-weight:bold;padding:8px 0;
  overflow:hidden;white-space:nowrap;
}
.ticker span{
  display:inline-block;animation:tick 22s linear infinite;
  padding-left:100%;
}
@keyframes tick{
  0%{transform:translateX(0)}
  100%{transform:translateX(-100%)}
}

/* ===================================================== */
/*  КНОПКИ                                               */
/* ===================================================== */
.btn{
  display:inline-block;
  background:var(--accent);color:#1a1a2e;
  font-weight:bold;font-size:1.1rem;
  padding:14px 34px;border:none;border-radius:10px;
  cursor:pointer;transition:.2s;text-align:center;
}
.btn:hover{background:#ffac33;transform:scale(1.04)}

.btn-pulse{animation:pulse 2s infinite}
@keyframes pulse{
  0%,100%{box-shadow:0 0 0 0 rgba(255,152,0,.5)}
  50%{box-shadow:0 0 0 12px rgba(255,152,0,0)}
}

.btn-max{
  display:inline-block;
  background:var(--btn-dark-bg);color:var(--btn-dark-text);
  font-weight:bold;padding:12px 28px;border-radius:10px;
  transition:.2s;
}
.btn-max:hover{filter:brightness(1.15)}

.btn-secondary{background:var(--btn-dark-bg);color:var(--btn-dark-text)}
.btn-secondary:hover{filter:brightness(1.15)}

/* ===================================================== */
/*  ГЛАВНАЯ — HERO                                       */
/* ===================================================== */
.hero{
  max-width:1100px;margin:30px auto;padding:50px 20px;
  background:var(--hero-bg);color:var(--hero-text);
  border-radius:16px;text-align:center;
  position:relative;overflow:hidden;
  border:1px solid var(--border);
}
.hero::before{
  content:"🖨";position:absolute;font-size:10rem;
  opacity:.08;right:-20px;top:-30px;
}
.hero h1{font-size:2.3rem;margin-bottom:14px}
.hero p{
  font-size:1.15rem;line-height:1.6;
  max-width:700px;margin:0 auto 24px;
  color:var(--hero-sub);
}

.hero-fx{position:absolute;inset:0;pointer-events:none}
.hero-fx span{
  position:absolute;font-size:1.9rem;opacity:.28;
  animation:floaty 7s ease-in-out infinite;
}
.hero-fx span:nth-child(1){left:6%;top:18%;animation-delay:0s}
.hero-fx span:nth-child(2){right:8%;top:26%;animation-delay:1.2s}
.hero-fx span:nth-child(3){left:14%;bottom:14%;animation-delay:2.4s}
.hero-fx span:nth-child(4){right:16%;bottom:20%;animation-delay:3.6s}
@keyframes floaty{
  0%,100%{transform:translateY(0) rotate(-4deg)}
  50%{transform:translateY(-14px) rotate(5deg)}
}

.school-tag{
  display:inline-block;
  background:rgba(255,152,0,.15);border:1px solid var(--accent);
  color:var(--accent-dark);border-radius:20px;
  padding:6px 16px;font-size:.95rem;margin-bottom:16px;
}

section{max-width:1100px;margin:45px auto;padding:0 20px}
section h2{font-size:1.8rem;margin-bottom:22px;text-align:center}
.section-sub{text-align:center;color:var(--text-sec);margin:-14px 0 24px}

.max-block{
  max-width:1100px;margin:25px auto;padding:26px 20px;
  text-align:center;background:var(--card-bg);
  border:2px dashed var(--accent);border-radius:14px;
}
.max-block p{color:var(--text-sec);margin-bottom:16px;line-height:1.5}
.max-block h3{color:var(--text-main)}

.stats{
  max-width:1100px;margin:40px auto;padding:0 20px;
  display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));
  gap:16px;text-align:center;
}
.stat{
  background:var(--card-bg);border-radius:14px;padding:24px 10px;
  box-shadow:0 2px 8px var(--shadow);
}
.stat b{display:block;font-size:1.6rem;color:var(--accent-dark)}
.stat span{color:var(--text-sec);font-size:.95rem}

/* ===================================================== */
/*  КАТАЛОГ                                              */
/* ===================================================== */
.search-wrap{max-width:500px;margin:0 auto 20px}
.search-wrap input{
  width:100%;padding:14px 18px;
  border:2px solid var(--border);border-radius:26px;
  font-size:1rem;font-family:inherit;
  background:var(--input-bg);color:var(--text-main);
}
.search-wrap input:focus{outline:none;border-color:var(--accent)}

.search-hint{
  text-align:center;color:var(--text-sec);
  font-size:.9rem;margin-top:-10px;margin-bottom:20px;
}

.sort-bar{
  display:flex;gap:10px;justify-content:center;flex-wrap:wrap;
  margin-bottom:20px;
}
.sort-btn{
  background:var(--card-bg);border:2px solid var(--border);
  border-radius:20px;padding:8px 18px;
  font-size:.95rem;font-weight:bold;cursor:pointer;
  color:var(--text-main);transition:.2s;
}
.sort-btn.active,.sort-btn:hover{
  border-color:var(--accent);background:var(--nav-hover);color:var(--accent-dark);
}

.catalog{
  display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));
  gap:18px;
}

.card{
  background:var(--card-bg);border-radius:14px;
  overflow:hidden;box-shadow:0 3px 10px var(--shadow);
  display:flex;flex-direction:column;transition:.25s;
  position:relative;cursor:pointer;
  animation:cardIn .4s both;
}
@keyframes cardIn{
  from{opacity:0;transform:translateY(14px)}
  to{opacity:1;transform:none}
}
.card:hover{
  transform:translateY(-6px);
  box-shadow:0 8px 20px var(--shadow);
}
.card.dim{
  -webkit-mask-image:linear-gradient(to bottom,black 25%,transparent 100%);
  mask-image:linear-gradient(to bottom,black 25%,transparent 100%);
  pointer-events:none;
}

.badges{
  position:absolute;top:0;left:0;z-index:3;
  display:flex;flex-direction:column;align-items:flex-start;gap:6px;
}
.badge{
  position:relative;color:#fff;font-size:.72rem;font-weight:bold;
  padding:4px 10px;border-radius:0 8px 8px 0;letter-spacing:.3px;
}
.badge.hit{background:linear-gradient(135deg,#9c27b0,#e91e63)}
.badge.new{background:linear-gradient(135deg,#cddc39,#2e7d32)}
.badge.ny{background:linear-gradient(135deg,#4fc3f7,#0288d1)}
.badge.ny::after{
  content:"";position:absolute;left:0;right:0;top:100%;
  height:7px;background:#0288d1;
  clip-path:polygon(0 0,100% 0,100% 100%,93% 0,86% 100%,79% 0,72% 100%,65% 0,58% 100%,51% 0,44% 100%,37% 0,30% 100%,23% 0,16% 100%,9% 0,0 100%);
}

.card .photo{
  height:180px;background:var(--photo-bg);
  transition:.25s;position:relative;
}
.card .photo img,.big-photo img,.model-thumbs .thumb img,.pay-qr img{
  width:100%;height:100%;object-fit:cover;display:block;
}
.card:hover .photo img{filter:brightness(1.06)}

.card .info{padding:14px;flex:1;display:flex;flex-direction:column;gap:6px}
.card h3{font-size:1.05rem;color:var(--text-main)}
.card .weight{color:var(--text-sec);font-size:.85rem}

.price-row{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.price{font-weight:bold;color:var(--accent-dark);font-size:1.2rem}
.price-note{color:var(--text-sec);font-size:.78rem}
.old-price{color:var(--text-sec);text-decoration:line-through;font-size:.95rem}
.discount{
  color:#d32f2f;font-weight:bold;font-size:.85rem;
  background:rgba(211,47,47,.12);border-radius:6px;padding:2px 6px;
}

.card .btn{
  width:100%;text-align:center;padding:10px;
  font-size:1rem;margin-top:auto;
}

.more-wrap{text-align:center;margin-top:26px}
.more-btn{
  background:var(--btn-dark-bg);color:var(--btn-dark-text);
  font-weight:bold;font-size:1.05rem;
  padding:12px 30px;border:none;border-radius:24px;
  cursor:pointer;transition:.2s;
}
.more-btn:hover{filter:brightness(1.15)}
.more-hint{color:var(--text-sec);font-size:.9rem;margin-top:8px}
.no-results{grid-column:1/-1;text-align:center;color:var(--text-sec);padding:30px 0}

/* ===================================================== */
/*  ИЗБРАННОЕ И ПРОСМОТРЫ                                */
/* ===================================================== */
.fav-btn{
  background:none;border:none;font-size:1.5rem;
  color:rgba(255,255,255,.85);cursor:pointer;
  position:absolute;top:8px;right:8px;z-index:5;
  transition:.2s;text-shadow:0 0 5px rgba(0,0,0,.7);
}
.fav-btn.active{color:#e91e63}

.view-badge{
  position:absolute;bottom:8px;right:8px;
  background:rgba(0,0,0,.6);color:#fff;
  padding:2px 8px;border-radius:10px;font-size:.78rem;
  display:flex;align-items:center;gap:4px;
}

/* ===================================================== */
/*  СТРАНИЦЫ / МОДЕЛЬ / ЗАКАЗ                            */
/* ===================================================== */
.page-box{
  display:none;background:var(--card-bg);
  border-radius:16px;padding:30px;max-width:800px;
  margin:0 auto;box-shadow:0 3px 12px var(--shadow);
}
.page-box h2{text-align:left;margin-bottom:16px;color:var(--text-main)}

.big-photo{
  flex:0 0 260px;height:260px;background:var(--photo-bg);
  border-radius:14px;overflow:hidden;
}
.model-thumbs{
  flex:0 0 260px;display:flex;gap:8px;margin-top:10px;
}
.model-thumbs .thumb{
  width:76px;height:76px;
  border:2px solid var(--border);border-radius:10px;
  background:var(--photo-bg);cursor:pointer;
  transition:.2s;overflow:hidden;flex:0 0 auto;
}
.model-thumbs .thumb:hover{border-color:#ffb84d}
.model-thumbs .thumb.active{border-color:var(--accent)}
.model-thumbs .thumb.empty{opacity:.5;cursor:default}

.model-detail .price-row{margin:10px 0}
.model-detail .price{font-size:1.7rem}
.model-detail .old-price{font-size:1.2rem}
.model-detail .discount{border-radius:8px;padding:4px 10px}
.model-detail .weight{color:var(--text-sec);margin-bottom:10px}
.model-detail .desc{line-height:1.6;color:var(--text-sec);margin-bottom:16px}

.small-warn{
  background:rgba(255,179,0,.12);border:2px solid #ffb300;
  border-radius:10px;padding:12px 14px;font-size:.9rem;
  color:#b28900;margin-bottom:16px;line-height:1.5;
}

.back-link{
  display:inline-block;color:var(--text-sec);
  cursor:pointer;margin-bottom:6px;font-size:.95rem;
}
.back-link:hover{color:var(--accent-dark)}

.order-product{
  background:var(--nav-hover);border-radius:10px;
  padding:12px 16px;font-weight:bold;margin-bottom:20px;
}

.speed-variant{
  display:block;background:var(--chip-bg);
  border:2px solid var(--border);border-radius:10px;
  padding:12px 16px;margin-bottom:10px;
  cursor:pointer;color:var(--text-main);transition:.2s;
}
.speed-variant:hover{border-color:var(--accent)}
.speed-variant:has(input:checked){
  border-color:var(--accent);background:var(--nav-hover);
}
.speed-variant input{margin-right:10px}
.speed-variant b{font-size:1.05rem}
.speed-variant small{
  display:block;color:var(--text-sec);
  margin-top:4px;font-weight:normal;
}

.speed-note{color:var(--text-sec);font-size:.9rem;margin:8px 0 20px}
.group-title{
  display:block;font-weight:bold;margin:20px 0 10px;
  color:var(--text-main);
}

.fast-warn{
  display:none;background:rgba(211,47,47,.1);
  border:2px solid #d32f2f;border-radius:10px;
  padding:12px 14px;font-size:.9rem;color:#ef5350;
  margin:10px 0 16px;line-height:1.5;
}
.fast-warn.show{display:block}

label.f-label{
  display:block;font-weight:bold;margin:14px 0 6px;
  color:var(--text-main);
}
input[type="text"],input[type="tel"],input[type="email"],
input[type="password"],textarea,input[type="number"]{
  width:100%;padding:12px;
  border:2px solid var(--border);border-radius:10px;
  font-size:1rem;font-family:inherit;
  background:var(--input-bg);color:var(--text-main);
}
input:focus,textarea:focus{outline:none;border-color:var(--accent)}

.total-box{
  background:var(--nav-hover);border:2px solid var(--accent);
  border-radius:12px;padding:16px;margin-top:20px;
}
.total-box .line{
  display:flex;justify-content:space-between;
  padding:3px 0;color:var(--text-sec);font-size:.95rem;
}
.total-box .line.total{
  border-top:2px dashed var(--accent);margin-top:8px;
  padding-top:10px;color:var(--text-main);
  font-weight:bold;font-size:1.15rem;
}

.order-actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:16px}
.order-actions .btn{flex:1;min-width:180px;text-align:center;padding:14px}

.policy-warn{
  background:rgba(211,47,47,.08);border:2px solid #d32f2f;
  border-radius:10px;padding:12px 14px;font-size:.9rem;
  color:#c62828;line-height:1.5;margin-top:14px;
}
body.dark-mode .policy-warn{color:#ff8a80}

/* ===================================================== */
/*  КОРЗИНА                                              */
/* ===================================================== */
.cart-item{
  background:var(--chip-bg);border:2px solid var(--border);
  border-radius:12px;padding:14px 16px;margin-bottom:12px;
  display:flex;justify-content:space-between;gap:12px;
  align-items:center;flex-wrap:wrap;
}
.ci-info{flex:1;min-width:180px}
.ci-info b{display:block;font-size:1.05rem;color:var(--text-main)}
.ci-info small{color:var(--text-sec)}

.ci-qty{
  display:flex;align-items:center;gap:6px;
  background:var(--card-bg);border:2px solid var(--border);
  border-radius:20px;padding:2px 6px;
}
.ci-qty button{
  width:26px;height:26px;border:none;border-radius:50%;
  background:var(--accent);color:#1a1a2e;font-weight:bold;
  font-size:1rem;cursor:pointer;line-height:1;
}
.ci-qty span{
  min-width:20px;text-align:center;font-weight:bold;
  color:var(--text-main);
}
.ci-price{
  font-weight:bold;color:var(--accent-dark);
  font-size:1.15rem;white-space:nowrap;
}
.ci-del{
  background:none;border:none;color:#ef5350;
  font-size:1.2rem;cursor:pointer;padding:6px;
}

.promo-row{display:flex;gap:10px;margin:18px 0 6px;flex-wrap:wrap}
.promo-row input{flex:1;min-width:180px}
.promo-chips{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0}
.promo-chip{
  background:var(--nav-hover);border:1px solid var(--accent);
  border-radius:20px;padding:4px 10px;font-size:.85rem;
  font-weight:bold;display:inline-flex;align-items:center;
  gap:6px;color:var(--accent-dark);
}
.promo-chip button{
  background:none;border:none;color:#ef5350;
  cursor:pointer;font-weight:bold;
}
.promo-status{
  font-size:.9rem;margin:4px 0 14px;
  font-weight:bold;min-height:1em;
}
.promo-status.ok{color:#66bb6a}
.promo-status.bad{color:#ef5350}

.cart-empty{text-align:center;color:var(--text-sec);padding:30px 0}

.tip-row{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}
.tip-row .tip-btn{
  background:var(--btn-dark-bg);color:var(--btn-dark-text);
  font-weight:bold;border:none;border-radius:8px;
  padding:8px 14px;cursor:pointer;transition:.2s;
}
.tip-row .tip-btn:hover{filter:brightness(1.15)}
.tip-row .tip-btn.active{background:#4caf50;color:#fff}

.pay-btn{
  width:100%;margin-top:20px;
  background:var(--accent);color:#1a1a2e;
  font-weight:bold;font-size:1.2rem;padding:16px;
  border:none;border-radius:10px;cursor:pointer;transition:.2s;
}
.pay-btn:hover{background:#ffac33}

/* ===================================================== */
/*  ОТЗЫВЫ                                               */
/* ===================================================== */
.reviews{
  display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));
  gap:18px;
}
.review{
  background:var(--card-bg);border-radius:14px;padding:20px;
  box-shadow:0 2px 8px var(--shadow);
}
.review .stars{color:#ffb300;font-size:1.1rem;margin-bottom:8px}
.review .stars.empty{color:var(--text-sec)}
.review .text{font-style:italic;color:var(--text-main);line-height:1.5}
.review .author{
  margin-top:12px;font-weight:bold;color:var(--text-main);
  font-style:normal;
}
.review .date{color:var(--text-sec);font-size:.8rem;margin-top:4px}

.review-likes{
  display:flex;gap:10px;margin-top:10px;font-size:.9rem;
}
.review-likes button{
  background:none;border:none;cursor:pointer;
  color:var(--text-sec);font-weight:bold;
}
.review-likes button.active{color:var(--accent-dark)}

.review-form{
  background:var(--card-bg);border-radius:14px;padding:20px;
  margin-top:24px;box-shadow:0 2px 8px var(--shadow);
  max-width:500px;margin-left:auto;margin-right:auto;
}
.review-form h3{margin-bottom:12px;color:var(--text-main)}

.star-input{display:flex;gap:6px;margin:8px 0 14px}
.star-input button{
  font-size:1.6rem;background:none;border:none;
  cursor:pointer;color:var(--text-sec);
}
.star-input button.on{color:#ffb300}

.review-more-wrap{text-align:center;margin-top:22px}

/* ===================================================== */
/*  FAQ / О НАС / КОНТАКТЫ                               */
/* ===================================================== */
.faq details{
  background:var(--card-bg);border-radius:12px;
  margin-bottom:12px;box-shadow:0 2px 6px var(--shadow);
  overflow:hidden;
}
.faq summary{
  padding:16px 20px;font-weight:bold;cursor:pointer;
  list-style:none;position:relative;padding-right:50px;
  color:var(--text-main);
}
.faq summary::after{
  content:"+";position:absolute;right:20px;
  font-size:1.4rem;color:var(--accent);transition:.2s;
}
.faq details[open] summary::after{transform:rotate(45deg)}
.faq .answer{
  padding:0 20px 16px;color:var(--text-sec);line-height:1.6;
}

.about p{
  line-height:1.7;margin-bottom:14px;
  font-size:1.05rem;color:var(--text-main);
}
.features{
  display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));
  gap:16px;margin-top:20px;
}
.feature{
  background:var(--card-bg);border-radius:12px;
  padding:18px;box-shadow:0 2px 8px var(--shadow);
}
.feature h3{margin-bottom:8px;color:var(--text-main)}
.feature p{font-size:.95rem;line-height:1.5;color:var(--text-sec)}

/* ===================================================== */
/*  МОДАЛКА                                              */
/* ===================================================== */
.modal{
  display:none;position:fixed;inset:0;
  background:rgba(0,0,0,.6);z-index:500;
  align-items:center;justify-content:center;padding:16px;
}
.modal.open{display:flex}
.modal-box{
  background:var(--card-bg);border-radius:16px;
  padding:26px;max-width:420px;width:100%;
  max-height:90vh;overflow:auto;color:var(--text-main);
}
.modal-box h3{margin-bottom:6px}
.modal-sub{
  color:var(--text-sec);font-size:.9rem;
  margin-bottom:14px;line-height:1.4;
}
.modal-tabs{display:flex;gap:8px;margin-bottom:16px}
.modal-tab{
  flex:1;padding:10px;border:2px solid var(--border);
  border-radius:10px;background:var(--chip-bg);
  font-weight:bold;cursor:pointer;text-align:center;
  color:var(--text-main);
}
.modal-tab.active{
  border-color:var(--accent);background:var(--nav-hover);
  color:var(--accent-dark);
}
.err{
  color:#ef5350;font-size:.9rem;font-weight:bold;
  margin:8px 0;min-height:1.2em;
}
.modal-actions{display:flex;gap:10px;margin-top:14px}
.modal-actions .btn{
  flex:1;text-align:center;padding:12px;font-size:1rem;
}

.nickname-locked{
  background:var(--chip-bg);border:2px solid var(--border);
  border-radius:10px;padding:12px;font-weight:bold;
  color:var(--text-main);display:flex;
  justify-content:space-between;align-items:center;
}
.nickname-locked small{color:var(--text-sec);font-weight:normal}

/* ===================================================== */
/*  ФУТЕР И ПЛАВАЮЩИЕ КНОПКИ                             */
/* ===================================================== */
footer{
  background:var(--footer-bg);color:var(--footer-text);
  text-align:center;padding:24px 20px;margin-top:50px;
}
footer a{color:var(--accent-dark);font-weight:bold}

.call-fab{
  position:fixed;bottom:20px;right:20px;
  width:58px;height:58px;background:#4caf50;color:#fff;
  border-radius:50%;font-size:1.6rem;
  display:flex;align-items:center;justify-content:center;
  box-shadow:0 4px 12px rgba(0,0,0,.3);z-index:200;
  animation:pulse 2.5s infinite;
}
#to-top{
  position:fixed;bottom:20px;right:88px;
  width:50px;height:50px;
  background:var(--btn-dark-bg);color:var(--btn-dark-text);
  border:none;border-radius:50%;font-size:1.3rem;
  cursor:pointer;box-shadow:0 4px 12px var(--shadow);
  z-index:200;opacity:0;pointer-events:none;transition:.3s;
}
#to-top.show{opacity:1;pointer-events:auto}

/* ===================================================== */
/*  ОПЛАТА / QR                                          */
/* ===================================================== */
.pay-block{
  background:rgba(211,47,47,.06);border:2px solid #d32f2f;
  border-radius:14px;padding:20px;max-width:600px;
  margin:20px auto 0;text-align:center;
  animation:payGlow 1.6s infinite;
}
@keyframes payGlow{
  0%,100%{box-shadow:0 0 0 0 rgba(211,47,47,0)}
  50%{box-shadow:0 0 0 8px rgba(211,47,47,.25)}
}
.pay-check{
  display:inline-block;font-size:1.5rem;
  vertical-align:middle;animation:checkPop 1s infinite;
}
@keyframes checkPop{
  0%,100%{transform:scale(1)}
  50%{transform:scale(1.25)}
}
.pay-arrow{
  display:block;font-size:1.7rem;color:#d32f2f;
  margin:6px auto 2px;animation:arrowBounce 1.2s infinite;
}
@keyframes arrowBounce{
  0%,100%{transform:translateY(0)}
  50%{transform:translateY(8px)}
}
.pay-warn{color:#d32f2f;font-weight:bold;font-size:1.15rem;line-height:1.4}
.pay-amount{
  color:#d32f2f;font-size:1.35rem;font-weight:bold;
  display:inline-block;
}
.pay-copy{
  background:var(--btn-dark-bg);color:var(--btn-dark-text);
  font-weight:bold;border:none;border-radius:8px;
  padding:8px 14px;cursor:pointer;margin:8px 0;transition:.2s;
}
.pay-copy:hover{filter:brightness(1.15)}
.pay-qr{
  width:230px;height:230px;margin:14px auto;
  background:var(--photo-bg);border-radius:14px;
  overflow:hidden;box-shadow:0 2px 10px var(--shadow);
}
.pay-steps{
  color:var(--text-sec);font-size:.92rem;
  line-height:1.6;margin-top:10px;text-align:left;
}
.pay-steps b{color:var(--text-main)}

/* ===================================================== */
/*  ЛИЧНЫЕ КАБИНЕТЫ РАБОТЫ                               */
/* ===================================================== */
.job-dashboard{margin-top:10px}
.dash-grid{display:grid;grid-template-columns:1fr 2fr;gap:20px}
.job-dashboard h2{margin-bottom:8px}
.job-dashboard h3{color:var(--text-main);margin-bottom:8px}

/* ===================================================== */
/*  ЧАТ                                                  */
/* ===================================================== */
.chat-layout{
  display:grid;grid-template-columns:1fr 260px;
  gap:20px;margin-top:20px;
}
.chat-window{
  background:var(--card-bg);border:2px solid var(--border);
  border-radius:16px;overflow:hidden;
  display:flex;flex-direction:column;height:560px;
}
.chat-head{
  padding:12px 16px;border-bottom:1px solid var(--border);
  display:flex;justify-content:space-between;align-items:center;
  background:var(--chip-bg);font-weight:bold;
}
.chat-messages{
  flex:1;overflow-y:auto;padding:16px;
  display:flex;flex-direction:column;gap:12px;
}
.chat-messages::-webkit-scrollbar{width:8px}
.chat-messages::-webkit-scrollbar-thumb{
  background:var(--border);border-radius:4px;
}
.chat-input-area{
  border-top:1px solid var(--border);padding:12px;
  display:flex;gap:10px;background:var(--card-bg);
}
.chat-input-area input{flex:1;margin:0}
.chat-side{
  background:var(--card-bg);border:2px solid var(--border);
  border-radius:16px;padding:16px;height:fit-content;
  position:sticky;top:90px;
}
.chat-side h3{font-size:1.05rem;color:var(--text-main);margin-bottom:10px}

/* ===================================================== */
/*  КОМПАКТНЫЙ ЧЕК                                       */
/* ===================================================== */
.checkout-compact-container{
  max-width:1100px;margin:30px auto;padding:0 16px;
  display:grid;grid-template-columns:1fr 1fr;
  gap:24px;align-items:start;
}
.checkout-compact-container h2{
  margin-bottom:16px;color:var(--text-main);
}

/* ===================================================== */
/*  КОМАНДА (about.html)                                 */
/* ===================================================== */
.team-grid{
  display:grid;grid-template-columns:repeat(3,1fr);
  gap:16px;margin-bottom:10px;
}
.team-card{
  background:var(--card-bg);border:1px solid var(--border);
  border-radius:14px;padding:14px;text-align:center;
  box-shadow:0 2px 8px var(--shadow);
}
.team-photo{
  width:100%;aspect-ratio:1/1;background:var(--photo-bg);
  border-radius:10px;display:flex;align-items:center;
  justify-content:center;font-size:2rem;color:var(--text-sec);
  margin-bottom:10px;overflow:hidden;
}
.team-photo img{width:100%;height:100%;object-fit:cover}
.team-card b{display:block;margin-bottom:4px}
.team-card small{color:var(--text-sec);font-size:.85rem}

/* ===================================================== */
/*  АДМИНКА                                              */
/* ===================================================== */
.admin-tabs{
  display:flex;flex-wrap:wrap;gap:8px;
  margin-bottom:20px;border-bottom:1px solid var(--border);
  padding-bottom:12px;
}
.admin-tab{
  background:var(--chip-bg);border:2px solid var(--border);
  color:var(--text-main);padding:8px 14px;
  border-radius:10px;font-weight:bold;cursor:pointer;
  font-size:.9rem;transition:.2s;
}
.admin-tab:hover{border-color:var(--accent)}
.admin-tab.active{
  background:var(--nav-hover);border-color:var(--accent);
  color:var(--accent-dark);
}
.admin-panel{padding-top:8px}

.dash-stats{
  display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));
  gap:12px;margin-top:12px;
}
.dash-stat{
  background:var(--chip-bg);border-radius:12px;
  padding:16px;text-align:center;
  border:1px solid var(--border);
}
.dash-stat b{
  display:block;font-size:1.5rem;color:var(--accent-dark);
}
.dash-stat span{color:var(--text-sec);font-size:.85rem}

/* ===================================================== */
/*  АБЬЮЗ-БАННЕР И ЧАСТИЦЫ                               */
/* ===================================================== */
.abuse-banner{
  position:fixed;top:0;left:0;right:0;z-index:3000;
  background:linear-gradient(90deg,#ff5722,#ff9800,#ffc107,#ff9800,#ff5722);
  background-size:300% 100%;
  animation:abuseBg 3s linear infinite;
  color:#1a1a2e;font-weight:bold;
  padding:8px 16px;display:flex;justify-content:center;
  align-items:center;gap:16px;
  box-shadow:0 4px 18px rgba(255,87,34,.5);
  font-size:.95rem;
}
@keyframes abuseBg{
  0%{background-position:0% 50%}
  100%{background-position:300% 50%}
}
.abuse-banner .abuse-timer{
  background:rgba(0,0,0,.25);color:#fff;
  padding:2px 10px;border-radius:12px;
  font-variant-numeric:tabular-nums;
}

.abuse-particle{
  position:fixed;top:-30px;z-index:2999;
  pointer-events:none;font-size:22px;
  animation:abuseFall 6s linear forwards,abuseHue 4s linear infinite;
}
@keyframes abuseFall{
  0%{transform:translateY(0) rotate(0deg);opacity:1}
  100%{transform:translateY(110vh) rotate(720deg);opacity:.2}
}
@keyframes abuseHue{
  0%{filter:hue-rotate(0deg)}
  100%{filter:hue-rotate(360deg)}
}

/* ===================================================== */
/*  МЕДИА-ЗАПРОСЫ (основные)                             */
/* ===================================================== */
@media(max-width:900px){
  .checkout-compact-container{grid-template-columns:1fr;gap:20px}
}
@media(max-width:760px){
  .dash-grid{grid-template-columns:1fr}
  .chat-layout{grid-template-columns:1fr}
  .chat-side{position:static}
  .chat-window{height:460px}
}
@media(max-width:600px){
  .stats{grid-template-columns:repeat(2,1fr)}
  .hero{padding:36px 16px;border-radius:18px;margin:16px 10px}
  .hero h1{
    font-size:1.65rem;
    background:linear-gradient(90deg,#e65100,#ff9800,#ff5722);
    -webkit-background-clip:text;background-clip:text;
    color:transparent;margin-bottom:12px;
  }
  .hero p{font-size:1.02rem}
  .hero-fx span{font-size:1.5rem}
  .school-tag{font-size:.82rem;padding:5px 12px}
  .btn{font-size:1.05rem;padding:14px 28px}
  .pay-block{padding:16px 12px}
  .pay-qr{width:200px;height:200px}
  #to-top{bottom:14px;right:14px;width:44px;height:44px}
  .call-fab{bottom:14px;right:66px}
  .catalog{grid-template-columns:repeat(2,1fr);gap:12px}
  .card .photo{height:130px}
  .card .info{padding:10px}
  .card h3{font-size:.92rem}
  .card .btn{padding:8px;font-size:.9rem}
  .badge{font-size:.64rem;padding:3px 8px}

  .page-box{padding:20px 16px}
  .page-box h2{font-size:1.35rem}
  .job-dashboard h2{font-size:1.25rem}
  .chat-window{height:420px}
  .chat-head{font-size:.92rem;padding:10px 12px}
  .chat-messages{padding:12px}
  .checkout-compact-container{padding:0 12px;margin:20px auto}
  .checkout-compact-container h2{font-size:1.3rem}
  .pay-qr{width:180px;height:180px}
  .team-grid{grid-template-columns:1fr 1fr}
  .admin-tabs{gap:6px}
  .admin-tab{font-size:.78rem;padding:6px 9px}
  .abuse-banner{
    font-size:.8rem;padding:6px 8px;
    gap:8px;flex-wrap:wrap;
  }

  /* КОМПАКТНАЯ ШАПКА */
  header{padding:6px 10px}
  .menu{gap:4px!important;align-items:center;justify-content:center}
  .logo{font-size:1rem}
  .menu nav{
    flex-wrap:nowrap!important;overflow-x:auto;
    -webkit-overflow-scrolling:touch;scrollbar-width:none;
    max-width:100%;gap:6px!important;padding-bottom:2px;
  }
  .menu nav::-webkit-scrollbar{display:none}
  .menu nav a{
    padding:4px 8px!important;font-size:.78rem!important;
    white-space:nowrap;flex-shrink:0;
  }
  .auth-box{gap:4px}
  .auth-btn{padding:5px 9px!important;font-size:.78rem!important}
  .auth-btn.theme{padding:5px 7px!important}
  .auth-user{font-size:.78rem!important}
  .cart-link{padding:4px 6px!important;font-size:.8rem}
  .phone-link{
    font-size:.75rem!important;padding:4px 7px!important;
    display:inline-block;
  }
  .ticker{font-size:.78rem;padding:5px 0}
}
@media(max-width:420px){
  .phone-link{display:none}
}
/* === АБЬЮЗ: баннер внизу, не мешает меню === */
.abuse-banner{
  top:auto!important;
  bottom:0!important;
  left:0;
  right:0;
  border-radius:12px 12px 0 0;
  box-shadow:0 -4px 18px rgba(255,87,34,.5);
  padding-bottom:calc(8px + env(safe-area-inset-bottom, 0px));
}

/* чтобы кнопки "позвонить" и "наверх" не наезжали на баннер */
body.abuse-active .call-fab{ bottom:64px; }
body.abuse-active #to-top{ bottom:64px; }
