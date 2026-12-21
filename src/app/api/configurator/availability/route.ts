import { z } from "zod";
import { NotFoundError } from "@/lib/errors";
import { fail, ok } from "@/server/http/respond";
import { db } from "@/server/db/client";
import { getAvailability } from "@/server/services/scheduling-service";

export async function GET(request: Request) {
  try {
    const productId = z.uuid().parse(new URL(request.url).searchParams.get("productId"));
    const product = await db.product.findFirst({ where: { id: productId, isCustomizable: true, status: "PUBLISHED", isActive: true }, select: { prepTimeHours: true, productionUnits: true } });
    if (!product) throw new NotFoundError("Tipo de pastel no disponible");
    const days = await getAvailability(product.prepTimeHours, product.productionUnits);
    return ok(days.map((d) => d.date));
  } catch (error) {
    return fail(error);
  }
}
