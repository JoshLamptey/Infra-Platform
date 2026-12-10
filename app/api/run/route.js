import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { runCode, SandboxError } from "@/lib/sandbox";
import { getHarness } from "@/lib/codeContent";
import { assemble, newNonce, parseResults, sanitizeCompileOutput, MAX_CODE_CHARS } from "@/lib/cs";

// Practice runs: nothing is saved and nothing is graded. Two modes:
//   { questionId, code }  runs the hidden tests for a code question and reports per-test results
//   { code, stdin? }      free sandbox: just compile and run what was typed
// Signed-in users only. The throttle is per server instance, so it is a speed bump
// for a shared public runner, not a hard quota.
const lastRunByUser = new Map();
const MIN_GAP_MS = 2000;

export async function POST(request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const now = Date.now();
  if (now - (lastRunByUser.get(user.id) ?? 0) < MIN_GAP_MS) {
    return NextResponse.json({ error: "Easy there: wait a couple of seconds between runs." }, { status: 429 });
  }
  lastRunByUser.set(user.id, now);

  const { questionId, code, stdin } = await request.json();
  if (typeof code !== "string" || code.trim() === "") {
    return NextResponse.json({ error: "code is required" }, { status: 400 });
  }
  if (code.length > MAX_CODE_CHARS) {
    return NextResponse.json({ error: `Code is too long (limit ${MAX_CODE_CHARS} characters).` }, { status: 400 });
  }

  try {
    if (questionId) {
      const { data: question } = await supabase
        .from("questions")
        .select("id, type, external_id")
        .eq("id", questionId)
        .maybeSingle();
      if (!question || question.type !== "code") {
        return NextResponse.json({ error: "Not a code question" }, { status: 404 });
      }
      const harness = getHarness(question.external_id);
      if (!harness) return NextResponse.json({ error: "This question has no tests configured" }, { status: 404 });

      const nonce = newNonce();
      const { source, studentLineCount } = assemble({ studentCode: code, harness: harness.source, nonce });
      const run = await runCode({ source });
      const compileOutput = sanitizeCompileOutput(run.compileOutput, studentLineCount);

      if (!run.compileOk) {
        return NextResponse.json({ mode: "tests", compile: { ok: false, output: compileOutput }, tests: [], userOutput: "" });
      }
      let { tests, userOutput } = parseResults(run.stdout, nonce, harness.testNames);
      if (run.timedOut) {
        tests = tests.map((t) =>
          t.detail.startsWith("did not run") ? { ...t, detail: "the program timed out (possible infinite loop)" } : t
        );
      }
      return NextResponse.json({
        mode: "tests",
        compile: { ok: true, output: compileOutput },
        tests,
        userOutput,
        timeSec: run.timeSec,
      });
    }

    const run = await runCode({ source: code, stdin: typeof stdin === "string" ? stdin.slice(0, 10000) : "" });
    return NextResponse.json({
      mode: "free",
      compile: { ok: run.compileOk, output: run.compileOutput },
      stdout: run.stdout,
      stderr: run.stderr,
      exitCode: run.exitCode,
      timedOut: run.timedOut,
      timeSec: run.timeSec,
      status: run.status,
    });
  } catch (e) {
    if (e instanceof SandboxError) {
      return NextResponse.json({ error: `The code runner is unavailable right now: ${e.message}.` }, { status: 502 });
    }
    throw e;
  }
}
