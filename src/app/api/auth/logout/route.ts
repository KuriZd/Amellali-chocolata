import { getEnv } from "@/config/env";
import { fail, ok } from "@/server/http/respond";
import { getRequestMeta } from "@/server/http/request-meta";
import { assertSameOrigin } from "@/server/security/csrf";
import { clearSessionCookie, getCurrentSession } from "@/server/security/session";
import { logout } from "@/server/services/auth-service";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request, getEnv().APP_URL);
    const session = await getCurrentSession();
    if (session) await logout(session.id, session.user.id, getRequestMeta(request));
    await clearSessionCookie();
    return ok({ redirectTo: "/login" });
  } catch (error) {
    return fail(error);
  }
}
