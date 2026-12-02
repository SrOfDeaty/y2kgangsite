import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const editor = read("../js/site-editor.js");
const readSettings = editor.slice(editor.indexOf("function readSettings()"), editor.indexOf("function updateOutputs("));
const requiredFields = new Set([
  ...[...readSettings.matchAll(/values\.get\("([^"]+)"\)/g)].map((match) => match[1]),
  ...[...readSettings.matchAll(/\.namedItem\("([^"]+)"\)/g)].map((match) => match[1]),
  ...[0, 1, 2].flatMap((index) => ["Href", "Image", "X", "Y"].map((field) => `socialIcon${index}${field}`)),
]);

for (const page of ["index.html", "admin.html"]) {
  test(`${page} contains every field read when saving`, () => {
    const html = read(`../${page}`);
    const form = html.split('id="site-settings-form"')[1]?.split("</form>")[0];
    assert.ok(form, "Settings form is missing");
    const fields = new Set([...form.matchAll(/\bname="([^"]+)"/g)].map((match) => match[1]));
    const missing = [...requiredFields].filter((field) => !fields.has(field));
    assert.deepEqual(missing, []);
  });
}
