import { CodeBlock } from "@/components/learning/code-block";
import { parseMarkdown, type Inline } from "@/lib/markdown";
import { cn } from "@/lib/utils";

const calloutClass = {
  note: "border-primary/30 bg-primary/5",
  warning: "border-amber-500/40 bg-amber-500/10",
  tip: "border-emerald-600/30 bg-emerald-500/10",
  important: "border-primary bg-primary/10",
};

const calloutLabel = {
  note: "Note",
  warning: "Warning",
  tip: "Tip",
  important: "Important",
};

function InlineText({ inlines }: { inlines: Inline[] }) {
  return (
    <>
      {inlines.map((inline, index) => {
        if (inline.type === "code") {
          return (
            <code key={index} className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.9em]">
              {inline.value}
            </code>
          );
        }
        if (inline.type === "strong") return <strong key={index}>{inline.value}</strong>;
        if (inline.type === "em") return <em key={index}>{inline.value}</em>;
        if (inline.type === "link") {
          return (
            <a key={index} href={inline.href} className="font-medium text-primary underline-offset-4 hover:underline">
              {inline.label}
            </a>
          );
        }
        if (inline.type === "formula") {
          return (
            <span key={index} className="px-0.5 font-serif italic">
              {inline.value}
            </span>
          );
        }
        return <span key={index}>{inline.value}</span>;
      })}
    </>
  );
}

export function MarkdownView({ text, className }: { text: string; className?: string }) {
  const blocks = parseMarkdown(text);

  return (
    <div className={cn("space-y-3 leading-relaxed", className)}>
      {blocks.map((block, index) => {
        if (block.type === "heading") {
          const Tag = block.level === 1 ? "h3" : block.level === 2 ? "h4" : "h5";
          return (
            <Tag key={index} className="font-heading text-lg font-semibold">
              <InlineText inlines={block.inlines} />
            </Tag>
          );
        }
        if (block.type === "paragraph") {
          return (
            <p key={index}>
              <InlineText inlines={block.inlines} />
            </p>
          );
        }
        if (block.type === "ul" || block.type === "ol") {
          const List = block.type === "ul" ? "ul" : "ol";
          return (
            <List key={index} className={cn("space-y-1 pl-5", block.type === "ul" ? "list-disc" : "list-decimal")}>
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>
                  <InlineText inlines={item} />
                </li>
              ))}
            </List>
          );
        }
        if (block.type === "table") {
          return (
            <div key={index} className="max-w-full overflow-x-auto rounded-xl border border-border">
              <table className="w-full min-w-[18rem] border-collapse text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    {block.headers.map((cell, cellIndex) => (
                      <th key={cellIndex} className="border-b border-border px-3 py-2 text-left font-medium">
                        <InlineText inlines={cell} />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {row.map((cell, cellIndex) => (
                        <td key={cellIndex} className="border-b border-border px-3 py-2 align-top">
                          <InlineText inlines={cell} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        if (block.type === "code") {
          return <CodeBlock key={index} language={block.language || "text"} code={block.value} />;
        }
        if (block.type === "callout") {
          return (
            <aside key={index} className={cn("rounded-xl border px-4 py-3 text-sm", calloutClass[block.kind])}>
              <p className="mb-1 text-xs font-semibold tracking-wide uppercase">{calloutLabel[block.kind]}</p>
              <InlineText inlines={block.inlines} />
            </aside>
          );
        }
        if (block.type === "image") {
          return (
            // Lesson images are authored content with known safe URLs. Sizes vary, so the browser picks them.
            // eslint-disable-next-line @next/next/no-img-element
            <img key={index} src={block.src} alt={block.alt} className="max-w-full rounded-xl border border-border" />
          );
        }
        return (
          <p key={index} className="overflow-x-auto rounded-xl bg-muted px-4 py-3 font-serif text-base italic">
            {block.value}
          </p>
        );
      })}
    </div>
  );
}
