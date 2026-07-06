import type { MetadataRoute } from "next";
import { clinicConfig } from "@/config/clinic";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/book", "/tests", "/blog", "/doctors"],
        disallow: ["/admin", "/doctor", "/dashboard", "/profile", "/auth"]
      }
    ],
    sitemap: `${clinicConfig.siteUrl}/sitemap.xml`
  };
}
