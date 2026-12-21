import { ValidationError } from "@/lib/errors";
import { publicMutation } from "@/server/http/public-route";
import { MAX_IMAGE_BYTES } from "@/server/security/uploads";
import { uploadReferenceImage } from "@/server/services/upload-service";

export const POST = publicMutation(async (request, meta) => {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_IMAGE_BYTES + 64 * 1024) throw new ValidationError("La imagen supera 5 MB");
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) throw new ValidationError("Adjunta una imagen");
  return uploadReferenceImage(file, meta.ipAddress);
}, { status: 201 });
