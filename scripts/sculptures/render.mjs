// Renders the museum pictures with the graphics card, in a hidden Chrome window.
//   node scripts/sculptures/render.mjs [--draft] [--check] [--out folder] [name ...]
// A wide day picture is also cropped into scripts/share-walls, for the share images.
// --check only tests that no sculpture sticks out of its box.
// A name is a scene from scenes.js, with or without "-day" or "-night". Needs Chrome and ffmpeg.
import { execFileSync, spawn } from "node:child_process";
import { createServer } from "node:http";
import {
  createWriteStream,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { scenes } from "./scenes.js";

const here = fileURLToPath(new URL(".", import.meta.url));
const root = join(here, "../..");
const args = process.argv.slice(2);
const take = (flag, value) => {
  const i = args.indexOf(flag);
  return i < 0 ? undefined : args.splice(i, value ? 2 : 1)[value ? 1 : 0];
};
const draft = Boolean(take("--draft"));
const check = Boolean(take("--check"));
const outArg = take("--out", true);
const out = outArg ?? join(root, "public/images/museum");
const clean = !take("--raw");
const zoomArg = take("--zoom", true);
const samplesArg = take("--samples", true);
const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const jobs = [];
for (const name of args.length ? args : Object.keys(scenes)) {
  const [, scene, light] = /^(.*?)(?:-(day|night))?$/.exec(name);
  if (!scenes[scene]) throw new Error(`There is no scene called ${scene}`);
  for (const l of light ? [light] : ["day", "night"]) jobs.push({ name: scene, light: l });
}
mkdirSync(out, { recursive: true });

const profile = mkdtempSync(join(tmpdir(), "studio-"));
const TYPES = {
  ".js": "text/javascript",
  ".html": "text/html",
  ".glsl": "text/plain",
  ".woff2": "font/woff2",
};
const encoders = [];
const server = createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (req.method === "POST") {
    const q = Object.fromEntries(url.searchParams);
    const file = join(out, `${q.name}.${draft ? "jpg" : "avif"}`);
    const encode = draft
      ? ["-q:v", "2"]
      : [
          "-vf",
          "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p10le,setparams=colorspace=bt709:color_primaries=bt709:color_trc=iec61966-2-1",
          "-c:v",
          "libsvtav1",
          "-preset",
          "3",
          "-crf",
          "14",
          "-svtav1-params",
          "tune=0",
        ];
    const raw = join(profile, `${q.name}.rgb`);
    req.pipe(createWriteStream(raw)).on("finish", () => {
      const ff = spawn(
        "ffmpeg",
        [
          "-v",
          "error",
          "-y",
          "-f",
          "rawvideo",
          "-pix_fmt",
          "rgb48le",
          "-s",
          `${q.w}x${q.h}`,
          "-i",
          raw,
          "-frames:v",
          "1",
          ...encode,
          file,
        ],
        { stdio: "inherit", env: { ...process.env, SVT_LOG: "1" } },
      );
      encoders.push(
        new Promise((r) =>
          ff.on("close", () => {
            rmSync(raw);
            r();
          }),
        ),
      );
      res.end("ok");
    });
    return;
  }
  const file = url.pathname.startsWith("/fonts/")
    ? join(root, "scripts", url.pathname)
    : join(here, url.pathname);
  try {
    res.setHeader("content-type", TYPES[extname(file)] ?? "application/octet-stream");
    res.end(readFileSync(file));
  } catch {
    res.statusCode = 404;
    res.end();
  }
}).listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));

const chrome = spawn(
  CHROME,
  [
    "--headless=new",
    "--remote-debugging-port=0",
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "--use-angle=metal",
    "--ignore-gpu-blocklist",
    "--disable-gpu-watchdog",
    "--force_high_performance_gpu",
    "about:blank",
  ],
  { stdio: ["ignore", "ignore", "pipe"] },
);
const port = await new Promise((r) =>
  chrome.stderr.on("data", (d) => {
    const m = /127\.0\.0\.1:(\d+)/.exec(d);
    if (m) r(m[1]);
  }),
);
const page = await (
  await fetch(
    `http://127.0.0.1:${port}/json/new?http://127.0.0.1:${server.address().port}/studio.html`,
    { method: "PUT" },
  )
).json();
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const waiting = new Map();
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  waiting.get(m.id)?.(m.result);
  waiting.delete(m.id);
};
const run = (expression) =>
  new Promise((r) => {
    waiting.set(++id, r);
    ws.send(
      JSON.stringify({
        id,
        method: "Runtime.evaluate",
        params: { expression, awaitPromise: true, returnByValue: true },
      }),
    );
  });
while (!(await run("window.ready"))?.result?.value) await new Promise((r) => setTimeout(r, 200));

let failed = 0;
if (check) {
  const r = await run("check()");
  console.log(r.result.value ?? r.exceptionDetails.exception.description.slice(0, 600));
  failed = /CUT/.test(r.result.value ?? "CUT") ? 1 : 0;
  jobs.length = 0;
}
for (const job of jobs) {
  const [w, h] = scenes[job.name].size;
  const zoom = +(zoomArg ?? (draft ? 0.5 : w < 1000 && h > 1000 ? 1.5 : 1.6));
  const samples = +(samplesArg ?? (draft ? 16 : 64));
  const late = new Promise((r) =>
    setTimeout(r, 600_000, { exceptionDetails: { text: "gave up after ten minutes" } }).unref(),
  );
  const r = await Promise.race([
    run(`render(${JSON.stringify({ ...job, zoom, samples, clean })})`),
    late,
  ]);
  if (r.exceptionDetails) {
    failed++;
    console.error(
      job.name,
      (r.exceptionDetails.exception?.description ?? r.exceptionDetails.text).slice(0, 400),
    );
  } else console.log(r.result.value);
}
await Promise.all(encoders);
// Only the real pictures. A draft or a test folder leaves the share images alone.
if (!draft && !outArg)
  for (const { name, light } of jobs) {
    const scene = name.match(/^(.+)wide$/)?.[1];
    const picture = join(out, `${name}-day.avif`);
    if (!scene || scene === "empty" || light !== "day" || !existsSync(picture)) continue;
    // JPEG expects the bt601 matrix. Without it the colours shift.
    const crop =
      "crop=ih*1200/630:ih:iw-ih*1200/630:0,scale=1200:630:flags=lanczos:in_color_matrix=bt709:out_color_matrix=bt601:out_range=pc,format=yuvj444p";
    execFileSync("ffmpeg", [
      ...["-v", "error", "-y", "-i", picture, "-vf", crop],
      ...["-q:v", "1", "-frames:v", "1", "-update", "1"],
      join(root, "scripts/share-walls", `${scene}.jpg`),
    ]);
  }
chrome.kill();
server.close();
setTimeout(() => {
  rmSync(profile, { recursive: true, force: true, maxRetries: 3 });
  process.exit(failed ? 1 : 0);
}, 500);
