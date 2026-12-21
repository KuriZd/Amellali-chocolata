import type { Metadata } from "next";
import { SITE } from "@/config/site";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { requirePagePermission } from "@/server/security/authorize";

export const metadata: Metadata = { title: { default: "Panel", template: `%s · Panel · ${SITE.name}` }, robots: { index: false, follow: false } };

/** Layout mínimo de la fase 1; el layout completo (sidebar, breadcrumbs, búsqueda) es de la fase 3. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requirePagePermission();
  return (
    <div className="min-h-dvh">
      <header className="flex items-center justify-between border-b border-beige-strong bg-cream px-6 py-3">
        <span className="font-serif text-xl">{SITE.name}</span>
        <div className="flex items-center gap-4 text-sm">
          <span className="text-chocolate-soft">{session.user.name}</span>
          <LogoutButton />
        </div>
      </header>
      <main className="px-6 py-10">{children}</main>
    </div>
  );
}
