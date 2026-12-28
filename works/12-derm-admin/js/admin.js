/* 온결 피부과의원 예약 · 접수 관리 (가상 병원 · 가상 환자 · 컨셉 시안)
   오늘 접수 · 예약 캘린더 · 환자 목록 · 예약 추가/변경/취소 */

const HOURS = { 0: null, 1: ["09:30", "19:00"], 2: ["09:30", "19:00"], 3: ["09:30", "21:00"], 4: ["09:30", "19:00"], 5: ["09:30", "19:00"], 6: ["09:30", "14:00"] };
const LUNCH = ["13:00", "14:00"];
const SPECIAL = { "2026-12-31": ["09:30", "17:00"] };
const HOLI = ["2026-12-25", "2027-01-01", "2027-02-06", "2027-02-07", "2027-02-08", "2027-02-09"];
const W = ["일", "월", "화", "수", "목", "금", "토"];
const DOCS = {
  lee: { name: "이하은", role: "대표원장", off: [0, 4], color: "var(--blue)", depts: ["pig", "general", "red"] },
  jung: { name: "정민재", role: "원장", off: [0, 2], color: "var(--vio)", depts: ["acne", "lift", "care"] },
};
const DEPTS = { general: "일반 피부 질환", pig: "기미 · 잡티", acne: "여드름 · 흉터", lift: "탄력 · 주름", red: "홍조 · 민감", care: "피부 관리" };
const ST = { booked: "예약", arrived: "접수 대기", in: "진료 중", done: "진료 완료", cancel: "취소", noshow: "노쇼" };
const SRC = { app: "앱", tel: "전화", walk: "방문" };
const NAMES = ["김하늘", "이서준", "박지민", "최유나", "정다은", "강민호", "조수빈", "윤서연", "장현우", "임지아", "한도윤", "오하린", "서지호", "신예린", "권태윤", "황보람", "안소율", "송민재", "류하준", "전나연", "홍지원", "고은채", "문시우", "양채원", "배준서", "백소희", "허윤호", "남궁별", "노아린", "하승민", "곽다인", "성우진", "차유진", "주하은", "우시현", "구민서", "민재희", "진서아", "유건우", "나예준", "도하람", "변서윤", "엄지후", "탁예나", "석민규", "봉수아"];
const MEMOS = ["볼 쪽이 자주 붉어져요", "지난번 처방 연고 다 썼어요", "턱 주변 트러블", "양쪽 광대 색소 상담", "진료 후 관리 상담 희망", "팔에 가려운 발진", "보호자 동반 예정", "주차 문의함"];

/* ---------- 날짜 ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const pad = (n) => String(n).padStart(2, "0");
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const toMin = (t) => +t.slice(0, 2) * 60 + +t.slice(3);
const fromMin = (m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
const fmtDate = (s) => { const d = parse(s); return `${d.getMonth() + 1}월 ${d.getDate()}일 (${W[d.getDay()]})`; };
const fmtDot = (s) => { const d = parse(s); return `${d.getFullYear() % 100}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`; };
const nowHM = () => { const n = new Date(); return `${pad(n.getHours())}:${pad(n.getMinutes())}`; };
const mask = (t) => t.replace(/^(\d{3})-(\d{3,4})-(\d{4})$/, (_, a, b, c) => `${a}-${"*".repeat(b.length)}-${c}`);
const fmtTel = (v) => { const d = v.replace(/\D/g, ""); return d.length === 11 ? `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}` : d.length === 10 ? `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}` : v.trim(); };

const hoursOf = (s) => (HOLI.includes(s) ? null : SPECIAL[s] || HOURS[parse(s).getDay()]);
const works = (doc, s) => !!hoursOf(s) && !DOCS[doc].off.includes(parse(s).getDay());
function slotsOf(s) {
  const h = hoursOf(s); if (!h) return [];
  const sat = parse(s).getDay() === 6, out = [];
  for (let m = toMin(h[0]); m <= toMin(h[1]) - 30; m += 30) {
    if (!sat && m >= toMin(LUNCH[0]) && m < toMin(LUNCH[1])) continue;
    out.push(fromMin(m));
  }
  return out;
}

/* 오늘 (병원이 쉬는 날이면 다음 진료일) */
let BASE = new Date(); BASE = new Date(BASE.getFullYear(), BASE.getMonth(), BASE.getDate());
while (!hoursOf(ymd(BASE))) BASE = addDays(BASE, 1);
const TODAY = ymd(BASE);

