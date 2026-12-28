/* 온결 피부과의원 예약 앱 (가상 병원 · 컨셉 시안)
   홈 · 예약 4단계 · 예약 내역(변경 · 취소) · 병원 안내 */

const HOURS = { 0: null, 1: ["09:30", "19:00"], 2: ["09:30", "19:00"], 3: ["09:30", "21:00"], 4: ["09:30", "19:00"], 5: ["09:30", "19:00"], 6: ["09:30", "14:00"] };
const LUNCH = ["13:00", "14:00"]; // 토요일은 점심시간 없음
const SPECIAL = { "2026-12-31": ["09:30", "17:00"] };
const HOLI = ["2026-12-25", "2027-01-01", "2027-02-06", "2027-02-07", "2027-02-08", "2027-02-09"];
const TEL = "02-000-0000";
const MAX_DAYS = 30;
const W = ["일", "월", "화", "수", "목", "금", "토"];
const DOCS = {
  lee: { name: "이하은", role: "대표원장", mono: "이", off: [0, 4], field: "색소, 일반 피부 질환, 홍조" },
  jung: { name: "정민재", role: "원장", mono: "정", off: [0, 2], field: "여드름, 흉터, 탄력" },
};
const DEPTS = [
  { id: "general", name: "일반 피부 질환", desc: "습진, 두드러기, 사마귀 등" },
  { id: "pig", name: "기미 · 잡티", desc: "색소 진료 상담", doc: "lee" },
  { id: "acne", name: "여드름 · 흉터", desc: "여드름, 흉터 진료 상담", doc: "jung" },
  { id: "lift", name: "탄력 · 주름", desc: "탄력 진료 상담", doc: "jung" },
  { id: "red", name: "홍조 · 민감", desc: "붉어짐, 예민한 피부 상담", doc: "lee" },
  { id: "care", name: "피부 관리", desc: "관리 프로그램 상담" },
];
const USER = { name: "김하늘", tel: "010-1234-5678" }; // 샘플 회원

/* ---------- 날짜 · 시간 ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const pad = (n) => String(n).padStart(2, "0");
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const toMin = (t) => +t.slice(0, 2) * 60 + +t.slice(3);
const fromMin = (m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
const today0 = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
const nowMin = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };
const fmtDate = (s) => { const d = parse(s); return `${d.getMonth() + 1}월 ${d.getDate()}일 (${W[d.getDay()]})`; };
const fmtTime = (t) => { const h = +t.slice(0, 2); return `${h < 12 ? "오전" : "오후"} ${h > 12 ? h - 12 : h}:${t.slice(3)}`; };
const dday = (s) => { const n = Math.round((parse(s) - today0()) / 864e5); return n === 0 ? "오늘" : `D-${n}`; };
const deptOf = (id) => DEPTS.find((d) => d.id === id);

function hoursOf(s) {
  if (HOLI.includes(s)) return null;
  return SPECIAL[s] || HOURS[parse(s).getDay()];
}
function works(doc, s) { return !!hoursOf(s) && !DOCS[doc].off.includes(parse(s).getDay()); }
function slotsOf(s) {
  const h = hoursOf(s); if (!h) return [];
  const sat = parse(s).getDay() === 6, out = [];
  for (let m = toMin(h[0]); m <= toMin(h[1]) - 30; m += 30) {
    if (!sat && m >= toMin(LUNCH[0]) && m < toMin(LUNCH[1])) continue;
    out.push(fromMin(m));
  }
  return out;
}
/* 다른 환자 예약으로 마감된 시간 (샘플: 날짜 · 시간 · 의료진으로 정해지는 가짜 값) */
function takenByOthers(s, t, doc) {
  let h = 7; for (const c of s + t + doc) h = (h * 31 + c.charCodeAt(0)) % 9973;
  return h % 4 === 0;
}
function free(s, t, doc, skipId) {
  if (!works(doc, s)) return false;
  if (s === ymd(today0()) && toMin(t) < nowMin() + 30) return false;
  if (takenByOthers(s, t, doc)) return false;
  return !store.list.some((b) => b.status === "booked" && b.id !== skipId && b.date === s && b.time === t && b.doc === doc);
}
const docsFor = (doc) => (doc === "any" ? Object.keys(DOCS) : [doc]);
const slotFree = (s, t, doc, skipId) => docsFor(doc).some((d) => free(s, t, d, skipId));
const dayFree = (s, doc, skipId) => {
  const d = parse(s);
  if (d < today0() || d > addDays(today0(), MAX_DAYS)) return false;
  return slotsOf(s).some((t) => slotFree(s, t, doc, skipId));
};

