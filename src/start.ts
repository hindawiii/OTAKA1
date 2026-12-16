import { createStart, createMiddleware } from "@tanstack/react-start";

import {
  detectServerRequestLocale,
  detectServerRequestTheme,
  renderErrorPage,
} from "./lib/error-page";
import { isSupabaseConfigured } from "./lib/supabase-status";
import { supabase } from "@/integrations/supabase/client";

const optionalSupabaseAuth = createMiddleware({ type: "function" }).client(async ({ next }) => {
  if (!isSupabaseConfigured()) {
    return next({ headers: {} });
  }
  try {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    return next({
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  } catch {
    return next({ headers: {} });
  }
});

const errorMiddleware = createMiddleware().server(async ({ next, request }) => {
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(
      renderErrorPage({
        locale: detectServerRequestLocale(request),
        theme: detectServerRequestTheme(request),
      }),
      {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      },
    );
  }
});

export const startInstance = createStart(() => ({
  functionMiddleware: [optionalSupabaseAuth],
  requestMiddleware: [errorMiddleware],
}));
