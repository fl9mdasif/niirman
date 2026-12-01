import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/**
 * One entry, because every language shares the same address: the choice lives in a cookie,
 * not the URL. Add the market, service and project pages here as they are built.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: siteUrl.toString(), changeFrequency: "monthly", priority: 1 }];
}