/* ---------- 샘플 데이터 ---------- */
function rng(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function generate() {
  const r = rng(20261228), pick = (a) => a[Math.floor(r() * a.length)];
  const patients = NAMES.map((n, i) => ({ id: "p" + (i + 1), name: n, tel: `010-${1000 + Math.floor(r() * 9000)}-${1000 + Math.floor(r() * 9000)}` }));
  const bookings = []; let k = 1;
  for (let off = -42; off <= 21; off++) {
    const s = ymd(addDays(BASE, off)); if (!hoursOf(s)) continue;
    const p = off < 0 ? 0.42 : off === 0 ? 0.74 : Math.max(0.12, 0.55 - off * 0.02);
    const used = new Set();
    for (const doc of ["lee", "jung"]) {
      if (!works(doc, s)) continue;
      for (const t of slotsOf(s)) {
        const must = off === 0 && toMin(t) >= 600 && toMin(t) <= 690; // 샘플: 지금 진료 중 · 대기 환자가 보이도록
        if (r() > p && !must) continue;
        let pi, tries = 0; do { pi = Math.floor(r() * patients.length); } while (used.has(pi) && ++tries < 60);
        if (used.has(pi)) continue; used.add(pi);
        let status = "booked", arrivedAt = "";
        const x = r(), m = toMin(t);
        if (off < 0) status = x < 0.05 ? "noshow" : x < 0.1 ? "cancel" : "done";
        else if (off > 0) status = x < 0.04 ? "cancel" : "booked";
        else if (m < 630) status = x < 0.08 ? "noshow" : "done";
        else if (m === 630) { status = "in"; arrivedAt = fromMin(m - 12); }
        else if (m <= 690) { status = "arrived"; arrivedAt = fromMin(m - 20 + Math.floor(x * 10)); }
        bookings.push({ id: "b" + k++, pid: patients[pi].id, dept: r() < 0.7 ? pick(DOCS[doc].depts) : pick(Object.keys(DEPTS)), doc, date: s, time: t, src: r() < 0.55 ? "app" : r() < 0.8 ? "tel" : "walk", memo: r() < 0.22 ? pick(MEMOS) : "", status, arrivedAt });
      }
    }
  }
  return { base: TODAY, patients, bookings, seq: k };
}
const KEY = "ongyeol-admin-v2";
let DB;
try { DB = JSON.parse(localStorage.getItem(KEY)); } catch (_) {}
if (!DB || DB.base !== TODAY) DB = generate();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (_) {} };
save();

const P = (id) => DB.patients.find((p) => p.id === id);
const B = (id) => DB.bookings.find((b) => b.id === id);
const active = (b) => b.status !== "cancel" && b.status !== "noshow";
const key = (b) => b.date + b.time;
const isFirst = (b) => !DB.bookings.some((x) => x.pid === b.pid && x.status === "done" && key(x) < key(b));
const taken = (s, t, doc, skip) => DB.bookings.some((b) => b.id !== skip && b.date === s && b.time === t && b.doc === doc && b.status !== "cancel");
const docLabel = (d) => `${DOCS[d].name} ${DOCS[d].role}`;
const dot = (d) => `<span class="doc-dot"><i style="background:${DOCS[d].color}"></i>${DOCS[d].name}</span>`;
const stTag = (s) => `<span class="st st--${s}">${ST[s]}</span>`;

