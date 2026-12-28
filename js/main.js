/* FORM & GRID */

// 문의를 받을 이메일 — 실제 주소로 바꾸세요.
const CONTACT_EMAIL = "contact@example.com";
// 폼 서비스(Formspree 등) 주소. 비워 두면 메일 앱으로 보냅니다.
const FORM_ENDPOINT = "";

document.querySelectorAll("[data-email]").forEach((a) => {
  a.href = `mailto:${CONTACT_EMAIL}`;
  a.textContent = CONTACT_EMAIL;
});

// 모바일 메뉴
const siteHeader = document.querySelector(".top");
const menuBtn = document.querySelector(".top__menu");
if (siteHeader && menuBtn) {
  menuBtn.addEventListener("click", () => {
    const open = siteHeader.classList.toggle("is-open");
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
  });
}

// 메인: 바뀌는 문구
const rotWord = document.querySelector('.rot__word');
if (rotWord && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const words = ['상세페이지를', '랜딩페이지를', '회사 홈페이지를', '쇼핑몰을', '예약 시스템을', '업무용 앱을'];
  let i = 0;
  setInterval(() => {
    rotWord.classList.add('is-out');
    setTimeout(() => {
      i = (i + 1) % words.length;
      rotWord.textContent = words[i];
      rotWord.classList.remove('is-out');
    }, 280);
  }, 2400);
}

// 작업 분류
const tabs = document.querySelectorAll(".tab");
const works = document.querySelectorAll(".work");
tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const cat = tab.dataset.filter;
    tabs.forEach((t) => {
      t.classList.toggle("is-on", t === tab);
      t.setAttribute("aria-selected", String(t === tab));
    });
    works.forEach((w) => w.classList.toggle("is-hidden", cat !== "all" && w.dataset.cat !== cat));
    if (tab.closest("#workTabs")) history.replaceState(null, "", cat === "all" ? "work.html" : `work.html?cat=${cat}`);
  });
});
// 메뉴에서 분류를 골라 들어오면 그 분류만 보여 주기
const startCat = new URLSearchParams(location.search).get("cat");
if (startCat) document.querySelector(`#workTabs [data-filter="${CSS.escape(startCat)}"]`)?.click();

/* ---------- 견적 문의 모달 ----------
   "견적 문의" 버튼(contact.html 링크)을 누르면 페이지 이동 없이 가운데 창으로 폼을 엽니다.
   ※ 폼 항목을 바꾸면 contact.html의 폼과 아래 QUOTE_FORM을 함께 고치세요. */
