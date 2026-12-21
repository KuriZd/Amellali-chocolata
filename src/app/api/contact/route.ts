import { contactSchema } from "@/features/contact/schemas";
import { publicMutation, readJson } from "@/server/http/public-route";
import { submitContactMessage } from "@/server/services/contact-service";

export const POST = publicMutation(async (request, meta) => {
  await submitContactMessage(contactSchema.parse(await readJson(request)), meta.ipAddress);
  return { received: true };
}, { status: 201 });
