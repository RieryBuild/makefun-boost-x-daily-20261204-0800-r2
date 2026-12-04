// main.ts — copies POSTS.json to the output dir for the boost-x entry.
// Run: mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
// It must finish with no error. The house reads POSTS.json from the output
// and grades the posts it names; it writes its own posts.counts.json after.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir: string = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
const src: string = join(botDir, "POSTS.json");
const raw: string = readFileSync(src, "utf8");
const data: unknown = JSON.parse(raw);
if (!data || typeof data !== "object" || !Array.isArray((data as { posts?: unknown }).posts)) {
  throw new Error("POSTS.json must be an object with a posts array");
}
const posts: unknown[] = (data as { posts: unknown[] }).posts;
if (posts.length === 0 || posts.length > 4) {
  throw new Error("POSTS.json must list 1 to 4 posts");
}
const postPattern: RegExp = /^https:\/\/x\.com\/(\w+)\/status\/(\d+)$/;
const handles: Set<string> = new Set();
const seen: Set<string> = new Set();
for (const p of posts) {
  if (typeof p !== "string") {
    throw new Error("each post in POSTS.json must be an https://x.com/<handle>/status/<id> address");
  }
  const m: RegExpExecArray | null = postPattern.exec(p);
  if (!m) {
    throw new Error("each post in POSTS.json must be an https://x.com/<handle>/status/<id> address");
  }
  if (seen.has(p)) {
    throw new Error("each post in POSTS.json must be listed once");
  }
  seen.add(p);
  handles.add(m[1]);
}
if (handles.size !== 1) {
  throw new Error("all posts in POSTS.json must be from the same X account");
}
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), JSON.stringify(data, null, 2) + "\n", "utf8");
console.log(`wrote ${posts.length} post(s) to ${join(outDir, "POSTS.json")}`);