const QUOTE_FORM = `<form class="qform" id="contactForm" novalidate>
  <div class="qf-row">
    <label class="qf">
      <span class="qf__label">이름 / 회사 <i>*</i></span>
      <input type="text" name="name" required autocomplete="organization" placeholder="홍길동 / 폼앤그리드" />
    </label>
    <label class="qf">
      <span class="qf__label">연락처 또는 이메일 <i>*</i></span>
      <input type="text" name="contact" required autocomplete="email" placeholder="010-0000-0000" />
    </label>
  </div>

  <fieldset class="qf">
    <legend class="qf__label">관심 있는 플랜 <small>여러 개 선택할 수 있어요</small></legend>
    <div class="qchips">
      <label class="qchip"><input type="checkbox" name="type" value="상세페이지" /><span>상세페이지</span></label>
      <label class="qchip"><input type="checkbox" name="type" value="랜딩페이지" /><span>랜딩페이지</span></label>
      <label class="qchip"><input type="checkbox" name="type" value="기업 홈페이지" /><span>기업 홈페이지</span></label>
      <label class="qchip"><input type="checkbox" name="type" value="쇼핑몰" /><span>쇼핑몰</span></label>
      <label class="qchip"><input type="checkbox" name="type" value="앱·맞춤형 프로그램" /><span>앱·프로그램</span></label>
      <label class="qchip"><input type="checkbox" name="type" value="월 관리" /><span>월 관리</span></label>
    </div>
  </fieldset>

  <fieldset class="qf">
    <legend class="qf__label">희망 예산</legend>
    <div class="qchips qchips--sm">
      <label class="qchip"><input type="radio" name="budget" value="10만 – 30만 원" /><span>10만 – 30만 원</span></label>
      <label class="qchip"><input type="radio" name="budget" value="30만 – 50만 원" /><span>30만 – 50만 원</span></label>
      <label class="qchip"><input type="radio" name="budget" value="50만 – 100만 원" /><span>50만 – 100만 원</span></label>
      <label class="qchip"><input type="radio" name="budget" value="100만 – 200만 원" /><span>100만 – 200만 원</span></label>
      <label class="qchip"><input type="radio" name="budget" value="200만 – 500만 원" /><span>200만 – 500만 원</span></label>
      <label class="qchip"><input type="radio" name="budget" value="500만 원 이상" /><span>500만 원 이상</span></label>
      <label class="qchip"><input type="radio" name="budget" value="아직 모르겠어요" /><span>아직 모르겠어요</span></label>
    </div>
  </fieldset>

  <label class="qf">
    <span class="qf__label">희망 오픈 시기</span>
    <span class="qselect">
      <select name="when">
        <option value="">아직 정하지 않았어요</option>
        <option>최대한 빨리 (2주 이내)</option>
        <option>1개월 이내</option>
        <option>2–3개월 이내</option>
        <option>여유 있음</option>
      </select>
    </span>
  </label>

  <label class="qf">
    <span class="qf__label">내용 <i>*</i></span>
    <textarea name="message" rows="4" required placeholder="업종, 만들고 싶은 사이트, 참고 사이트 등을 자유롭게 적어 주세요."></textarea>
  </label>

  <div class="qconsent">
    <div class="qconsent__row">
      <label class="qagree">
        <input type="checkbox" name="agree" required />
        <span class="qagree__box" aria-hidden="true"></span>
        <span>개인정보 수집·이용에 동의합니다. <i>(필수)</i></span>
      </label>
      <button type="button" class="qconsent__more" aria-expanded="false">자세히 보기</button>
    </div>
    <div class="qpriv" role="dialog" aria-label="개인정보 수집·이용 안내" hidden>
      <p class="qpriv__title">개인정보 수집·이용 안내</p>
              <button type="button" class="qpriv__close" aria-label="닫기">×</button>
      <dl class="qpriv__dl">
      <div><dt>수집 항목</dt><dd>필수: 이름(회사명), 연락처 · 선택: 플랜, 예산, 오픈 시기, 문의 내용</dd></div>
      <div><dt>이용 목적</dt><dd>견적 문의 답변과 상담 연락</dd></div>
      <div><dt>보유 기간</dt><dd>상담 종료 후 1년 보관 뒤 파기 (계약 시 관련 법령에 따른 기간)</dd></div>
      </dl>
      <p class="qpriv__note">동의하지 않으실 수 있으며, 이 경우 견적 문의 접수가 어렵습니다. 자세한 내용은 <a href="privacy.html" target="_blank" rel="noopener">개인정보 처리방침</a>을 확인해 주세요.</p>
    </div>
  </div>

  <button type="submit" class="qsend">견적 요청하기 <span aria-hidden="true">→</span></button>
  <p class="form__msg" id="formMsg" role="status" aria-live="polite"></p>
</form>`;

let modal = null;
if (!document.getElementById("contactForm")) {
  modal = document.createElement("dialog");
  modal.className = "qmodal";
  modal.setAttribute("aria-labelledby", "qmodalTitle");
  modal.innerHTML = `
    <div class="qmodal__wrap">
      <aside class="qmodal__side">
        <p class="qmodal__brand">FORM&amp;GRID</p>
        <h2 id="qmodalTitle">견적 문의</h2>
        <p class="qmodal__desc">상담과 견적은 무료입니다.<br />부담 없이 남겨 주세요.</p>
        <ol class="qmodal__steps">
          <li><b>1</b><span>문의 남기기<small>1분이면 충분해요</small></span></li>
          <li><b>2</b><span>담당자 연락<small>영업일 하루 안에</small></span></li>
          <li><b>3</b><span>견적서 안내<small>범위·가격·일정 확정</small></span></li>
        </ol>
        <p class="qmodal__mail">메일로 바로 보내기<br /><a data-email href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></p>
      </aside>
      <div class="qmodal__main">
        <div class="qmodal__head">
          <p class="qmodal__m-title">견적 문의</p>
          <button type="button" class="qmodal__close" aria-label="닫기">×</button>
        </div>
        ${QUOTE_FORM}
      </div>
    </div>`;
  document.body.appendChild(modal);
  modal.querySelector(".qmodal__close").addEventListener("click", () => modal.close());
  // 바깥 어두운 영역을 누르면 닫기
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });
  modal.addEventListener("close", () => document.documentElement.classList.remove("is-locked"));
}

