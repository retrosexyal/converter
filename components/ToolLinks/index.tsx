import Link from "next/link";
import { DICTIONARY, type Locale } from "@/dictionary";

const COPY = {
  ru: { title: "Выберите нужную конвертацию", related: "Другие инструменты", video: "Конвертировать видео", intro: "Для фотографий выбирайте JPEG, для прозрачной графики — PNG, для изображений сайта — WebP. Несколько файлов скачиваются отдельными результатами в ZIP-архиве; изображения в PDF не объединяются в один документ." },
  en: { title: "Choose an image conversion", related: "Related tools", video: "Convert video", intro: "Choose JPEG for photos, PNG for transparent graphics, or WebP for website images. Multiple files download as separate results in a ZIP archive; PDF outputs are not merged into one document." },
  es: { title: "Elige una conversión", related: "Otras herramientas", video: "Convertir vídeo", intro: "Elige JPEG para fotos, PNG para gráficos transparentes y WebP para imágenes web. Varios archivos se descargan como resultados separados en un ZIP; los PDF no se combinan en un documento." },
  de: { title: "Bildkonvertierung auswählen", related: "Weitere Werkzeuge", video: "Video konvertieren", intro: "JPEG eignet sich für Fotos, PNG für transparente Grafiken und WebP für Webseiten. Mehrere Dateien werden als separate Ergebnisse in einem ZIP heruntergeladen; PDFs werden nicht zu einem Dokument zusammengeführt." },
};

export default function ToolLinks({ locale, current }: { locale: Locale; current?: string }) {
  const copy = COPY[locale];
  const pages = Object.entries(DICTIONARY[locale].converters);
  const [source, target] = current?.split("-to-") ?? [];
  const tools = current
    ? pages.filter(([slug]) => slug !== current && (slug.startsWith(`${source}-to-`) || slug.endsWith(`-to-${target}`))).slice(0, 6)
    : pages;

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-2xl font-semibold">{current ? copy.related : copy.title}</h2>
      {!current && <p className="max-w-3xl text-sm text-neutral-600">{copy.intro}</p>}
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {locale === "en" && (!current || current === "image-to-ico") && (
          <li><Link href="/en/favicon-generator" className="block rounded border p-3 underline underline-offset-4 hover:border-neutral-500">Website favicon package: ICO, PNG and HTML</Link></li>
        )}
        {tools.map(([slug, page]) => (
          <li key={slug}>
            <Link href={`/${locale}/${slug}`} className="block rounded border p-3 underline underline-offset-4 hover:border-neutral-500">
              {page.h1}
            </Link>
          </li>
        ))}
        {!current && <li><Link href={`/${locale}/video`} className="block rounded border p-3 underline underline-offset-4">{copy.video}</Link></li>}
      </ul>
    </section>
  );
}
