"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { highlight } from "@/lib/highlight";
import { cn } from "@/lib/utils";

const tokenClass: Record<string, string> = {
  keyword: "text-[#315da8] dark:text-[#9ec1ff]",
  string: "text-emerald-700 dark:text-emerald-300",
  comment: "text-muted-foreground italic",
  number: "text-amber-700 dark:text-amber-300",
  function: "text-violet-700 dark:text-violet-300",
  plain: "text-foreground",
};

export function CodeBlock({
  title,
  language,
  code,
  expectedOutput,
  explanation,
  steps,
}: {
  title?: string;
  language: string;
  code: string;
  expectedOutput?: string;
  explanation?: string;
  steps?: string[];
}) {
  const [copied, setCopied] = useState(false);
  const tokens = highlight(code, language);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <figure className="max-w-full space-y-3">
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex items-center justify-between gap-3 border-b border-border bg-muted/40 px-3 py-2">
          <div className="min-w-0">
            {title ? <p className="truncate text-sm font-medium">{title}</p> : null}
            <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{language}</p>
          </div>
          <Button type="button" size="sm" variant="outline" onClick={copy} aria-label={copied ? "Copied" : "Copy code"}>
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>
        <pre className="max-w-full overflow-x-auto p-4 text-sm leading-6">
          <code>
            {tokens.map((token, index) => (
              <span key={`${token.kind}-${index}`} className={cn(tokenClass[token.kind])}>
                {token.text}
              </span>
            ))}
          </code>
        </pre>
      </div>
      {expectedOutput ? (
        <div className="overflow-hidden rounded-xl border border-border bg-muted/30">
          <p className="border-b border-border px-4 py-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Expected output
          </p>
          <pre className="max-w-full overflow-x-auto px-4 py-3 font-mono text-sm leading-6">{expectedOutput}</pre>
        </div>
      ) : null}
      {steps && steps.length > 0 ? (
        <ol className="list-decimal space-y-1 pl-5 text-sm leading-relaxed text-muted-foreground">
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      ) : null}
      {explanation ? <figcaption className="text-sm leading-relaxed text-muted-foreground">{explanation}</figcaption> : null}
    </figure>
  );
}