function todayState() {
  const s = ymd(today0()), h = hoursOf(s), cur = nowMin();
  if (!h) return { cls: "is-off", text: "오늘은 휴진이에요", hours: "" };
  const hours = `${h[0]} – ${h[1]}`;
  if (cur < toMin(h[0])) return { cls: "is-off", text: "진료 시작 전이에요", hours };
  if (cur >= toMin(h[1])) return { cls: "is-off", text: "오늘 진료가 끝났어요", hours };
  if (parse(s).getDay() !== 6 && cur >= toMin(LUNCH[0]) && cur < toMin(LUNCH[1])) return { cls: "is-lunch", text: "지금은 점심시간이에요", hours };
  return { cls: "", text: "지금 진료 중이에요", hours };
}

/* ---------- 저장 (이 기기 안에만) ---------- */
const KEY = "ongyeol-app-v1";
const store = { list: [] };
function save() { try { localStorage.setItem(KEY, JSON.stringify(store.list)); } catch (_) {} }
function seed() {
  const past = (n) => { let d = addDays(today0(), -n); if (d.getDay() === 0) d = addDays(d, -1); return ymd(d); };
  const list = [
    { id: "s2", dept: "general", visit: "first", doc: "lee", date: past(63), time: "10:30", memo: "", status: "done" },
    { id: "s3", dept: "acne", visit: "re", doc: "jung", date: past(21), time: "15:00", memo: "", status: "done" },
  ];
  store.list = list;
  for (let i = 3; i < 20; i++) {
    const s = ymd(addDays(today0(), i));
    const t = slotsOf(s).find((x) => toMin(x) >= 600 && free(s, x, "lee"));
    if (works("lee", s) && t) { list.push({ id: "s1", dept: "pig", visit: "re", doc: "lee", date: s, time: t, memo: "", status: "booked" }); break; }
  }
  return list;
}
try { store.list = JSON.parse(localStorage.getItem(KEY)) || seed(); } catch (_) { store.list = seed(); }
save();

const isPast = (b) => { const d = parse(b.date); return d < today0() || (b.date === ymd(today0()) && toMin(b.time) < nowMin()); };
const upcoming = () => store.list.filter((b) => b.status === "booked" && !isPast(b)).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
const history = () => store.list.filter((b) => b.status !== "booked" || isPast(b)).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));

/* ---------- 아이콘 ---------- */
const IC = {
  cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17M12 13v5M9.5 15.5h5"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M9 8.5h6M9 12.5h6M9 16.5h3.5"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
  tel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M5 4h3.5l1.7 4.3-2.2 1.4a10 10 0 0 0 6.3 6.3l1.4-2.2L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5C10.6 20 4 13.4 3.5 5.6A1.5 1.5 0 0 1 5 4z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
};
const week = (doc) => `<div class="week" aria-label="진료 요일">${[1, 2, 3, 4, 5, 6].map((d) => `<span class="${DOCS[doc].off.includes(d) ? "" : "on"}">${W[d]}</span>`).join("")}</div>`;

/* ---------- 홈 ---------- */
function renderHome() {
  const st = todayState(), nx = upcoming()[0];
  $("#v-home").innerHTML = `
    <div class="top"><div class="logo"><i></i>온결 피부과의원</div><a class="icon-btn" href="tel:${TEL}" aria-label="병원에 전화하기">${IC.tel}</a></div>
    <div class="hello"><h1>안녕하세요,<br />${esc(USER.name)}님</h1><p class="now ${st.cls}"><i></i>${st.text}${st.hours ? `<span>${st.hours}</span>` : ""}</p></div>
    ${nx ? `
    <div class="next">
      <div class="next__top"><span>다음 예약</span><span class="dday">${dday(nx.date)}</span></div>
      <p class="next__when">${fmtDate(nx.date)} ${fmtTime(nx.time)}</p>
      <p class="next__who">${deptOf(nx.dept).name} · ${DOCS[nx.doc].name} ${DOCS[nx.doc].role}</p>
      <div class="next__btns"><button type="button" data-edit="${nx.id}">예약 변경</button><button type="button" data-tab="info" data-scroll="map">오시는 길</button></div>
    </div>` : `
    <div class="next next--empty"><div class="next__top"><span>다음 예약</span></div><p class="next__when">예정된 예약이 없어요</p><p>필요할 때 언제든 앱에서 예약하세요.</p></div>`}
    <button type="button" class="big-cta" data-tab="flow"><i>${IC.cal}</i><span><b>진료 예약하기</b><span>과목 · 의료진 · 시간을 골라 예약해요</span></span></button>
    <div class="quick">
      <button type="button" data-tab="history"><i>${IC.list}</i>예약 내역</button>
      <button type="button" data-tab="info" data-scroll="hours"><i>${IC.clock}</i>진료 시간</button>
      <button type="button" data-tab="info" data-scroll="map"><i>${IC.pin}</i>오시는 길</button>
      <a href="tel:${TEL}"><i>${IC.tel}</i>전화하기</a>
    </div>
    <div class="sec-t"><h2>병원 소식</h2></div>
    <article class="notice"><img src="images/lounge.jpg" alt="병원 대기 공간" /><div><small>공지</small><b>연말연시 진료 시간 안내</b><p>12월 31일(목)은 오후 5시까지 진료하고, 1월 1일(금)은 휴진해요.</p></div></article>
    <article class="notice" style="margin-top:12px"><div><small>첫 방문 안내</small><b>처음 오시나요?</b><p>신분증을 챙겨 예약 시간 10분 전까지 와 주세요. 접수 후 간단한 문진표를 작성해요.</p></div></article>
    <p class="fake">가상 병원으로 만든 컨셉 시안(샘플) 앱이에요.</p>`;
}

