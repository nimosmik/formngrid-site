/* 바른풀이 수학학원 (가상) — 홈페이지 공통 스크립트
   반 · 시간표 자료는 CLASSES 한 곳에서 관리하고, 홈 · 반 안내 · 시간표 · 상담 폼이 모두 여기서 읽어요. */

const TEL = "02-000-0000";
const DAYS = ["일", "월", "화", "수", "목", "금", "토"];

/* ---------- 반 (한 곳에서 관리) ---------- */
const CLASSES = [
  { id: "m1", name: "중1 기본반", lv: "중등부", topic: "정수와 유리수 · 문자와 식 · 일차방정식", t: "윤서진", slots: [[1, "16:30", "18:10"], [4, "16:30", "18:10"]], fee: 280000, now: 5 },
  { id: "m2", name: "중2 기본반", lv: "중등부", topic: "연립방정식 · 부등식 · 일차함수", t: "윤서진", slots: [[2, "16:30", "18:10"], [5, "16:30", "18:10"]], fee: 290000, now: 7 },
  { id: "m3", name: "중3 심화반", lv: "중등부", topic: "이차방정식 · 이차함수 · 고등 준비", t: "윤서진", slots: [[2, "18:30", "20:10"], [5, "18:30", "20:10"]], fee: 310000, now: 6 },
  { id: "h1", name: "고1 공통수학", lv: "고등부", topic: "다항식 · 방정식과 부등식 · 도형의 방정식", t: "한지우", slots: [[1, "18:30", "20:10"], [4, "18:30", "20:10"]], fee: 340000, now: 6 },
  { id: "h2", name: "고2 대수 · 미적분", lv: "고등부", topic: "지수 · 로그 · 삼각함수 · 수열 · 극한", t: "한지우", slots: [[3, "19:00", "20:40"], [6, "13:00", "14:40"]], fee: 360000, now: 4 },
];
const CLINIC = [
  { name: "오답 클리닉", lv: "클리닉", slots: [[3, "16:30", "18:30"]], note: "수강생 누구나 · 무료" },
  { name: "오답 클리닉", lv: "클리닉", slots: [[6, "15:00", "17:00"]], note: "수강생 누구나 · 무료" },
];
const CAP = 8;

