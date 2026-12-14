import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import LocalFileTool from "@/components/LocalFileTool";
import { LOCAL_TOOLS, LOCAL_TOOL_SLUGS, type LocalTool } from "@/lib/localTools";
import { absoluteUrl, socialImage } from "@/lib/seo";

type Props = { params: Promise<{ locale: string; tool: string }> };

const instructions: Record<LocalTool, string> = {
  "compress-image-to-kb": "The tool lowers JPEG quality first and reduces pixel dimensions if needed. Transparent areas become white. Here 1 KB equals 1,000 bytes.",
  "remove-image-metadata": "The image keeps its displayed orientation. The new PNG can be larger than the original JPEG. Animated images are exported as a single still.",
  "redact-screenshot": "The exported image replaces the pixels inside each rectangle with solid black. Open the downloaded PNG and check it before sharing. Keep the original separately if you need it.",
  "merge-pdf": "Select two or more PDFs together and use the arrow buttons to change their order. Use unlocked PDF files. Interactive forms and digital signatures may lose functionality when pages are copied.",
  "extract-pdf-pages": "Numbering starts at 1. Pages are copied in the order you enter them, so 5, 2–3 creates a PDF with page 5 first. A page listed twice is copied once. Use an unlocked PDF.",
};

export function generateStaticParams() {
  return LOCAL_TOOL_SLUGS.map((tool) => ({ locale: "en", tool }));
}

async function getTool({ params }: Props) {
  const { locale, tool } = await params;
  if (locale !== "en" || !Object.hasOwn(LOCAL_TOOLS, tool)) notFound();
  return tool as LocalTool;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const tool = await getTool(props);
  const { title, description } = LOCAL_TOOLS[tool];
  const canonical = absoluteUrl(`/en/tools/${tool}`);
  return {
    title: { absolute: `${title} · FormatKit` },
    description,
    alternates: { canonical },
    openGraph: { images: [socialImage], title, description, url: canonical },
    twitter: { title, description, card: "summary_large_image", images: [socialImage] },
  };
}

export default async function ToolPage(props: Props) {
  const tool = await getTool(props);
  const { title, description } = LOCAL_TOOLS[tool];
  return (
    <>
      <h1 className="text-3xl font-semibold">{title}</h1>
      <p className="mt-3">{description}</p>
      <LocalFileTool tool={tool} />
      <article className="content-article">
        <h2>How it works</h2>
        <p>{instructions[tool]}</p>
        <p>FormatKit processes the selected files in your browser.</p>
        <h2>Other file tools</h2>
        <ul>
          {LOCAL_TOOL_SLUGS.filter((slug) => slug !== tool).map((slug) => (
            <li key={slug}><Link href={`/en/tools/${slug}`}>{LOCAL_TOOLS[slug].title}</Link></li>
          ))}
        </ul>
      </article>
    </>
  );
}
