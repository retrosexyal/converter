import { notFound } from "next/navigation";
import VideoPlayer from "@/components/VideoPlayer";
import PlayerGuides from "@/components/PlayerGuides";
import { player } from "@/lib/player";
import { absoluteUrl, alternateLanguages } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };
const locales = Object.keys(player) as (keyof typeof player)[];

export function generateStaticParams() {
  return locales.map(locale => ({ locale }));
}

async function getLocale({ params }: Props) {
  const { locale } = await params;
  return locales.find(key => key === locale) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const locale = await getLocale(props);
  return {
    title: player[locale].title + " — MOV, MP4, WebM",
    description: player[locale].intro,
    alternates: {
      canonical: absoluteUrl(`/${locale}/player`),
      languages: alternateLanguages(locales, l => absoluteUrl(`/${l}/player`)),
    },
  };
}

export default async function PlayerPage(props: Props) {
  const locale = await getLocale(props);
  return <>
    <VideoPlayer locale={locale} />
    {locale === "ru" && <PlayerGuides />}
  </>;
}
