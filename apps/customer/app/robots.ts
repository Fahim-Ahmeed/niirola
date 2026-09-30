import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/seo/constants";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin/",
          "/api/",
          "/cart/",
          "/checkout/",
          "/profile/",
          "/orders/",
          "/wishlist/",
        ],
      },
    ],

    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}