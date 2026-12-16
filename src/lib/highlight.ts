export type TokenKind = "plain" | "keyword" | "string" | "comment" | "number" | "function";

export type Token = { kind: TokenKind; text: string };

const ALIASES: Record<string, string> = {
  py: "python",
  python3: "python",
  python: "python",
  js: "javascript",
  jsx: "javascript",
  javascript: "javascript",
  ts: "typescript",
  tsx: "typescript",
  typescript: "typescript",
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  bash: "bash",
  c: "c",
  h: "c",
  cpp: "cpp",
  cc: "cpp",
  "c++": "cpp",
  java: "java",
  sql: "sql",
  html: "html",
  xml: "html",
  css: "css",
  json: "json",
  text: "text",
  plaintext: "text",
  txt: "text",
};

const PYTHON = new Set(["def", "class", "return", "if", "elif", "else", "for", "while", "in", "not", "and", "or", "import", "from", "as", "True", "False", "None", "try", "except", "finally", "with", "lambda", "pass", "break", "continue", "yield", "raise", "is", "assert", "global", "nonlocal"]);
const C = new Set(["if", "else", "for", "while", "return", "int", "void", "char", "const", "struct", "break", "continue", "switch", "case", "default", "sizeof", "static", "typedef", "do", "float", "double", "long", "short", "unsigned", "signed"]);
const CPP = new Set([...C, "class", "public", "private", "protected", "new", "delete", "namespace", "template", "typename", "bool", "true", "false", "nullptr", "using", "virtual"]);
const JAVA = new Set(["class", "public", "private", "protected", "static", "void", "int", "boolean", "double", "float", "long", "new", "return", "if", "else", "for", "while", "try", "catch", "finally", "throw", "throws", "import", "package", "extends", "implements", "interface", "null", "true", "false", "this", "super", "final", "abstract"]);
const JS = new Set(["const", "let", "var", "function", "return", "if", "else", "for", "while", "class", "new", "import", "export", "from", "async", "await", "try", "catch", "finally", "throw", "true", "false", "null", "undefined", "typeof", "instanceof", "break", "continue", "switch", "case", "default", "of", "in"]);
const TS = new Set([...JS, "type", "interface", "implements", "private", "public", "protected", "enum", "as", "readonly", "string", "number", "boolean"]);
const SQL = new Set(["select", "from", "where", "insert", "into", "values", "update", "set", "delete", "create", "table", "primary", "key", "not", "null", "unique", "join", "left", "right", "inner", "outer", "full", "on", "group", "by", "order", "having", "limit", "offset", "as", "and", "or", "is", "in", "like", "count", "sum", "avg", "min", "max", "distinct", "asc", "desc", "integer", "text", "boolean"]);
const BASH = new Set(["if", "then", "else", "fi", "for", "while", "do", "done", "in", "echo", "cd", "export", "exit", "return", "function", "fi"]);
const CSS = new Set(["color", "background", "margin", "padding", "display", "flex", "grid", "font-size", "border", "width", "height", "important"]);

const SLASH_COMMENT = new Set(["java", "c", "cpp", "javascript", "typescript", "css"]);
const BLOCK_COMMENT = new Set(["java", "c", "cpp", "javascript", "typescript", "css", "sql"]);

export function normalizeLanguage(language: string): string {
  return ALIASES[language.trim().toLowerCase()] ?? "text";
}

function keywordsFor(language: string): Set<string> | null {
  switch (language) {
    case "python":
      return PYTHON;
    case "c":
      return C;
    case "cpp":
      return CPP;
    case "java":
      return JAVA;
    case "javascript":
      return JS;
    case "typescript":
      return TS;
    case "sql":
      return SQL;
    case "bash":
      return BASH;
    case "css":
      return CSS;
    case "json":
      return new Set(["true", "false", "null"]);
    default:
      return null;
  }
}

