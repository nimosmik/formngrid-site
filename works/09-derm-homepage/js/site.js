/* 온결 피부과의원 (가상) — 공통 스크립트
   상단·하단 메뉴, 오늘 진료 시간, 소식 게시판, 진료 안내 탭, 문의 폼 */

/* ---------- 진료 시간 (한 곳에서 관리) ---------- */
const HOURS = { 0: null, 1: ["09:30", "19:00"], 2: ["09:30", "19:00"], 3: ["09:30", "21:00"], 4: ["09:30", "19:00"], 5: ["09:30", "19:00"], 6: ["09:30", "14:00"] };
const LUNCH = ["13:00", "14:00"]; // 토요일 제외
const TEL = "02-000-0000";
const toMin = (s) => +s.slice(0, 2) * 60 + +s.slice(3);

/* ---------- 소식 (게시판 글) ---------- */
const NEWS = [
  { id: 12, cat: "공지", pin: true, date: "2026-12-22", title: "연말연시 진료 시간 안내", body: [
    "연말연시 진료 시간을 안내해 드려요.",
    ["12월 31일(목): 09:30 – 17:00 (야간 진료 없음)", "1월 1일(금): 휴진", "1월 2일(토): 09:30 – 14:00 정상 진료"],
    "예약하신 분께는 따로 문자로도 안내해 드렸어요. 일정 변경이 필요하시면 전화로 말씀해 주세요." ] },
  { id: 11, cat: "공지", pin: true, date: "2026-11-30", title: "비급여 진료비용 안내가 새로 정리되었어요", body: [
    "진료 안내 페이지 아래쪽에 비급여 진료비용을 한눈에 볼 수 있도록 다시 정리했어요.",
    "표시된 금액은 1회 기준이며, 진단 후 필요한 횟수와 범위에 따라 달라질 수 있어요. 진료 전에 예상 비용을 먼저 안내해 드려요." ] },
  { id: 10, cat: "피부 칼럼", date: "2026-11-18", title: "겨울철 피부가 유난히 당기는 이유", body: [
    "겨울에는 공기가 건조하고 실내 난방까지 더해져 피부의 수분이 빠르게 날아가요.",
    "세안 후 3분 안에 보습제를 바르고, 너무 뜨거운 물로 오래 씻지 않는 것만으로도 당김이 줄어들 수 있어요.",
    "가려움이나 각질이 오래간다면 피부염일 수 있으니 진료를 받아 보세요." ] },
  { id: 9, cat: "진료 안내", date: "2026-10-27", title: "색소 진료 전에 꼭 알려 주세요", body: [
    "색소 진료 전에는 아래 내용을 의료진에게 알려 주세요. 진료 방법을 정하는 데 꼭 필요해요.",
    ["최근 2주 안에 햇빛에 오래 노출된 적이 있는지", "복용 중인 약 (특히 피부를 예민하게 만드는 약)", "임신 또는 임신 계획"],
    "진료 후에는 자외선 차단제를 꼼꼼히 발라 주세요." ] },
  { id: 8, cat: "피부 칼럼", date: "2026-10-02", title: "여드름, 짜도 될까요?", body: [
    "손으로 짜면 염증이 더 깊어지고 자국이 남기 쉬워요.",
    "붉고 아픈 여드름은 먼저 염증을 가라앉혀야 해요. 반복된다면 원인을 확인하고 생활 습관과 함께 관리하는 게 좋아요." ] },
  { id: 7, cat: "공지", date: "2026-09-14", title: "추석 연휴 휴진 안내", body: [
    "추석 연휴 기간에는 휴진해요. 연휴 다음 날부터 정상 진료해요.",
    "연휴 중 피부에 갑자기 문제가 생기면 가까운 응급실을 이용해 주세요." ] },
  { id: 6, cat: "진료 안내", date: "2026-08-20", title: "레이저 진료 후 관리 방법", body: [
    "레이저 진료 후에는 피부가 일시적으로 붉어지거나 예민해질 수 있어요.",
    ["당일에는 사우나, 찜질, 음주를 피해 주세요", "자외선 차단제를 2~3시간마다 덧발라 주세요", "딱지가 생기면 억지로 떼지 마세요"],
    "평소와 다른 통증이나 물집이 생기면 바로 연락 주세요." ] },
  { id: 5, cat: "피부 칼럼", date: "2026-07-09", title: "자외선 차단제, 얼마나 발라야 할까요?", body: [
    "얼굴 전체에 손가락 두 마디 정도 양을 바르는 게 좋아요.",
    "흐린 날과 실내에서도 자외선은 들어오기 때문에, 외출하지 않는 날에도 바르는 습관이 도움이 돼요." ] },
  { id: 4, cat: "진료 안내", date: "2026-06-11", title: "수요일 야간 진료를 시작해요", body: [
    "퇴근 후에도 진료받으실 수 있도록 매주 수요일은 저녁 9시까지 진료해요.",
    "야간 진료 시간에도 접수는 진료 종료 30분 전까지 받아요." ] },
  { id: 3, cat: "공지", date: "2026-05-02", title: "주차 안내가 바뀌었어요", body: [
    "건물 지하 주차장을 이용하실 수 있어요. 진료받으신 분은 접수처에서 1시간 무료 주차 등록을 해 드려요." ] },
  { id: 2, cat: "피부 칼럼", date: "2026-04-15", title: "민감한 피부, 화장품 바꿀 때 주의할 점", body: [
    "새 화장품은 귀 뒤나 턱 아래에 2~3일 먼저 발라 보고 괜찮을 때 사용해 주세요.",
    "한 번에 여러 제품을 바꾸면 무엇이 맞지 않는지 알기 어려워요. 하나씩 바꿔 보세요." ] },
  { id: 1, cat: "공지", date: "2026-03-03", title: "온결 피부과의원 홈페이지를 새로 열었어요", body: [
    "진료 안내, 비급여 진료비용, 진료 문의를 홈페이지에서 편하게 확인하실 수 있어요.",
    "궁금한 점은 언제든 전화로 문의해 주세요." ] },
];

