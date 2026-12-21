import { trackingLookupSchema } from "@/features/tracking/schemas";
import { publicMutation, readJson } from "@/server/http/public-route";
import { lookupTrackingToken } from "@/server/services/tracking-service";

export const POST = publicMutation(async (request, meta) => ({ token: await lookupTrackingToken(trackingLookupSchema.parse(await readJson(request)), meta.ipAddress) }));
