import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { after, before, describe, it } from "node:test";

import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { MongoMemoryServer } from "mongodb-memory-server";

import { applySessionCookies, SESSION_COOKIE } from "../src/lib/admin/http";
import { canPerform } from "../src/lib/admin/permissions";
import { LOGIN_LIMIT, resetLoginRateLimit } from "../src/lib/admin/rate-limit";
import { redactMetadata } from "../src/lib/admin/redact";
import { hashPassword } from "../src/lib/admin/password";
import { GENERIC_LOGIN_MESSAGE } from "../src/services/admin-auth";

const root = path.resolve(import.meta.dirname, "..");

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return walk(full);
    return [full];
  });
}

function cookieHeader(response: Response): { header: string; raw: string } {
  const lines = response.headers.getSetCookie();
  const pairs = lines.map((line) => line.split(";")[0] ?? "");
  return { header: pairs.join("; "), raw: lines.join("\n") };
}

async function postJson(
  route: { POST: (request: Request) => Promise<Response> },
  url: string,
  body: unknown,
  extra?: HeadersInit,
) {
  return route.POST(
    new Request(url, {
      method: "POST",
      headers: { "content-type": "application/json", ...extra },
      body: JSON.stringify(body),
    }),
  );
}

describe("admin authorization rules", () => {
  it("lets a super admin manage users and settings, and keeps those actions from an editor", () => {
    assert.equal(canPerform("super_admin", "manage_users"), true);
    assert.equal(canPerform("super_admin", "manage_settings"), true);
    assert.equal(canPerform("super_admin", "publish"), true);
    assert.equal(canPerform("content_editor", "manage_users"), false);
    assert.equal(canPerform("content_editor", "manage_settings"), false);
    assert.equal(canPerform("content_editor", "publish"), false);
    assert.equal(canPerform("content_editor", "archive"), false);
    assert.equal(canPerform("content_editor", "create"), true);
    assert.equal(canPerform("content_editor", "submit_review"), true);
  });

  it("drops passwords and tokens from activity metadata", () => {
    const clean = redactMetadata({
      email: "a@example.com",
      password: "secret-value",
      token: "abc",
      role: "content_editor",
    });
    assert.deepEqual(clean, { email: "a@example.com", role: "content_editor" });
  });

  it("marks the session cookie HTTP-only, SameSite, and Secure in production", () => {
    const token = "a".repeat(64);
    const csrf = "b".repeat(64);
    const response = applySessionCookies(
      NextResponse.json({ ok: true }),
      token,
      csrf,
      true,
    );
    const raw = response.headers.getSetCookie().join("\n");
    const session =
      raw.split("\n").find((line) => line.startsWith(`${SESSION_COOKIE}=`)) ?? "";
    assert.match(session, /HttpOnly/i);
    assert.match(session, /SameSite=Lax/i);
    assert.match(session, /Secure/i);
    assert.doesNotMatch(session, /secret-value/);
  });

  it("does not close public student routes or read the provisioning password in the app", () => {
    assert.equal(statSafe(path.join(root, "src/middleware.ts")), false);
    const files = [
      ...walk(path.join(root, "src/app")),
      ...walk(path.join(root, "src/components")),
    ].filter((file) => /\.(ts|tsx)$/.test(file));
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      const staffSurface = file.includes(`${path.sep}admin${path.sep}`);
      assert.equal(text.includes("ADMIN_PASSWORD"), false, file);
      assert.equal(text.includes("admin-provision"), false, file);
      if (!staffSurface)
        assert.equal(text.includes("@/services/admin-auth"), false, file);
      if (text.includes("use client") && text.includes("@/services/admin-auth")) {
        assert.fail(`${file} is a client component and imports the admin server`);
      }
    }
  });
});

function statSafe(file: string): boolean {
  try {
    return statSync(file).isFile();
  } catch {
    return false;
  }
}

