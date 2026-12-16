import { getJudge0Config } from "@/config/env";
import { executableLanguage } from "@/data/practice/languages";
import type { ExecutionVerdict } from "@/types/practice";

const MAX_SOURCE_CHARS = 64_000;
const MAX_POLL = 12;

export type Judge0Run = {
  verdict: ExecutionVerdict;
  stdout: string;
  stderr: string;
  compileOutput: string;
  timeMs?: number;
  memoryKb?: number;
  message: string;
};

function encode(value: string): string {
  return Buffer.from(value, "utf8").toString("base64");
}

function decode(value: string | null | undefined): string {
  if (!value) return "";
  return Buffer.from(value, "base64").toString("utf8");
}

function verdictFromStatus(statusId: number | undefined): ExecutionVerdict {
  if (statusId === 3) return "accepted";
  if (statusId === 5) return "time_limit_exceeded";
  if (statusId === 6) return "compilation_error";
  if (statusId != null && statusId >= 7 && statusId <= 12) return "runtime_error";
  if (statusId === 1 || statusId === 2) return "pending";
  return "execution_failed";
}

type Judge0Payload = {
  status?: { id?: number; description?: string };
  stdout?: string | null;
  stderr?: string | null;
  compile_output?: string | null;
  message?: string | null;
  time?: string | null;
  memory?: number | null;
  token?: string;
};

function headers(config: { apiKey?: string; apiHost?: string }): HeadersInit {
  const result: Record<string, string> = { "Content-Type": "application/json" };
  if (config.apiKey && config.apiHost) {
    result["X-RapidAPI-Key"] = config.apiKey;
    result["X-RapidAPI-Host"] = config.apiHost;
  } else if (config.apiKey) {
    result["X-Auth-Token"] = config.apiKey;
  }
  return result;
}

export function assertRunnableSource(languageId: string, source: string): { judge0Id: number } | { error: string } {
  const language = executableLanguage(languageId);
  if (!language || language.judge0Id == null) {
    return { error: "This language is not executable in the configured sandbox." };
  }
  if (source.length === 0 || source.length > MAX_SOURCE_CHARS) {
    return { error: "Source code must be between 1 and 64000 characters." };
  }
  return { judge0Id: language.judge0Id };
}

export async function executeSource(input: {
  languageId: string;
  source: string;
  stdin: string;
  timeLimitMs: number;
  memoryLimitKb: number;
}): Promise<Judge0Run> {
  const config = getJudge0Config();
  if (!config) {
    return {
      verdict: "execution_failed",
      stdout: "",
      stderr: "",
      compileOutput: "",
      message: "Code execution is not configured. Set JUDGE0_API_URL on the server to enable Run and Submit.",
    };
  }

  const checked = assertRunnableSource(input.languageId, input.source);
  if ("error" in checked) {
    return { verdict: "execution_failed", stdout: "", stderr: "", compileOutput: "", message: checked.error };
  }

  const cpu = Math.min(5, Math.max(1, input.timeLimitMs / 1000));
  const memory = Math.min(256000, Math.max(32000, input.memoryLimitKb));
  const body = {
    language_id: checked.judge0Id,
    source_code: encode(input.source),
    stdin: encode(input.stdin),
    cpu_time_limit: cpu,
    memory_limit: memory,
  };

  try {
    const created = await fetch(`${config.url}/submissions?base64_encoded=true&wait=false`, {
      method: "POST",
      headers: headers(config),
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });
    if (!created.ok) {
      return failed(`The sandbox returned ${created.status}.`);
    }
    const createdBody = (await created.json()) as Judge0Payload;
    if (!createdBody.token) return failed("The sandbox did not return a submission token.");

    let payload = createdBody;
    for (let attempt = 0; attempt < MAX_POLL; attempt += 1) {
      const statusId = payload.status?.id;
      if (statusId && statusId !== 1 && statusId !== 2) break;
      await new Promise((resolve) => setTimeout(resolve, 500));
      const polled = await fetch(`${config.url}/submissions/${createdBody.token}?base64_encoded=true`, {
        headers: headers(config),
        signal: AbortSignal.timeout(15000),
      });
      if (!polled.ok) return failed(`The sandbox returned ${polled.status} while polling.`);
      payload = (await polled.json()) as Judge0Payload;
    }

    const verdict = verdictFromStatus(payload.status?.id);
    const stdout = decode(payload.stdout);
    const stderr = decode(payload.stderr);
    const compileOutput = decode(payload.compile_output);
    const message = decode(payload.message) || payload.status?.description || "Execution finished.";
    return {
      verdict,
      stdout,
      stderr,
      compileOutput,
      timeMs: payload.time ? Math.round(Number(payload.time) * 1000) : undefined,
      memoryKb: payload.memory ?? undefined,
      message,
    };
  } catch {
    return failed("The sandbox could not be reached.");
  }
}

function failed(message: string): Judge0Run {
  return { verdict: "execution_failed", stdout: "", stderr: "", compileOutput: "", message };
}
