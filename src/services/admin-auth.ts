import { createHash, randomBytes } from "node:crypto";
import { Types } from "mongoose";

import { getMongoUri } from "@/config/env";
import { AdminError } from "@/lib/admin/errors";
import {
  CSRF_COOKIE,
  readCookie,
  sameOrigin,
  SESSION_COOKIE,
  SESSION_SECONDS,
} from "@/lib/admin/http";
import { hashPassword, verifyPassword } from "@/lib/admin/password";
import {
  canPerform,
  isAdminRole,
  type AdminAction,
  type AdminRole,
} from "@/lib/admin/permissions";
import {
  assertLoginAllowed,
  clearLoginFailures,
  LOGIN_LIMIT,
  LOGIN_WINDOW_MS,
  LoginLockedError,
  recordLoginFailure,
} from "@/lib/admin/rate-limit";
import { redactMetadata } from "@/lib/admin/redact";
import { connectToDatabase } from "@/lib/db/mongoose";
import { AdminActivityModel } from "@/models/admin-activity";
import { AdminSessionModel } from "@/models/admin-session";
import { AdminUserModel } from "@/models/admin-user";

export const GENERIC_LOGIN_MESSAGE = "The email or password is wrong.";
export const MIN_PASSWORD = 12;
export const MAX_PASSWORD = 200;

export type AdminActor = {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  categorySlugs: string[];
  mustChangePassword: boolean;
};

type UserShape = {
  _id: { toString(): string };
  email: string;
  name: string;
  role: string;
  categorySlugs?: string[];
  mustChangePassword?: boolean;
  disabled?: boolean;
  passwordHash: string;
};

const DUMMY_PASSWORD = "placeholder-password";
let dummyHash: Promise<string> | null = null;

function dummyPasswordHash(): Promise<string> {
  dummyHash ??= hashPassword(DUMMY_PASSWORD);
  return dummyHash;
}

