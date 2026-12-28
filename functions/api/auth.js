// 관리 화면 로그인 1단계: GitHub 로그인 화면으로 보내요.
// Cloudflare Pages 설정(환경 변수)에 GITHUB_CLIENT_ID 와 GITHUB_CLIENT_SECRET 을 넣어야 동작해요.
export async function onRequestGet({ request, env }) {
  if (!env.GITHUB_CLIENT_ID) return new Response("GITHUB_CLIENT_ID 환경 변수가 없어요.", { status: 500 });
  const url = new URL(request.url);
  const state = crypto.randomUUID();
  const to = new URL("https://github.com/login/oauth/authorize");
  to.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
  to.searchParams.set("redirect_uri", `${url.origin}/api/callback`);
  to.searchParams.set("scope", "repo,user");
  to.searchParams.set("state", state);
  return new Response(null, {
    status: 302,
    headers: {
      Location: to.toString(),
      "Set-Cookie": `oauth_state=${state}; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
      "Cache-Control": "no-store",
    },
  });
}
