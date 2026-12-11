/* Project check for the static prototype: pages, curriculum and catalog agree.
   Usage (from the repo root): node scripts/check_prototype.js
   No dependencies, no network — the same state a learner's browser would get. */
"use strict";

const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..", "prototype");
const problems = [];
const fail = (msg) => problems.push(msg);

/* ---------- pages: refs, versions, shared chrome ---------- */

const pages = fs.readdirSync(root).filter((f) => f.endsWith(".html")).sort();
const appVersions = new Set();
const curriculumVersions = new Set();
const cssVersions = new Set();

for (const file of pages) {
  const html = fs.readFileSync(path.join(root, file), "utf8");
  for (const [, ref] of html.matchAll(/(?:src|href)="(assets\/[^"]+)"/g)) {
    const [asset, query] = ref.split("?");
    if (!fs.existsSync(path.join(root, asset))) fail(`${file}: missing asset ${asset}`);
    const v = query && /^v=(\d+)$/.exec(query);
    if (!v) continue;
    if (asset === "assets/app.js") appVersions.add(v[1]);
    if (asset === "assets/curriculum.js") curriculumVersions.add(v[1]);
    if (asset === "assets/app.css") cssVersions.add(v[1]);
  }
  if (!/class="skip-link"/.test(html)) fail(`${file}: no skip link`);
  if (!/data-search-mount/.test(html)) fail(`${file}: no search mount`);
  /* A reader who lands mid-flow needs one line saying what this screen is for
     and what happens on the next click. Keep it on every page. */
  const intents = html.match(/class="page-intent"/g) || [];
  if (intents.length !== 1) fail(`${file}: ${intents.length} orientation lines (want exactly 1)`);
}

if (appVersions.size !== 1) fail(`app.js versions differ across pages: ${[...appVersions].join(", ")}`);
if (curriculumVersions.size !== 1) fail(`curriculum.js versions differ across pages: ${[...curriculumVersions].join(", ")}`);
if (cssVersions.size !== 1) fail(`app.css versions differ across pages: ${[...cssVersions].join(", ")}`);

/* ---------- offline: the service worker keeps every page ---------- */

const swFile = path.join(root, "sw.js");
if (!fs.existsSync(swFile)) fail("sw.js missing — the prototype would not open offline");
else {
  const sw = fs.readFileSync(swFile, "utf8");
  for (const page of pages) {
    if (!sw.includes(`"${page}"`)) fail(`sw.js does not cache ${page}`);
  }
}
const appForOffline = fs.readFileSync(path.join(root, "assets", "app.js"), "utf8");
if (!/serviceWorker/.test(appForOffline) || !/register\("sw\.js"\)/.test(appForOffline)) {
  fail("app.js does not register the service worker");
}

/* ---------- dashboard and start controls ---------- */

const dashHtml = fs.readFileSync(path.join(root, "dashboard.html"), "utf8");
for (const hook of ["data-export", "data-reset"]) {
  if (!dashHtml.includes(hook)) fail(`dashboard.html: missing ${hook}`);
}
const startHtml = fs.readFileSync(path.join(root, "start.html"), "utf8");
if (!startHtml.includes("data-start-label")) fail("start.html: the start button needs a label it can rewrite");
if (!startHtml.includes("data-start-resume")) fail("start.html: missing the resume note");

/* ---------- curriculum: shape of every check ---------- */

global.window = {};
require(path.join(root, "assets", "curriculum.js"));
const curriculum = global.window.WHYLINE_CURRICULUM;
if (!curriculum) throw new Error("curriculum.js did not define window.WHYLINE_CURRICULUM");
const classes = curriculum.classes;
const samples = curriculum.samples;

if (classes.length !== 6) fail(`expected six classes, found ${classes.length}`);
if (Object.keys(samples).length !== 42) fail(`expected samples for 42 languages, found ${Object.keys(samples).length}`);

const auditBlocks = (where, blocks) => {
  if (!Array.isArray(blocks) || !blocks.length) fail(`${where}: blocks must be a non-empty array`);
  blocks.forEach((block, i) => {
    if (!block || !block.title || !block.text || block.text.length < 20) fail(`${where}: block ${i} needs a title and real text`);
    if (/[<>]/.test(block.title + block.text)) fail(`${where}: block ${i} is plain text — no markup`);
    if (block.link && (!block.link.label || !block.link.href)) fail(`${where}: block ${i} link needs a label and href`);
  });
};