/* ---------- 예약 내역 ---------- */
let histTab = "up";
function bookingCard(b, past) {
  const st = b.status === "cancel" ? ["chip--cancel", "취소됨"] : past ? ["chip--done", "진료 완료"] : ["", "예약 확정"];
  return `<article class="bk${b.status === "cancel" ? " bk--cancel" : ""}">
    <div class="bk__top"><span class="chip ${st[0]}">${st[1]}</span>${!past ? `<small>${dday(b.date)}</small>` : ""}</div>
    <p class="bk__when">${fmtDate(b.date)} ${fmtTime(b.time)}</p>
    <dl><div><dt>진료 과목</dt><dd>${deptOf(b.dept).name} · ${b.visit === "first" ? "첫 방문" : "재진"}</dd></div><div><dt>의료진</dt><dd>${DOCS[b.doc].name} ${DOCS[b.doc].role}</dd></div>${b.memo ? `<div><dt>메모</dt><dd>${esc(b.memo)}</dd></div>` : ""}</dl>
    ${!past ? `<div class="bk__btns"><button type="button" class="btn btn--line" data-cancel="${b.id}">예약 취소</button><button type="button" class="btn btn--line" data-edit="${b.id}">예약 변경</button></div>` : ""}
  </article>`;
}
function renderHistory() {
  const up = upcoming(), past = history();
  const rows = histTab === "up" ? up : past;
  $("#v-history").innerHTML = `
    <div class="vh"><h1>예약 내역</h1></div>
    <div class="seg" role="tablist" aria-label="예약 구분">
      <button type="button" role="tab" data-hist="up" aria-selected="${histTab === "up"}">다가오는 예약 ${up.length}</button>
      <button type="button" role="tab" data-hist="past" aria-selected="${histTab === "past"}">지난 진료 ${past.length}</button>
    </div>
    <div role="tabpanel">${rows.length ? rows.map((b) => bookingCard(b, histTab === "past")).join("") : `<div class="empty"><p>${histTab === "up" ? "다가오는 예약이 없어요." : "지난 진료 기록이 없어요."}</p>${histTab === "up" ? '<button type="button" class="btn btn--blue" data-tab="flow">진료 예약하기</button>' : ""}</div>`}</div>`;
}

