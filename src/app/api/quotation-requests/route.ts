import { quotationRequestSchema } from "@/features/configurator/schemas";
import { publicMutation, readJson } from "@/server/http/public-route";
import { createQuotationRequest } from "@/server/services/quotation-request-service";

export const POST = publicMutation(async (request, meta) => createQuotationRequest(quotationRequestSchema.parse(await readJson(request)), meta), { status: 201 });
