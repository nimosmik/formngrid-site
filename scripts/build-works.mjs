// 포트폴리오 글(content/works/*.json)을 모아 js/works-data.js 를 만듭니다.
// 관리 화면(/admin)에서 글을 올리면 Cloudflare Pages가 이 스크립트를 자동으로 실행해요.
// 내 PC에서 고친 뒤에는:  node scripts/build-works.mjs
import { readFileSync, readdirSync, writeFileSync, rmSync, cpSync } from "node:fs";

const dir = "content/works";
const works = readdirSync(dir)
  .filter((f) => f.endsWith(".json"))
  .map((f) => {
    const w = JSON.parse(readFileSync(`${dir}/${f}`, "utf8"));
    w.id = w.id || f.replace(/\.json$/, "");
    if (w.hidden) return null; // "목록에 숨기기"를 켠 글은 빼요
    delete w.hidden;
    for (const k of Object.keys(w)) if (w[k] === "" || w[k] == null || (Array.isArray(w[k]) && !w[k].length)) delete w[k];
    if (Array.isArray(w.points)) w.points = w.points.map((p) => (typeof p === "object" ? p.text : p)).filter(Boolean);
    if (Array.isArray(w.images)) w.images = w.images.map((p) => (typeof p === "object" ? p.src : p)).filter(Boolean);
    return w;
  })
  .filter(Boolean)
  .sort((a, b) => (a.order ?? 9999) - (b.order ?? 9999) || a.id.localeCompare(b.id));

const cats = JSON.parse(readFileSync("content/cats.json", "utf8"));
const out = `/* 자동으로 만들어지는 파일이에요. 직접 고치지 마세요.
   포트폴리오는 관리 화면(/admin) 또는 content/works/ 폴더에서 고쳐요. */
window.WORKS = ${JSON.stringify(works, null, 2)};

window.WORK_CATS = ${JSON.stringify(cats, null, 2)};
`;
writeFileSync("js/works-data.js", out);
console.log(`포트폴리오 ${works.length}개를 js/works-data.js 에 담았어요.`);

// --dist: 인터넷에 올릴 파일만 dist 폴더에 모아요 (Cloudflare Pages가 이 폴더를 올려요).
// 글 원본(content), 스크립트, 로그인 기능 코드, 내부 문서(.md)는 올리지 않아요.
if (process.argv.includes("--dist")) {
  const skip = new Set(["dist", "content", "scripts", "functions", "node_modules", ".git", ".claude", ".wrangler"]);
  rmSync("dist", { recursive: true, force: true });
  for (const name of readdirSync(".")) {
    if (skip.has(name) || name.endsWith(".md") || name.startsWith(".") || name === "package.json") continue;
    cpSync(name, `dist/${name}`, { recursive: true });
  }
  console.log("dist 폴더를 만들었어요.");
}