/* ---------- 병원 안내 ---------- */
function renderInfo() {
  const st = todayState(), td = parse(ymd(today0())).getDay();
  const rows = [["월", 1], ["화", 2], ["수", 3], ["목", 4], ["금", 5], ["토", 6], ["일 · 공휴일", 0]];
  $("#v-info").innerHTML = `
    <div class="info-hero"><img src="images/hero.jpg" alt="온결 피부과의원 진료실" /><div><h1>온결 피부과의원</h1><p>피부과 전문의 2인 진료 · 서울시 OO구 OO로 000, 3층</p></div></div>
    <div class="card card__row"><a class="btn btn--blue" href="tel:${TEL}">전화하기</a><button type="button" class="btn btn--line" data-scroll="map">오시는 길</button></div>
    <section class="card" id="hours"><h2>진료 시간</h2><p class="now ${st.cls}" style="background:var(--bg)"><i></i>${st.text}</p>
      <table class="hours"><tbody>${rows.map(([n, d]) => { const h = HOURS[d]; return `<tr class="${d === td ? "is-today" : ""}"><th scope="row">${n}</th><td>${h ? `<span class="num">${h[0]} – ${h[1]}</span>${d === 3 ? "<small>야간 진료</small>" : ""}` : "휴진"}${d === td ? "<small>오늘</small>" : ""}</td></tr>`; }).join("")}</tbody></table>
      <p class="hours-note">점심시간 13:00 – 14:00 (토요일 제외) · 접수는 진료 마감 30분 전까지 받아요.</p></section>
    <section class="card"><h2>의료진</h2>
      ${Object.keys(DOCS).map((k) => `<div class="doc"><span class="mono">${DOCS[k].mono}</span><div><b>${DOCS[k].name}<small>${DOCS[k].role} · 피부과 전문의</small></b><p>${DOCS[k].field}</p>${week(k)}</div></div>`).join("")}
    </section>
    <section class="card" id="map"><h2>오시는 길</h2>
      <div class="map"><svg viewBox="0 0 350 190" role="img" aria-label="병원 위치 약도"><rect width="350" height="190" fill="#eef0f4"/><path d="M0 120h350M140 0v190M260 0v190" stroke="#fff" stroke-width="16"/><path d="M0 50h140" stroke="#fff" stroke-width="9"/><rect x="18" y="66" width="104" height="38" rx="4" fill="#e2e5eb"/><rect x="158" y="18" width="86" height="84" rx="4" fill="#e2e5eb"/><rect x="158" y="136" width="86" height="40" rx="4" fill="#e2e5eb"/><rect x="276" y="20" width="60" height="82" rx="4" fill="#e2e5eb"/><circle cx="140" cy="120" r="10" fill="#fff" stroke="#8a919c" stroke-width="2"/><text x="140" y="124" text-anchor="middle" font-size="10" font-weight="700" fill="#4b5563">M</text><text x="90" y="146" font-size="11" fill="#4b5563" font-family="Pretendard Variable, sans-serif">OO역 2번 출구</text><circle cx="201" cy="60" r="20" fill="#1f3fc6" opacity=".16"/><circle cx="201" cy="60" r="9" fill="#1f3fc6"/><text x="201" y="96" text-anchor="middle" font-size="12" font-weight="700" fill="#111827" font-family="Pretendard Variable, sans-serif">온결 피부과의원</text></svg></div>
      <p class="addr">서울시 OO구 OO로 000, OO빌딩 3층<small>OO역 2번 출구에서 걸어서 3분 · 건물 지하 주차 1시간 무료</small></p>
      <button type="button" class="btn btn--line" style="margin-top:14px" data-maps>지도 앱에서 길 찾기</button>
    </section>
    <p class="fake">가상 병원 · 가상 인물로 만든 컨셉 시안(샘플)이에요.<br />주소와 전화번호는 예시예요.</p>`;
}

