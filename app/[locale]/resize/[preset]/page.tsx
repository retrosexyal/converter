import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ImageResizer from "@/components/ImageResizer";
import ImageMeasurements from "@/components/ImageMeasurements";
import { DICTIONARY, type Locale } from "@/dictionary";
import { absoluteUrl, alternateLanguages, socialImage } from "@/lib/seo";
import { RESIZE_PRESETS, resizeCopy, resizeLabel } from "@/lib/resizePresets";

const locales = Object.keys(DICTIONARY);
type Props = { params: Promise<{ locale: string; preset: string }> };

export function generateStaticParams() {
  return locales.flatMap((locale) => RESIZE_PRESETS.map(({ slug }) => ({ locale, preset: slug })));
}

async function getPage({ params }: Props) {
  const { locale, preset } = await params;
  const size = RESIZE_PRESETS.find(({ slug }) => slug === preset);
  if (!size || !Object.hasOwn(resizeCopy, locale)) notFound();

  const language = locale as Locale;
  const copy = resizeCopy[language];
  return { size, language, copy, title: `${copy.title} ${size.width} × ${size.height} px` };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { size, language, copy, title } = await getPage(props);
  const url = (locale: string) => absoluteUrl(`/${locale}/resize/${size.slug}`);

  const description = `${resizeLabel(size, language)}. ${copy.description}`;

  return {
    title: { absolute: `${title} · FormatKit` },
    description,
    openGraph: { images: [socialImage], title, description, url: url(language), type: "website" },
    twitter: { title, description, card: "summary_large_image", images: [socialImage] },
    alternates: { canonical: url(language), languages: alternateLanguages(locales, url) },
  };
}

export default async function ResizePage(props: Props) {
  const { size, language, copy, title } = await getPage(props);
  const ratio = size.width / size.height;
  const links = RESIZE_PRESETS.filter((preset) => preset !== size)
    .sort((a, b) => Math.abs(a.width / a.height - ratio) - Math.abs(b.width / b.height - ratio))
    .slice(0, 4);

  return (
    <>
      <h1 className="text-3xl font-semibold">{title}</h1>
      <p className="mt-3">{resizeLabel(size, language)}. {copy.description}</p>
      <ImageResizer width={size.width} height={size.height} locale={language} />
      <ImageMeasurements key={size.slug} locale={language} width={size.width} height={size.height} />
      <article className="content-article max-w-none">
        <h2>{copy.tips}</h2>
        <p>{copy.help}</p>
        {size.use === "Favicon" && <p><Link href={`/${language}/image-to-ico`}>PNG → ICO</Link></p>}
        <h2>{copy.catalog}</h2>
        <ul>
          {links.map((preset) => (
            <li key={preset.slug}><Link href={`/${language}/resize/${preset.slug}`}>{resizeLabel(preset, language)}</Link></li>
          ))}
        </ul>
        <Link href={`/${language}#resize`}>{copy.catalog}</Link>
      </article>
    </>
  );
}
