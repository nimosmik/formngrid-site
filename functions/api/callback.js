// 관리 화면 로그인 2단계: GitHub에서 돌아오면 로그인 열쇠(토큰)를 받아 관리 화면에 넘겨줘요.
// 열쇠는 같은 사이트 주소의 관리 화면에만 전달돼요.
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookie = (request.headers.get("Cookie") || "").match(/(?:^|;\s*)oauth_state=([^;]+)/);

  let status = "error", content = { message: "로그인을 확인하지 못했어요. 창을 닫고 다시 시도해 주세요." };
  if (!code || !state || !cookie || cookie[1] !== state) {
    content.message += " (확인값 불일치: " + (!code ? "code 없음" : !cookie ? "쿠키 없음" : "state 다름") + ")";
  } else {
    const res = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json", "User-Agent": "formngrid-cms" },
      body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code, redirect_uri: `${url.origin}/api/callback` }),
    });
    const data = await res.json().catch(() => ({}));
    if (data.access_token) { status = "success"; content = { token: data.access_token, provider: "github" }; }
    else content.message += " (GitHub: " + String(data.error || res.status).slice(0, 60) + ")";
  }

  const msg = JSON.stringify(`authorization:github:${status}:${JSON.stringify(content)}`).replace(/</g, "\\u003c");
  const origin = JSON.stringify(url.origin);
  const html = `<!doctype html><html lang="ko"><meta charset="utf-8"><title>로그인 중…</title><body><p>로그인 중이에요…</p><script>
(function () {
  if (!window.opener) { document.body.textContent = "이 창은 관리 화면에서 열어야 해요."; return; }
  function receive(e) {
    if (e.origin !== ${origin}) return;
    window.opener.postMessage(${msg}, e.origin);
    window.removeEventListener("message", receive, false);
    setTimeout(function () { window.close(); }, 300);
  }
  window.addEventListener("message", receive, false);
  window.opener.postMessage("authorizing:github", ${origin});
})();
</script></body></html>`;
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Set-Cookie": "oauth_state=; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=0",
    },
  });
}