describe("admin sessions", { timeout: 180_000 }, () => {
  let memory: MongoMemoryServer | undefined;

  before(async () => {
    memory = await MongoMemoryServer.create();
    process.env.MONGODB_URI = memory.getUri();
    await mongoose.disconnect();
    const cache = (
      globalThis as {
        mongooseCache?: {
          conn: typeof mongoose | null;
          promise: Promise<typeof mongoose> | null;
        };
      }
    ).mongooseCache;
    if (cache) {
      cache.conn = null;
      cache.promise = null;
    }
    resetLoginRateLimit();
  });

  after(async () => {
    await mongoose.disconnect();
    if (memory) await memory.stop();
  });

  it("blocks signed-out calls, bad passwords, editors, expiry, and logout", async () => {
    const login = await import("../src/app/api/admin/login/route");
    const session = await import("../src/app/api/admin/session/route");
    const users = await import("../src/app/api/admin/users/route");
    const settings = await import("../src/app/api/admin/settings/route");
    const logout = await import("../src/app/api/admin/logout/route");
    const password = await import("../src/app/api/admin/password/route");
    const { AdminSessionModel } = await import("../src/models/admin-session");
    const { AdminUserModel } = await import("../src/models/admin-user");
    const { provisionAdmin } = await import("../src/services/admin-provision");

    const signedOut = await session.GET(
      new Request("http://localhost/api/admin/session"),
    );
    assert.equal(signedOut.status, 401);
    const signedOutUsers = await users.GET(
      new Request("http://localhost/api/admin/users"),
    );
    assert.equal(signedOutUsers.status, 401);

    process.env.ADMIN_EMAIL = "admin@prepbench.test";
    process.env.ADMIN_PASSWORD = "temporary-pass-1";
    const created = await provisionAdmin("create");
    assert.equal(created.email, "admin@prepbench.test");
    await assert.rejects(() => provisionAdmin("create"), /already exists/);

    const stored = await AdminUserModel.findOne({
      email: "admin@prepbench.test",
    }).lean();
    assert.ok(stored);
    assert.match(stored.passwordHash, /^scrypt\$/);
    assert.equal(stored.passwordHash.includes("temporary-pass-1"), false);
    assert.equal(stored.mustChangePassword, true);

    const foreign = await postJson(
      login,
      "http://localhost/api/admin/login",
      { email: "admin@prepbench.test", password: "temporary-pass-1" },
      {
        origin: "https://evil.example",
        host: "localhost",
      },
    );
    assert.equal(foreign.status, 403);

    const first = await postJson(login, "http://localhost/api/admin/login", {
      email: "admin@prepbench.test",
      password: "temporary-pass-1",
    });
    const firstBody = await first.json();
    assert.equal(first.status, 200);
    assert.equal(firstBody.data.admin.mustChangePassword, true);
    assert.equal(JSON.stringify(firstBody).includes("temporary-pass-1"), false);
    assert.equal(JSON.stringify(firstBody).includes("passwordHash"), false);
    const firstCookies = cookieHeader(first);
    assert.match(firstCookies.raw, /HttpOnly/i);
    assert.match(firstCookies.raw, /SameSite=Lax/i);

    const blocked = await users.GET(
      new Request("http://localhost/api/admin/users", {
        headers: { cookie: firstCookies.header },
      }),
    );
    assert.equal(blocked.status, 403);
    const blockedBody = await blocked.json();
    assert.equal(blockedBody.error.code, "password_change_required");

    const changed = await password.POST(
      new Request("http://localhost/api/admin/password", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: firstCookies.header,
          "x-csrf-token": csrfFrom(firstCookies.header),
        },
        body: JSON.stringify({
          currentPassword: "temporary-pass-1",
          newPassword: "replacement-pass-1",
        }),
      }),
    );
    assert.equal(changed.status, 200);
    const nextCookies = cookieHeader(changed);
    const staff = await users.GET(
      new Request("http://localhost/api/admin/users", {
        headers: { cookie: nextCookies.header },
      }),
    );
    assert.equal(staff.status, 200);
    const staffBody = await staff.json();
    assert.equal(staffBody.data.length, 1);
    assert.equal(JSON.stringify(staffBody).includes("passwordHash"), false);

    const settingsResponse = await settings.GET(
      new Request("http://localhost/api/admin/settings", {
        headers: { cookie: nextCookies.header },
      }),
    );
    const settingsBody = await settingsResponse.json();
    assert.equal(settingsResponse.status, 200);
    assert.equal(
      JSON.stringify(settingsBody).includes(process.env.ADMIN_PASSWORD ?? ""),
      false,
    );
    assert.equal(
      JSON.stringify(settingsBody).includes(process.env.MONGODB_URI ?? ""),
      false,
    );

    const editorPassword = "editor-temp-pass";
    const createdEditor = await users.POST(
      new Request("http://localhost/api/admin/users", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: nextCookies.header,
          "x-csrf-token": csrfFrom(nextCookies.header),
          "x-admin-role": "content_editor",
        },
        body: JSON.stringify({
          name: "Editor One",
          email: "editor@prepbench.test",
          password: editorPassword,
          role: "content_editor",
          categorySlugs: ["python"],
        }),
      }),
    );
    assert.equal(createdEditor.status, 201);
    await AdminUserModel.updateOne(
      { email: "editor@prepbench.test" },
      { mustChangePassword: false },
    );
    const editorLogin = await postJson(login, "http://localhost/api/admin/login", {
      email: "editor@prepbench.test",
      password: editorPassword,
    });
    const editorCookies = cookieHeader(editorLogin);
    const editorUsers = await users.GET(
      new Request("http://localhost/api/admin/users", {
        headers: { cookie: editorCookies.header, "x-admin-role": "super_admin" },
      }),
    );
    assert.equal(editorUsers.status, 403);
    const editorUsersBody = await editorUsers.json();
    assert.equal(editorUsersBody.error.code, "forbidden");
    const editorSettings = await settings.GET(
      new Request("http://localhost/api/admin/settings", {
        headers: { cookie: editorCookies.header, "x-admin-role": "super_admin" },
      }),
    );
    assert.equal(editorSettings.status, 403);
    const editorSettingsBody = await editorSettings.json();
    assert.equal(editorSettingsBody.error.code, "forbidden");

    const missing = await postJson(login, "http://localhost/api/admin/login", {
      email: "missing@prepbench.test",
      password: "not-the-password",
    });
    const wrong = await postJson(login, "http://localhost/api/admin/login", {
      email: "editor@prepbench.test",
      password: "not-the-password",
    });
    assert.equal(missing.status, 401);
    assert.equal(wrong.status, 401);
    const missingBody = await missing.json();
    const wrongBody = await wrong.json();
    assert.equal(missingBody.error.message, GENERIC_LOGIN_MESSAGE);
    assert.equal(wrongBody.error.message, GENERIC_LOGIN_MESSAGE);

    const disabledHash = await hashPassword("disabled-pass-123");
    await AdminUserModel.create({
      email: "disabled@prepbench.test",
      name: "Disabled",
      passwordHash: disabledHash,
      role: "content_editor",
      disabled: true,
    });
    const disabled = await postJson(login, "http://localhost/api/admin/login", {
      email: "disabled@prepbench.test",
      password: "disabled-pass-123",
    });
    const disabledBody = await disabled.json();
    assert.equal(disabled.status, 401);
    assert.equal(disabledBody.error.message, GENERIC_LOGIN_MESSAGE);

    for (let attempt = 0; attempt < LOGIN_LIMIT; attempt += 1) {
      const response = await postJson(login, "http://localhost/api/admin/login", {
        email: "locked@prepbench.test",
        password: "wrong-password-1",
      });
      assert.equal(response.status, 401);
    }
    const locked = await postJson(login, "http://localhost/api/admin/login", {
      email: "locked@prepbench.test",
      password: "wrong-password-1",
    });
    assert.equal(locked.status, 429);

    const expiredToken = "c".repeat(64);
    const adminUser = await AdminUserModel.findOne({ email: "admin@prepbench.test" });
    await AdminSessionModel.create({
      tokenHash: (await import("node:crypto"))
        .createHash("sha256")
        .update(expiredToken)
        .digest("hex"),
      csrf: "d".repeat(64),
      adminId: adminUser?._id,
      expiresAt: new Date(Date.now() - 60_000),
    });
    const expired = await session.GET(
      new Request("http://localhost/api/admin/session", {
        headers: { cookie: `${SESSION_COOKIE}=${expiredToken}` },
      }),
    );
    assert.equal(expired.status, 401);

    const noCsrf = await logout.POST(
      new Request("http://localhost/api/admin/logout", {
        method: "POST",
        headers: { cookie: nextCookies.header },
      }),
    );
    assert.equal(noCsrf.status, 403);
    const stillIn = await session.GET(
      new Request("http://localhost/api/admin/session", {
        headers: { cookie: nextCookies.header },
      }),
    );
    assert.equal(stillIn.status, 200);

    const signedOutResponse = await logout.POST(
      new Request("http://localhost/api/admin/logout", {
        method: "POST",
        headers: {
          cookie: nextCookies.header,
          "x-csrf-token": csrfFrom(nextCookies.header),
        },
      }),
    );
    assert.equal(signedOutResponse.status, 200);
    const reused = await session.GET(
      new Request("http://localhost/api/admin/session", {
        headers: { cookie: nextCookies.header },
      }),
    );
    assert.equal(reused.status, 401);

    const beforeRecover = await AdminUserModel.countDocuments();
    process.env.ADMIN_EMAIL = "missing@prepbench.test";
    process.env.ADMIN_PASSWORD = "recovery-pass-123";
    await assert.rejects(() => provisionAdmin("recover"), /does not create/);
    assert.equal(await AdminUserModel.countDocuments(), beforeRecover);

    process.env.ADMIN_EMAIL = "admin@prepbench.test";
    await provisionAdmin("recover");
    const oldPassword = await postJson(login, "http://localhost/api/admin/login", {
      email: "admin@prepbench.test",
      password: "replacement-pass-1",
    });
    assert.equal(oldPassword.status, 401);
    const recovered = await postJson(login, "http://localhost/api/admin/login", {
      email: "admin@prepbench.test",
      password: "recovery-pass-123",
    });
    const recoveredBody = await recovered.json();
    assert.equal(recovered.status, 200);
    assert.equal(recoveredBody.data.admin.mustChangePassword, true);

    delete process.env.ADMIN_EMAIL;
    delete process.env.ADMIN_PASSWORD;
  });
});

function csrfFrom(header: string): string {
  const match = header.match(/pb_admin_csrf=([a-f0-9]{64})/);
  assert.ok(match);
  return match[1];
}
