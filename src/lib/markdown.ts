export type Inline =
  | { type: "text"; value: string }
  | { type: "code"; value: string }
  | { type: "strong"; value: string }
  | { type: "em"; value: string }
  | { type: "link"; label: string; href: string }
  | { type: "formula"; value: string };

export type CalloutKind = "note" | "warning" | "tip" | "important";

export type MarkdownBlock =
  | { type: "heading"; level: 1 | 2 | 3; inlines: Inline[] }
  | { type: "paragraph"; inlines: Inline[] }
  | { type: "ul"; items: Inline[][] }
  | { type: "ol"; items: Inline[][] }
  | { type: "table"; headers: Inline[][]; rows: Inline[][][] }
  | { type: "code"; language: string; value: string }
  | { type: "callout"; kind: CalloutKind; inlines: Inline[] }
  | { type: "image"; alt: string; src: string }
  | { type: "formula"; value: string };

const SAFE_HREF = /^(https?:\/\/|\/)[^\s]*$/i;

export function isSafeHref(href: string): boolean {
  return SAFE_HREF.test(href) && !href.toLowerCase().startsWith("javascript:");
}

export function parseInlines(input: string): Inline[] {
  const out: Inline[] = [];
  let text = "";
  let i = 0;

  const flush = () => {
    if (!text) return;
    out.push({ type: "text", value: text });
    text = "";
  };

  while (i < input.length) {
    if (input.startsWith("$$", i)) {
      const end = input.indexOf("$$", i + 2);
      if (end !== -1) {
        flush();
        out.push({ type: "formula", value: input.slice(i + 2, end) });
        i = end + 2;
        continue;
      }
    }

    if (input[i] === "`") {
      const end = input.indexOf("`", i + 1);
      if (end !== -1) {
        flush();
        out.push({ type: "code", value: input.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }

    if (input.startsWith("**", i)) {
      const end = input.indexOf("**", i + 2);
      if (end !== -1) {
        flush();
        out.push({ type: "strong", value: input.slice(i + 2, end) });
        i = end + 2;
        continue;
      }
    }

    if (input[i] === "*" && input[i + 1] !== "*") {
      const end = input.indexOf("*", i + 1);
      if (end !== -1 && !input.slice(i + 1, end).includes("\n")) {
        flush();
        out.push({ type: "em", value: input.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }

    if (input[i] === "[") {
      const match = /^\[([^\]]+)\]\(([^)\s]+)\)/.exec(input.slice(i));
      if (match && isSafeHref(match[2])) {
        flush();
        out.push({ type: "link", label: match[1], href: match[2] });
        i += match[0].length;
        continue;
      }
    }

    if (input[i] === "$" && input[i + 1] !== "$") {
      const end = input.indexOf("$", i + 1);
      if (end !== -1 && !input.slice(i + 1, end).includes("\n")) {
        flush();
        out.push({ type: "formula", value: input.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }

    text += input[i];
    i += 1;
  }

  flush();
  return out;
}

function isPipeRow(line: string): boolean {
  const trimmed = line.trim();
  return trimmed.startsWith("|") && trimmed.endsWith("|") && trimmed.includes("|");
}

function isSeparator(line: string): boolean {
  const cells = splitRow(line);
  return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}

function splitRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function calloutKind(text: string): { kind: CalloutKind; rest: string } | null {
  const bracket = /^\[!(NOTE|WARNING|TIP|IMPORTANT)\]\s*/i.exec(text);
  if (bracket) {
    return { kind: bracket[1].toLowerCase() as CalloutKind, rest: text.slice(bracket[0].length) };
  }
  const labeled = /^\*\*(Note|Warning|Tip|Important):\*\*\s*/.exec(text);
  if (labeled) {
    const kind = labeled[1].toLowerCase() as CalloutKind;
    return { kind, rest: text.slice(labeled[0].length) };
  }
  return null;
}

export function parseMarkdown(source: string): MarkdownBlock[] {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: MarkdownBlock[] = [];
  let i = 0;

  const pushParagraph = (chunk: string[]) => {
    const text = chunk.join(" ").trim();
    if (text) blocks.push({ type: "paragraph", inlines: parseInlines(text) });
  };

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (trimmed.startsWith("```")) {
      const language = trimmed.slice(3).trim();
      const body: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        body.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push({ type: "code", language, value: body.join("\n") });
      continue;
    }

    if (trimmed === "$$") {
      const body: string[] = [];
      i += 1;
      while (i < lines.length && lines[i].trim() !== "$$") {
        body.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push({ type: "formula", value: body.join("\n").trim() });
      continue;
    }

    if (trimmed.startsWith("$$") && trimmed.endsWith("$$") && trimmed.length > 4) {
      blocks.push({ type: "formula", value: trimmed.slice(2, -2).trim() });
      i += 1;
      continue;
    }

    const image = /^!\[([^\]]*)\]\((.*)\)$/.exec(trimmed);
    if (image) {
      if (isSafeHref(image[2])) {
        blocks.push({ type: "image", alt: image[1], src: image[2] });
      } else if (image[1]) {
        blocks.push({ type: "paragraph", inlines: [{ type: "text", value: image[1] }] });
      }
      i += 1;
      continue;
    }

    const heading = /^(#{1,3})\s+(.+)$/.exec(trimmed);
    if (heading) {
      const level = heading[1].length as 1 | 2 | 3;
      blocks.push({ type: "heading", level, inlines: parseInlines(heading[2]) });
      i += 1;
      continue;
    }

    if (trimmed.startsWith(">")) {
      const quoted: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoted.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      const joined = quoted.join(" ").trim();
      const marked = calloutKind(joined);
      blocks.push({
        type: "callout",
        kind: marked?.kind ?? "note",
        inlines: parseInlines(marked ? marked.rest : joined),
      });
      continue;
    }

    if (isPipeRow(trimmed) && isSeparator(lines[i + 1] ?? "")) {
      const headers = splitRow(trimmed).map((cell) => parseInlines(cell));
      i += 2;
      const rows: Inline[][][] = [];
      while (i < lines.length && isPipeRow(lines[i].trim())) {
        rows.push(splitRow(lines[i]).map((cell) => parseInlines(cell)));
        i += 1;
      }
      blocks.push({ type: "table", headers, rows });
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items: Inline[][] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(parseInlines(lines[i].trim().replace(/^[-*]\s+/, "")));
        i += 1;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: Inline[][] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(parseInlines(lines[i].trim().replace(/^\d+\.\s+/, "")));
        i += 1;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    const paragraph: string[] = [trimmed];
    i += 1;
    while (i < lines.length && lines[i].trim() && !/^(#{1,3}\s|```|>|[-*]\s+|\d+\.\s+|!\[)/.test(lines[i].trim()) && !(isPipeRow(lines[i].trim()) && isSeparator(lines[i + 1] ?? ""))) {
      paragraph.push(lines[i].trim());
      i += 1;
    }
    pushParagraph(paragraph);
  }

  return blocks;
}