/* ---------- 공통 머리 · 꼬리 ---------- */
const PAGES = [
  ["about", "about.html", "병원 소개"],
  ["clinic", "clinic.html", "진료 안내"],
  ["price", "clinic.html#price", "비급여 진료비"],
  ["news", "news.html", "소식"],
  ["visit", "visit.html", "문의 · 오시는 길"],
];
const LOGO = `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#1f3fc6"/><path d="M8 18.5c2.6-4.6 5.3-6.9 8-6.9s5.4 2.3 8 6.9" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="16" cy="21.5" r="2" fill="#fff"/></svg>`;
const page = document.body.dataset.page;

function header() {
  const nav = PAGES.map(([k, href, t]) => `<a href="${href}"${k === page ? ' class="is-on" aria-current="page"' : ""}>${t}</a>`).join("");
  document.body.insertAdjacentHTML("afterbegin", `
  <header class="hd"><div class="wrap">
    <a href="index.html" class="logo" aria-label="온결 피부과의원 홈">${LOGO}<span><b>온결 피부과의원</b><small>ONGYEOL DERMATOLOGY</small></span></a>
    <nav class="gnb" aria-label="주 메뉴">${nav}</nav>
    <a href="tel:${TEL.replace(/-/g, "")}" class="hd__tel">${TEL}</a>
    <a href="visit.html#contact" class="btn btn--blue">진료 문의</a>
    <button class="menu-btn" type="button" aria-label="메뉴 열기" aria-expanded="false" aria-controls="mnav"><i></i></button>
  </div></header>
  <nav class="mnav" id="mnav" aria-label="모바일 메뉴">${nav}<a href="visit.html#contact" class="btn btn--blue">진료 문의</a></nav>`);
  const btn = document.querySelector(".menu-btn");
  btn.addEventListener("click", () => {
    const open = document.body.classList.toggle("is-menu");
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
  });
  document.querySelectorAll(".mnav a").forEach((a) => a.addEventListener("click", () => document.body.classList.remove("is-menu")));
}

function footer() {
  document.body.insertAdjacentHTML("beforeend", `
  <footer class="ft"><div class="wrap">
    <div class="ft__top">
      <div>
        <a href="index.html" class="logo">${LOGO}<span><b>온결 피부과의원</b><small>ONGYEOL DERMATOLOGY</small></span></a>
        <p style="margin-top:18px">진단하고, 설명하고, 선택은 직접.<br />피부과 전문의가 진료하는 동네 피부과예요.</p>
      </div>
      <div><h4>진료 시간</h4><dl class="ft__hours">
        <div><dt>월 · 화 · 목 · 금</dt><dd>09:30 – 19:00</dd></div>
        <div><dt>수 (야간)</dt><dd>09:30 – 21:00</dd></div>
        <div><dt>토</dt><dd>09:30 – 14:00</dd></div>
        <div><dt>일 · 공휴일</dt><dd>휴진</dd></div></dl>
        <p style="margin-top:8px;font-size:13px">점심시간 13:00 – 14:00 (토요일 제외)</p></div>
      <div><h4>전화 예약 · 문의</h4><a href="tel:${TEL.replace(/-/g, "")}" class="ft__tel">${TEL}</a></div>
    </div>
    <p class="ft__legal"><b>안내</b>모든 진료는 개인의 피부 상태에 따라 결과가 다를 수 있으며, 붉어짐 · 부기 · 멍 · 색소 침착 등의 부작용이 생길 수 있어요. 진료 전 의료진과 충분히 상담하세요.</p>
    <p class="ft__info">온결 피부과의원 (가상) · 대표원장 이하은 · 사업자등록번호 000-00-00000 · 서울시 OO구 OO로 000, 3층 · 전화 ${TEL}</p>
    <p class="ft__sample">이 사이트는 폼앤그리드가 가상 브랜드로 만든 컨셉 포트폴리오(샘플)이며, 실제 의료기관이 아니에요.</p>
  </div></footer>`);
}

