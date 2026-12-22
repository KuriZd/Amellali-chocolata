import Link from "next/link";

export default function AccessDeniedPage() {
  return (
    <section className="max-w-lg">
      <p className="eyebrow">Acceso restringido</p>
      <h1 className="mt-3 text-3xl">No tienes permiso para ver esta sección</h1>
      <p className="mt-4 text-chocolate-soft">Si necesitas acceso, solicítalo a un administrador.</p>
      <Link href="/admin" className="mt-6 inline-block text-sm underline underline-offset-4">
        Volver al panel
      </Link>
    </section>
  );
}