function readIdent(code: string, start: number): string {
  let end = start;
  while (end < code.length && /[A-Za-z0-9_$-]/.test(code[end])) end += 1;
  return code.slice(start, end);
}

export function highlight(code: string, language: string): Token[] {
  const lang = normalizeLanguage(language);
  const keywords = keywordsFor(lang);
  const tokens: Token[] = [];

  const push = (kind: TokenKind, text: string) => {
    if (!text) return;
    const prev = tokens[tokens.length - 1];
    if (prev && prev.kind === kind) prev.text += text;
    else tokens.push({ kind, text });
  };

  let i = 0;
  while (i < code.length) {
    const rest = code.slice(i);

    if (lang === "python" && (rest.startsWith('"""') || rest.startsWith("'''"))) {
      const quote = rest.slice(0, 3);
      const end = code.indexOf(quote, i + 3);
      const stop = end === -1 ? code.length : end + 3;
      push("string", code.slice(i, stop));
      i = stop;
      continue;
    }

    if ((lang === "python" || lang === "bash") && code[i] === "#") {
      const end = code.indexOf("\n", i);
      const stop = end === -1 ? code.length : end;
      push("comment", code.slice(i, stop));
      i = stop;
      continue;
    }

    if (lang === "sql" && rest.startsWith("--")) {
      const end = code.indexOf("\n", i);
      const stop = end === -1 ? code.length : end;
      push("comment", code.slice(i, stop));
      i = stop;
      continue;
    }

    if (SLASH_COMMENT.has(lang) && rest.startsWith("//")) {
      const end = code.indexOf("\n", i);
      const stop = end === -1 ? code.length : end;
      push("comment", code.slice(i, stop));
      i = stop;
      continue;
    }

    if (BLOCK_COMMENT.has(lang) && rest.startsWith("/*")) {
      const end = code.indexOf("*/", i + 2);
      const stop = end === -1 ? code.length : end + 2;
      push("comment", code.slice(i, stop));
      i = stop;
      continue;
    }

    if (lang === "html" && rest.startsWith("<!--")) {
      const end = code.indexOf("-->", i + 4);
      const stop = end === -1 ? code.length : end + 3;
      push("comment", code.slice(i, stop));
      i = stop;
      continue;
    }

    const quotes = lang === "sql" ? ["'"] : ['"', "'"];
    if (quotes.includes(code[i])) {
      const quote = code[i];
      let j = i + 1;
      while (j < code.length) {
        if (code[j] === "\\") {
          j += 2;
          continue;
        }
        if (code[j] === quote) {
          j += 1;
          break;
        }
        if (code[j] === "\n" && lang !== "python" && lang !== "text") break;
        j += 1;
      }
      push("string", code.slice(i, j));
      i = j;
      continue;
    }

    if (lang === "html" && code[i] === "<") {
      push("plain", "<");
      i += 1;
      if (code[i] === "/") {
        push("plain", "/");
        i += 1;
      }
      const name = readIdent(code, i);
      if (name) {
        push("keyword", name);
        i += name.length;
      }
      continue;
    }

    if (/[0-9]/.test(code[i]) && (i === 0 || !/[A-Za-z_$]/.test(code[i - 1]))) {
      let j = i + 1;
      while (j < code.length && /[0-9.]/.test(code[j])) j += 1;
      push("number", code.slice(i, j));
      i = j;
      continue;
    }

    if (/[A-Za-z_$]/.test(code[i])) {
      const ident = readIdent(code, i);
      const lookup = lang === "sql" ? ident.toLowerCase() : ident;
      let k = i + ident.length;
      while (code[k] === " ") k += 1;
      if (keywords?.has(lookup)) push("keyword", ident);
      else if (code[k] === "(") push("function", ident);
      else push("plain", ident);
      i += ident.length;
      continue;
    }

    push("plain", code[i]);
    i += 1;
  }

  return tokens;
}

export function tokensToText(tokens: Token[]): string {
  return tokens.map((token) => token.text).join("");
}
