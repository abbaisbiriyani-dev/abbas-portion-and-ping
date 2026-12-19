import { queryOptions } from "@tanstack/react-query";
import { getAdminSiteContent, getPublicSiteContent } from "@/lib/content.functions";

export const siteContentQueryOptions = queryOptions({
  queryKey: ["site-content"],
  queryFn: () => getPublicSiteContent(),
  staleTime: 60_000,
});

export const adminContentQueryOptions = queryOptions({
  queryKey: ["admin-site-content"],
  queryFn: () => getAdminSiteContent(),
  staleTime: 0,
});