const form = document.getElementById("contactForm");
const checkPlan = (plan) => {
  if (!form || !plan) return;
  const box = form.querySelector(`input[name="type"][value="${plan}"]`);
  if (box) box.checked = true;
};

// 견적 문의 링크 → 모달 열기 (contact.html?plan=쇼핑몰 이면 그 플랜 자동 선택)
document.addEventListener("click", (e) => {
  const link = e.target.closest('a[href^="contact.html"]');
  if (!link || !modal || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  siteHeader?.classList.remove("is-open");
  checkPlan(new URL(link.href).searchParams.get("plan"));
  modal.showModal();
  document.documentElement.classList.add("is-locked");
});

if (form) {
  // 견적 문의 페이지로 직접 들어온 경우에도 플랜 자동 선택
  checkPlan(new URLSearchParams(location.search).get("plan"));

  const msg = document.getElementById("formMsg");
  const say = (text, isError = false) => {
    msg.textContent = text;
    msg.classList.toggle("is-error", isError);
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll("[required]").forEach((el) => {
      const valid = el.type === "checkbox" ? el.checked : el.value.trim() !== "";
      el.closest(".qf, .qagree").classList.toggle("is-error", !valid);
      if (!valid) ok = false;
    });
    if (!ok) return say("* 표시 항목을 확인해 주세요.", true);

    const data = new FormData(form);

    if (FORM_ENDPOINT) {
      say("보내는 중…");
      try {
        const res = await fetch(FORM_ENDPOINT, { method: "POST", headers: { Accept: "application/json" }, body: data });
        if (!res.ok) throw new Error();
        form.reset();
        say("접수되었습니다. 곧 연락드리겠습니다.");
      } catch {
        say("전송에 실패했습니다. 메일로 보내 주세요.", true);
      }
      return;
    }

    const body = [
      `이름/회사: ${data.get("name")}`,
      `연락처: ${data.get("contact")}`,
      `플랜: ${data.getAll("type").join(", ") || "-"}`,
      `희망 예산: ${data.get("budget") || "미정"}`,
      `희망 오픈 시기: ${data.get("when") || "미정"}`,
      "",
      data.get("message"),
    ].join("\n");
    const subject = `견적 문의 — ${data.get("name")}`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    say("메일 앱에서 보내기를 눌러 주세요.");
  });

  form.addEventListener("input", (e) => e.target.closest(".qf, .qagree")?.classList.remove("is-error"));
}

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

// 개인정보 안내 — 작은 레이어로 열고 닫기
const closePriv = (box) => {
  box.hidden = true;
  const b = box.closest(".qconsent").querySelector(".qconsent__more");
  b.setAttribute("aria-expanded", "false");
};
document.addEventListener("click", (e) => {
  const more = e.target.closest(".qconsent__more");
  if (more) {
    const box = more.closest(".qconsent").querySelector(".qpriv");
    box.hidden = !box.hidden;
    more.setAttribute("aria-expanded", String(!box.hidden));
    return;
  }
  if (e.target.closest(".qpriv__close")) return closePriv(e.target.closest(".qpriv"));
  document.querySelectorAll(".qpriv:not([hidden])").forEach((box) => { if (!box.contains(e.target)) closePriv(box); });
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  const open = document.querySelector(".qpriv:not([hidden])");
  if (open) { e.preventDefault(); e.stopPropagation(); closePriv(open); }
}, true);
