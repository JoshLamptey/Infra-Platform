"use client";

import { useState } from "react";
import CodeEditor from "./CodeEditor";
import { CompileBlock, TestList, OutputBlock } from "./ResultViews";

async function post(url, body) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? "Something went wrong.");
  return data;
}

export default function CodeQuestionCard({ question, initialSubmission, attemptCount }) {
  const [code, setCode] = useState(initialSubmission?.answer_text ?? question.starterCode ?? "");
  const [editing, setEditing] = useState(!initialSubmission);
  const [busy, setBusy] = useState(null); // null | "run" | "submit"
  const [run, setRun] = useState(null);
  const [result, setResult] = useState(
    initialSubmission ? { grade: initialSubmission.grades?.[0], submission: initialSubmission } : null
  );
  const [error, setError] = useState("");
  const [attempts, setAttempts] = useState(attemptCount);

  async function handleRun() {
    setBusy("run");
    setError("");
    try {
      setRun(await post("/api/run", { questionId: question.id, code }));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(null);
    }
  }

  async function handleSubmit() {
    setBusy("submit");
    setError("");
    try {
      const data = await post("/api/submit", { questionId: question.id, answerText: code });
      setResult(data);
      setEditing(false);
      setRun(null);
      setAttempts((n) => n + 1);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(null);
    }
  }

  function handleCancel() {
    setCode(result?.submission?.answer_text ?? code);
    setEditing(false);
    setRun(null);
    setError("");
  }

  const grade = result?.grade;
  const details = grade?.details;
  const needsReview = grade?.graded_by === "manual";

  return (
    <div className="rounded-md border border-border bg-surface p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm leading-relaxed whitespace-pre-wrap">{question.prompt}</p>
        {attempts > 0 && (
          <span className="shrink-0 text-xs font-mono text-textMuted">
            {editing ? `attempt ${attempts + 1}` : `attempt ${attempts}`}
          </span>
        )}
      </div>

      <CodeEditor value={code} onChange={setCode} readOnly={!editing} />

      {editing ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleRun}
              disabled={busy !== null}
              className="rounded-md border border-accent text-accent text-sm font-medium px-4 py-2 disabled:opacity-60"
            >
              {busy === "run" ? "Running…" : "Run tests"}
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={busy !== null}
              className="rounded-md bg-accent text-bg text-sm font-medium px-4 py-2 disabled:opacity-60"
            >
              {busy === "submit" ? "Grading…" : attempts > 0 ? "Submit correction" : "Submit for grading"}
            </button>
            {result && (
              <button type="button" onClick={handleCancel} className="text-xs font-mono text-textMuted hover:text-text">
                cancel
              </button>
            )}
          </div>
          <p className="text-xs text-textMuted">
            Run tests is practice and is not saved. Submit is graded and recorded.
          </p>
          {error && <p className="text-sm text-danger">{error}</p>}
          {run && (
            <div className="space-y-3">
              <CompileBlock ok={run.compile.ok} output={run.compile.output} />
              <TestList tests={run.tests} />
              <OutputBlock label="Your program's output" text={run.userOutput} />
            </div>
          )}
        </div>
      ) : (
        grade && (
          <div className="space-y-3">
            <div
              className={`rounded-md border p-3 ${
                needsReview ? "border-pending/50 bg-pending/10" : "border-success/50 bg-success/10"
              }`}
            >
              <p className="text-xs font-mono mb-1">
                {needsReview ? "Needs manual review" : `Score: ${grade.score} / ${grade.max_score}`}
                {needsReview && grade.score > 0 ? ` (tests so far: ${grade.score} / ${grade.max_score})` : ""}
              </p>
              <p className="text-sm text-textMuted">{grade.feedback}</p>
            </div>
            {details && (
              <div className="space-y-3">
                <CompileBlock ok={details.compile_ok} output={details.compile_output} />
                <TestList tests={details.tests} />
                <OutputBlock label="Your program's output" text={details.user_output} />
              </div>
            )}
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="text-xs font-mono text-accent hover:text-accentStrong"
            >
              ↻ Edit and try again
            </button>
          </div>
        )
      )}
    </div>
  );
}
