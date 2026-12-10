"use client";

import { useState } from "react";
import CodeEditor from "./CodeEditor";
import { CompileBlock, OutputBlock } from "./ResultViews";

const STARTER = `using System;

class Program
{
    static void Main()
    {
        Console.WriteLine("Hello from the sandbox");
    }
}
`;

export default function SandboxPanel() {
  const [code, setCode] = useState(STARTER);
  const [stdin, setStdin] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  async function handleRun() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, stdin }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Something went wrong.");
      setResult(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <CodeEditor value={code} onChange={setCode} minHeight="280px" />

      <label className="block text-xs text-textMuted">
        Input (what Console.ReadLine() will read)
        <textarea
          value={stdin}
          onChange={(e) => setStdin(e.target.value)}
          rows={2}
          className="mt-1 w-full rounded-md bg-bg border border-border px-3 py-2 text-sm font-mono text-text resize-y"
        />
      </label>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleRun}
          disabled={busy}
          className="rounded-md bg-accent text-bg text-sm font-medium px-4 py-2 disabled:opacity-60"
        >
          {busy ? "Running…" : "Run"}
        </button>
        {error && <span className="text-sm text-danger">{error}</span>}
      </div>

      {result && (
        <div className="space-y-3">
          <CompileBlock ok={result.compile.ok} output={result.compile.output} />
          {result.compile.ok && (
            <>
              <OutputBlock label="Output" text={result.stdout} />
              <OutputBlock label="Errors" text={result.stderr} />
              <p className="text-xs font-mono text-textMuted">
                {result.timedOut ? "timed out" : `exit code ${result.exitCode}`}
                {result.timeSec != null ? ` · ${result.timeSec}s` : ""}
              </p>
            </>
          )}
        </div>
      )}

      <p className="text-xs text-textMuted">
        This runs on a shared free runner using Mono, which understands roughly C# 6 to 7. Newer syntax
        (records, switch expressions, nullable references, top-level statements) will not compile here.
        Try modern C# locally with dotnet run.
      </p>
    </div>
  );
}