/* ---------- 공지사항 ---------- */
const NEWS = [
  { id: 14, cat: "공지", pin: true, date: "2026-12-23", title: "연말연시 휴원 안내 (12월 31일 · 1월 1일)", body: [
    "12월 31일(목)과 1월 1일(금)은 휴원해요. 이 날짜의 수업은 아래처럼 보강해요.",
    ["월 · 목반 (중1 기본반, 고1 공통수학): 1월 2일(토) 오전 보강", "금요일반 (중2 기본반, 중3 심화반): 1월 6일(수) 보강"],
    "보강 시간은 반별 단체 문자로 따로 안내해 드려요." ] },
  { id: 13, cat: "일정", pin: true, date: "2026-12-14", title: "겨울방학 시간표 안내 (1월 5일 – 2월 27일)", body: [
    "겨울방학 동안은 학교 수업이 없어서 수업 시간을 조금 앞당겨요. 요일은 학기 중과 같아요.",
    [["반", "학기 중", "겨울방학"], ["중1 · 중2 기본반", "16:30 – 18:10", "14:00 – 15:40"], ["중3 심화반", "18:30 – 20:10", "16:00 – 17:40"], ["고1 공통수학", "18:30 – 20:10", "16:00 – 17:40"], ["고2 대수 · 미적분", "수 19:00 / 토 13:00", "수 18:00 / 토 13:00"]],
    "방학 중 오답 클리닉은 수요일 12:00 – 14:00으로 바뀌어요. 교습비는 학기 중과 같아요." ] },
  { id: 12, cat: "공지", date: "2026-12-09", title: "1월 새 학기 상담 일정 안내", body: [
    "1월부터 수업을 시작하려는 학생은 12월 안에 상담을 받아 주세요. 상담은 무료이고, 30분쯤 걸려요.",
    "상담 때 지금 학년 기준의 진단 문제를 15분 동안 풀어 보고, 결과를 보며 맞는 반을 함께 정해요. 정원이 찬 반은 대기 순서대로 연락드려요.",
    "상담 신청은 홈페이지의 [상담 · 오시는 길] 페이지나 전화로 해 주세요." ] },
  { id: 11, cat: "학습 안내", date: "2026-12-02", title: "기말고사 기간 질문 시간 운영", body: [
    "기말고사 2주 전부터는 수업 뒤 30분을 질문 시간으로 열어 둬요.",
    "학교 프린트나 교과서 문제도 가져오면 함께 봐요. 이때도 정답만 알려 주기보다, 학생이 풀이를 설명해 보도록 해요." ] },
  { id: 10, cat: "학습 안내", date: "2026-11-25", title: "주간 리포트 받는 방법 안내", body: [
    "주간 리포트는 매주 토요일 저녁에 학부모님 휴대폰으로 보내 드려요.",
    ["이번 주 배운 개념과 다음 주 진도", "수업별로 풀이를 스스로 설명했는지", "자주 틀린 유형과 담당 선생님 한마디"],
    "연락처가 바뀌었거나 리포트를 받지 못하셨다면 학원으로 전화해 주세요." ] },
  { id: 9, cat: "공지", date: "2026-11-18", title: "교습비 반환 기준 안내", body: [
    "교습비 반환은 학원의 설립 · 운영 및 과외교습에 관한 법률에서 정한 기준을 따라요. 반 · 시간표 페이지 아래쪽에서도 확인할 수 있어요.",
    [["그만두는 때", "돌려 드리는 금액"], ["수업 시작 전", "이미 낸 교습비 전액"], ["총 수업 시간의 1/3이 지나기 전", "이미 낸 교습비의 2/3"], ["1/3 ~ 1/2이 지나기 전", "이미 낸 교습비의 1/2"], ["1/2이 지난 뒤", "돌려 드리지 않아요"]],
    "교습 기간이 1개월 이내인 경우 기준이에요." ] },
  { id: 8, cat: "일정", date: "2026-11-10", title: "중3 겨울방학 고등 준비 과정 안내", body: [
    "중3 심화반은 겨울방학 동안 고1 공통수학 1단원(다항식)을 먼저 배워요. 따로 반을 열지 않고, 지금 반 그대로 진행해요.",
    "새로 들어오려는 중3 학생은 상담 때 진단 문제로 이차방정식 · 이차함수를 얼마나 이해했는지 먼저 확인해요." ] },
  { id: 7, cat: "학습 안내", date: "2026-11-03", title: "오답 클리닉 이용 방법", body: [
    "오답 클리닉은 수강생이면 누구나 추가 비용 없이 들어올 수 있어요.",
    ["수요일 16:30 – 18:30 · 토요일 15:00 – 17:00", "틀린 문제를 표시한 숙제나 시험지를 가져와요", "선생님과 1:1로 어디서부터 틀렸는지 찾아요"],
    "자리가 정해져 있지 않아서 오고 싶은 시간에 오면 돼요." ] },
  { id: 6, cat: "공지", date: "2026-10-27", title: "겨울학기 교재 안내", body: [
    "겨울학기에 쓰는 교재를 반별로 안내해 드려요. 교재비는 실제 구입 가격 그대로 받아요.",
    "교재는 첫 수업 날 나눠 드리고, 이미 가지고 있는 교재는 따로 사지 않아도 돼요." ] },
  { id: 5, cat: "학습 안내", date: "2026-10-20", title: "숙제는 얼마나, 어떻게 하나요", body: [
    "숙제는 수업 한 번에 30~40분 정도 걸리는 양이에요.",
    "다음 수업 첫 15분에 숙제 중 한 문제를 골라 설명하게 돼요. 그래서 답만 적기보다 풀이 과정을 꼭 남겨 오도록 해 주세요." ] },
  { id: 4, cat: "일정", date: "2026-10-12", title: "2학기 중간고사 기간 보강 일정", body: [
    "중간고사 기간에는 학교마다 시험 날짜가 달라서 반별로 보강 날짜를 따로 정해요.",
    "자세한 일정은 반별 단체 문자로 보내 드렸어요." ] },
  { id: 3, cat: "공지", date: "2026-10-05", title: "학원 출입 시간 안내", body: [
    "학생은 수업 시작 20분 전부터 학원에 들어올 수 있어요. 수업이 끝나면 학원 입구에서 학부모님께 하원 문자를 보내 드려요." ] },
];
const CATS = ["전체", "공지", "일정", "학습 안내"];