/* ---------- 오늘 진료 상태 ---------- */
function todayState(now = new Date()) {
  const d = now.getDay(), h = HOURS[d], cur = now.getHours() * 60 + now.getMinutes();
  if (!h) return { cls: "is-off", text: "오늘은 휴진이에요", hours: "휴진" };
  const hours = `${h[0]} – ${h[1]}`;
  if (cur < toMin(h[0])) return { cls: "is-off", text: "진료 시작 전이에요", hours };
  if (cur >= toMin(h[1])) return { cls: "is-off", text: "오늘 진료가 끝났어요", hours };
  if (d !== 6 && cur >= toMin(LUNCH[0]) && cur < toMin(LUNCH[1])) return { cls: "is-lunch", text: "지금은 점심시간이에요", hours };
  return { cls: "", text: "지금 진료 중이에요", hours };
}
function markToday() {
  const d = String(new Date().getDay());
  document.querySelectorAll("[data-day]").forEach((el) => el.classList.toggle("is-today", el.dataset.day.split(",").includes(d)));
  const st = todayState();
  document.querySelectorAll("[data-now]").forEach((el) => { el.className = "now__st " + st.cls; el.innerHTML = `<i></i>${st.text}`; });
  document.querySelectorAll("[data-now-hours]").forEach((el) => { el.textContent = st.hours === "휴진" ? "오늘 휴진" : st.hours; });
}

/* ---------- 소식 ---------- */
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const catCls = (c) => "cat cat--" + c.split(" ")[0];
const dot = (s) => s.replace(/-/g, ".");

function newsMini() {
  const box = document.getElementById("newsMini");
  if (!box) return;
  box.innerHTML = NEWS.slice(0, 4).map((n) => `<a href="news.html?id=${n.id}"><span class="${catCls(n.cat)}">${n.cat}</span><h3>${esc(n.title)}</h3><time datetime="${n.date}">${dot(n.date)}</time></a>`).join("");
}

