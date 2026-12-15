import { icoPath, ICO_LOCALES, ICO_PT_PATH, LOCAL_TOOL_SLUGS } from "@/lib/localTools";
import { RESIZE_PRESETS } from "@/lib/resizePresets";
import { playerGuides } from "@/lib/playerGuides";
import type { MetadataRoute } from "next";
import { DICTIONARY } from "@/dictionary";
import { alternateLanguages, SITE_URL } from "@/lib/seo";
import { CONTENT_LAST_MODIFIED, FOCUSED_CONTENT_LAST_MODIFIED, SEO_PAGE_SLUGS } from "@/lib/seoPageData";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = SITE_URL;
  // Update this date only when page content changes in a meaningful way.
  const lastModified = CONTENT_LAST_MODIFIED;
  const toolsLastModified = new Date("2026-10-04T00:00:00.000Z");

  const routes: MetadataRoute.Sitemap = [];

  const locales = Object.keys(DICTIONARY) as Array<keyof typeof DICTIONARY>;

  routes.push({
    url: siteUrl,
    lastModified: toolsLastModified,
    changeFrequency: "weekly",
    priority: 1,
  });

  const playerUpdated = new Date("2026-12-15T00:00:00.000Z");
  for (const { slug } of playerGuides) {
    routes.push({ url: `${siteUrl}/ru/player/${slug}`, lastModified: playerUpdated });
  }

  for (const locale of locales) {
    routes.push({
      url: `${siteUrl}/${locale}`,
      lastModified: toolsLastModified,
      changeFrequency: "weekly",
      priority: 1,
      alternates: {
        languages: alternateLanguages(locales, (l) => `${siteUrl}/${l}`),
      },
    });

    for (const { slug } of RESIZE_PRESETS) {
      routes.push({
        url: `${siteUrl}/${locale}/resize/${slug}`,
        alternates: {
          languages: alternateLanguages(locales, (l) => `${siteUrl}/${l}/resize/${slug}`),
        },
      });
    }

    const dict = DICTIONARY[locale];

    routes.push({
      url: `${siteUrl}/${locale}/video`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
      alternates: {
        languages: alternateLanguages(
          locales,
          (l) => `${siteUrl}/${l}/video`,
        ),
      },
    });
    routes.push({
      url: `${siteUrl}/${locale}/player`,
      lastModified: locale === "ru" ? playerUpdated : lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
      alternates: {
        languages: alternateLanguages(
          locales,
          (l) => `${siteUrl}/${l}/player`,
        ),
      },
    });

    for (const slug of Object.keys(dict.converters)) {
      routes.push({
        url: `${siteUrl}/${locale}/${slug}`,
        lastModified: slug === "image-to-ico" || (locale === "en" && slug === "webp-to-png") ? FOCUSED_CONTENT_LAST_MODIFIED : toolsLastModified,
        changeFrequency: "weekly",
        priority: 0.8,
        alternates: {
          languages: slug === "image-to-ico"
            ? alternateLanguages(ICO_LOCALES, (l) => `${siteUrl}${icoPath(l)}`)
            : alternateLanguages(locales, (l) => `${siteUrl}/${l}/${slug}`),
        },
      });
    }

    for (const page of ["privacy", "terms"]) {
      routes.push({
        url: `${siteUrl}/${locale}/${page}`,
        lastModified,
        changeFrequency: "monthly",
        priority: 0.6,
        alternates: {
          languages: alternateLanguages(
            locales,
            (l) => `${siteUrl}/${l}/${page}`,
          ),
        },
      });
    }
  }

  for (const slug of SEO_PAGE_SLUGS) {
    routes.push({
      url: `${siteUrl}/en/${slug}`,
      lastModified: slug === "favicon-generator" ? FOCUSED_CONTENT_LAST_MODIFIED : lastModified,
      changeFrequency: "monthly",
      priority: slug === "batch-image-converter" ? 0.8 : 0.7,
    });
  }

  routes.push({
    url: `${siteUrl}${ICO_PT_PATH}`,
    alternates: { languages: alternateLanguages(ICO_LOCALES, (locale) => `${siteUrl}${icoPath(locale)}`) },
  });

  for (const slug of LOCAL_TOOL_SLUGS) {
    routes.push({ url: `${siteUrl}/en/tools/${slug}` });
  }

  return routes;
}