/* ---------- 도우미 ---------- */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const won = (n) => n.toLocaleString("ko-KR");
const dot = (d) => d.replace(/-/g, ".");
const toMin = (s) => +s.slice(0, 2) * 60 + +s.slice(3);
const tagCls = (c) => "tag" + (c === "공지" ? " tag--notice" : c === "일정" ? " tag--sched" : "");
const when = (c) => {
  const [a, b] = c.slots;
  return a[1] === b[1] ? `${DAYS[a[0]]} · ${DAYS[b[0]]} ${a[1]} – ${a[2]}` : c.slots.map((s) => `${DAYS[s[0]]} ${s[1]}`).join(" / ") + " (100분)";
};
const seats = (n) => `<span class="seat${CAP - n <= 1 ? " is-few" : ""}"><i>${Array.from({ length: CAP }, (_, i) => `<span${i < n ? "" : ' class="e"'}></span>`).join("")}</i>${n} / ${CAP}명${CAP - n <= 1 ? " · 1자리" : ""}</span>`;

/* ---------- 머리 · 꼬리 ---------- */
const PAGES = [
  ["about", "about.html", "학원 소개"],
  ["classes", "classes.html", "반 · 시간표"],
  ["system", "system.html", "학습 관리"],
  ["news", "news.html", "공지사항"],
  ["contact", "contact.html", "상담 · 오시는 길"],
];
const LOGO = `<svg viewBox="0 0 34 34" aria-hidden="true"><rect width="34" height="34" rx="9" fill="#111214"/><path d="M9 22.5l5-5 4 4 7-9" fill="none" stroke="#ffe14a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const page = document.body.dataset.page;

function header() {
  const nav = PAGES.map(([k, href, t]) => `<a href="${href}"${k === page ? ' class="is-on" aria-current="page"' : ""}>${t}</a>`).join("");
  document.body.insertAdjacentHTML("afterbegin", `
  <header class="hd"><div class="wrap">
    <a href="index.html" class="logo" aria-label="바른풀이 수학학원 홈">${LOGO}<span><b>바른풀이 수학학원</b><small>BAREUN MATH</small></span></a>
    <nav class="gnb" aria-label="주 메뉴">${nav}</nav>
    <a href="tel:${TEL.replace(/-/g, "")}" class="hd__tel">${TEL}</a>
    <a href="contact.html#form" class="btn btn--ink">상담 신청</a>
    <button class="menu-btn" type="button" aria-label="메뉴 열기" aria-expanded="false" aria-controls="mnav"><i></i></button>
  </div></header>
  <nav class="mnav" id="mnav" aria-label="모바일 메뉴">${nav}<a href="contact.html#form" class="btn btn--ink">상담 신청</a></nav>`);
  const btn = $(".menu-btn");
  btn.addEventListener("click", () => {
    const open = document.body.classList.toggle("is-menu");
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
  });
  $$(".mnav a").forEach((a) => a.addEventListener("click", () => document.body.classList.remove("is-menu")));
}

function footer() {
  document.body.insertAdjacentHTML("beforeend", `
  <footer class="ft"><div class="wrap">
    <div class="ft__top">
      <div>
        <a href="index.html" class="logo">${LOGO}<span><b>바른풀이 수학학원</b><small>BAREUN MATH</small></span></a>
        <p style="margin-top:18px">답보다 풀이를 먼저 보는 중 · 고등 수학학원.<br />한 반 최대 ${CAP}명, 두 선생님이 끝까지 맡아요.</p>
      </div>
      <div><h4>상담 시간</h4><dl>
        <div><dt>평일</dt><dd>14:00 – 21:00</dd></div>
        <div><dt>토요일</dt><dd>10:00 – 15:00</dd></div>
        <div><dt>일 · 공휴일</dt><dd>쉬어요</dd></div></dl></div>
      <div><h4>상담 전화</h4><a href="tel:${TEL.replace(/-/g, "")}" class="ft__tel">${TEL}</a></div>
    </div>
    <p class="ft__info">바른풀이 수학학원 (가상) · 원장 한지우 · 학원 등록번호 제0000호 (OO교육지원청) · 교습과목 수학<br />서울시 OO구 OO로 000, 4층 · 사업자등록번호 000-00-00000 · 교습비는 학원 안에 게시하고 있어요 (이 사이트의 교습비는 예시 금액).</p>
    <p class="ft__sample">이 사이트는 폼앤그리드가 가상 학원으로 만든 컨셉 포트폴리오(샘플)예요.</p>
  </div></footer>`);
}

/* ---------- 홈: 오늘 수업 ---------- */
function todayCard() {
  const box = $("#today");
  if (!box) return;
  const now = new Date();
  let d = now.getDay(), label = "오늘";
  const list = (day) => [...CLASSES, ...CLINIC].flatMap((c) => c.slots.filter((s) => s[0] === day).map((s) => ({ name: c.name, from: s[1], to: s[2] }))).sort((a, b) => toMin(a.from) - toMin(b.from));
  let items = list(d);
  if (!items.length) { d = (d + 1) % 7; label = "내일"; items = list(d); }
  box.innerHTML = `<small>TODAY'S CLASS</small><h3>${label}(${DAYS[d]}) 수업</h3><ul>${items.map((i) => `<li>${i.name}<span>${i.from}</span></li>`).join("")}</ul><p>${label === "오늘" ? "일요일은 쉬어요." : "오늘은 쉬는 날이에요."} 상담은 평일 14시부터 받아요.</p>`;
}

