import { LOCAL_TOOLS, LOCAL_TOOL_SLUGS } from "@/lib/localTools";
import type { Metadata } from "next";
import UploadForm from "@/components/UploadForm";
import FaqSchema from "@/components/FaqSchema";
import YandexAdSlot from "@/components/YandexAdSlot";
import { DICTIONARY, type Locale } from "@/dictionary";
import { FAQ } from "@/lib/faq";
import { absoluteUrl, alternateLanguages } from "@/lib/seo";
import { notFound } from "next/navigation";
import Link from "next/link";
import { RESIZE_PRESETS, resizeCopy, resizeLabel } from "@/lib/resizePresets";
import ToolLinks from "@/components/ToolLinks";
import ImageMeasurements from "@/components/ImageMeasurements";

const locales = Object.keys(DICTIONARY);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const dict = DICTIONARY[locale as Locale];

  if (!dict) notFound();

  const {
    home: { metaTitle, metaDescription },
  } = dict;
  return {
    title: metaTitle,
    description: metaDescription,
    alternates: {
      canonical: absoluteUrl(`/${locale}`),
      languages: alternateLanguages(locales, (l) => absoluteUrl(`/${l}`)),
    },
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  const dict = DICTIONARY[locale as Locale];

  if (!dict) notFound();

  const {
    home: { h1, lead, cta, faqTitle },
  } = dict;
  const faqs = FAQ.home[locale as Locale];

  return (
    <>
      <FaqSchema faqs={faqs} />

      <div className="flex flex-col gap-10">
        <section className="flex flex-col gap-3">
          <h1 className="text-3xl font-semibold">{h1}</h1>

          <p className="text-neutral-700 max-w-2xl">{lead}</p>
        </section>

        <UploadForm title={cta} locale={locale as Locale} />

        <YandexAdSlot placement="home-after-converter" />

        <ToolLinks locale={locale as Locale} />

        {locale === "en" && (
          <section className="content-article max-w-none">
            <h2>Photo and PDF tools</h2>
            <ul>
              {LOCAL_TOOL_SLUGS.map((slug) => (
                <li key={slug}><Link href={`/en/tools/${slug}`}>{LOCAL_TOOLS[slug].title}</Link></li>
              ))}
            </ul>
          </section>
        )}

        <section id="resize" className="content-article max-w-none">
          <h2>{resizeCopy[locale as Locale].catalog}</h2>
          <ImageMeasurements locale={locale as Locale} />
          <ul className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
            {RESIZE_PRESETS.map((preset) => (
              <li key={preset.slug}>
                <Link href={`/${locale}/resize/${preset.slug}`}>{resizeLabel(preset, locale as Locale)}</Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="content-article max-w-none">
          <h2>{faqTitle}</h2>

          <ul>
            {faqs.map((f) => (
              <li key={f.question}>
                <strong>{f.question}</strong>
                <br />
                {f.answer}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
