import Link from "next/link";
import { notFound } from "next/navigation";
import FaqSchema from "@/components/FaqSchema";
import PlayerGuides from "@/components/PlayerGuides";
import VideoPlayer from "@/components/VideoPlayer";
import { playerGuides } from "@/lib/playerGuides";
import { absoluteUrl } from "@/lib/seo";

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return playerGuides.map(({ slug }) => ({ locale: "ru", slug }));
}

async function getGuide({ params }: Props) {
  const { locale, slug } = await params;
  if (locale !== "ru") notFound();
  return playerGuides.find(page => page.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const { title, intro, slug } = await getGuide(props);
  const url = absoluteUrl(`/ru/player/${slug}`);
  return {
    title,
    description: intro,
    alternates: { canonical: url },
    openGraph: { type: "website", title, description: intro, url, locale: "ru_RU" },
  };
}

export default async function GuidePage(props: Props) {
  const page = await getGuide(props);
  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/ru/player" className="mb-5 inline-block underline">← Видеоплеер</Link>
      <VideoPlayer locale="ru" title={page.title} intro={page.intro} />
      <article className="content-article mt-10 max-w-none">
        <h2>{page.heading}</h2>
        <p>{page.body}</p>
        <h2>{page.question}</h2>
        <p>{page.answer}</p>
      </article>
      <FaqSchema faqs={[{ question: page.question, answer: page.answer }]} />
      <PlayerGuides current={page.slug} />
    </div>
  );
}