/* ---------- 반 표 ---------- */
function classTables() {
  $$("[data-classes]").forEach((root) => {
    const lv = root.dataset.classes, full = root.hasAttribute("data-full");
    const rows = CLASSES.filter((c) => !lv || c.lv === lv);
    root.innerHTML = `<table class="ctable"><thead><tr><th scope="col">반</th>${full ? '<th scope="col">담당</th>' : ""}<th scope="col">요일 · 시간</th><th scope="col">정원</th><th scope="col">월 교습비</th></tr></thead><tbody>${rows.map((c) => `
      <tr><td>${lv ? "" : `<span class="lv${c.lv === "고등부" ? " lv--h" : ""}">${c.lv}</span> `}<b class="n">${c.name}</b><small>${c.topic}</small></td>${full ? `<td data-l="담당">${c.t} 선생님</td>` : ""}<td data-l="요일 · 시간">${when(c)}</td><td data-l="정원">${seats(c.now)}</td><td data-l="월 교습비" class="fee">${won(c.fee)}<small>원</small></td></tr>`).join("")}</tbody></table>`;
  });
}

/* ---------- 주간 시간표 ---------- */
function timetable() {
  const root = $("#tt");
  if (!root) return;
  const START = 13 * 60, END = 21 * 60, PX = 1; // 1분 = 1px
  const today = new Date().getDay();
  const all = [...CLASSES.map((c) => ({ ...c, kind: c.lv === "고등부" ? "h" : "m" })), ...CLINIC.map((c) => ({ ...c, kind: "c" }))];
  const at = (day) => all.flatMap((c) => c.slots.filter((s) => s[0] === day).map((s) => ({ c, from: s[1], to: s[2] }))).sort((a, b) => toMin(a.from) - toMin(b.from));
  const times = Array.from({ length: 9 }, (_, i) => `<span style="top:${i * 60}px">${13 + i}:00</span>`).join("");
  let html = `<div></div>${[1, 2, 3, 4, 5, 6].map((d) => `<div class="tt__day${d === today ? " is-today" : ""}">${DAYS[d]}${d === today ? " · 오늘" : ""}</div>`).join("")}`;
  html += `<div class="tt__times" style="height:${(END - START) * PX}px">${times}</div>`;
  html += [1, 2, 3, 4, 5, 6].map((d) => `<div class="tt__col${d === today ? " is-today" : ""}" style="height:${(END - START) * PX}px">${at(d).map(({ c, from, to }) =>
    `<div class="blk blk--${c.kind}" data-lv="${c.lv}" style="top:${(toMin(from) - START) * PX + 4}px;height:${(toMin(to) - toMin(from)) * PX - 8}px"><b>${c.name}</b><span>${from} – ${to}</span>${c.t ? `<span>${c.t} 선생님</span>` : `<span>${c.note}</span>`}</div>`).join("")}</div>`).join("");
  root.innerHTML = html;
  const list = $("#ttList");
  list.innerHTML = [1, 2, 3, 4, 5, 6].map((d) => `<div class="tt-day"><h3>${DAYS[d]}요일${d === today ? ' <span class="tag tag--notice">오늘</span>' : ""}</h3><ul>${at(d).map(({ c, from, to }) => `<li class="${c.kind === "m" ? "" : c.kind}" data-lv="${c.lv}">${c.name}<span>${from} – ${to}</span></li>`).join("")}</ul></div>`).join("");
  $$("[data-tt]").forEach((b) => b.addEventListener("click", () => {
    const lv = b.dataset.tt;
    $$("[data-tt]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    $$("[data-lv]", root.parentNode).forEach((el) => el.classList.toggle("is-dim", lv !== "전체" && el.dataset.lv !== lv && el.dataset.lv !== "클리닉"));
  }));
}

/* ---------- 공지사항 ---------- */
function newsMini() {
  const box = $("#newsMini");
  if (!box) return;
  box.innerHTML = NEWS.slice(0, 5).map((n) => `<a href="news.html?id=${n.id}"><span class="${tagCls(n.cat)}">${n.cat}</span><h3>${esc(n.title)}</h3><time datetime="${n.date}">${dot(n.date)}</time></a>`).join("");
}

function board() {
  const root = $("#board");
  if (!root) return;
  const id = +new URLSearchParams(location.search).get("id");
  if (id) return article(root, id);
  const PER = 8;
  let cat = "전체", q = "", pageNo = 1;
  root.innerHTML = `
    <div class="board-tools">
      <div class="chips" role="group" aria-label="분류">${CATS.map((c, i) => `<button type="button" aria-pressed="${i === 0}" data-cat="${c}">${c}</button>`).join("")}</div>
      <form class="search" role="search"><input type="search" placeholder="제목이나 내용으로 찾기" aria-label="공지사항 검색" /><button type="submit" aria-label="검색"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="7" cy="7" r="5"/><path d="M11 11l3.5 3.5" stroke-linecap="round"/></svg></button></form>
    </div>
    <div class="board" id="boardList"></div>
    <div class="paging" id="paging"></div>`;
  const list = $("#boardList"), paging = $("#paging");
  const text = (n) => (n.title + " " + n.body.flat(2).join(" ")).toLowerCase();
  const draw = () => {
    const rows = NEWS.filter((n) => (cat === "전체" || n.cat === cat) && (!q || text(n).includes(q)));
    const pages = Math.max(1, Math.ceil(rows.length / PER));
    pageNo = Math.min(pageNo, pages);
    const show = rows.slice((pageNo - 1) * PER, pageNo * PER);
    list.innerHTML = show.length
      ? show.map((n) => `<a href="news.html?id=${n.id}"><span class="board__no${n.pin ? " is-pin" : ""}">${n.pin ? "중요" : n.id}</span><span class="${tagCls(n.cat)}">${n.cat}</span><h3>${esc(n.title)}</h3><time datetime="${n.date}">${dot(n.date)}</time></a>`).join("")
      : `<p class="board__empty">${q ? `‘${esc(q)}’에 맞는 글이 없어요. 다른 단어로 찾아보세요.` : "아직 글이 없어요."}</p>`;
    paging.innerHTML = pages > 1 ? Array.from({ length: pages }, (_, i) => `<button type="button" data-p="${i + 1}"${i + 1 === pageNo ? ' aria-current="page"' : ""} aria-label="${i + 1}쪽">${i + 1}</button>`).join("") : "";
  };
  $$("[data-cat]", root).forEach((b) => b.addEventListener("click", () => {
    cat = b.dataset.cat; pageNo = 1;
    $$("[data-cat]", root).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    draw();
  }));
  $(".search", root).addEventListener("submit", (e) => { e.preventDefault(); q = $("input", e.target).value.trim().toLowerCase(); pageNo = 1; draw(); });
  $(".search input", root).addEventListener("input", (e) => { if (!e.target.value) { q = ""; draw(); } });
  paging.addEventListener("click", (e) => { const b = e.target.closest("[data-p]"); if (b) { pageNo = +b.dataset.p; draw(); root.scrollIntoView({ behavior: "smooth" }); } });
  draw();
}

function article(root, id) {
  const i = NEWS.findIndex((n) => n.id === id);
  $(".ph p:not(.crumb)")?.remove();
  if (i < 0) { root.innerHTML = `<p class="board__empty">글을 찾을 수 없어요.</p><div class="article__list"><a href="news.html" class="btn btn--line">목록으로</a></div>`; return; }
  const n = NEWS[i], newer = NEWS[i - 1], older = NEWS[i + 1];
  document.title = `${n.title} — 바른풀이 수학학원`;
  const block = (b) => {
    if (!Array.isArray(b)) return `<p>${esc(b)}</p>`;
    if (Array.isArray(b[0])) return `<table><thead><tr>${b[0].map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${b.slice(1).map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    return `<ul>${b.map((li) => `<li>${esc(li)}</li>`).join("")}</ul>`;
  };
  root.innerHTML = `
    <article class="article">
      <header class="article__head"><span class="${tagCls(n.cat)}">${n.cat}</span><h1>${esc(n.title)}</h1><time datetime="${n.date}">${dot(n.date)}</time></header>
      <div class="article__body">${n.body.map(block).join("")}</div>
      <nav class="article__nav" aria-label="이전 글, 다음 글">
        ${newer ? `<a href="news.html?id=${newer.id}"><span>다음 글</span><b>${esc(newer.title)}</b></a>` : ""}
        ${older ? `<a href="news.html?id=${older.id}"><span>이전 글</span><b>${esc(older.title)}</b></a>` : ""}
      </nav>
      <div class="article__list"><a href="news.html" class="btn btn--line">목록으로</a></div>
    </article>`;
}

/* ---------- 수업 흐름 ---------- */
function flowSteps() {
  const steps = $$(".step");
  if (!steps.length) return;
  const bars = $$(".bar i");
  const pick = (i) => { steps.forEach((s, k) => s.setAttribute("aria-pressed", String(k === i))); bars.forEach((b, k) => b.classList.toggle("on", k === i)); };
  steps.forEach((s, i) => { s.addEventListener("click", () => pick(i)); s.addEventListener("mouseenter", () => pick(i)); });
  pick(0);
}

/* ---------- 상담 신청 ---------- */
function consult() {
  const form = $("#consultForm");
  if (!form) return;
  $("#cls").insertAdjacentHTML("beforeend", CLASSES.map((c) => `<option value="${c.id}">${c.name} (${when(c)})</option>`).join("") + '<option value="none">아직 모르겠어요</option>');
  const pre = new URLSearchParams(location.search).get("class");
  if (pre && CLASSES.some((c) => c.id === pre)) $("#cls").value = pre;
  let time = "";
  $$("[data-when]", form).forEach((b) => b.addEventListener("click", () => {
    time = time === b.dataset.when ? "" : b.dataset.when;
    $$("[data-when]", form).forEach((x) => x.setAttribute("aria-checked", String(x.dataset.when === time)));
  }));
  const clear = (e) => { const f = e.target.closest("[data-f]"); if (f) f.classList.remove("is-err"); };
  form.addEventListener("input", clear); form.addEventListener("change", clear);

  let back;
  const closePop = () => { document.body.classList.remove("is-pop"); back && back.focus(); };
  $("#openPop").addEventListener("click", () => { back = document.activeElement; document.body.classList.add("is-pop"); $("#popOk").focus(); });
  $("#popDim").addEventListener("click", closePop);
  $("#popOk").addEventListener("click", () => { $("#agree").checked = true; $('[data-f="agree"]').classList.remove("is-err"); closePop(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && document.body.classList.contains("is-pop")) closePop(); });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = (id) => $("#" + id).value.trim();
    const bad = { name: !v("name"), tel: !/^01[016789]\d{7,8}$/.test(v("tel").replace(/\D/g, "")), grade: !v("grade"), agree: !$("#agree").checked };
    Object.entries(bad).forEach(([k, b]) => { $(`[data-f="${k}"]`).classList.toggle("is-err", b); $("#" + k).setAttribute("aria-invalid", String(b)); });
    const first = Object.keys(bad).find((k) => bad[k]);
    if (first) { $("#" + first).focus(); return; }
    const c = CLASSES.find((x) => x.id === v("cls"));
    $("#formBody").hidden = true;
    const done = $("#formDone");
    done.hidden = false;
    $("#doneT").textContent = `${v("name")}님, 상담 신청을 받았어요`;
    $("#doneP").textContent = `${time ? time + "에 맞춰" : "상담 시간 안에"} 전화로 연락드릴게요.${c ? ` ${c.name} 자리와 상담 날짜를 함께 정해요.` : " 진단 문제를 풀어 본 뒤 맞는 반을 함께 정해요."}`;
    done.focus();
  });
  $("#again").addEventListener("click", () => { form.reset(); time = ""; $$("[data-when]", form).forEach((x) => x.setAttribute("aria-checked", "false")); $("#formBody").hidden = false; $("#formDone").hidden = true; $("#name").focus(); });
}

/* ---------- 나타나는 효과 ---------- */
function rise() {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  $$(".rise").forEach((el) => io.observe(el));
}

header();
footer();
todayCard();
classTables();
timetable();
newsMini();
board();
flowSteps();
consult();
rise();
