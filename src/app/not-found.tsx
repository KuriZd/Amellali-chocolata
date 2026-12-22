import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { SITE } from "@/config/site";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[1280px] flex-col justify-center px-5 md:px-10">
      <p className="font-serif text-2xl">{SITE.name}</p>
      <h1 className="mt-6 text-[clamp(2.75rem,6vw,5rem)] leading-none font-normal">No encontramos esta página</h1>
      <p className="mt-6 max-w-[50ch] text-lg text-chocolate-soft">Revisa la dirección o vuelve a la portada.</p>
      <Link href="/" className={buttonVariants({ className: "mt-10 self-start" })}>
        Ir a la portada
      </Link>
    </main>
  );
}