function board() {
  const root = document.getElementById("board");
  if (!root) return;
  const id = +new URLSearchParams(location.search).get("id");
  if (id) return article(root, id);
  const PER = 8;
  let cat = "전체", q = "", pageNo = 1;
  root.innerHTML = `
    <div class="board-tools">
      <div class="chips" role="group" aria-label="분류">${["전체", "공지", "진료 안내", "피부 칼럼"].map((c, i) => `<button type="button" aria-pressed="${i === 0}" data-cat="${c}">${c}</button>`).join("")}</div>
      <form class="search" role="search"><input type="search" placeholder="제목이나 내용으로 찾기" aria-label="소식 검색" /><button type="submit" aria-label="검색"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="7" cy="7" r="5"/><path d="M11 11l3.5 3.5" stroke-linecap="round"/></svg></button></form>
    </div>
    <div class="board" id="boardList"></div>
    <div class="paging" id="paging"></div>`;
  const list = root.querySelector("#boardList"), paging = root.querySelector("#paging");
  const text = (n) => (n.title + " " + n.body.flat().join(" ")).toLowerCase();
  const draw = () => {
    const rows = NEWS.filter((n) => (cat === "전체" || n.cat === cat) && (!q || text(n).includes(q)));
    const pages = Math.max(1, Math.ceil(rows.length / PER));
    pageNo = Math.min(pageNo, pages);
    const show = rows.slice((pageNo - 1) * PER, pageNo * PER);
    list.innerHTML = show.length
      ? show.map((n) => `<a href="news.html?id=${n.id}"><span class="board__no">${n.pin ? "공지" : n.id}</span><span class="${catCls(n.cat)}">${n.cat}</span><h3>${n.pin ? '<span class="pin">[중요]</span>' : ""}${esc(n.title)}</h3><time datetime="${n.date}">${dot(n.date)}</time></a>`).join("")
      : `<p class="board__empty">‘${esc(q)}’에 맞는 글이 없어요. 다른 단어로 찾아보세요.</p>`;
    paging.innerHTML = pages > 1 ? Array.from({ length: pages }, (_, i) => `<button type="button" data-p="${i + 1}"${i + 1 === pageNo ? ' aria-current="page"' : ""} aria-label="${i + 1}쪽">${i + 1}</button>`).join("") : "";
  };
  root.querySelectorAll("[data-cat]").forEach((b) => b.addEventListener("click", () => {
    cat = b.dataset.cat; pageNo = 1;
    root.querySelectorAll("[data-cat]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    draw();
  }));
  root.querySelector(".search").addEventListener("submit", (e) => { e.preventDefault(); q = e.target.querySelector("input").value.trim().toLowerCase(); pageNo = 1; draw(); });
  root.querySelector(".search input").addEventListener("input", (e) => { if (!e.target.value) { q = ""; draw(); } });
  paging.addEventListener("click", (e) => { const b = e.target.closest("[data-p]"); if (b) { pageNo = +b.dataset.p; draw(); root.scrollIntoView({ behavior: "smooth" }); } });
  draw();
}

function article(root, id) {
  const i = NEWS.findIndex((n) => n.id === id);
  const head = document.querySelector(".ph");
  if (i < 0) { root.innerHTML = `<p class="board__empty">글을 찾을 수 없어요.</p><div class="article__list"><a href="news.html" class="btn btn--line">목록으로</a></div>`; return; }
  const n = NEWS[i], newer = NEWS[i - 1], older = NEWS[i + 1];
  document.title = `${n.title} — 온결 피부과의원`;
  if (head) head.querySelector("p:not(.crumb)")?.remove();
  const body = n.body.map((b) => Array.isArray(b) ? `<ul>${b.map((li) => `<li>${esc(li)}</li>`).join("")}</ul>` : `<p>${esc(b)}</p>`).join("");
  root.innerHTML = `
    <article class="article">
      <header class="article__head"><span class="${catCls(n.cat)}">${n.cat}</span><h1>${esc(n.title)}</h1><time datetime="${n.date}">${dot(n.date)}</time></header>
      <div class="article__body">${body}</div>
      <nav class="article__nav" aria-label="이전 글, 다음 글">
        ${newer ? `<a href="news.html?id=${newer.id}"><span>다음 글</span><b>${esc(newer.title)}</b></a>` : ""}
        ${older ? `<a href="news.html?id=${older.id}"><span>이전 글</span><b>${esc(older.title)}</b></a>` : ""}
      </nav>
      <div class="article__list"><a href="news.html" class="btn btn--line">목록으로</a></div>
    </article>`;
}

/* ---------- 진료 안내 탭 ---------- */
function clinicTabs() {
  const nav = document.querySelector(".tx__nav");
  if (!nav) return;
  const tabs = [...nav.querySelectorAll("[role=tab]")];
  const show = (key, focus) => {
    tabs.forEach((t) => {
      const on = t.dataset.key === key;
      t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1;
      document.getElementById("p-" + t.dataset.key).hidden = !on;
      if (on && focus) t.focus();
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => { show(t.dataset.key); history.replaceState(null, "", "#" + t.dataset.key); });
    t.addEventListener("keydown", (e) => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      const n = tabs[(i + d + tabs.length) % tabs.length];
      show(n.dataset.key, true);
    });
  });
  const fromHash = () => { const k = location.hash.slice(1); if (tabs.some((t) => t.dataset.key === k)) show(k); };
  fromHash();
  addEventListener("hashchange", fromHash);
}

/* ---------- 문의 폼 ---------- */
function contact() {
  const form = document.getElementById("contactForm");
  if (!form) return;
  const clear = (e) => { const f = e.target.closest("[data-f]"); if (f) f.classList.remove("is-err"); };
  form.addEventListener("change", clear);
  form.addEventListener("input", clear);
  form.querySelector("#agreeMore").addEventListener("click", (e) => {
    const box = form.querySelector("#agreeBox"); box.hidden = !box.hidden;
    e.currentTarget.setAttribute("aria-expanded", String(!box.hidden));
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = (n) => (form.elements[n].value || "").trim();
    const bad = {
      dept: !form.querySelector("[name=dept]:checked"),
      name: !v("name"),
      tel: !/^0\d{8,10}$/.test(v("tel").replace(/\D/g, "")),
      agree: !form.elements.agree.checked,
    };
    Object.entries(bad).forEach(([k, b]) => form.querySelector(`[data-f="${k}"]`).classList.toggle("is-err", b));
    const first = Object.keys(bad).find((k) => bad[k]);
    if (first) { form.querySelector(`[data-f="${first}"]`).scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    form.querySelector("#doneMsg").textContent = `${v("name")}님, 문의를 받았어요. 진료 시간 안에 전화로 연락드릴게요.`;
    form.querySelector(".form__body").hidden = true; form.querySelector(".done").hidden = false;
    form.scrollIntoView({ behavior: "smooth" });
  });
  form.querySelector("#again").addEventListener("click", () => {
    form.reset();
    form.querySelector(".form__body").hidden = false; form.querySelector(".done").hidden = true;
  });
}

header();
footer();
markToday();
newsMini();
board();
clinicTabs();
contact();