/* ---------- 화면 전환 ---------- */
let cur = "home";
function show(name, scrollTo) {
  cur = name;
  ["home", "history", "info"].forEach((v) => { const el = $(`#v-${v}`); el.hidden = v !== name; if (v !== name) el.innerHTML = ""; });
  document.querySelectorAll(".tabbar [data-tab]").forEach((b) => { if (b.dataset.tab === name) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
  ({ home: renderHome, history: renderHistory, info: renderInfo })[name]();
  const v = $(`#v-${name}`);
  v.scrollTop = 0;
  if (scrollTo) { const t = $("#" + scrollTo, v); if (t) v.scrollTop = t.offsetTop - 12; }
}
function refresh() { show(cur); }

let toastT;
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("is-on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("is-on"), 2400); }

/* ---------- 아래에서 올라오는 창 ---------- */
let sheetFocus = null;
function openSheet(html) {
  sheetFocus = document.activeElement;
  const s = $("#sheet"); s.innerHTML = html; s.setAttribute("aria-hidden", "false");
  $("#app").classList.add("is-sheet");
  (s.querySelector("[data-primary]") || s.querySelector("button"))?.focus();
}
function closeSheet() {
  $("#app").classList.remove("is-sheet"); $("#sheet").setAttribute("aria-hidden", "true");
  if (sheetFocus && document.contains(sheetFocus)) sheetFocus.focus();
}
function cancelSheet(id) {
  const b = store.list.find((x) => x.id === id);
  openSheet(`<h3 id="sheetT">예약을 취소할까요?</h3><p>취소한 예약은 되돌릴 수 없어요. 다시 진료를 원하시면 새로 예약해 주세요.</p>
    <dl class="sum"><div><dt>일시</dt><dd>${fmtDate(b.date)} ${fmtTime(b.time)}</dd></div><div><dt>진료 과목</dt><dd>${deptOf(b.dept).name}</dd></div><div><dt>의료진</dt><dd>${DOCS[b.doc].name} ${DOCS[b.doc].role}</dd></div></dl>
    <div class="sheet__btns"><button type="button" class="btn btn--line" data-close data-primary>닫기</button><button type="button" class="btn btn--red" data-cancel-ok="${id}">예약 취소</button></div>`);
  $("#sheet").setAttribute("aria-labelledby", "sheetT");
}
function termsSheet() {
  openSheet(`<h3 id="sheetT">개인정보 수집 · 이용 안내</h3><p>진료 예약을 위해 아래 정보를 받아요.</p>
    <table class="terms"><tbody>
      <tr><th scope="row">수집 항목</th><td>이름, 휴대폰 번호, 진료 과목, 예약 일시, 증상 메모(선택)</td></tr>
      <tr><th scope="row">이용 목적</th><td>진료 예약 확인, 예약 변경 · 취소 안내</td></tr>
      <tr><th scope="row">보관 기간</th><td>예약일로부터 1년 (관계 법령에 따라 보관이 필요한 경우 해당 기간)</td></tr>
    </tbody></table>
    <p>동의하지 않을 수 있지만, 동의하지 않으면 앱 예약은 할 수 없어요. 전화로 예약해 주세요.</p>
    <div class="sheet__btns one"><button type="button" class="btn btn--blue" data-agree-ok data-primary>동의하고 닫기</button></div>`);
  $("#sheet").setAttribute("aria-labelledby", "sheetT");
}

/* ---------- 예약 흐름 ---------- */
let F = null, flowFocus = null;
function openFlow(editId) {
  flowFocus = document.activeElement;
  const e = editId && store.list.find((b) => b.id === editId && b.status === "booked" && !isPast(b));
  if (editId && !e) return;
  const m = today0();
  F = e ? { step: 3, min: 3, dept: e.dept, visit: e.visit, doc: e.doc, date: null, time: null, memo: e.memo, name: USER.name, tel: USER.tel, agree: true, editId: e.id, month: new Date(m.getFullYear(), m.getMonth(), 1) }
        : { step: 1, min: 1, dept: null, visit: "first", doc: null, date: null, time: null, memo: "", name: USER.name, tel: USER.tel, agree: false, editId: null, month: new Date(m.getFullYear(), m.getMonth(), 1) };
  $("#flowTitle").textContent = e ? "예약 변경" : "진료 예약";
  const fl = $("#flow"); fl.classList.add("is-on"); fl.setAttribute("aria-hidden", "false");
  renderFlow(true);
  setTimeout(() => $("#flowClose").focus(), 50);
}
function closeFlow() {
  const fl = $("#flow"); fl.classList.remove("is-on"); fl.setAttribute("aria-hidden", "true");
  F = null; refresh();
  if (flowFocus && document.contains(flowFocus)) flowFocus.focus();
}
const stepHead = (n, t, lead) => `<p class="step-no">STEP ${n} / 4</p><h3>${t}</h3>${lead ? `<p class="lead">${lead}</p>` : ""}`;

function stepDept() {
  return stepHead(1, "어떤 진료를<br />받고 싶으세요?", "정확한 진료는 원장님이 직접 보고 안내해 드려요.") +
    `<div class="opt-list" role="radiogroup" aria-label="진료 과목">${DEPTS.map((d) => `<button type="button" class="opt" role="radio" data-dept="${d.id}" aria-checked="${F.dept === d.id}"><span><b>${d.name}</b><span>${d.desc}</span></span></button>`).join("")}</div>
    <p class="label" id="visitL">방문 구분</p>
    <div class="seg2" role="radiogroup" aria-labelledby="visitL"><button type="button" role="radio" data-visit="first" aria-checked="${F.visit === "first"}">첫 방문</button><button type="button" role="radio" data-visit="re" aria-checked="${F.visit === "re"}">재진</button></div>`;
}
function stepDoc() {
  const rec = deptOf(F.dept).doc;
  return stepHead(2, "진료받을 의료진을<br />골라 주세요", "") +
    `<div class="opt-list" role="radiogroup" aria-label="의료진">
      <button type="button" class="opt" role="radio" data-doc="any" aria-checked="${F.doc === "any"}"><span class="mono" style="background:var(--bg);color:var(--ink-2)">+</span><span><b>상관없어요</b><span>가장 빠른 시간의 의료진으로 예약해요</span></span></button>
      ${Object.keys(DOCS).map((k) => `<button type="button" class="opt" role="radio" data-doc="${k}" aria-checked="${F.doc === k}"><span class="mono">${DOCS[k].mono}</span><span><b>${DOCS[k].name} <small style="font-size:13px;font-weight:500;color:var(--mute)">${DOCS[k].role}</small>${rec === k ? ' <span class="chip" style="display:inline-flex;margin:0 0 0 4px;padding:3px 8px;font-size:11px">진료 분야</span>' : ""}</b><span>${DOCS[k].field}</span>${week(k)}</span></button>`).join("")}
    </div>`;
}
function stepTime() {
  const mo = F.month, y = mo.getFullYear(), m = mo.getMonth();
  const first = new Date(y, m, 1).getDay(), last = new Date(y, m + 1, 0).getDate();
  const t0 = today0(), maxD = addDays(t0, MAX_DAYS);
  const canPrev = new Date(y, m, 1) > new Date(t0.getFullYear(), t0.getMonth(), 1);
  const canNext = new Date(y, m + 1, 1) <= maxD;
  let days = "";
  for (let i = 0; i < first; i++) days += "<i></i>";
  for (let d = 1; d <= last; d++) {
    const s = ymd(new Date(y, m, d)), ok = dayFree(s, F.doc, F.editId);
    days += `<button type="button" data-date="${s}" aria-pressed="${F.date === s}" aria-label="${fmtDate(s)}${ok ? "" : " 예약 불가"}"${ok ? "" : " disabled"} class="${s === ymd(t0) ? "is-today" : ""}">${d}</button>`;
  }
  let slots = `<div class="no-slot">날짜를 먼저 골라 주세요.</div>`;
  if (F.date) {
    const all = slotsOf(F.date);
    const btn = (t) => { const ok = slotFree(F.date, t, F.doc, F.editId); return `<button type="button" data-time="${t}" aria-pressed="${F.time === t}"${ok ? "" : ' disabled aria-label="' + t + ' 마감"'}>${t}</button>`; };
    const am = all.filter((t) => toMin(t) < 720), pm = all.filter((t) => toMin(t) >= 720);
    slots = (am.length ? `<div class="slot-g"><p>오전</p><div class="slots">${am.map(btn).join("")}</div></div>` : "") + (pm.length ? `<div class="slot-g"><p>오후</p><div class="slots">${pm.map(btn).join("")}</div></div>` : "");
  }
  return stepHead(3, "언제 방문하실 건가요?", F.editId ? `지금 예약: ${(() => { const b = store.list.find((x) => x.id === F.editId); return `${fmtDate(b.date)} ${fmtTime(b.time)}`; })()}` : `${F.doc === "any" ? "의료진 상관없음" : DOCS[F.doc].name + " " + DOCS[F.doc].role} · 오늘부터 ${MAX_DAYS}일 안에서 고를 수 있어요.`) +
    `<div class="cal"><div class="cal__hd"><button type="button" data-month="-1" aria-label="이전 달"${canPrev ? "" : " disabled"}>${IC.prev}</button><b class="num">${y}. ${pad(m + 1)}</b><button type="button" data-month="1" aria-label="다음 달"${canNext ? "" : " disabled"}>${IC.next}</button></div>
      <div class="cal__grid">${W.map((w) => `<span>${w}</span>`).join("")}${days}</div>
      <p class="cal__legend">회색 날짜는 휴진이거나 예약이 모두 찼어요.</p></div>
    <div class="slots-t"><b>${F.date ? fmtDate(F.date) : "시간 선택"}</b><small>줄 그어진 시간은 마감</small></div>${slots}`;
}
function resolvedDoc() { return F.doc === "any" ? docsFor("any").find((d) => free(F.date, F.time, d, F.editId)) : F.doc; }
function stepConfirm() {
  const doc = resolvedDoc();
  return stepHead(4, F.editId ? "이 시간으로<br />바꿀까요?" : "예약 내용을<br />확인해 주세요", "") +
    `<dl class="sum">
      <div><dt>진료 과목</dt><dd>${deptOf(F.dept).name} · ${F.visit === "first" ? "첫 방문" : "재진"}</dd><button type="button" data-goto="1">변경</button></div>
      <div><dt>의료진</dt><dd>${DOCS[doc].name} ${DOCS[doc].role}${F.doc === "any" ? ' <small style="color:var(--mute);font-weight:500">(자동 배정)</small>' : ""}</dd><button type="button" data-goto="2">변경</button></div>
      <div><dt>일시</dt><dd>${fmtDate(F.date)} ${fmtTime(F.time)}</dd><button type="button" data-goto="3">변경</button></div>
    </dl>
    <div class="field" id="fName"><label for="iName">이름</label><input id="iName" value="${esc(F.name)}" autocomplete="name" aria-describedby="eName" /><p class="err" id="eName">이름을 입력해 주세요.</p></div>
    <div class="field" id="fTel"><label for="iTel">휴대폰 번호</label><input id="iTel" value="${esc(F.tel)}" inputmode="tel" autocomplete="tel" aria-describedby="eTel" /><p class="err" id="eTel">휴대폰 번호를 확인해 주세요.</p></div>
    <div class="field"><label for="iMemo">증상 메모<small>선택</small></label><textarea id="iMemo" maxlength="200" placeholder="불편한 부위나 시작된 시기를 적어 주시면 진료에 참고해요.">${esc(F.memo)}</textarea></div>
    ${F.editId ? "" : `<div class="agree${F.agreeErr ? " is-err" : ""}" id="fAgree"><input type="checkbox" id="iAgree"${F.agree ? " checked" : ""} aria-describedby="eAgree" /><label for="iAgree">(필수) 개인정보 수집 · 이용 동의</label><button type="button" data-terms>자세히 보기</button></div><p class="err" id="eAgree"${F.agreeErr ? ' style="display:block"' : ""}>개인정보 수집 · 이용에 동의해 주세요.</p>`}
    <p class="fine">예약 변경 · 취소는 앱의 예약 내역에서 할 수 있어요. 진료 당일 예약 시간보다 15분 넘게 늦으시면 다음 순서로 안내될 수 있어요.</p>`;
}
function stepDone() {
  const b = store.list.find((x) => x.id === F.doneId);
  return `<div class="done"><div class="done__ic">${IC.check}</div><h3>${F.editId ? "예약을 바꿨어요" : "예약이 완료됐어요"}</h3><p class="lead">${esc(b.name || USER.name)}님, ${fmtDate(b.date)}에 만나요.</p>
    <dl class="sum"><div><dt>일시</dt><dd>${fmtDate(b.date)} ${fmtTime(b.time)}</dd></div><div><dt>진료 과목</dt><dd>${deptOf(b.dept).name}</dd></div><div><dt>의료진</dt><dd>${DOCS[b.doc].name} ${DOCS[b.doc].role}</dd></div></dl>
    <p class="tip">${b.visit === "first" ? "첫 방문이시면 신분증을 챙겨 " : ""}예약 시간 10분 전까지 와 주세요.</p></div>`;
}

function renderFlow(top) {
  const body = $("#flowBody"), keep = top ? 0 : body.scrollTop;
  body.innerHTML = [null, stepDept, stepDoc, stepTime, stepConfirm, stepDone][F.step]();
  body.scrollTop = keep;
  $("#prog").style.width = `${Math.min(F.step, 4) * 25}%`;
  $("#flowBack").style.visibility = F.step === 5 ? "hidden" : "visible";
  $("#flowBack").setAttribute("aria-label", F.step > F.min ? "이전 단계" : "예약 닫기");
  const nb = $("#flowNext");
  nb.textContent = F.step === 4 ? (F.editId ? "이 시간으로 변경" : "예약하기") : F.step === 5 ? "예약 내역 보기" : "다음";
  nb.disabled = (F.step === 1 && !F.dept) || (F.step === 2 && !F.doc) || (F.step === 3 && !(F.date && F.time));
  const p = $("#picked");
  p.innerHTML = F.step === 3 && F.date && F.time ? `<b>${fmtDate(F.date)} ${fmtTime(F.time)}</b>을 골랐어요` : F.step === 2 && F.doc ? `<b>${F.doc === "any" ? "상관없음" : DOCS[F.doc].name + " " + DOCS[F.doc].role}</b>` : F.step === 1 && F.dept ? `<b>${deptOf(F.dept).name}</b> · ${F.visit === "first" ? "첫 방문" : "재진"}` : "";
}
function go(step) { F.step = step; if (step < F.min) F.min = step; renderFlow(true); }

function submit() {
  F.name = $("#iName").value.trim(); F.tel = $("#iTel").value.trim(); F.memo = $("#iMemo").value.trim();
  const okName = !!F.name, okTel = /^01[016789]-?\d{3,4}-?\d{4}$/.test(F.tel), okAgree = F.editId || $("#iAgree").checked;
  $("#fName").classList.toggle("is-err", !okName); $("#iName").setAttribute("aria-invalid", String(!okName));
  $("#fTel").classList.toggle("is-err", !okTel); $("#iTel").setAttribute("aria-invalid", String(!okTel));
  if (!F.editId) { $("#fAgree").classList.toggle("is-err", !okAgree); $("#eAgree").style.display = okAgree ? "" : "block"; }
  if (!okName) return $("#iName").focus();
  if (!okTel) return $("#iTel").focus();
  if (!okAgree) return $("#iAgree").focus();
  const doc = resolvedDoc();
  if (!doc) { toast("방금 마감된 시간이에요. 다른 시간을 골라 주세요."); F.time = null; return go(3); }
  if (F.editId) {
    const b = store.list.find((x) => x.id === F.editId);
    Object.assign(b, { dept: F.dept, visit: F.visit, doc, date: F.date, time: F.time, memo: F.memo, name: F.name, tel: F.tel });
    F.doneId = b.id;
  } else {
    const b = { id: "b" + Date.now(), dept: F.dept, visit: F.visit, doc, date: F.date, time: F.time, memo: F.memo, name: F.name, tel: F.tel, status: "booked" };
    store.list.push(b); F.doneId = b.id;
  }
  save(); go(5);
}

/* ---------- 이벤트 ---------- */
document.addEventListener("click", (e) => {
  const t = e.target.closest("button, a"); if (!t) return;
  const d = t.dataset;
  if (d.jump) { if (F) closeFlow(); if ($("#app").classList.contains("is-sheet")) closeSheet(); return d.jump === "flow" ? openFlow() : show(d.jump); }
  if (d.tab) { if (d.tab === "flow") return openFlow(); return show(d.tab, d.scroll); }
  if (d.scroll) { const v = $(`#v-${cur}`), el = $("#" + d.scroll, v); if (el) v.scrollTo({ top: el.offsetTop - 12, behavior: "smooth" }); return; }
  if (d.edit) return openFlow(d.edit);
  if (d.cancel) return cancelSheet(d.cancel);
  if (d.cancelOk) { const b = store.list.find((x) => x.id === d.cancelOk); b.status = "cancel"; save(); closeSheet(); refresh(); toast("예약을 취소했어요"); return; }
  if ("close" in d) return closeSheet();
  if ("terms" in d) return termsSheet();
  if ("agreeOk" in d) { closeSheet(); F.agree = true; F.agreeErr = false; const c = $("#iAgree"); if (c) { c.checked = true; $("#fAgree").classList.remove("is-err"); $("#eAgree").style.display = ""; c.focus(); } return; }
  if ("maps" in d) return toast("지도 앱으로 연결돼요 (샘플)");
  if (d.hist) { histTab = d.hist; renderHistory(); $(`[data-hist="${d.hist}"]`).focus(); return; }
  if (!F) return;
  const again = (sel) => { const n = $(sel); if (n && !n.disabled) n.focus(); };
  if (d.dept) { F.dept = d.dept; renderFlow(); return again(`[data-dept="${d.dept}"]`); }
  if (d.visit) { F.visit = d.visit; renderFlow(); return again(`[data-visit="${d.visit}"]`); }
  if (d.doc) { if (F.doc !== d.doc) { F.date = null; F.time = null; } F.doc = d.doc; renderFlow(); return again(`[data-doc="${d.doc}"]`); }
  if (d.month) { F.month = new Date(F.month.getFullYear(), F.month.getMonth() + +d.month, 1); renderFlow(); return again(`[data-month="${d.month}"]`); }
  if (d.date) { F.date = d.date; F.time = null; renderFlow(); return again(`[data-date="${d.date}"]`); }
  if (d.time) { F.time = d.time; renderFlow(); return again(`[data-time="${d.time}"]`); }
  if (d.goto) { F.agree = $("#iAgree")?.checked ?? F.agree; F.name = $("#iName")?.value ?? F.name; F.tel = $("#iTel")?.value ?? F.tel; F.memo = $("#iMemo")?.value ?? F.memo; return go(+d.goto); }
});
$("#flowNext").addEventListener("click", () => {
  if (F.step === 4) return submit();
  if (F.step === 5) { closeFlow(); histTab = "up"; return show("history"); }
  go(F.step + 1);
});
$("#flowBack").addEventListener("click", () => (F.step > F.min ? go(F.step - 1) : closeFlow()));
$("#flowClose").addEventListener("click", closeFlow);
$("#dim").addEventListener("click", closeSheet);
document.addEventListener("change", (e) => { if (e.target.id === "iAgree" && F) { F.agree = e.target.checked; if (F.agree) { $("#fAgree").classList.remove("is-err"); $("#eAgree").style.display = ""; } } });
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if ($("#app").classList.contains("is-sheet")) closeSheet(); else if (F) closeFlow();
});

show("home");
