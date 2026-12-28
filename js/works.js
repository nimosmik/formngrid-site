/* 작업 목록(work.html) · 작업 상세(work-view.html) 그리기
   내용은 js/works-data.js 에서 고칩니다. 이 파일은 고칠 필요 없어요. */
(() => {
  const W = window.WORKS || [], C = window.WORK_CATS || {};
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const thumb = (w) => w.thumb || `works/${w.id}/thumb.jpg`;
  const catLabel = (w) => (C[w.cat] || {}).label || w.cat;
  const isConcept = (w) => w.kind === "컨셉 시안";
  const name = (w) => (isConcept(w) ? "[컨셉 시안] " : "") + w.title;
  const NOTICE = "본 작업물은 폼앤그리드의 기획·디자인 퀄리티를 보여드리기 위해 가상 브랜드로 자체 제작한 컨셉 포트폴리오(샘플)입니다. 표기된 금액은 동일 수준 제작 시 예상 견적 기준입니다.";

  /* ---------- 목록 ---------- */
  const list = document.getElementById("workList");
  if (list) {
    const tabs = document.getElementById("workTabs");
    const cats = Object.keys(C).filter((k) => W.some((w) => w.cat === k));
    tabs.innerHTML =
      `<button class="tab is-on" data-filter="all" role="tab" aria-selected="true">전체 <sup>${W.length}</sup></button>` +
      cats.map((k) => `<button class="tab" data-filter="${k}" role="tab" aria-selected="false">${esc(C[k].label)} <sup>${W.filter((w) => w.cat === k).length}</sup></button>`).join("");
    list.innerHTML = W.map((w) => `
      <a href="work-view.html?id=${encodeURIComponent(w.id)}" class="work" data-cat="${esc(w.cat)}">
        <div class="work__img"><img src="${esc(thumb(w))}" alt="${esc(w.brand)} ${esc(w.title)}" loading="lazy" />${isConcept(w) ? '<i class="work__kind">컨셉 시안</i>' : ""}</div>
        <div class="work__cap"><b>${esc(w.brand)}</b><span>${esc(catLabel(w))}</span><span>${esc(w.industry)}</span></div>
        <p class="work__title">${esc(name(w))}</p>
      </a>`).join("");
    if (!W.length) list.innerHTML = '<p class="work__empty">작업을 준비하고 있어요.</p>';
  }

  /* ---------- 상세 ---------- */
  const view = document.getElementById("workView");
  if (view) {
    const id = new URLSearchParams(location.search).get("id");
    const i = W.findIndex((w) => w.id === id);
    if (i < 0) {
      view.innerHTML = `<div class="row wv__none"><h1>포트폴리오를 찾을 수 없어요</h1><a href="work.html" class="btn btn--primary">포트폴리오 목록으로</a></div>`;
      return;
    }
    const w = W[i], cat = C[w.cat] || {}, prev = W[i - 1], next = W[i + 1];
    document.title = `${name(w)} · ${w.brand} — 폼앤그리드`;
    const crumb = document.getElementById("wvCrumb");
    if (crumb) crumb.textContent = name(w);
    const plan = `contact.html?plan=${encodeURIComponent(cat.plan || "")}`;
    view.innerHTML = `
      <div class="row wv">
        <aside class="wv__info">
          <p class="wv__brand">${esc(w.brand)}</p>
          <h1 class="wv__title">${esc(name(w))}</h1>
          ${isConcept(w) ? `<p class="wv__notice">${NOTICE}</p>` : ""}
          <p class="wv__sum">${esc(w.summary)}</p>
          <dl class="wv__meta">
            <div><dt>분류</dt><dd>${esc(catLabel(w))}</dd></div>
            <div><dt>업종</dt><dd>${esc(w.industry)}</dd></div>
            <div><dt>연도</dt><dd>${esc(w.year)}</dd></div>
            ${(w.estimate || cat.estimate) ? `<div class="wv__est"><dt>예상 견적</dt><dd>${esc(w.estimate || cat.estimate)} <small>VAT 별도</small></dd></div>` : ""}
          </dl>
          ${w.points?.length ? `<ul class="wv__points">${w.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
          <div class="wv__btns">
            <a href="${plan}" class="btn btn--primary">이런 ${esc(catLabel(w))} 견적 문의</a>
            ${w.page ? `<a href="${esc(w.page)}" target="_blank" rel="noopener" class="wv__open">새 창에서 크게 보기 ↗</a>` : ""}
          </div>
        </aside>
        <div class="wv__stage">
          ${w.page && w.cat !== "detail" && !w.view ? `<div class="wv__view" role="group" aria-label="미리보기 화면 크기">
            <button type="button" data-mode="pc" class="is-on" aria-pressed="true">PC 화면</button>
            <button type="button" data-mode="mo" aria-pressed="false">모바일 화면</button></div>` : ""}
          ${w.page
            ? `<div class="wv__screen"><iframe class="wv__frame" src="${esc(w.page)}" title="${esc(w.brand)} ${esc(w.title)} 화면"></iframe></div>`
            : [thumb(w), ...(w.images || [])].map((src, k) => `<img class="wv__img" src="${esc(src)}" alt="${esc(w.title)}${k ? ` 이미지 ${k + 1}` : ""}"${k ? " loading=\"lazy\"" : ""} />`).join("")}
        </div>
      </div>
      <nav class="row wv__nav" aria-label="다른 작업">
        ${prev ? `<a href="work-view.html?id=${encodeURIComponent(prev.id)}" class="wv__prev"><span>← 이전 작업</span><b>${esc(prev.brand)}</b></a>` : "<span></span>"}
        <a href="work.html" class="wv__all">전체 목록</a>
        ${next ? `<a href="work-view.html?id=${encodeURIComponent(next.id)}" class="wv__next"><span>다음 작업 →</span><b>${esc(next.brand)}</b></a>` : "<span></span>"}
      </nav>`;

    // 미리보기 크기 맞추기
    // - 상세페이지: 칸 너비 그대로 (휴대폰용 디자인)
    // - 그 밖의 작업: PC 화면(1440px을 줄여서 보여 줌) / 모바일 화면(390px) 전환
    // 같은 사이트 안의 페이지만 높이를 읽을 수 있어요. 못 읽으면 기본 높이로 스크롤돼요.
    // - 휴대폰 앱(view: "phone"): 휴대폰 크기 화면(390×844) 그대로, 앱 안에서 스크롤
    const frame = view.querySelector(".wv__frame");
    if (frame && w.view === "phone") {
      view.querySelector(".wv__screen").dataset.mode = "phone";
    } else if (frame) {
      const screen = view.querySelector(".wv__screen");
      const PC = 1440, MO = 390;
      let mode = w.view === "desktop" ? "pc" : w.cat === "detail" || matchMedia("(max-width: 1000px)").matches ? "fluid" : "pc";
      screen.dataset.mode = mode;
      const docH = () => { try { const d = frame.contentDocument; return Math.max(d.documentElement.scrollHeight, d.body.scrollHeight); } catch (_) { return 0; } };
      const fit = () => {
        if (mode === "pc") {
          const k = screen.clientWidth / PC;
          frame.style.width = PC + "px";
          frame.style.transform = `scale(${k})`;
          const h = w.view === "desktop" ? 900 : docH() || 900 / k; // PC 프로그램은 화면 한 장(1440×900) 크기 그대로
          frame.style.height = h + "px";
          screen.style.height = Math.ceil(h * k) + "px";
        } else {
          frame.style.width = mode === "mo" ? MO + "px" : "";
          frame.style.transform = "";
          screen.style.height = "";
          const h = docH();
          if (h > 200 && Math.abs(h - frame.offsetHeight) > 4) frame.style.height = h + "px";
        }
        frame.classList.toggle("is-fit", docH() > 200);
      };
      let ro, loads = 0;
      frame.addEventListener("load", () => {
        // 두 번째 이동부터는 미리보기 맨 위로 올려 줘요
        if (loads++ && screen.getBoundingClientRect().top < 0) screen.scrollIntoView({ behavior: "smooth", block: "start" });
        // 미리보기 안에서 다른 페이지로 이동해도 다시 맞춰요
        if (ro) ro.disconnect();
        frame.style.height = ""; fit();
        try { ro = new ResizeObserver(fit); ro.observe(frame.contentDocument.body); } catch (_) {}
      });
      new ResizeObserver(() => mode === "pc" && fit()).observe(screen);
      view.querySelectorAll(".wv__view button").forEach((b) => b.addEventListener("click", () => {
        mode = b.dataset.mode; screen.dataset.mode = mode;
        view.querySelectorAll(".wv__view button").forEach((x) => { x.classList.toggle("is-on", x === b); x.setAttribute("aria-pressed", String(x === b)); });
        frame.style.height = ""; fit(); setTimeout(fit, 300);
      }));
    }
  }
})();
