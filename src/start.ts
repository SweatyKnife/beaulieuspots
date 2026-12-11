import { createStart, createCsrfMiddleware, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";
import { attachSupabaseAuth } from "@/integrations/supabase/auth-attacher";

const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

// Protects server functions from cross-site requests. The app is served behind a
// proxy, so the internal request URL never matches the browser's origin: compare the
// browser's Origin against the forwarded host instead of the internal one.
const sameHost = (origin: string, request: Request) => {
  try {
    const host = new URL(origin).host;
    const forwarded = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    return host === forwarded || host === new URL(request.url).host || host.endsWith(".lovable.app") || host.endsWith(".lovableproject.com");
  } catch {
    return false;
  }
};
const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
  secFetchSite: ["same-origin", "same-site"],
  origin: (origin, ctx) => sameHost(origin, ctx.request),
});

// requestMiddleware runs on every request; functionMiddleware only on server functions.
export const startInstance = createStart(() => ({
  functionMiddleware: [attachSupabaseAuth],
  requestMiddleware: [errorMiddleware, csrfMiddleware],
}));