/* ---------- 공통 ---------- */
let toastT;
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("is-on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("is-on"), 2400); }
const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
let lastFocus = null;
function openLayer(id, html) {
  if (!$(".drawer.is-on, .modal.is-on")) lastFocus = document.activeElement;
  ["drawer", "modal"].forEach((x) => { if (x !== id) { $("#" + x).classList.remove("is-on"); $("#" + x).setAttribute("aria-hidden", "true"); } });
  const el = $("#" + id); el.innerHTML = html; el.classList.add("is-on"); el.setAttribute("aria-hidden", "false");
  $("#dim").classList.add("is-on");
  setTimeout(() => (el.querySelector("[data-autofocus]") || el.querySelector(".x-btn")).focus(), 30);
}
function closeLayers() {
  $$(".drawer, .modal").forEach((el) => { el.classList.remove("is-on"); el.setAttribute("aria-hidden", "true"); });
  $("#dim").classList.remove("is-on");
  if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
}

/* ---------- 오늘 접수 ---------- */
let tDoc = "all", tSt = "all";
function renderToday() {
  const all = DB.bookings.filter((b) => b.date === TODAY).sort((a, b) => a.time.localeCompare(b.time) || a.doc.localeCompare(b.doc));
  const n = (f) => all.filter(f).length;
  const stats = [["all", "전체 예약", "var(--ink)", all.length], ["arrived", "접수 대기", "var(--amber)", n((b) => b.status === "arrived")], ["in", "진료 중", "var(--blue)", n((b) => b.status === "in")], ["done", "진료 완료", "var(--green)", n((b) => b.status === "done")], ["off", "취소 · 노쇼", "var(--red)", n((b) => !active(b))]];
  const rows = all.filter((b) => (tDoc === "all" || b.doc === tDoc) && (tSt === "all" || (tSt === "off" ? !active(b) : b.status === tSt)));
  const act = { booked: "접수하기", arrived: "진료 시작", in: "진료 완료" };
  const docs = Object.keys(DOCS).filter((d) => works(d, TODAY));
  $("#page").innerHTML = `
    <div class="stats" role="group" aria-label="상태로 거르기">${stats.map(([k, l, c, v]) => `<button type="button" class="stat" data-tst="${k}" aria-pressed="${tSt === k}"><small><i style="background:${c}"></i>${l}</small><b>${v}<em>명</em></b></button>`).join("")}</div>
    <div class="today">
      <section class="panel">
        <div class="panel__hd"><h2>${tSt === "all" ? "오늘 예약" : stats.find((s) => s[0] === tSt)[1]}</h2>
          <div class="tabs" role="group" aria-label="의료진으로 거르기"><button type="button" data-tdoc="all" aria-pressed="${tDoc === "all"}">전체<span>${all.length}</span></button>${docs.map((d) => `<button type="button" data-tdoc="${d}" aria-pressed="${tDoc === d}">${DOCS[d].name}<span>${n((b) => b.doc === d)}</span></button>`).join("")}</div>
          <span class="sub" style="margin-left:auto">줄을 누르면 상세 정보가 열려요</span></div>
        <table class="list"><thead><tr><th scope="col">시간</th><th scope="col">환자</th><th scope="col">진료 과목</th><th scope="col">의료진</th><th scope="col">메모</th><th scope="col">경로</th><th scope="col">상태</th><th scope="col"><span class="sr">처리</span></th></tr></thead>
        <tbody>${rows.length ? rows.map((b) => { const p = P(b.pid); return `<tr data-bk="${b.id}" class="${active(b) ? "" : "is-dim"}" tabindex="0">
          <td class="time">${b.time}</td>
          <td><span class="who"><b>${esc(p.name)} ${isFirst(b) ? '<span class="tag tag--first">초진</span>' : ""}</b><small class="num">${mask(p.tel)}</small></span></td>
          <td>${DEPTS[b.dept]}</td><td>${dot(b.doc)}</td>
          <td><p class="memo" title="${esc(b.memo)}">${esc(b.memo) || '<span style="color:#c3c7ce">–</span>'}</p></td>
          <td class="src">${SRC[b.src]}</td>
          <td>${stTag(b.status)}${b.arrivedAt && (b.status === "arrived" || b.status === "in") ? `<small class="num at">${b.arrivedAt} 접수</small>` : ""}</td>
          <td>${act[b.status] ? `<button type="button" class="btn btn--sm ${b.status === "booked" ? "btn--line" : "btn--blue"}" data-adv="${b.id}">${act[b.status]}</button>` : ""}</td></tr>`; }).join("") : `<tr class="empty-row"><td colspan="8">해당하는 예약이 없어요.</td></tr>`}</tbody></table>
      </section>
      <aside class="panel" aria-label="진료 대기">
        <div class="panel__hd"><h2>진료 대기</h2><span class="sub">접수한 순서</span></div>
        <div class="queue">${docs.map((d) => {
          const cur = all.find((b) => b.doc === d && b.status === "in");
          const wait = all.filter((b) => b.doc === d && b.status === "arrived").sort((a, b) => a.arrivedAt.localeCompare(b.arrivedAt) || a.time.localeCompare(b.time));
          return `<div class="q-doc"><h3><i style="background:${DOCS[d].color}"></i>${docLabel(d)}<small>대기 ${wait.length}명</small></h3>
            ${cur ? `<div class="q-now"><div><span>진료 중</span><br /><b>${esc(P(cur.pid).name)}</b></div><button type="button" class="btn btn--sm btn--blue" data-adv="${cur.id}">진료 완료</button></div>` : `<div class="q-now is-empty">지금 진료 중인 환자가 없어요</div>`}
            ${wait.length ? `<ol class="q-list">${wait.map((b, i) => `<li><em>${i + 1}</em><button type="button" data-bk="${b.id}" style="font-weight:600">${esc(P(b.pid).name)}</button><small>${b.arrivedAt} 접수 · ${b.time} 예약</small></li>`).join("")}</ol>` : `<p class="q-none">기다리는 환자가 없어요.</p>`}</div>`; }).join("") || '<p class="q-none" style="padding:14px 0">오늘 진료하는 의료진이 없어요.</p>'}</div>
      </aside>
    </div>`;
  const w = n((b) => b.status === "arrived"); const c = $("#cntWait"); c.hidden = !w; c.textContent = w;
}
function advance(id) {
  const b = B(id);
  if (b.status === "booked") { b.status = "arrived"; b.arrivedAt = nowHM(); toast(`${P(b.pid).name}님 접수했어요`); }
  else if (b.status === "arrived") {
    const busy = DB.bookings.find((x) => x.date === b.date && x.doc === b.doc && x.status === "in");
    if (busy) return toast(`${DOCS[b.doc].name} 원장님은 ${P(busy.pid).name}님 진료 중이에요`);
    b.status = "in"; toast(`${P(b.pid).name}님 진료를 시작했어요`);
  } else if (b.status === "in") { b.status = "done"; toast(`${P(b.pid).name}님 진료를 마쳤어요`); }
  save(); render();
}

/* ---------- 예약 캘린더 ---------- */
let wkStart = (() => { const d = BASE.getDay(); return addDays(BASE, d === 0 ? -6 : 1 - d); })(), cDoc = "all";
const IC_L = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
const IC_R = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
function renderCal() {
  const days = [0, 1, 2, 3, 4, 5].map((i) => ymd(addDays(wkStart, i)));
  const times = []; for (let m = 570; m <= 1230; m += 30) times.push(fromMin(m));
  const docs = cDoc === "all" ? ["lee", "jung"] : [cDoc];
  const e = parse(days[5]);
  let g = `<div class="week__h"></div>` + days.map((s) => `<div class="week__h${s === TODAY ? " is-today" : ""}"><b>${parse(s).getDate()} (${W[parse(s).getDay()]})</b><small>${s === TODAY ? "오늘" : HOLI.includes(s) ? "휴진" : `${DB.bookings.filter((b) => b.date === s && active(b) && docs.includes(b.doc)).length}건`}</small></div>`).join("");
  for (const t of times) {
    g += `<div class="week__t">${t}</div>`;
    for (const s of days) {
      const h = hoursOf(s), m = toMin(t);
      if (!h || m < toMin(h[0]) || m > toMin(h[1]) - 30) { g += `<div class="cell is-off"></div>`; continue; }
      if (parse(s).getDay() !== 6 && m >= toMin(LUNCH[0]) && m < toMin(LUNCH[1])) { g += `<div class="cell is-lunch"></div>`; continue; }
      g += `<div class="cell${docs.length === 1 ? " one" : ""}">` + docs.map((d) => {
        if (!works(d, s)) return `<span class="gap is-off" style="background:repeating-linear-gradient(45deg,#f1f2f5 0 3px,#f9fafb 3px 6px);border-radius:6px"></span>`;
        const b = DB.bookings.find((x) => x.date === s && x.time === t && x.doc === d && x.status !== "cancel");
        if (b) return `<button type="button" class="blk blk--${d}${b.status === "done" ? " is-done" : ""}${b.status === "noshow" ? " is-no" : ""}" data-bk="${b.id}" title="${esc(P(b.pid).name)} · ${DEPTS[b.dept]} · ${ST[b.status]}"><span>${esc(P(b.pid).name)}</span><small>${DEPTS[b.dept].split(" ")[0]}</small></button>`;
        if (s > TODAY || (s === TODAY && m >= toMin(nowHM()) - 30)) return `<button type="button" class="add" data-add="${s}|${t}|${d}" aria-label="${fmtDate(s)} ${t} ${docLabel(d)} 예약 추가">+</button>`;
        return `<span class="gap"></span>`;
      }).join("") + `</div>`;
    }
  }
  const s0 = parse(days[0]);
  $("#page").innerHTML = `
    <div class="cal-bar">
      <button type="button" class="icon-btn" data-wk="-1" aria-label="이전 주">${IC_L}</button>
      <button type="button" class="btn btn--line btn--sm" data-wk="0">이번 주</button>
      <button type="button" class="icon-btn" data-wk="1" aria-label="다음 주">${IC_R}</button>
      <b>${s0.getFullYear()}년 ${s0.getMonth() + 1}월 ${s0.getDate()}일 – ${e.getMonth() + 1}월 ${e.getDate()}일</b>
      <div class="tabs" role="group" aria-label="의료진으로 거르기"><button type="button" data-cdoc="all" aria-pressed="${cDoc === "all"}">전체</button>${Object.keys(DOCS).map((d) => `<button type="button" data-cdoc="${d}" aria-pressed="${cDoc === d}">${DOCS[d].name}</button>`).join("")}</div>
      <div class="legend"><span><i style="background:var(--blue)"></i>이하은</span><span><i style="background:var(--vio)"></i>정민재</span><span><i class="off"></i>진료 없음</span></div>
    </div>
    <div class="week" role="grid" aria-label="주간 예약표">${g}</div>
    <p class="note" style="background:none;padding:12px 2px 0">빈칸에 마우스를 올리고 + 를 누르면 그 시간으로 예약을 추가해요. 예약을 누르면 상세 정보가 열려요.</p>`;
}

/* ---------- 환자 목록 ---------- */
let pq = "", pPage = 1;
const PER = 12;
function patientRows() {
  const q = pq.trim().replace(/-/g, "");
  return DB.patients.map((p) => {
    const bs = DB.bookings.filter((b) => b.pid === p.id);
    const done = bs.filter((b) => b.status === "done").sort((a, b) => key(b).localeCompare(key(a)));
    const next = bs.filter((b) => b.status === "booked" && b.date >= TODAY).sort((a, b) => key(a).localeCompare(key(b)))[0];
    return { p, visits: done.length, last: done[0], first: done[done.length - 1], next, noshow: bs.filter((b) => b.status === "noshow").length };
  }).filter((r) => !q || r.p.name.includes(q) || r.p.tel.replace(/-/g, "").endsWith(q) || r.p.tel.replace(/-/g, "").includes(q))
    .sort((a, b) => (b.last ? key(b.last) : "").localeCompare(a.last ? key(a.last) : "") || a.p.name.localeCompare(b.p.name));
}
function renderPatients(keepFocus) {
  const rows = patientRows(), pages = Math.max(1, Math.ceil(rows.length / PER));
  pPage = Math.min(pPage, pages);
  const view = rows.slice((pPage - 1) * PER, pPage * PER);
  const tbody = view.length ? view.map((r) => `<tr data-pt="${r.p.id}" tabindex="0">
      <td><span class="who"><b>${esc(r.p.name)}</b></span></td>
      <td class="num">${mask(r.p.tel)}</td>
      <td class="num">${r.first ? fmtDot(r.first.date) : "–"}</td>
      <td class="num">${r.last ? fmtDot(r.last.date) : "–"}</td>
      <td class="num">${r.visits}회${r.noshow ? ` <span class="tag" style="margin-left:4px;background:var(--red-soft);color:var(--red)">노쇼 ${r.noshow}</span>` : ""}</td>
      <td>${r.next ? `<span class="num">${fmtDot(r.next.date)} ${r.next.time}</span> ${dot(r.next.doc)}` : '<span style="color:var(--mute)">없음</span>'}</td>
      <td><span class="btn btn--sm btn--line">보기</span></td></tr>`).join("") : `<tr class="empty-row"><td colspan="7">‘${esc(pq)}’에 맞는 환자가 없어요.</td></tr>`;
  if (keepFocus && $("#pTable")) {
    $("#pTable tbody").innerHTML = tbody; $("#pCount").textContent = `환자 ${rows.length}명`; $("#pPager").innerHTML = pager(pages); return;
  }
  $("#page").innerHTML = `<section class="panel">
    <div class="p-bar"><label class="search"><span class="sr">이름이나 전화번호 뒷자리로 찾기</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg><input id="pSearch" type="search" placeholder="이름 또는 전화번호 뒷자리" value="${esc(pq)}" /></label><span class="sub" id="pCount" aria-live="polite">환자 ${rows.length}명</span></div>
    <table class="list" id="pTable"><thead><tr><th scope="col">이름</th><th scope="col">연락처</th><th scope="col">첫 방문</th><th scope="col">최근 방문</th><th scope="col">방문 횟수</th><th scope="col">다음 예약</th><th scope="col"><span class="sr">상세</span></th></tr></thead><tbody>${tbody}</tbody></table>
    <nav class="pager" id="pPager" aria-label="페이지">${pager(pages)}</nav></section>
    <p class="note">목록의 전화번호는 가운데를 가려서 보여 줘요. 환자를 누르면 전체 번호와 방문 기록을 볼 수 있어요.</p>`;
}
const pager = (n) => `<button type="button" data-pg="${pPage - 1}" aria-label="이전 페이지"${pPage <= 1 ? " disabled" : ""}>‹</button>` + Array.from({ length: n }, (_, i) => `<button type="button" data-pg="${i + 1}"${i + 1 === pPage ? ' aria-current="page"' : ""}>${i + 1}</button>`).join("") + `<button type="button" data-pg="${pPage + 1}" aria-label="다음 페이지"${pPage >= n ? " disabled" : ""}>›</button>`;

/* ---------- 예약 상세 ---------- */
function bookingDrawer(id, confirm) {
  const b = B(id), p = P(b.pid), order = ["booked", "arrived", "in", "done"], idx = order.indexOf(b.status);
  let ft = "";
  if (confirm) ft = `<p style="align-self:center;flex:1;font-weight:700">예약을 취소할까요?</p><button type="button" class="btn btn--line" data-bk="${id}" style="flex:none">아니요</button><button type="button" class="btn btn--red" data-cancel-ok="${id}" style="flex:none" data-autofocus>예약 취소</button>`;
  else if (b.status === "booked") ft = `<button type="button" class="btn btn--red" data-cancel="${id}">예약 취소</button>${b.date <= TODAY ? `<button type="button" class="btn btn--line" data-noshow="${id}">노쇼</button>` : ""}<button type="button" class="btn btn--line" data-edit="${id}">예약 변경</button>${b.date === TODAY ? `<button type="button" class="btn btn--blue" data-adv="${id}">접수하기</button>` : ""}`;
  else if (b.status === "arrived") ft = `<button type="button" class="btn btn--line" data-unarrive="${id}">접수 취소</button><button type="button" class="btn btn--blue" data-adv="${id}">진료 시작</button>`;
  else if (b.status === "in") ft = `<button type="button" class="btn btn--blue" data-adv="${id}">진료 완료</button>`;
  else ft = `<button type="button" class="btn btn--line" data-close>닫기</button>`;
  openLayer("drawer", `
    <div class="drawer__hd"><h2 id="drawerTitle">예약 상세</h2><button type="button" class="x-btn" data-close aria-label="닫기">${X}</button></div>
    <div class="drawer__body">
      ${stTag(b.status)}
      <p class="big-when" style="margin-top:12px">${fmtDate(b.date)} <span class="num">${b.time}</span></p>
      <p>${DEPTS[b.dept]} · ${docLabel(b.doc)}</p>
      ${idx >= 0 ? `<div class="steps" aria-label="진행 단계">${["예약", "접수", "진료 중", "진료 완료"].map((s, i) => `<span class="${i <= idx ? "on" : ""}">${s}</span>`).join("")}</div>` : ""}
      <dl class="kv">
        <div><dt>환자</dt><dd><b>${esc(p.name)}</b> ${isFirst(b) ? '<span class="tag tag--first">초진</span>' : '<span class="tag">재진</span>'}<button type="button" data-pt="${p.id}">환자 정보</button></dd></div>
        <div><dt>연락처</dt><dd><span class="num" id="telV">${mask(p.tel)}</span><button type="button" data-reveal="${esc(p.tel)}">번호 보기</button></dd></div>
        <div><dt>예약 경로</dt><dd>${SRC[b.src]}</dd></div>
        ${b.arrivedAt ? `<div><dt>접수 시각</dt><dd class="num">${b.arrivedAt}</dd></div>` : ""}
        <div><dt>메모</dt><dd>${esc(b.memo) || '<span style="color:var(--mute)">없음</span>'}</dd></div>
      </dl>
    </div>
    <div class="drawer__ft">${ft}</div>`);
}
function patientDrawer(pid) {
  const p = P(pid), bs = DB.bookings.filter((b) => b.pid === pid).sort((a, b) => key(b).localeCompare(key(a)));
  const done = bs.filter((b) => b.status === "done");
  openLayer("drawer", `
    <div class="drawer__hd"><h2 id="drawerTitle">환자 정보</h2><button type="button" class="x-btn" data-close aria-label="닫기">${X}</button></div>
    <div class="drawer__body">
      <p class="big-when">${esc(p.name)}</p><p>방문 ${done.length}회${done.length ? ` · 첫 방문 ${fmtDot(done[done.length - 1].date)}` : " · 아직 방문 기록이 없어요"}</p>
      <dl class="kv"><div><dt>연락처</dt><dd><span class="num" id="telV">${mask(p.tel)}</span><button type="button" data-reveal="${esc(p.tel)}">번호 보기</button></dd></div>
        <div><dt>노쇼</dt><dd>${bs.filter((b) => b.status === "noshow").length}회</dd></div></dl>
      <h3 class="d-sec">예약 · 방문 기록</h3>
      ${bs.length ? `<ul class="hist">${bs.map((b) => `<li><button type="button" data-bk="${b.id}" style="display:flex;align-items:center;gap:10px;width:100%;text-align:left"><span class="num">${fmtDot(b.date)} ${b.time}</span><span>${DEPTS[b.dept]} · ${DOCS[b.doc].name}</span>${stTag(b.status)}</button></li>`).join("")}</ul>` : '<p class="note">기록이 없어요.</p>'}
      <p class="note">이 화면에는 예약과 방문 기록만 보여요. 진료 기록은 병원에서 쓰는 전자차트에서 관리해요.</p>
    </div>
    <div class="drawer__ft"><button type="button" class="btn btn--blue" data-new-for="${pid}">이 환자 예약 추가</button></div>`);
}

/* ---------- 예약 추가 · 변경 ---------- */
let M = null;
function openModal(o = {}) {
  const e = o.edit && B(o.edit);
  M = e ? { edit: e.id, pid: e.pid, newP: false, name: "", tel: "", dept: e.dept, doc: e.doc, date: e.date, time: e.time, src: e.src, memo: e.memo, q: "" }
        : { edit: null, pid: o.pid || null, newP: false, name: "", tel: "", dept: o.doc ? DOCS[o.doc].depts[0] : "general", doc: o.doc || "lee", date: o.date || TODAY, time: o.time || "", src: "tel", memo: "", q: "" };
  renderModal(true);
}
function freeTimes() {
  if (!works(M.doc, M.date)) return null;
  return slotsOf(M.date).filter((t) => !taken(M.date, t, M.doc, M.edit) && (M.date > TODAY || toMin(t) >= toMin(nowHM()) - 30 || t === M.time && M.edit));
}
function readModal() {
  const v = (id) => $("#" + id)?.value;
  if ($("#mName")) M.name = v("mName"); if ($("#mTel")) M.tel = v("mTel");
  M.dept = v("mDept") ?? M.dept; M.doc = v("mDoc") ?? M.doc; M.date = v("mDate") || M.date; M.time = v("mTime") ?? M.time; M.memo = v("mMemo") ?? M.memo;
}
function renderModal(first) {
  const ft = freeTimes();
  if (ft && M.time && !ft.includes(M.time)) M.time = "";
  const p = M.pid && P(M.pid);
  const maxD = ymd(addDays(BASE, 60));
  const who = M.edit ? `<div class="chosen"><b>${esc(p.name)}<small>${mask(p.tel)}</small></b></div>`
    : `<div class="seg" role="radiogroup" aria-label="환자 구분" style="margin-bottom:8px"><button type="button" role="radio" data-newp="0" aria-checked="${!M.newP}">기존 환자</button><button type="button" role="radio" data-newp="1" aria-checked="${M.newP}">새 환자</button></div>` +
      (M.newP ? `<div class="f-grid"><div class="f" id="fName"><label for="mName">이름</label><input id="mName" value="${esc(M.name)}" autocomplete="off" /><p class="err">이름을 입력해 주세요.</p></div><div class="f" id="fTel"><label for="mTel">휴대폰 번호</label><input id="mTel" value="${esc(M.tel)}" inputmode="tel" placeholder="010-0000-0000" autocomplete="off" /><p class="err">번호를 확인해 주세요.</p></div></div>`
        : p ? `<div class="chosen"><b>${esc(p.name)}<small>${mask(p.tel)}</small></b><button type="button" data-unpick>다른 환자</button></div>`
        : `<div class="pick f" id="fPick" style="margin:0"><label for="mFind" class="sr">환자 찾기</label><input id="mFind" placeholder="이름 또는 전화번호 뒷자리로 찾기" autocomplete="off" value="${esc(M.q)}" role="combobox" aria-expanded="false" aria-controls="sugg" /><ul class="sugg" id="sugg" role="listbox" hidden></ul><p class="err">환자를 골라 주세요.</p></div>`);
  $("#modal").innerHTML = `
    <div class="drawer__hd"><h2 id="modalTitle">${M.edit ? "예약 변경" : "예약 추가"}</h2><button type="button" class="x-btn" data-close aria-label="닫기">${X}</button></div>
    <div class="modal__body">
      <div class="f"><p class="lbl">환자</p>${who}</div>
      <div class="f-grid" style="margin-top:14px">
        <div class="f"><label for="mDept">진료 과목</label><select id="mDept">${Object.entries(DEPTS).map(([k, v]) => `<option value="${k}"${k === M.dept ? " selected" : ""}>${v}</option>`).join("")}</select></div>
        <div class="f"><label for="mDoc">의료진</label><select id="mDoc">${Object.keys(DOCS).map((k) => `<option value="${k}"${k === M.doc ? " selected" : ""}>${docLabel(k)}</option>`).join("")}</select></div>
        <div class="f"><label for="mDate">날짜</label><input type="date" id="mDate" value="${M.date}" min="${TODAY}" max="${maxD}" /></div>
        <div class="f" id="fTime"><label for="mTime">시간</label><select id="mTime"${ft && ft.length ? "" : " disabled"}>${ft === null ? `<option value="">진료하지 않는 날이에요</option>` : !ft.length ? `<option value="">빈 시간이 없어요</option>` : `<option value="">시간 선택</option>` + ft.map((t) => `<option value="${t}"${t === M.time ? " selected" : ""}>${t}</option>`).join("")}</select><p class="err">시간을 골라 주세요.</p></div>
      </div>
      <div class="f"><p class="lbl">예약 경로</p><div class="seg" role="radiogroup" aria-label="예약 경로">${Object.entries(SRC).map(([k, v]) => `<button type="button" role="radio" data-src="${k}" aria-checked="${M.src === k}">${v}</button>`).join("")}</div></div>
      <div class="f"><label for="mMemo">메모<small>선택</small></label><textarea id="mMemo" maxlength="200">${esc(M.memo)}</textarea></div>
    </div>
    <div class="drawer__ft"><button type="button" class="btn btn--line" data-close>닫기</button><button type="button" class="btn btn--blue" id="mSave">${M.edit ? "변경 저장" : "예약 저장"}</button></div>`;
  if (first) { openLayer("modal", $("#modal").innerHTML); const f = $("#mFind") || $("#mName") || $("#mDept"); setTimeout(() => f.focus(), 40); }
}
function suggest() {
  const q = $("#mFind").value.trim().replace(/-/g, ""); M.q = $("#mFind").value;
  const ul = $("#sugg");
  const hit = q ? DB.patients.filter((p) => p.name.includes(q) || p.tel.replace(/-/g, "").includes(q)).slice(0, 8) : [];
  ul.innerHTML = hit.length ? hit.map((p) => `<li role="option"><button type="button" data-pick="${p.id}"><b>${esc(p.name)}</b><small>${mask(p.tel)}</small></button></li>`).join("") : q ? `<li style="padding:10px;color:var(--mute);font-size:13.5px">찾는 환자가 없어요. ‘새 환자’로 등록해 주세요.</li>` : "";
  ul.hidden = !q; $("#mFind").setAttribute("aria-expanded", String(!!q));
}
function saveModal() {
  readModal();
  let ok = true;
  const err = (id, bad) => { const el = $("#" + id); if (el) el.classList.toggle("is-err", bad); if (bad) ok = false; };
  let tel = "";
  if (!M.edit) {
    if (M.newP) { tel = fmtTel(M.tel); err("fName", !M.name.trim()); err("fTel", !/^01[016789]-\d{3,4}-\d{4}$/.test(tel)); }
    else err("fPick", !M.pid);
  }
  err("fTime", !M.time);
  if (!ok) { const f = $(".modal .is-err input, .modal .is-err select"); if (f) f.focus(); return; }
  if (taken(M.date, M.time, M.doc, M.edit)) { toast("방금 다른 예약이 들어온 시간이에요"); M.time = ""; return renderModal(); }
  if (!M.edit && M.newP) {
    const exist = DB.patients.find((p) => p.tel === tel);
    if (exist) M.pid = exist.id;
    else { const np = { id: "p" + (DB.patients.length + 1) + "n" + Date.now() % 1000, name: M.name.trim(), tel }; DB.patients.push(np); M.pid = np.id; }
  }
  let b;
  if (M.edit) { b = B(M.edit); Object.assign(b, { dept: M.dept, doc: M.doc, date: M.date, time: M.time, src: M.src, memo: M.memo.trim() }); }
  else { b = { id: "b" + DB.seq++, pid: M.pid, dept: M.dept, doc: M.doc, date: M.date, time: M.time, src: M.src, memo: M.memo.trim(), status: "booked", arrivedAt: "" }; DB.bookings.push(b); }
  save(); closeLayers(); render();
  toast(`${P(b.pid).name}님 ${fmtDate(b.date)} ${b.time} 예약을 ${M.edit ? "변경" : "저장"}했어요`);
  M = null;
}

/* ---------- 화면 전환 ---------- */
const ROUTES = { today: ["오늘 접수", renderToday], calendar: ["예약 캘린더", renderCal], patients: ["환자 목록", renderPatients] };
let route = "today";
function render() {
  const r = ROUTES[route];
  $("#pageTitle").textContent = r[0];
  $$(".side nav a").forEach((a) => { if (a.dataset.route === route) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  r[1]();
  if (route !== "today") { const w = DB.bookings.filter((b) => b.date === TODAY && b.status === "arrived").length; $("#cntWait").hidden = !w; $("#cntWait").textContent = w; }
}
function go() {
  const h = location.hash.slice(1); route = ROUTES[h] ? h : "today";
  document.title = `${ROUTES[route][0]} — 온결 피부과의원 | FORM&GRID Portfolio 12`;
  render(); $("#main").scrollTop = 0;
}
$("#topDate").textContent = `${BASE.getFullYear()}년 ${fmtDate(TODAY)}${TODAY === ymd(new Date()) ? "" : " · 다음 진료일"}`;
$("#duty").innerHTML = Object.keys(DOCS).map((d) => works(d, TODAY) ? `<span><i style="background:${DOCS[d].color}"></i>${DOCS[d].name} 진료</span>` : `<span style="opacity:.6"><i style="background:#c3c7ce"></i>${DOCS[d].name} 휴진</span>`).join("");

/* ---------- 이벤트 ---------- */
document.addEventListener("click", (e) => {
  const t = e.target.closest("button, a, tr[data-bk], tr[data-pt]"); if (!t) return;
  const d = t.dataset;
  if (d.adv) return advance(d.adv), $(".drawer.is-on") && bookingDrawer(d.adv);
  if ("close" in d) return closeLayers();
  if (d.cancelOk) { const b = B(d.cancelOk); b.status = "cancel"; save(); render(); bookingDrawer(b.id); return toast("예약을 취소했어요"); }
  if (d.cancel) return bookingDrawer(d.cancel, true);
  if (d.noshow) { const b = B(d.noshow); b.status = "noshow"; save(); render(); bookingDrawer(b.id); return toast("노쇼로 처리했어요"); }
  if (d.unarrive) { const b = B(d.unarrive); b.status = "booked"; b.arrivedAt = ""; save(); render(); bookingDrawer(b.id); return toast("접수를 취소했어요"); }
  if (d.reveal) { const v = $("#telV"); if (v) { v.textContent = d.reveal; t.remove(); } return; }
  if (d.edit) return openModal({ edit: d.edit });
  if (d.newFor) return openModal({ pid: d.newFor });
  if ("new" in d) return openModal();
  if (d.add) { const [s, tm, doc] = d.add.split("|"); return openModal({ date: s, time: tm, doc }); }
  if (d.pt) return patientDrawer(d.pt);
  if (d.bk) return bookingDrawer(d.bk);
  if (d.tst) { tSt = tSt === d.tst && d.tst !== "all" ? "all" : d.tst; renderToday(); return $(`[data-tst="${tSt}"]`).focus(); }
  if (d.tdoc) { tDoc = d.tdoc; renderToday(); return $(`[data-tdoc="${d.tdoc}"]`).focus(); }
  if (d.wk) { wkStart = +d.wk === 0 ? (() => { const x = BASE.getDay(); return addDays(BASE, x === 0 ? -6 : 1 - x); })() : addDays(wkStart, 7 * +d.wk); renderCal(); return $(`[data-wk="${d.wk}"]`).focus(); }
  if (d.cdoc) { cDoc = d.cdoc; renderCal(); return $(`[data-cdoc="${d.cdoc}"]`).focus(); }
  if (d.pg) { pPage = +d.pg; renderPatients(true); return $(`#pPager [data-pg="${pPage}"][aria-current]`)?.focus(); }
  if (!M) return;
  if (d.newp) { readModal(); M.newP = d.newp === "1"; renderModal(); return $(`[data-newp="${d.newp}"]`).focus(); }
  if (d.pick) { readModal(); M.pid = d.pick; M.q = ""; renderModal(); return $("[data-unpick]")?.focus(); }
  if ("unpick" in d) { readModal(); M.pid = null; renderModal(); return $("#mFind")?.focus(); }
  if (d.src) { readModal(); M.src = d.src; renderModal(); return $(`[data-src="${d.src}"]`).focus(); }
  if (t.id === "mSave") return saveModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { if ($("#sugg") && !$("#sugg").hidden) { $("#sugg").hidden = true; return; } if ($(".drawer.is-on, .modal.is-on")) closeLayers(); return; }
  if ((e.key === "Enter" || e.key === " ") && e.target.matches("tr[data-bk], tr[data-pt]")) { e.preventDefault(); e.target.click(); }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "pSearch") { pq = e.target.value; pPage = 1; renderPatients(true); }
  if (e.target.id === "mFind") suggest();
});
document.addEventListener("change", (e) => {
  if (!M) return;
  if (["mDoc", "mDate"].includes(e.target.id)) { const id = e.target.id; readModal(); renderModal(); $("#" + id).focus(); }
  if (e.target.id === "mTime" && e.target.value) $("#fTime").classList.remove("is-err");
});
$("#dim").addEventListener("click", closeLayers);
$("#reset").addEventListener("click", () => { DB = generate(); save(); closeLayers(); render(); toast("샘플 데이터를 처음 상태로 되돌렸어요"); });
addEventListener("hashchange", go);
go();
