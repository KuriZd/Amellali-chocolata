import type { Metadata } from "next";
import { CartView } from "@/features/cart/components/cart-view";

export const metadata: Metadata = { title: "Carrito", robots: { index: false } };

export default function CartPage() {
  return (
    <div className="mx-auto max-w-[1280px] px-5 pt-10 md:px-10">
      <h1 className="mb-12 text-[clamp(2.75rem,6vw,5rem)] leading-none font-normal">Carrito</h1>
      <CartView />
    </div>
  );
}