function tokenHash(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function requireDatabase(): Promise<void> {
  if (!getMongoUri()) {
    throw new AdminError(
      "Admin sign-in is unavailable because the database is not configured.",
      503,
      "database_unconfigured",
    );
  }
  await connectToDatabase();
}

export function publicAdmin(user: UserShape): AdminActor {
  if (!isAdminRole(user.role)) {
    throw new AdminError(GENERIC_LOGIN_MESSAGE, 401, "unauthorized");
  }
  return {
    id: user._id.toString(),
    email: user.email,
    name: user.name,
    role: user.role,
    categorySlugs: user.categorySlugs ?? [],
    mustChangePassword: Boolean(user.mustChangePassword),
  };
}

export function assertPassword(password: string): void {
  if (password.length < MIN_PASSWORD || password.length > MAX_PASSWORD) {
    throw new AdminError(
      `Use a password of ${MIN_PASSWORD} to ${MAX_PASSWORD} characters.`,
      400,
      "bad_request",
    );
  }
}

function lockError(error: unknown): never {
  if (error instanceof LoginLockedError) {
    throw new AdminError(error.message, 429, "rate_limited");
  }
  throw error;
}

async function createSession(
  adminId: Types.ObjectId,
): Promise<{ token: string; csrf: string }> {
  const token = randomBytes(32).toString("hex");
  const csrf = randomBytes(32).toString("hex");
  await AdminSessionModel.create({
    tokenHash: tokenHash(token),
    csrf,
    adminId,
    expiresAt: new Date(Date.now() + SESSION_SECONDS * 1000),
  });
  return { token, csrf };
}

export async function recordActivity(
  adminId: string,
  action: string,
  contentType: string,
  contentId: string,
  metadata: unknown,
): Promise<void> {
  await AdminActivityModel.create({
    adminId,
    action,
    contentType,
    contentId,
    metadata: redactMetadata(metadata),
  });
}

export async function loginAdmin(
  email: string,
  password: string,
): Promise<{ token: string; csrf: string; admin: AdminActor }> {
  await requireDatabase();
  const normalized = email.trim().toLowerCase().slice(0, 320);
  try {
    assertLoginAllowed(normalized);
  } catch (error) {
    lockError(error);
  }
  const user = await AdminUserModel.findOne({ email: normalized });
  const candidate =
    password.length >= 1 && password.length <= MAX_PASSWORD ? password : DUMMY_PASSWORD;
  const matches = await verifyPassword(
    candidate,
    user?.passwordHash ?? (await dummyPasswordHash()),
  );
  const accepted = Boolean(
    user &&
    !user.disabled &&
    isAdminRole(user.role) &&
    matches &&
    password.length >= 1 &&
    password.length <= MAX_PASSWORD,
  );
  if (!accepted || !user) {
    recordLoginFailure(normalized);
    throw new AdminError(GENERIC_LOGIN_MESSAGE, 401, "unauthorized");
  }
  clearLoginFailures(normalized);
  const admin = publicAdmin(user);
  const session = await createSession(user._id);
  await recordActivity(admin.id, "login", "admin", admin.id, { email: admin.email });
  return { ...session, admin };
}

export async function readActor(token: string | null): Promise<AdminActor | null> {
  if (!token || !/^[a-f0-9]{64}$/.test(token) || !getMongoUri()) return null;
  try {
    await connectToDatabase();
  } catch {
    return null;
  }
  const session = await AdminSessionModel.findOne({
    tokenHash: tokenHash(token),
    expiresAt: { $gt: new Date() },
  }).lean();
  if (!session) return null;
  const user = await AdminUserModel.findById(session.adminId).lean();
  if (!user || user.disabled || !isAdminRole(user.role)) return null;
  return publicAdmin(user);
}

async function sessionCsrf(token: string): Promise<string | null> {
  const session = await AdminSessionModel.findOne({
    tokenHash: tokenHash(token),
    expiresAt: { $gt: new Date() },
  })
    .select("csrf")
    .lean();
  return session?.csrf ?? null;
}

export async function logoutAdmin(token: string, admin: AdminActor): Promise<void> {
  await requireDatabase();
  await AdminSessionModel.deleteOne({ tokenHash: tokenHash(token) });
  await recordActivity(admin.id, "logout", "admin", admin.id, {});
}

export function assertAction(admin: AdminActor, action: AdminAction): void {
  if (!canPerform(admin.role, action)) {
    throw new AdminError(
      "You do not have permission for that action.",
      403,
      "forbidden",
    );
  }
}

export async function requireRequestAdmin(
  request: Request,
  options: {
    mutate?: boolean;
    action?: AdminAction;
    allowDuringPasswordChange?: boolean;
  } = {},
): Promise<{ admin: AdminActor; token: string }> {
  if (options.mutate && !sameOrigin(request)) {
    throw new AdminError("This request was refused.", 403, "forbidden");
  }
  const token = readCookie(request, SESSION_COOKIE);
  const admin = await readActor(token);
  if (!admin || !token)
    throw new AdminError("Sign in is required.", 401, "unauthorized");
  if (options.mutate) {
    const csrf = await sessionCsrf(token);
    const header = request.headers.get("x-csrf-token") ?? "";
    const cookie = readCookie(request, CSRF_COOKIE) ?? "";
    if (!csrf || header !== csrf || cookie !== csrf) {
      throw new AdminError(
        "The security token did not match. Refresh and try again.",
        403,
        "csrf",
      );
    }
  }
  if (admin.mustChangePassword && !options.allowDuringPasswordChange) {
    throw new AdminError(
      "Change the temporary password before continuing.",
      403,
      "password_change_required",
    );
  }
  if (options.action) assertAction(admin, options.action);
  return { admin, token };
}

export async function changePassword(
  token: string,
  admin: AdminActor,
  currentPassword: string,
  newPassword: string,
): Promise<{ token: string; csrf: string; admin: AdminActor }> {
  await requireDatabase();
  assertPassword(newPassword);
  try {
    assertLoginAllowed(admin.email);
  } catch (error) {
    lockError(error);
  }
  const user = await AdminUserModel.findById(admin.id);
  if (!user) throw new AdminError("Sign in is required.", 401, "unauthorized");
  const matches = await verifyPassword(
    currentPassword.length <= MAX_PASSWORD ? currentPassword : DUMMY_PASSWORD,
    user.passwordHash,
  );
  if (!matches) {
    recordLoginFailure(admin.email);
    throw new AdminError("The current password is wrong.", 400, "bad_request");
  }
  if (currentPassword === newPassword) {
    throw new AdminError("Choose a different password.", 400, "bad_request");
  }
  user.passwordHash = await hashPassword(newPassword);
  user.mustChangePassword = false;
  await user.save();
  await AdminSessionModel.deleteMany({ adminId: user._id });
  clearLoginFailures(admin.email);
  const session = await createSession(user._id);
  await recordActivity(admin.id, "password_change", "admin", admin.id, {});
  return { ...session, admin: publicAdmin(user) };
}

function cleanSlugs(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim().toLowerCase())
    .filter((item) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item))
    .slice(0, 20);
}

