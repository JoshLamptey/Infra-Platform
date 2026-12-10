// Run ONCE against the real code runner before trusting it:   node scripts/smoke-sandbox.mjs
// Reads the same env vars as lib/sandbox.js (SANDBOX_URL, SANDBOX_CS_LANGUAGE_ID, SANDBOX_AUTH_TOKEN, SANDBOX_RAPIDAPI_*).
// Reports: is the language id valid, what runtime/compiler is behind it, do C# 7 features compile, do modern ones fail.
const base = (process.env.SANDBOX_URL || "https://ce.judge0.com").replace(/\/+$/, "");
const languageId = Number(process.env.SANDBOX_CS_LANGUAGE_ID || 51);
const headers = { "Content-Type": "application/json" };
if (process.env.SANDBOX_AUTH_TOKEN) headers["X-Auth-Token"] = process.env.SANDBOX_AUTH_TOKEN;
if (process.env.SANDBOX_RAPIDAPI_KEY) {
  headers["X-RapidAPI-Key"] = process.env.SANDBOX_RAPIDAPI_KEY;
  if (process.env.SANDBOX_RAPIDAPI_HOST) headers["X-RapidAPI-Host"] = process.env.SANDBOX_RAPIDAPI_HOST;
}

async function run(label, source, stdin = "") {
  const t0 = Date.now();
  try {
    const res = await fetch(`${base}/submissions?base64_encoded=false&wait=true`, {
      method: "POST", headers, signal: AbortSignal.timeout(30000),
      body: JSON.stringify({ source_code: source, language_id: languageId, stdin, cpu_time_limit: 5, wall_time_limit: 10 }),
    });
    const data = await res.json().catch(() => ({}));
    console.log(`- ${label}: HTTP ${res.status}, ${Date.now() - t0}ms, status "${data.status?.description ?? "?"}"`);
    return { http: res.status, data };
  } catch (e) {
    console.log(`- ${label}: FAILED to reach the runner (${e.message})`);
    return { http: 0, data: {} };
  }
}

console.log(`Runner: ${base}   language id: ${languageId}\n`);

try {
  const r = await fetch(`${base}/languages`, { headers, signal: AbortSignal.timeout(15000) });
  if (r.ok) {
    const langs = await r.json();
    const cs = langs.filter((l) => /c#|mono|\.net/i.test(l.name));
    console.log("C#/.NET languages offered:"); cs.forEach((l) => console.log(`    id ${l.id}: ${l.name}`));
    console.log(cs.some((l) => l.id === languageId) ? `  -> configured id ${languageId} is valid\n` : `  -> WARNING: id ${languageId} is not in that list; set SANDBOX_CS_LANGUAGE_ID\n`);
  } else console.log(`/languages returned HTTP ${r.status} (some hosted plans hide it)\n`);
} catch (e) { console.log(`/languages unreachable (${e.message})\n`); }

const probe = `using System;
class P { static void Main() {
  Console.WriteLine("clr " + Environment.Version);
  var mono = Type.GetType("Mono.Runtime");
  if (mono != null) { var m = mono.GetMethod("GetDisplayName", System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Static); Console.WriteLine("mono " + (m != null ? m.Invoke(null, null) : "?")); }
  Console.WriteLine("stdin: " + Console.ReadLine());
} }`;
const a = await run("runtime probe", probe, "hello");
console.log("    stdout:", JSON.stringify(a.data.stdout), "\n");

console.log("Feature support (what exercises may use):");
const features = [
  ["C# 6  string interpolation", 'using System; class P { static void Main() { int x = 3; Console.WriteLine($"x={x}"); } }', true],
  ["C# 7  out var", 'using System; class P { static void Main() { if (int.TryParse("1", out var n)) Console.WriteLine(n); } }', true],
  ["C# 7  tuples", 'using System; class P { static (int, string) F() => (1, "a"); static void Main() { var (a, b) = F(); Console.WriteLine(a + b); } }', true],
  ["C# 8  switch expression", 'using System; class P { static void Main() { int x = 1; Console.WriteLine(x switch { 1 => "a", _ => "b" }); } }', false],
  ["C# 9  record", 'using System; record Person(string Name); class P { static void Main() { Console.WriteLine(new Person("a")); } }', false],
];
for (const [name, src, shouldCompile] of features) {
  const { data } = await run(name, src);
  const compiled = data.status?.id !== 6;
  console.log(`    ${compiled === shouldCompile ? "as expected" : "UNEXPECTED"}: ${compiled ? "compiles" : "does not compile"}`);
}
console.log("\nIf any line says UNEXPECTED, the runner's C# level differs from the assumption in the handover doc: update the feature list before writing exercises.");
