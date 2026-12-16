"use client";

import dynamic from "next/dynamic";
import { useTheme } from "next-themes";

import { practiceLanguages } from "@/data/practice/languages";
import { Button } from "@/components/ui/button";

const Monaco = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => <div className="h-64 rounded-xl bg-muted md:h-[420px]" />,
});

export function CodeEditor({
  languages,
  language,
  code,
  scored,
  busy,
  customInput,
  onLanguage,
  onCode,
  onCustomInput,
  onRun,
  onSubmit,
  onReset,
  onCopy,
}: {
  languages: string[];
  language: string;
  code: string;
  scored: boolean;
  busy: boolean;
  customInput: string;
  onLanguage: (language: string) => void;
  onCode: (code: string) => void;
  onCustomInput: (value: string) => void;
  onRun: () => void;
  onSubmit: () => void;
  onReset: () => void;
  onCopy: () => void;
}) {
  const { resolvedTheme } = useTheme();
  const available = practiceLanguages.filter((item) => languages.includes(item.id));
  const current = practiceLanguages.find((item) => item.id === language);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <label className="text-sm font-medium" htmlFor="practice-language">
          Language
        </label>
        <select
          id="practice-language"
          className="h-8 rounded-lg border border-input bg-background px-2 text-sm"
          value={language}
          onChange={(event) => onLanguage(event.target.value)}
        >
          {available.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
              {item.executable ? "" : " (not scored)"}
            </option>
          ))}
        </select>
        <Button type="button" variant="outline" onClick={onReset} disabled={busy}>
          Reset
        </Button>
        <Button type="button" variant="outline" onClick={onCopy} disabled={busy}>
          Copy
        </Button>
        <Button type="button" onClick={onRun} disabled={busy || !scored || !current?.executable}>
          Run
        </Button>
        <Button type="button" onClick={onSubmit} disabled={busy || !scored || !current?.executable}>
          Submit
        </Button>
      </div>
      {current?.note ? <p className="text-sm text-muted-foreground">{current.note}</p> : null}
      {!scored ? (
        <p className="text-sm text-muted-foreground">This exercise can be written here. Run and Submit are not available for it.</p>
      ) : null}
      <div className="overflow-hidden rounded-xl border border-border">
        <Monaco
          height="420px"
          language={current?.monaco ?? "plaintext"}
          theme={resolvedTheme === "dark" ? "vs-dark" : "light"}
          value={code}
          onChange={(value) => onCode(value ?? "")}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            scrollBeyondLastLine: false,
            wordWrap: "on",
            automaticLayout: true,
          }}
        />
      </div>
      <label className="block space-y-2 text-sm">
        <span className="font-medium">Custom input</span>
        <textarea
          className="min-h-20 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
          value={customInput}
          onChange={(event) => onCustomInput(event.target.value)}
          placeholder="Optional stdin for Run. Submit always uses the exercise tests."
        />
      </label>
    </div>
  );
}
