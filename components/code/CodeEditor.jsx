"use client";

import CodeMirror from "@uiw/react-codemirror";
import { StreamLanguage } from "@codemirror/language";
import { csharp } from "@codemirror/legacy-modes/mode/clike";
import { oneDark } from "@codemirror/theme-one-dark";
import { EditorView, keymap } from "@codemirror/view";
import { indentWithTab } from "@codemirror/commands";

const language = StreamLanguage.define(csharp);

// Pulls the editor's chrome from the app's palette variables so it follows
// whichever theme is active in globals.css (oneDark supplies the token colors).
const appTheme = EditorView.theme(
  {
    "&": { backgroundColor: "rgb(var(--color-bg))", fontSize: "13px" },
    ".cm-gutters": {
      backgroundColor: "rgb(var(--color-surface))",
      borderRight: "1px solid rgb(var(--color-border))",
    },
    ".cm-content": { fontFamily: "var(--font-mono), ui-monospace, monospace" },
  },
  { dark: true }
);

export default function CodeEditor({ value, onChange, readOnly = false, minHeight = "220px" }) {
  return (
    <div className="rounded-md border border-border overflow-hidden">
      <CodeMirror
        value={value}
        onChange={onChange}
        theme={oneDark}
        extensions={[language, appTheme, keymap.of([indentWithTab])]}
        readOnly={readOnly}
        editable={!readOnly}
        minHeight={minHeight}
        maxHeight="460px"
        basicSetup={{ lineNumbers: true, foldGutter: false, autocompletion: false, highlightActiveLine: false }}
      />
    </div>
  );
}
