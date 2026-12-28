/* 결담 GYEOLDAM (가상 브랜드) — 쇼핑몰 공통 스크립트
   상품 10개 데이터 · 상품 그림 · 머리/꼬리 · 장바구니 · 목록/상세 화면 */

const FREE_SHIP = 30000, SHIP_FEE = 3000;
const CATS = { cleanser: "클렌저", toner: "토너 · 세럼", cream: "크림", sun: "선케어 · 밤" };
const SKIN = { dry: "건성", oily: "지성 · 복합성", sensitive: "민감한 피부" };

const PRODUCTS = [
  { id: "p01", cat: "cleanser", name: "젠틀 클렌징 젤", label: "GENTLE GEL", sub: "세안 후에도 당기지 않는 순한 젤 클렌저", price: 18000, vol: "150ml", shape: "tube", cap: "#0f1113", bg: ["#eef2f4", "#dfe7eb"], skin: ["dry", "sensitive"], best: 1,
    points: [["약산성", "피부와 비슷한 산도로 만든 젤 타입"], ["무향료", "향료를 넣지 않았어요"], ["부드러운 거품", "적은 양으로도 충분히 풍성해요"]],
    how: ["손에 적당량을 덜어 물을 묻혀 거품을 내요.", "얼굴에 부드럽게 문지르며 마사지해요.", "미온수로 깨끗하게 헹궈요."],
    ingr: "정제수, 글리세린, 코코-글루코사이드, 소듐코코일글리시네이트, 부틸렌글라이콜, 판테놀, 알란토인, 시트릭애씨드, 1,2-헥산다이올, 잔탄검, 에틸헥실글리세린" },
  { id: "p02", cat: "cleanser", name: "약산성 폼 클렌저", label: "LOW pH FOAM", sub: "쫀쫀한 거품으로 산뜻하게 마무리되는 폼", price: 16000, vol: "120ml", shape: "tube", cap: "#d8f36a", bg: ["#f1f3f4", "#e4e8ea"], skin: ["oily"], isNew: 1,
    points: [["약산성", "세안 후 산뜻한 마무리"], ["쫀쫀한 거품", "손으로도 거품이 잘 나요"], ["무향료", "향료를 넣지 않았어요"]],
    how: ["손에 콩알만큼 덜어 거품을 충분히 내요.", "거품으로 얼굴을 부드럽게 감싸 씻어요.", "미온수로 깨끗하게 헹궈요."],
    ingr: "정제수, 글리세린, 미리스틱애씨드, 포타슘하이드록사이드, 스테아릭애씨드, 라우릭애씨드, 코카미도프로필베타인, 부틸렌글라이콜, 판테놀, 1,2-헥산다이올" },
  { id: "p03", cat: "toner", name: "하이드라 밸런싱 토너", label: "HYDRA TONER", sub: "세안 후 첫 단계, 촉촉하게 결을 정돈하는 토너", price: 22000, vol: "200ml", shape: "bottle", cap: "#0f1113", bg: ["#e9eff2", "#d9e4ea"], skin: ["dry", "oily", "sensitive"], best: 1,
    points: [["수분 충전", "가볍게 스며드는 묽은 제형"], ["결 정돈", "다음 단계 흡수를 돕는 첫 단계"], ["무향료", "향료를 넣지 않았어요"]],
    how: ["세안 후 화장솜이나 손에 적당량을 덜어요.", "얼굴 결을 따라 가볍게 펴 발라요.", "손바닥으로 감싸 두드려 흡수시켜요."],
    ingr: "정제수, 부틸렌글라이콜, 글리세린, 소듐하이알루로네이트, 판테놀, 베타인, 알란토인, 1,2-헥산다이올, 카보머, 트로메타민" },
  { id: "p04", cat: "toner", name: "세라 배리어 세럼", label: "CERA SERUM", sub: "세라마이드를 담아 보습막을 채워 주는 세럼", price: 32000, vol: "30ml", shape: "dropper", cap: "#0f1113", bg: ["#eef1f3", "#dde3e7"], skin: ["dry", "sensitive"], best: 1,
    points: [["세라마이드", "피부에 촉촉한 보습막을 채워요"], ["가벼운 사용감", "끈적임 없이 스며들어요"], ["무향료", "향료를 넣지 않았어요"]],
    how: ["토너 다음 단계에 2~3방울을 덜어요.", "얼굴 전체에 부드럽게 펴 발라요.", "가볍게 두드려 흡수시켜요."],
    ingr: "정제수, 글리세린, 부틸렌글라이콜, 세라마이드엔피, 콜레스테롤, 판테놀, 스쿠알란, 소듐하이알루로네이트, 1,2-헥산다이올, 카보머, 트로메타민" },
  { id: "p05", cat: "toner", name: "판테놀 수분 앰플", label: "B5 AMPOULE", sub: "판테놀을 담아 촉촉함이 오래가는 앰플", price: 29000, vol: "30ml", shape: "dropper", cap: "#d8f36a", bg: ["#f2f5e8", "#e6edcf"], skin: ["dry", "sensitive"], isNew: 1,
    points: [["판테놀", "보습 성분 판테놀을 담았어요"], ["수분 유지", "건조한 날에도 촉촉하게"], ["무향료", "향료를 넣지 않았어요"]],
    how: ["토너 다음 단계에 2~3방울을 덜어요.", "건조한 부위부터 펴 발라요.", "가볍게 두드려 흡수시켜요."],
    ingr: "정제수, 판테놀, 글리세린, 부틸렌글라이콜, 베타인, 소듐하이알루로네이트, 알란토인, 1,2-헥산다이올, 잔탄검, 에틸헥실글리세린" },
  { id: "p06", cat: "cream", name: "세라 배리어 크림", label: "CERA CREAM", sub: "건조한 피부를 촉촉하게 감싸는 보습 크림", price: 34000, vol: "50ml", shape: "jar", cap: "#0f1113", bg: ["#e8eef1", "#d6e1e7"], skin: ["dry", "sensitive"], best: 1,
    points: [["세라마이드", "피부에 촉촉한 보습막을 채워요"], ["보습 지속", "아침까지 촉촉하게"], ["무향료", "향료를 넣지 않았어요"]],
    how: ["스킨케어 마지막 단계에 적당량을 덜어요.", "얼굴 전체에 부드럽게 펴 발라요.", "건조한 부위는 한 번 더 덧발라요."],
    ingr: "정제수, 글리세린, 카프릴릭/카프릭트라이글리세라이드, 부틸렌글라이콜, 세라마이드엔피, 시어버터, 스쿠알란, 판테놀, 세테아릴알코올, 1,2-헥산다이올" },
  { id: "p07", cat: "cream", name: "수분 젤 크림", label: "AQUA GEL", sub: "물처럼 가볍게 스며드는 젤 크림", price: 30000, vol: "50ml", shape: "jar", cap: "#ffffff", bg: ["#eaf1f4", "#d8e7ee"], skin: ["oily"],
    points: [["가벼운 젤 제형", "바르는 즉시 산뜻하게 스며들어요"], ["수분 충전", "번들거림 없이 촉촉하게"], ["무향료", "향료를 넣지 않았어요"]],
    how: ["스킨케어 마지막 단계에 적당량을 덜어요.", "얼굴 전체에 얇게 펴 발라요.", "아침에는 선크림 전에 발라요."],
    ingr: "정제수, 부틸렌글라이콜, 글리세린, 다이프로필렌글라이콜, 소듐하이알루로네이트, 베타인, 카보머, 트로메타민, 1,2-헥산다이올, 알란토인" },
  { id: "p08", cat: "cream", name: "나이트 모이스처 크림", label: "NIGHT CREAM", sub: "자는 동안 촉촉함을 지켜 주는 꾸덕한 크림", price: 36000, vol: "50ml", shape: "jar", cap: "#3a3f45", bg: ["#ebedf0", "#d9dde2"], skin: ["dry"], isNew: 1,
    points: [["리치한 제형", "꾸덕하게 감싸는 밤 제형"], ["밤사이 보습", "아침까지 촉촉하게"], ["무향료", "향료를 넣지 않았어요"]],
    how: ["저녁 스킨케어 마지막 단계에 사용해요.", "적당량을 덜어 손바닥으로 살짝 녹여요.", "얼굴을 감싸듯 눌러 발라요."],
    ingr: "정제수, 글리세린, 시어버터, 카프릴릭/카프릭트라이글리세라이드, 스쿠알란, 세테아릴알코올, 판테놀, 세라마이드엔피, 토코페롤, 1,2-헥산다이올" },
  { id: "p09", cat: "sun", name: "데일리 마일드 선크림", label: "DAILY SUN", sub: "백탁 없이 가볍게 발리는 데일리 선크림", spf: "SPF50+ PA++++", price: 24000, vol: "50ml", shape: "tube", cap: "#d8f36a", bg: ["#f3f6e9", "#e5ecd2"], skin: ["dry", "oily", "sensitive"], best: 1, functional: "자외선 차단",
    points: [["SPF50+ PA++++", "매일 쓰는 자외선 차단"], ["백탁 없음", "얇고 투명하게 발려요"], ["무향료", "향료를 넣지 않았어요"]],
    how: ["스킨케어 마지막 단계, 외출 15~30분 전에 발라요.", "얼굴 전체에 손가락 두 마디 정도 양을 펴 발라요.", "2~3시간마다 덧발라요."],
    ingr: "정제수, 에틸헥실메톡시신나메이트, 부틸렌글라이콜, 다이카프릴릴카보네이트, 비스-에틸헥실옥시페놀메톡시페닐트리아진, 글리세린, 판테놀, 1,2-헥산다이올, 토코페롤" },
  { id: "p10", cat: "sun", name: "멀티 모이스처 밤", label: "MULTI BALM", sub: "건조한 입가 · 눈가 · 손끝에 쓱 바르는 밤", price: 19000, vol: "10g", shape: "stick", cap: "#0f1113", bg: ["#eff1f3", "#e0e4e8"], skin: ["dry", "sensitive"],
    points: [["스틱 타입", "손에 묻히지 않고 쓱"], ["어디든", "입가, 눈가, 손끝까지"], ["무향료", "향료를 넣지 않았어요"]],
    how: ["뚜껑을 열고 밤을 2~3mm 올려요.", "건조한 부위에 가볍게 문질러 발라요.", "수시로 덧발라도 괜찮아요."],
    ingr: "카프릴릭/카프릭트라이글리세라이드, 시어버터, 칸데릴라왁스, 스쿠알란, 마카다미아씨오일, 토코페롤, 세라마이드엔피" },
];