function parseEmail(value: unknown): string {
  if (typeof value !== "string")
    throw new AdminError("Enter a valid email.", 400, "bad_request");
  const email = value.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 320) {
    throw new AdminError("Enter a valid email.", 400, "bad_request");
  }
  return email;
}

export async function listUsers(admin: AdminActor) {
  assertAction(admin, "manage_users");
  await requireDatabase();
  const users = await AdminUserModel.find()
    .sort({ email: 1 })
    .select("-passwordHash")
    .lean();
  return users.map((user) => ({
    ...publicAdmin(user),
    disabled: Boolean(user.disabled),
  }));
}

export async function createManagedUser(
  admin: AdminActor,
  input: {
    email: unknown;
    name: unknown;
    password: unknown;
    role: unknown;
    categorySlugs?: unknown;
  },
) {
  assertAction(admin, "manage_users");
  await requireDatabase();
  if (typeof input.password !== "string")
    throw new AdminError("Enter a password.", 400, "bad_request");
  assertPassword(input.password);
  if (!isAdminRole(input.role))
    throw new AdminError("Choose a valid role.", 400, "bad_request");
  if (typeof input.name !== "string" || input.name.trim().length < 2) {
    throw new AdminError("Enter the person's name.", 400, "bad_request");
  }
  try {
    const user = await AdminUserModel.create({
      email: parseEmail(input.email),
      name: input.name.trim(),
      passwordHash: await hashPassword(input.password),
      role: input.role,
      categorySlugs: cleanSlugs(input.categorySlugs),
      mustChangePassword: true,
    });
    await recordActivity(admin.id, "create", "admin-user", user._id.toString(), {
      email: user.email,
      role: user.role,
    });
    return publicAdmin(user);
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code: number }).code === 11000
    ) {
      throw new AdminError("That email is already an admin.", 409, "conflict");
    }
    throw error;
  }
}

export async function updateManagedUser(
  admin: AdminActor,
  id: string,
  input: {
    name?: unknown;
    role?: unknown;
    categorySlugs?: unknown;
    disabled?: unknown;
    password?: unknown;
  },
) {
  assertAction(admin, "manage_users");
  await requireDatabase();
  const user = await AdminUserModel.findById(id);
  if (!user) throw new AdminError("That admin was not found.", 404, "not_found");
  if (typeof input.password === "string" && input.password.length > 0) {
    assertPassword(input.password);
    user.passwordHash = await hashPassword(input.password);
    user.mustChangePassword = true;
  }
  if (typeof input.name === "string" && input.name.trim().length >= 2)
    user.name = input.name.trim();
  if (input.role !== undefined) {
    if (!isAdminRole(input.role))
      throw new AdminError("Choose a valid role.", 400, "bad_request");
    user.role = input.role;
  }
  if (input.categorySlugs !== undefined)
    user.categorySlugs = cleanSlugs(input.categorySlugs);
  if (typeof input.disabled === "boolean") user.disabled = input.disabled;
  if (user.role !== "super_admin" || user.disabled) {
    const others = await AdminUserModel.countDocuments({
      _id: { $ne: user._id },
      role: "super_admin",
      disabled: { $ne: true },
    });
    if (others === 0)
      throw new AdminError("Keep at least one active super admin.", 400, "bad_request");
  }
  await user.save();
  const passwordChanged =
    typeof input.password === "string" && input.password.length > 0;
  const accessChanged =
    input.role !== undefined || typeof input.disabled === "boolean" || passwordChanged;
  if (accessChanged) await AdminSessionModel.deleteMany({ adminId: user._id });
  await recordActivity(admin.id, "edit", "admin-user", user._id.toString(), {
    email: user.email,
    role: user.role,
    disabled: user.disabled,
  });
  return publicAdmin(user);
}

export async function readSecuritySettings(admin: AdminActor) {
  assertAction(admin, "manage_settings");
  await requireDatabase();
  const events = await AdminActivityModel.find()
    .sort({ createdAt: -1 })
    .limit(8)
    .select("action createdAt")
    .lean();
  return {
    sessionHours: SESSION_SECONDS / 3600,
    loginAttemptLimit: LOGIN_LIMIT,
    lockoutMinutes: LOGIN_WINDOW_MS / 60_000,
    cookieHttpOnly: true,
    cookieSameSite: "lax" as const,
    cookieSecureInProduction: true,
    passwordMinimumLength: MIN_PASSWORD,
    recentEvents: events.map((event) => ({
      action: event.action,
      createdAt: event.createdAt ? new Date(event.createdAt).toISOString() : "",
    })),
  };
}
