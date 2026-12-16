const isProduction = process.env.NODE_ENV === "production";

function readOptional(name: string): string | undefined {
  const value = process.env[name];
  return value && value.length > 0 ? value : undefined;
}

/** Server-side environment values. Do not expose secrets to the client. */
export const serverEnv = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  isProduction,
  mongodbUri: readOptional("MONGODB_URI"),
} as const;

/** Judge0 credentials stay on the server. A missing URL means execution is not configured. */
export function getJudge0Config(): { url: string; apiKey?: string; apiHost?: string } | null {
  const url = readOptional("JUDGE0_API_URL");
  if (!url) return null;
  return {
    url: url.replace(/\/$/, ""),
    apiKey: readOptional("JUDGE0_API_KEY"),
    apiHost: readOptional("JUDGE0_API_HOST"),
  };
}

/** Variables safe to reference from client components (NEXT_PUBLIC_*). */
export const publicEnv = {
  appUrl: readOptional("NEXT_PUBLIC_APP_URL") ?? "http://localhost:3000",
} as const;

/** Reads `MONGODB_URI` at call time so seed scripts and tests can set it before connecting. */
export function getMongoUri(): string | undefined {
  const value = process.env.MONGODB_URI;
  return value && value.length > 0 ? value : undefined;
}

export function requireMongoUri(): string {
  const uri = getMongoUri();
  if (!uri) {
    throw new Error(
      "MONGODB_URI is not configured. Copy .env.example to .env.local and set your connection string.",
    );
  }
  return uri;
}