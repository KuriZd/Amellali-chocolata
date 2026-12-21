import { getEnv } from "@/config/env";
import { loginSchema } from "@/features/auth/schemas";
import { fail, ok } from "@/server/http/respond";
import { getRequestMeta } from "@/server/http/request-meta";
import { assertSameOrigin } from "@/server/security/csrf";
import { setSessionCookie } from "@/server/security/session";
import { login } from "@/server/services/auth-service";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request, getEnv().APP_URL);
    const input = loginSchema.parse(await request.json());
    const { token, expiresAt } = await login(input, getRequestMeta(request));
    await setSessionCookie(token, expiresAt);
    return ok({ redirectTo: "/admin" });
  } catch (error) {
    return fail(error);
  }
}
