import { AdminSessionModel } from "@/models/admin-session";
import { AdminUserModel } from "@/models/admin-user";
import { hashPassword } from "@/lib/admin/password";
import { MAX_PASSWORD, MIN_PASSWORD, requireDatabase } from "@/services/admin-auth";

export async function provisionAdmin(
  mode: "create" | "recover",
): Promise<{ email: string }> {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? "";
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error(
      "Set ADMIN_EMAIL to the staff address. The site does not create this account on startup.",
    );
  }
  if (password.length < MIN_PASSWORD || password.length > MAX_PASSWORD) {
    throw new Error(
      `Set ADMIN_PASSWORD to a temporary password of ${MIN_PASSWORD} to ${MAX_PASSWORD} characters.`,
    );
  }
  await requireDatabase();
  if (mode === "create") {
    const existing = await AdminUserModel.countDocuments();
    if (existing > 0) {
      throw new Error(
        "An admin account already exists. Use admin:recover to reset one password. It does not create another account.",
      );
    }
    await AdminUserModel.create({
      email,
      name: "Super Admin",
      passwordHash: await hashPassword(password),
      role: "super_admin",
      categorySlugs: [],
      mustChangePassword: true,
    });
    return { email };
  }
  const user = await AdminUserModel.findOne({ email });
  if (!user) {
    throw new Error(
      "No admin account uses that email. The recovery command does not create accounts.",
    );
  }
  user.passwordHash = await hashPassword(password);
  user.mustChangePassword = true;
  user.disabled = false;
  await user.save();
  await AdminSessionModel.deleteMany({ adminId: user._id });
  return { email };
}
