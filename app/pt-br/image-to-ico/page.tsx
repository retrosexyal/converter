import type { Metadata } from "next";
import Link from "next/link";
import LocalFileTool from "@/components/LocalFileTool";
import { icoPath, ICO_LOCALES, ICO_PT_PATH } from "@/lib/localTools";
import { absoluteUrl, alternateLanguages, socialImage } from "@/lib/seo";

const title = "Transformar imagem em favicon ICO online";
const description = "Crie um favicon ICO a partir de PNG, JPG, WebP ou AVIF. Escolha 16, 32 e 48 pixels, preserve a transparência e baixe o arquivo.";

export const metadata: Metadata = {
  title: `${title} · FormatKit`,
  description,
  alternates: {
    canonical: absoluteUrl(ICO_PT_PATH),
    languages: alternateLanguages(ICO_LOCALES, (locale) => absoluteUrl(icoPath(locale))),
  },
  openGraph: { images: [socialImage], title, description, url: absoluteUrl(ICO_PT_PATH), locale: "pt_BR" },
};

export default function PortugueseFavicon() {
  return (
    <main lang="pt-BR" className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
      <Link href="/en" className="mb-6 inline-block font-semibold">FormatKit</Link>
      <h1 className="text-3xl font-semibold">{title}</h1>
      <p className="mt-3">{description}</p>
      <LocalFileTool tool="favicon-pt" />
      <article className="content-article">
        <h2>Como usar o favicon no seu site</h2>
        <ol>
          <li>Escolha uma imagem com um símbolo fácil de reconhecer em tamanho pequeno.</li>
          <li>Gere o ICO com os tamanhos selecionados. O processamento é feito no seu navegador.</li>
          <li>Coloque o arquivo em uma pasta pública do seu site e adicione <code>{'<link rel="icon" href="/favicon.ico">'}</code> no <code>&lt;head&gt;</code>. Ajuste o caminho se salvar o ícone em outro local.</li>
        </ol>
        <h2>Qual tamanho escolher?</h2>
        <p>Experimente 16 × 16 para verificar se o símbolo continua legível em abas pequenas. Inclua 32 × 32 e 48 × 48 no mesmo arquivo para oferecer versões com mais detalhes.</p>
        <p><Link href="/en/image-to-ico" hrefLang="en" lang="en">English version</Link></p>
      </article>
    </main>
  );
}
