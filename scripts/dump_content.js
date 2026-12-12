/* Dump the prototype's authored content as JSON for the Django importer.
   One source of truth stays in prototype/assets, so the app and the prototype
   can never disagree about a class or a sample.

   Usage: node scripts/dump_content.js > /tmp/content.json
*/
"use strict";

const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const shared = {};
global.window = shared;

require(path.join(root, "prototype", "assets", "curriculum.js"));

const appSource = fs.readFileSync(path.join(root, "prototype", "assets", "app.js"), "utf8");
const match = /var LANGUAGES = \[([\s\S]*?)\n  \];/.exec(appSource);
if (!match) throw new Error("dump_content: LANGUAGES not found in app.js");

const languages = new Function("return [" + match[1] + "];")();
const curriculum = shared.WHYLINE_CURRICULUM;
if (!curriculum || !curriculum.classes || !curriculum.samples) {
  throw new Error("dump_content: curriculum did not load");
}

process.stdout.write(JSON.stringify({ languages, curriculum }));
