import { checkoutSchema } from "@/features/checkout/schemas";
import { publicMutation, readJson } from "@/server/http/public-route";
import { createWebOrder } from "@/server/services/order-service";

export const POST = publicMutation(async (request, meta) => createWebOrder(checkoutSchema.parse(await readJson(request)), meta), { status: 201 });
