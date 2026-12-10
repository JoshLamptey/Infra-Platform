export function CompileBlock({ ok, output }) {
  if (!output) return null;
  return (
    <div>
      <p className={`text-xs font-mono mb-1 ${ok ? "text-textMuted" : "text-danger"}`}>
        {ok ? "Compiler messages" : "Compiler output"}
      </p>
      <pre className="rounded-md bg-bg border border-border p-3 text-xs overflow-x-auto whitespace-pre-wrap">{output}</pre>
    </div>
  );
}

export function TestList({ tests }) {
  if (!tests?.length) return null;
  return (
    <ul className="space-y-1.5">
      {tests.map((t) => (
        <li key={t.name} className="flex items-start gap-2 text-xs">
          <span className={t.pass ? "text-success" : "text-danger"} aria-hidden="true">
            {t.pass ? "✓" : "✗"}
          </span>
          <span className="font-mono">{t.name}</span>
          {t.detail && t.detail !== "ok" && <span className="text-textMuted">— {t.detail}</span>}
          <span className="sr-only">{t.pass ? "passed" : "failed"}</span>
        </li>
      ))}
    </ul>
  );
}

export function OutputBlock({ label, text }) {
  if (!text) return null;
  return (
    <div>
      <p className="text-xs font-mono text-textMuted mb-1">{label}</p>
      <pre className="rounded-md bg-bg border border-border p-3 text-xs overflow-x-auto whitespace-pre-wrap">{text}</pre>
    </div>
  );
}
