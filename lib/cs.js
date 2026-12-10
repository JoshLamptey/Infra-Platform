// Pure helpers for the C# code-question pipeline. No I/O in here, so all of
// it is unit-testable without a compiler or a network.
import crypto from "node:crypto";

export const MAX_CODE_CHARS = 20000;
export const TEST_SHARE = 0.7; // 70% of a code question's points come from real tests

export function newNonce() {
  return crypto.randomBytes(8).toString("hex");
}

/**
 * Appended AFTER the learner's code (and before the hidden tests). Declares a
 * base class with RunTest(), which reports results tagged with a per-run nonce.
 * Fully-qualified names throughout: a C# file cannot have `using` directives
 * after declarations, so this block cannot add any.
 *
 * Honest limit: C# types are visible across the whole file, so, unlike a preprocessor
 * #define, a determined learner could find the nonce via reflection. This
 * stops accidental and casual fakery, not a deliberate attack on a self-study tool.
 */
export function preamble(nonce) {
  return `
// ===== grader harness (appended after your code) =====
internal abstract class __GraderBase
{
    private const string Nonce = "${nonce}";

    private static string Clean(string s)
    {
        if (s == null) return "";
        s = s.Replace("\\r", " ").Replace("\\n", " ").Replace("|", "/");
        return s.Length > 200 ? s.Substring(0, 200) : s;
    }

    private static void Report(string name, bool ok, string detail)
    {
        System.Console.Out.WriteLine("@@RESULT@@" + Nonce + "|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + Clean(detail));
        System.Console.Out.Flush();
    }

    protected static void RunTest(string name, System.Func<System.Text.StringBuilder, bool> body)
    {
        var detail = new System.Text.StringBuilder();
        try { bool ok = body(detail); Report(name, ok, detail.ToString()); }
        catch (System.Exception e) { Report(name, false, "threw: " + e.GetType().Name + ": " + e.Message); }
    }
}
`;
}

/** learner code, then preamble, then the hidden tests. Learner lines keep their numbers. */
export function assemble({ studentCode, harness, nonce }) {
  const code = studentCode.endsWith("\n") ? studentCode : studentCode + "\n";
  return {
    source: `${code}${preamble(nonce)}\n${harness}\n`,
    studentLineCount: code.split("\n").length - 1,
  };
}

/**
 * mcs reports "Main.cs(12,5): error CS1002: ; expected". Diagnostics that point
 * past the learner's own lines are inside the hidden tests, so they are replaced
 * by a generic hint and the tests cannot be read through error messages.
 */
export function sanitizeCompileOutput(output, studentLineCount, maxChars = 3000) {
  if (!output) return "";
  const out = [];
  let noted = false;
  const note = (text) => {
    if (!noted) out.push(text);
    noted = true;
  };
  for (const line of output.split("\n")) {
    if (/error CS0017/.test(line)) {
      out.push("error CS0017: do not write a Main method; the grader supplies its own entry point.");
      continue;
    }
    if (/^Compilation (failed|succeeded)/.test(line)) continue; // summary counts include hidden diagnostics
    const m = line.match(/\.cs\((\d+),(\d+)\):\s+(?:error|warning)/);
    if (m && Number(m[1]) > studentLineCount) {
      if (/error CS(1513|1514|8025|1022)|end-of-file/.test(line)) {
        note("(The compiler ran off the end of your code. Check that every opening brace { has a matching closing brace }.)");
      } else {
        note("(An error was reported inside the grader's test code. Usually this means a class or method does not match the name, parameters, or return type the tests expect.)");
      }
      continue;
    }
    out.push(line);
  }
  return out.join("\n").trim().slice(0, maxChars);
}

/** Only nonce-tagged lines count, only declared test names count, first report wins. */
export function parseResults(stdout, nonce, testNames) {
  const prefix = `@@RESULT@@${nonce}|`;
  const found = new Map();
  const userLines = [];
  for (const line of String(stdout ?? "").split("\n")) {
    if (line.startsWith(prefix)) {
      const [name, status, ...rest] = line.slice(prefix.length).split("|");
      if (name && (status === "PASS" || status === "FAIL") && !found.has(name)) {
        found.set(name, { name, pass: status === "PASS", detail: rest.join("|").trim() });
      }
    } else if (line.trim() !== "") {
      userLines.push(line);
    }
  }
  const tests = testNames.map(
    (name) =>
      found.get(name) ?? {
        name,
        pass: false,
        detail: "did not run (the program crashed, timed out, or exited early)",
      }
  );
  return { tests, userOutput: userLines.join("\n").slice(0, 2000) };
}

export function scoreTests(tests, maxScore) {
  const testMax = Math.round(maxScore * TEST_SHARE);
  const passed = tests.filter((t) => t.pass).length;
  const testPoints = tests.length ? Math.round((testMax * passed) / tests.length) : 0;
  return { passed, total: tests.length, testMax, aiMax: maxScore - testMax, testPoints };
}
