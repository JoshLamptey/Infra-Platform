// Server-only. Reads exercise files from content/code at request time, the
// same way lib/content.js reads module markdown. Harnesses never touch the
// database or the browser, so the hidden tests cannot be read by a signed-in user.
import fs from "node:fs";
import path from "node:path";

const CODE_DIR = path.join(process.cwd(), "content/code");
const SAFE_ID = /^[A-Za-z0-9_-]+$/;

function read(name) {
  try {
    return fs.readFileSync(path.join(CODE_DIR, name), "utf-8");
  } catch {
    return null;
  }
}

export function getStarterCode(id) {
  if (!SAFE_ID.test(id ?? "")) return null;
  return read(`${id}.starter.cs`);
}

/** Harness files declare their test names on a first-line comment: // tests: a, b, c */
export function getHarness(id) {
  if (!SAFE_ID.test(id ?? "")) return null;
  const source = read(`${id}.harness.cs`);
  if (source == null) return null;
  const m = source.match(/^\/\/\s*tests:\s*(.+)$/m);
  if (!m) throw new Error(`content/code/${id}.harness.cs must declare "// tests: name1, name2"`);
  return { source, testNames: m[1].split(",").map((s) => s.trim()).filter(Boolean) };
}