const auditCheck = (where, check) => {
  if (!check || !check.q || !check.takeaway) return fail(`${where}: missing question or takeaway`);
  const options = check.options || [];
  if (options.length < 3 || options.length > 4) fail(`${where}: ${options.length} options (want 3–4)`);
  const correct = options.filter((o) => o.correct).length;
  if (correct !== 1) fail(`${where}: ${correct} correct options (want exactly 1)`);
  options.forEach((o, i) => {
    if (!o.label || !o.why || o.why.length < 40) fail(`${where}: option ${i} needs a label and real feedback`);
  });
  if (check.hints !== undefined) {
    if (!Array.isArray(check.hints) || !check.hints.length) fail(`${where}: hints must be a non-empty array`);
    check.hints.forEach((hint) => {
      if (typeof hint !== "string" || hint.trim().length < 20) fail(`${where}: each hint needs a real sentence`);
      /* Hints are shown in every language that shares the check, so they must
         describe the reasoning, never one language's syntax. */
      if (/[<>{}$]/.test(hint)) fail(`${where}: hint carries markup or code — keep it language-neutral`);
    });
  }
  options.forEach((option) => {
    if (option.blocks) auditBlocks(`${where} · ${option.label}`, option.blocks);
  });
  if (check.unsure) {
    if (!check.unsure.label) fail(`${where}: the unsure answer needs a label`);
    auditBlocks(`${where} · unsure`, check.unsure.blocks);
  }
  if (check.solution) {
    if (!check.solution.note || check.solution.note.length < 40) fail(`${where}: the solution needs a real note`);
    if (/[<>]/.test(check.solution.note)) fail(`${where}: the solution note is plain text — no markup`);
  }
};

for (const lesson of classes) {
  auditCheck(`class ${lesson.id}`, lesson.check);
  const keys = Object.keys(lesson.check.checkBy || {});
  for (const id of keys) {
    if (!samples[id]) fail(`class ${lesson.id}: checkBy for unknown language ${id}`);
    if (id === "python") fail(`class ${lesson.id}: python must be the base check, not a checkBy entry`);
    auditCheck(`class ${lesson.id} · ${id}`, lesson.check.checkBy[id]);
  }
  const shared = lesson.check.shared;
  if (shared) {
    auditCheck(`class ${lesson.id} · shared`, shared);
    if (shared.code) fail(`class ${lesson.id}: the shared check must not carry a language snippet`);
    if (!shared.note) fail(`class ${lesson.id}: the shared check needs the caption that says no language is named`);
  }
}

/* ---------- topics: every topic page has one reasoning check ---------- */

require(path.join(root, "assets", "topics.js"));
const topics = global.window.WHYLINE_TOPICS;
if (!topics) fail("topics.js did not define window.WHYLINE_TOPICS");
else {
  const topicIds = ["docker", "kubernetes", "git", "http", "testing"];
  for (const id of topicIds) {
    const topic = topics[id];
    if (!topic) {
      fail(`topic ${id} missing`);
      continue;
    }
    if (!topic.check) fail(`topic ${id}: no reasoning check — the page would be read-only`);
    else auditCheck(`topic ${id}`, topic.check);
    if (typeof topic.tryIt !== "string" || !topic.tryIt.trim()) {
      fail(`topic ${id}: needs a hands-on task, like the class pages`);
    }
  }
}

/* ---------- catalog: the tier a language claims matches what it has ---------- */

const appSource = fs.readFileSync(path.join(root, "assets", "app.js"), "utf8");

/* The dashboard repeats the reasoning behind a wrong answer after the learner
   leaves the page, so every save has to carry it with the record. */
const saveCalls = [...appSource.matchAll(/saveResult\(\{[\s\S]*?\n\s*\}\)/g)].map((m) => m[0]);
if (saveCalls.length < 2) fail(`app.js: expected the practice and class saves, found ${saveCalls.length}`);
saveCalls.forEach((call, i) => {
  if (!/question:/.test(call) || !/why:/.test(call) || !/truth:/.test(call)) {
    fail(`app.js: save ${i + 1} does not store the answer's explanation`);
  }
});
const catalog = [...appSource.matchAll(/\{ id: "([a-z]+)", name: "([^"]+)", tier: "(run|sample|soon)" \}/g)]
  .map(([, id, name, tier]) => ({ id, name, tier }));
if (catalog.length !== 42) fail(`catalog lists ${catalog.length} languages (want 42)`);

const authored = (id) => Object.keys(samples[id] || {}).length;

for (const lang of catalog) {
  if (!samples[lang.id]) fail(`catalog: ${lang.name} has no first program`);
  if (lang.tier === "soon" && authored(lang.id) !== 1) {
    fail(`catalog: ${lang.name} is labelled “first program only” but has ${authored(lang.id)} samples`);
  }
  if (lang.tier === "sample" && authored(lang.id) !== classes.length) {
    fail(`catalog: ${lang.name} is labelled “reading mode” but has only ${authored(lang.id)} of ${classes.length} samples`);
  }
  for (const id of ["functions", "collections"]) {
    const lesson = classes.find((c) => c.id === id);
    const covered = (lesson.check.checkBy || {})[lang.id] || lesson.check.shared;
    if (lang.tier !== "soon" && !covered) fail(`catalog: ${lang.name} has no ${id} check and no fallback`);
  }
}

/* ---------- report ---------- */

if (problems.length) {
  console.log(`${problems.length} problem(s):`);
  problems.forEach((p) => console.log(" - " + p));
  process.exit(1);
}
console.log(`pages: ${pages.length} (app.js v${[...appVersions][0]}, curriculum.js v${[...curriculumVersions][0]}, app.css v${[...cssVersions][0]})`);
console.log(`curriculum: ${classes.length} classes, ${Object.keys(samples).length} languages with a first program`);
console.log(`catalog: ${catalog.length} languages — ${["run", "sample", "soon"].map((t) => `${catalog.filter((l) => l.tier === t).length} ${t}`).join(", ")}`);
console.log("PROTOTYPE_OK");
