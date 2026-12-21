import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SITE } from "@/config/site";
import { LoginForm } from "@/features/auth/components/login-form";
import { getCurrentSession } from "@/server/security/session";

export const metadata: Metadata = { title: "Iniciar sesión", robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await getCurrentSession()) redirect("/admin");
  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <div className="w-full max-w-sm">
        <p className="eyebrow">Panel administrativo</p>
        <h1 className="mt-4 text-4xl">{SITE.name}</h1>
        <div className="mt-10">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