const won = (n) => n.toLocaleString("ko-KR") + "원";
const byId = (id) => PRODUCTS.find((p) => p.id === id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------- 상품 그림 (실제 사진 대신 그린 제품 이미지) ---------- */
let uid = 0;
function art(p, opt = {}) {
  const k = "a" + uid++;
  const [b1, b2] = p.bg;
  const capTxt = p.cap === "#ffffff" || p.cap === "#d8f36a" ? "#0f1113" : "#ffffff";
  const label = (x, y, w, small) => `
    <text x="${x + w / 2}" y="${y}" text-anchor="middle" font-family="Inter Tight, sans-serif" font-size="${small ? 11 : 13}" font-weight="700" letter-spacing="3.2" fill="#0f1113">GYEOLDAM</text>
    <line x1="${x + w / 2 - 14}" x2="${x + w / 2 + 14}" y1="${y + 12}" y2="${y + 12}" stroke="#0f1113" stroke-width="1"/>
    <text x="${x + w / 2}" y="${y + 32}" text-anchor="middle" font-family="Inter Tight, sans-serif" font-size="${small ? 9 : 10.5}" font-weight="600" letter-spacing="1.4" fill="#555b63">${p.label}</text>
    <text x="${x + w / 2}" y="${y + 48}" text-anchor="middle" font-family="Inter Tight, sans-serif" font-size="9" fill="#8c929a">${p.vol}</text>`;
  const body = `url(#${k}b)`;
  let shape = "";
  if (p.shape === "tube") shape = `
    <path d="M150 118 h100 l-6 268 h-88 z" fill="${body}"/>
    <rect x="146" y="104" width="108" height="16" rx="2" fill="#e6eaed"/>
    <path d="M146 108 h108" stroke="#cfd5da" stroke-width="1" stroke-dasharray="2 3"/>
    <rect x="160" y="384" width="80" height="54" rx="8" fill="${p.cap}"/>
    <rect x="166" y="132" width="10" height="240" rx="5" fill="#fff" opacity=".7"/>
    ${label(150, 220, 100)}`;
  else if (p.shape === "bottle") shape = `
    <rect x="178" y="92" width="44" height="54" rx="8" fill="${p.cap}"/>
    <rect x="186" y="140" width="28" height="14" fill="#dfe4e8"/>
    <rect x="142" y="150" width="116" height="288" rx="34" fill="${body}"/>
    <rect x="156" y="172" width="10" height="236" rx="5" fill="#fff" opacity=".7"/>
    ${label(142, 262, 116)}`;
  else if (p.shape === "dropper") shape = `
    <rect x="182" y="120" width="36" height="76" rx="18" fill="${p.cap}"/>
    <rect x="174" y="188" width="52" height="40" rx="6" fill="${p.cap}" opacity=".92"/>
    <rect x="150" y="226" width="100" height="212" rx="20" fill="url(#${k}g)"/>
    <rect x="164" y="242" width="9" height="176" rx="4.5" fill="#fff" opacity=".75"/>
    <rect x="160" y="282" width="80" height="96" rx="6" fill="#fff" opacity=".9"/>
    ${label(150, 304, 100, true)}`;
  else if (p.shape === "jar") shape = `
    <rect x="104" y="268" width="192" height="58" rx="12" fill="${p.cap}" stroke="${p.cap === "#ffffff" ? "#dfe4e8" : "none"}"/>
    <rect x="112" y="320" width="176" height="120" rx="20" fill="${body}"/>
    <rect x="124" y="332" width="10" height="94" rx="5" fill="#fff" opacity=".7"/>
    <text x="200" y="304" text-anchor="middle" font-family="Inter Tight, sans-serif" font-size="12" font-weight="700" letter-spacing="3.6" fill="${capTxt}">GYEOLDAM</text>
    <text x="200" y="372" text-anchor="middle" font-family="Inter Tight, sans-serif" font-size="11" font-weight="600" letter-spacing="1.6" fill="#555b63">${p.label}</text>
    <text x="200" y="390" text-anchor="middle" font-family="Inter Tight, sans-serif" font-size="9" fill="#8c929a">${p.vol}</text>`;
  else if (p.shape === "stick") shape = `
    <rect x="172" y="120" width="56" height="120" rx="28" fill="${p.cap}"/>
    <rect x="172" y="236" width="56" height="204" rx="10" fill="${body}"/>
    <rect x="180" y="250" width="7" height="176" rx="3.5" fill="#fff" opacity=".75"/>
    <text transform="translate(206 340) rotate(-90)" text-anchor="middle" font-family="Inter Tight, sans-serif" font-size="11" font-weight="700" letter-spacing="3" fill="#0f1113">GYEOLDAM</text>
    <text transform="translate(220 340) rotate(-90)" text-anchor="middle" font-family="Inter Tight, sans-serif" font-size="8" font-weight="600" letter-spacing="1.2" fill="#555b63">${p.label}</text>`;
  return `<svg viewBox="${opt.crop ? "40 84 320 376" : "0 0 400 500"}" role="img" aria-label="${esc(p.name)} 제품 이미지" preserveAspectRatio="xMidYMid ${opt.slice ? "slice" : "meet"}">
    <defs>
      <linearGradient id="${k}bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${b1}"/><stop offset="1" stop-color="${b2}"/></linearGradient>
      <linearGradient id="${k}b" x1="0" x2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f6f8f9"/><stop offset="1" stop-color="#e3e8eb"/></linearGradient>
      <linearGradient id="${k}g" x1="0" x2="1"><stop offset="0" stop-color="#cfd9de"/><stop offset=".6" stop-color="#e9eff2"/><stop offset="1" stop-color="#bfcad0"/></linearGradient>
      <radialGradient id="${k}s"><stop offset="0" stop-color="#0f1113" stop-opacity=".22"/><stop offset="1" stop-color="#0f1113" stop-opacity="0"/></radialGradient>
    </defs>
    ${opt.nobg ? "" : `<rect width="400" height="500" fill="url(#${k}bg)"/>`}
    <ellipse cx="200" cy="444" rx="${p.shape === "jar" ? 120 : 84}" ry="14" fill="url(#${k}s)"/>
    ${shape}
  </svg>`;
}
const bgOf = (p) => `background:linear-gradient(${p.bg[0]},${p.bg[1]})`;
const pimg = (p, tag = true) => `<div class="pimg" style="${bgOf(p)}">${art(p)}${tag && p.best ? '<span class="tag">BEST</span>' : tag && p.isNew ? '<span class="tag tag--lime">NEW</span>' : ""}</div>`;
const card = (p) => `<a href="product.html?id=${p.id}" class="pc">${pimg(p)}<div class="pc__body"><p class="pc__cat">${CATS[p.cat]}</p><h3>${esc(p.name)}</h3><p class="pc__price">${won(p.price)}<small>${p.vol}</small></p></div></a>`;

/* ---------- 머리 · 꼬리 ---------- */
const page = document.body.dataset.page;
const curCat = new URLSearchParams(location.search).get("cat");
const ICON_CART = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>`;

function header() {
  const links = [["shop.html", "전체 상품", page === "list" && !curCat], ...Object.entries(CATS).map(([k, v]) => [`shop.html?cat=${k}`, v, curCat === k]), ["guide.html", "배송 · 교환", page === "guide"]];
  const nav = links.map(([h, t, on]) => `<a href="${h}"${on ? ' class="is-on" aria-current="page"' : ""}>${t}</a>`).join("");
  document.body.insertAdjacentHTML("afterbegin", `
  <p class="bar">3만 원 이상 구매 시 <b>무료배송</b> · 평일 오후 2시 전 주문은 당일 출고</p>
  <header class="hd"><div class="wrap">
    <div style="display:flex;align-items:center;gap:8px">
      <button class="icon-btn menu-btn" type="button" aria-label="메뉴 열기" aria-expanded="false" aria-controls="mnav"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
      <nav class="gnb" aria-label="상품 분류">${nav}</nav>
    </div>
    <a href="index.html" class="logo" aria-label="결담 홈"><b>GYEOLDAM</b><small>결담</small></a>
    <div class="hd__right">
      <a href="guide.html#cs" class="txt">고객센터</a>
      <button class="icon-btn" type="button" id="openCart" aria-label="장바구니 열기">${ICON_CART}<span class="cart-count" id="cartCount" hidden>0</span></button>
    </div>
  </div></header>
  <nav class="mnav" id="mnav" aria-label="모바일 메뉴">${nav}<a href="guide.html#cs">고객센터</a></nav>`);
  const mb = document.querySelector(".menu-btn");
  mb.addEventListener("click", () => { const o = document.body.classList.toggle("is-menu"); mb.setAttribute("aria-expanded", String(o)); mb.setAttribute("aria-label", o ? "메뉴 닫기" : "메뉴 열기"); });
}

function footer() {
  document.body.insertAdjacentHTML("beforeend", `
  <footer class="ft"><div class="wrap">
    <div class="ft__top">
      <div><a href="index.html" class="logo"><b style="font-size:18px">GYEOLDAM</b><small>결담</small></a><p style="margin-top:14px">필요한 것만 담은 순한 스킨케어</p></div>
      <div><h4>쇼핑</h4><ul><li><a href="shop.html">전체 상품</a></li>${Object.entries(CATS).map(([k, v]) => `<li><a href="shop.html?cat=${k}">${v}</a></li>`).join("")}</ul></div>
      <div><h4>안내</h4><ul><li><a href="guide.html#ship">배송 안내</a></li><li><a href="guide.html#return">교환 · 반품</a></li><li><a href="guide.html#terms">이용약관</a></li><li><a href="guide.html#privacy">개인정보처리방침</a></li></ul></div>
      <div id="cs-ft"><h4>고객센터</h4><p class="ft__cs">1600-0000</p><p>평일 10:00 – 17:00 (점심 12:30 – 13:30)<br />주말 · 공휴일 휴무</p></div>
    </div>
    <p class="ft__info">상호 결담 (가상) · 대표 OOO · 사업자등록번호 000-00-00000 · 통신판매업 신고번호 제0000-서울OO-0000호<br />주소 서울시 OO구 OO로 000 · 개인정보보호책임자 OOO · 이메일 cs@example.com</p>
    <p class="ft__legal"><a href="guide.html#terms">이용약관</a><a href="guide.html#privacy">개인정보처리방침</a><a href="guide.html#return">교환 · 반품 안내</a></p>
    <p class="ft__sample">이 사이트는 폼앤그리드가 가상 브랜드로 만든 컨셉 포트폴리오(샘플)이며, 실제로 판매하지 않아요.</p>
  </div></footer>
  <div class="dim" id="dim"></div>
  <aside class="drawer" id="drawer" role="dialog" aria-modal="true" aria-labelledby="drawerTitle" aria-hidden="true">
    <div class="drawer__hd"><h2 id="drawerTitle">장바구니<span id="drawerCount">0</span></h2><button class="icon-btn" type="button" id="closeCart" aria-label="장바구니 닫기"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
    <div class="drawer__ship" id="shipBox"></div>
    <div class="drawer__list" id="cartList"></div>
    <div class="drawer__ft" id="cartFoot"></div>
  </aside>
  <div class="toast" id="toast" role="status"><span id="toastMsg"></span><button type="button" id="toastBtn">장바구니 보기</button></div>`);
}

/* ---------- 장바구니 ---------- */
const KEY = "gyeoldam-cart";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (_) { return []; } };
const save = (c) => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (_) {} };
let cart = load().filter((i) => byId(i.id));
let lastFocus = null;

function addToCart(id, qty = 1) {
  const it = cart.find((i) => i.id === id);
  if (it) it.qty = Math.min(it.qty + qty, 9); else cart.push({ id, qty });
  save(cart); drawCart();
}
function drawCart() {
  const count = cart.reduce((s, i) => s + i.qty, 0);
  const sub = cart.reduce((s, i) => s + byId(i.id).price * i.qty, 0);
  const ship = sub === 0 || sub >= FREE_SHIP ? 0 : SHIP_FEE;
  const badge = document.getElementById("cartCount");
  badge.hidden = !count; badge.textContent = count;
  document.getElementById("drawerCount").textContent = count;
  const box = document.getElementById("shipBox");
  box.classList.toggle("is-free", sub >= FREE_SHIP);
  box.innerHTML = sub >= FREE_SHIP ? `무료배송이 적용됐어요.<div class="meter"><i style="width:100%"></i></div>` : `${won(FREE_SHIP - sub)} 더 담으면 <b>무료배송</b>이에요.<div class="meter"><i style="width:${Math.round((sub / FREE_SHIP) * 100)}%"></i></div>`;
  document.getElementById("cartList").innerHTML = cart.length ? cart.map((i) => { const p = byId(i.id); return `
    <div class="ci">${pimg(p, false)}
      <div><b>${esc(p.name)}</b><small>${p.vol} · ${won(p.price)}</small>
        <div class="stepper"><button type="button" data-dec="${p.id}" aria-label="${esc(p.name)} 수량 줄이기"${i.qty <= 1 ? " disabled" : ""}>−</button><output aria-label="수량">${i.qty}</output><button type="button" data-inc="${p.id}" aria-label="${esc(p.name)} 수량 늘리기"${i.qty >= 9 ? " disabled" : ""}>+</button></div></div>
      <div class="ci__right"><span>${won(p.price * i.qty)}</span><button type="button" class="ci__del" data-del="${p.id}">삭제</button></div>
    </div>`; }).join("") : `<div class="drawer__empty"><p>장바구니가 비어 있어요.</p><a href="shop.html" class="btn btn--line">상품 보러 가기</a></div>`;
  document.getElementById("cartFoot").innerHTML = cart.length ? `
    <dl><div><dt>상품 금액</dt><dd>${won(sub)}</dd></div><div><dt>배송비</dt><dd>${ship ? won(ship) : "무료"}</dd></div><div><dt>결제 예정 금액</dt><dd>${won(sub + ship)}</dd></div></dl>
    <button type="button" class="btn btn--ink" id="checkout">주문하기</button>
    <p class="drawer__msg" id="cartMsg">주문 · 결제는 쇼핑몰 서비스(카페24 등)의 결제 화면으로 이어져요.</p>` : "";
}
function openCart() {
  lastFocus = document.activeElement;
  document.body.classList.add("is-cart");
  document.getElementById("drawer").setAttribute("aria-hidden", "false");
  document.getElementById("closeCart").focus();
}
function closeCart() {
  document.body.classList.remove("is-cart");
  document.getElementById("drawer").setAttribute("aria-hidden", "true");
  if (lastFocus) lastFocus.focus();
}
let toastT;
function toast(msg) {
  const t = document.getElementById("toast");
  document.getElementById("toastMsg").textContent = msg;
  t.classList.add("is-on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("is-on"), 2800);
}
function cartEvents() {
  document.getElementById("openCart").addEventListener("click", openCart);
  document.getElementById("closeCart").addEventListener("click", closeCart);
  document.getElementById("dim").addEventListener("click", closeCart);
  document.getElementById("toastBtn").addEventListener("click", () => { document.getElementById("toast").classList.remove("is-on"); openCart(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && document.body.classList.contains("is-cart")) closeCart(); });
  document.getElementById("drawer").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const it = (id) => cart.find((i) => i.id === id);
    if (b.dataset.inc) { it(b.dataset.inc).qty = Math.min(9, it(b.dataset.inc).qty + 1); }
    else if (b.dataset.dec) { it(b.dataset.dec).qty = Math.max(1, it(b.dataset.dec).qty - 1); }
    else if (b.dataset.del) { cart = cart.filter((i) => i.id !== b.dataset.del); }
    else if (b.id === "checkout") { const m = document.getElementById("cartMsg"); m.textContent = "샘플 사이트라 실제 주문은 진행되지 않아요."; m.classList.add("is-on"); return; }
    else return;
    save(cart); drawCart();
    const again = b.dataset.inc ? `[data-inc="${b.dataset.inc}"]` : b.dataset.dec ? `[data-dec="${b.dataset.dec}"]` : null;
    const nb = again && document.querySelector(again);
    if (nb && !nb.disabled) nb.focus(); else if (again) document.querySelector(`[data-del="${b.dataset.inc || b.dataset.dec}"]`)?.focus(); else document.getElementById("closeCart").focus();
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-add]"); if (!b) return;
    const qty = +(b.dataset.qty || 1);
    addToCart(b.dataset.add, qty);
    if (b.dataset.buy) openCart(); else toast(`장바구니에 ${qty}개 담았어요`);
  });
}

/* ---------- 메인 ---------- */
function home() {
  const best = document.getElementById("bestGrid");
  if (!best) return;
  best.innerHTML = PRODUCTS.filter((p) => p.best).slice(0, 4).map(card).join("");
  document.getElementById("newGrid").innerHTML = PRODUCTS.filter((p) => p.isNew).concat(PRODUCTS.filter((p) => !p.isNew && !p.best)).slice(0, 4).map(card).join("");
  document.querySelectorAll("[data-art]").forEach((el) => { if (!el.hasAttribute("data-nobg")) el.style.cssText = bgOf(byId(el.dataset.art)); el.innerHTML = art(byId(el.dataset.art), { nobg: el.hasAttribute("data-nobg"), crop: el.hasAttribute("data-nobg") }); });
  const tabs = [...document.querySelectorAll(".skin-tabs [role=tab]")];
  const grid = document.getElementById("skinGrid"), note = document.getElementById("skinNote");
  const NOTES = { dry: "보습막을 채워 주는 세라마이드 라인과 꾸덕한 크림을 골랐어요.", oily: "산뜻하게 마무리되는 클렌저와 가벼운 젤 크림을 골랐어요.", sensitive: "향료를 넣지 않은 순한 사용감의 제품을 골랐어요." };
  const show = (k) => {
    tabs.forEach((t) => { const on = t.dataset.skin === k; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; });
    note.textContent = NOTES[k];
    grid.innerHTML = PRODUCTS.filter((p) => p.skin.includes(k)).slice(0, 4).map(card).join("");
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => show(t.dataset.skin));
    t.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; const n = tabs[(i + d + tabs.length) % tabs.length]; show(n.dataset.skin); n.focus(); });
  });
  show("dry");
}

/* ---------- 목록 ---------- */
function list() {
  const grid = document.getElementById("listGrid");
  if (!grid) return;
  const cat = CATS[curCat] ? curCat : null;
  document.title = `${cat ? CATS[cat] : "전체 상품"} — 결담 GYEOLDAM`;
  document.getElementById("listTitle").textContent = cat ? CATS[cat] : "전체 상품";
  document.getElementById("catTabs").innerHTML = [["", "전체", PRODUCTS.length], ...Object.entries(CATS).map(([k, v]) => [k, v, PRODUCTS.filter((p) => p.cat === k).length])]
    .map(([k, v, n]) => `<a href="shop.html${k ? "?cat=" + k : ""}"${(k || null) === cat ? ' class="is-on" aria-current="page"' : ""}>${v}<sup>${n}</sup></a>`).join("");
  const sel = document.getElementById("sort");
  const draw = () => {
    let rows = PRODUCTS.filter((p) => !cat || p.cat === cat);
    if (sel.value === "low") rows = [...rows].sort((a, b) => a.price - b.price);
    if (sel.value === "high") rows = [...rows].sort((a, b) => b.price - a.price);
    if (sel.value === "new") rows = [...rows].sort((a, b) => (b.isNew || 0) - (a.isNew || 0));
    grid.innerHTML = rows.map(card).join("");
    document.getElementById("listCount").textContent = `상품 ${rows.length}개`;
  };
  sel.addEventListener("change", draw);
  draw();
}

/* ---------- 상세 ---------- */
function detail() {
  const root = document.getElementById("detail");
  if (!root) return;
  const p = byId(new URLSearchParams(location.search).get("id")) || PRODUCTS[0];
  document.title = `${p.name} — 결담 GYEOLDAM`;
  const moods = { cleanser: ["foam", "물결치는 수면"], toner: ["water", "빛이 비치는 물"], cream: ["swipe", "흰 크림 질감"], sun: ["hands", "손등에 로션을 바르는 모습"] };
  const [mood, moodAlt] = moods[p.cat];
  const related = PRODUCTS.filter((x) => x.cat === p.cat && x.id !== p.id).concat(PRODUCTS.filter((x) => x.cat !== p.cat && x.best)).slice(0, 4);
  root.innerHTML = `
    <nav class="crumb" aria-label="현재 위치"><a href="index.html">홈</a><span>/</span><a href="shop.html?cat=${p.cat}">${CATS[p.cat]}</a><span>/</span><span>${esc(p.name)}</span></nav>
    <div class="pd">
      <div class="gallery">
        ${pimg(p)}
        <img src="images/${mood}.jpg" alt="${moodAlt}" />
        <img src="images/texture.jpg" alt="흰 크림 제형 질감" />
      </div>
      <div class="buy">
        <p class="buy__cat">${CATS[p.cat]}</p>
        <h1>${esc(p.name)}</h1>
        <p class="buy__sub">${esc(p.sub)}</p>
        <p class="buy__price">${won(p.price)}<small>${p.vol}</small></p>
        <dl>
          <div><dt>용량</dt><dd>${p.vol}</dd></div>
          ${p.spf ? `<div><dt>자외선 차단</dt><dd>${p.spf}</dd></div>` : ""}
          <div><dt>추천 피부</dt><dd>${p.skin.map((s) => SKIN[s]).join(", ")}</dd></div>
          <div><dt>배송</dt><dd>3,000원 (3만 원 이상 무료) · 평일 오후 2시 전 주문 당일 출고</dd></div>
        </dl>
        <div class="qty-row"><b>수량</b><div class="stepper"><button type="button" id="qMinus" aria-label="수량 줄이기" disabled>−</button><output id="qty" aria-live="polite">1</output><button type="button" id="qPlus" aria-label="수량 늘리기">+</button></div></div>
        <div class="total"><span>총 상품 금액</span><b id="qTotal">${won(p.price)}</b></div>
        <div class="buy__btns">
          <button type="button" class="btn btn--line" data-add="${p.id}" data-qty="1" id="addBtn">장바구니 담기</button>
          <button type="button" class="btn btn--ink" data-add="${p.id}" data-qty="1" data-buy="1" id="buyBtn">바로 구매</button>
        </div>
        <p class="buy__ship">교환 · 반품은 받은 날부터 7일 안에 신청할 수 있어요. <a href="guide.html#return" style="text-decoration:underline">자세히</a></p>
      </div>
    </div>

    <nav class="pd-tabs" aria-label="상품 정보 바로가기"><a href="#info">제품 설명</a><a href="#how">사용 방법</a><a href="#ingr">전성분</a><a href="#notice">상품 정보 고시</a><a href="#ship">배송 · 교환</a></nav>

    <section class="pd-sec" id="info">
      <div class="pd-intro">
        <div><p class="kicker">${p.label}</p><h3 style="margin-top:10px">${esc(p.sub)}</h3><p>${esc(p.name)}은(는) 꼭 필요한 성분만 담아 매일 부담 없이 쓰기 좋아요. 향료를 넣지 않았고, 전성분을 모두 공개해요.</p></div>
        <img src="images/${mood === "texture" ? "swipe" : "texture"}.jpg" alt="제형 질감" loading="lazy" />
      </div>
      <ul class="points">${p.points.map(([a, b], i) => `<li><b>POINT ${i + 1}</b><strong>${a}</strong><p>${b}</p></li>`).join("")}</ul>
    </section>
    <section class="pd-sec" id="how"><h2>사용 방법</h2><ol class="how">${p.how.map((h) => `<li>${h}</li>`).join("")}</ol></section>
    <section class="pd-sec" id="ingr"><h2>전성분</h2><p class="ingr">${p.ingr}</p></section>
    <section class="pd-sec" id="notice"><h2>상품 정보 제공 고시</h2>
      <table class="notice-t"><tbody>
        <tr><th scope="row">내용물의 용량 또는 중량</th><td>${p.vol}</td></tr>
        <tr><th scope="row">제품 주요 사양</th><td>모든 피부용</td></tr>
        <tr><th scope="row">사용기한 또는 개봉 후 사용기간</th><td>제조일로부터 30개월, 개봉 후 12개월 (제조일은 제품 바닥면 표기)</td></tr>
        <tr><th scope="row">사용 방법</th><td>상세 페이지 ‘사용 방법’ 참고</td></tr>
        <tr><th scope="row">화장품 제조업자 · 책임판매업자</th><td>제조업자 (주)OOO / 책임판매업자 결담 (가상)</td></tr>
        <tr><th scope="row">제조국</th><td>대한민국</td></tr>
        <tr><th scope="row">기능성 화장품 심사 여부</th><td>${p.functional ? `기능성 화장품 (${p.functional}) · 샘플 표기` : "해당 없음"}</td></tr>
        <tr><th scope="row">사용할 때 주의사항</th><td>화장품 사용 시 또는 사용 후 직사광선에 의해 사용 부위가 붉은 반점, 부어오름 또는 가려움증 등의 이상 증상이나 부작용이 있는 경우 전문의 등과 상담할 것. 상처가 있는 부위 등에는 사용을 자제할 것. 어린이의 손이 닿지 않는 곳에 보관할 것. 직사광선을 피해서 보관할 것.</td></tr>
        <tr><th scope="row">품질보증기준</th><td>공정거래위원회 고시 소비자분쟁해결기준에 따라 보상</td></tr>
        <tr><th scope="row">소비자 상담 전화</th><td>1600-0000</td></tr>
      </tbody></table>
    </section>
    <section class="pd-sec" id="ship"><h2>배송 · 교환</h2>
      <ul class="how" style="counter-reset:none">
        <li style="grid-template-columns:110px 1fr"><b style="font-family:var(--kr)">배송비</b><span>3,000원 · 3만 원 이상 구매 시 무료</span></li>
        <li style="grid-template-columns:110px 1fr"><b style="font-family:var(--kr)">출고</b><span>평일 오후 2시 전 결제 완료 시 당일 출고</span></li>
        <li style="grid-template-columns:110px 1fr"><b style="font-family:var(--kr)">교환 · 반품</b><span>받은 날부터 7일 안에 신청 · 단순 변심은 왕복 배송비 6,000원</span></li>
      </ul>
      <p class="caution"><a href="guide.html#return" style="text-decoration:underline">교환 · 반품 안내 전체 보기</a></p>
    </section>

    <section class="sec" style="padding-bottom:0"><div class="sec__head"><div><p class="kicker">You may also like</p><h2 class="h2">함께 보면 좋은 제품</h2></div></div><div class="grid">${related.map(card).join("")}</div></section>`;
  document.querySelectorAll("#ship .how li").forEach((li) => li.classList.add("no-count"));

  let q = 1;
  const out = document.getElementById("qty"), minus = document.getElementById("qMinus"), plus = document.getElementById("qPlus");
  const set = (n) => {
    q = Math.max(1, Math.min(9, n));
    out.textContent = q; minus.disabled = q <= 1; plus.disabled = q >= 9;
    document.getElementById("qTotal").textContent = won(p.price * q);
    document.getElementById("addBtn").dataset.qty = q; document.getElementById("buyBtn").dataset.qty = q;
  };
  minus.addEventListener("click", () => set(q - 1));
  plus.addEventListener("click", () => set(q + 1));
}

header();
footer();
drawCart();
cartEvents();
home();
list();
detail();
