import { ALL_PERMISSIONS, ROLE_DEFINITIONS, type RoleKey } from "@/config/permissions";
import { db } from "@/server/db/client";
import { hashPassword } from "@/server/security/password";

export async function resetDatabase(): Promise<void> {
  const tables = await db.$queryRaw<{ tablename: string }[]>`SELECT tablename FROM pg_tables WHERE schemaname='public' AND tablename <> '_prisma_migrations'`;
  await db.$executeRawUnsafe(`TRUNCATE TABLE ${tables.map((t) => `"${t.tablename}"`).join(", ")} RESTART IDENTITY CASCADE`);
}

export async function seedRbac(): Promise<void> {
  await db.permission.createMany({ data: ALL_PERMISSIONS.map((key) => ({ key, resource: key.split(":")[0]!, action: key.split(":")[1]! })) });
  const perms = Object.fromEntries((await db.permission.findMany()).map((p) => [p.key, p.id]));
  for (const [key, def] of Object.entries(ROLE_DEFINITIONS)) {
    await db.role.create({ data: { key, name: def.name, permissions: { create: [...new Set(def.permissions)].map((k) => ({ permissionId: perms[k]! })) } } });
  }
}

export async function createUser(email: string, password: string, role: RoleKey, isActive = true): Promise<string> {
  const roleRow = await db.role.findUniqueOrThrow({ where: { key: role } });
  const user = await db.user.create({ data: { email, name: email.split("@")[0]!, passwordHash: await hashPassword(password), isActive, roles: { create: { roleId: roleRow.id } } } });
  return user.id;
}
