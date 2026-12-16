export const ADMIN_ROLES = ["super_admin", "content_editor"] as const;

export type AdminRole = (typeof ADMIN_ROLES)[number];

export type AdminAction =
  | "read"
  | "create"
  | "update"
  | "submit_review"
  | "approve"
  | "publish"
  | "archive"
  | "delete"
  | "manage_users"
  | "manage_settings"
  | "view_all_activity";

const editorActions = new Set<AdminAction>([
  "read",
  "create",
  "update",
  "submit_review",
]);

export function isAdminRole(value: unknown): value is AdminRole {
  return value === "super_admin" || value === "content_editor";
}

export function canPerform(role: AdminRole, action: AdminAction): boolean {
  if (role === "super_admin") return true;
  return editorActions.has(action);
}

export function roleCanSee(role: AdminRole, itemRoles: readonly AdminRole[]): boolean {
  return itemRoles.includes(role);
}
