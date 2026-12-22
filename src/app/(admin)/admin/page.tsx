import { ROLE_DEFINITIONS } from "@/config/permissions";
import { requirePagePermission } from "@/server/security/authorize";

export default async function AdminHomePage() {
  const { user } = await requirePagePermission();
  const roleNames = user.roles.map((r) => ROLE_DEFINITIONS[r]?.name ?? r).join(", ");
  return (
    <section>
      <p className="eyebrow">Panel</p>
      <h1 className="mt-3 text-4xl">Hola, {user.name}</h1>
      <p className="mt-4 text-chocolate-soft">Rol: {roleNames || "sin rol asignado"}</p>
    </section>
  );
}
