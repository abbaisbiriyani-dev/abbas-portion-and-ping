import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { FALLBACK_SITE_CONTENT, type SiteContent } from "@/lib/site-content";

export const getPublicSiteContent = createServerFn({ method: "GET" }).handler(async (): Promise<SiteContent> => {
  try {
    const { createPublicContentClient, loadSiteContent } = await import("@/lib/content.server");
    return await loadSiteContent(createPublicContentClient());
  } catch (error) {
    console.error("Public content could not be loaded; using the bundled restaurant content", error);
    return FALLBACK_SITE_CONTENT;
  }
});

export const getAdminSiteContent = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<SiteContent> => {
    const { data: isAdmin, error: roleError } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (roleError) throw roleError;
    if (!isAdmin) throw new Error("Admin access required");
    const { loadSiteContent } = await import("@/lib/content.server");
    return loadSiteContent(context.supabase);
  });

export const getAdminAccess = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin, error } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (error) throw error;
    return { isAdmin: Boolean(isAdmin) };
  });
