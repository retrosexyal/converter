export const LOCAL_TOOLS = {
  "compress-image-to-kb": {
    title: "Compress an image to a target size in KB",
    description: "Set a file size limit for a form or attachment. Download a JPEG that fits the limit, with the final file size shown before download.",
  },
  "remove-image-metadata": {
    title: "Remove EXIF and GPS data from a photo",
    description: "Export a fresh PNG from your photo's pixels. The original camera, location and other embedded metadata are discarded.",
  },
  "redact-screenshot": {
    title: "Redact a screenshot",
    description: "Cover names, addresses and other private details with solid black rectangles. Export a flattened PNG with the covered pixels replaced.",
  },
  "merge-pdf": {
    title: "Merge PDF files",
    description: "Combine PDF files into one document. Arrange the files before merging so the pages appear in the order you need.",
  },
  "extract-pdf-pages": {
    title: "Extract pages from a PDF",
    description: "Select individual pages or ranges to put into a new PDF. For example, enter 1, 3–5 to keep four pages.",
  },
} as const;

export type LocalTool = keyof typeof LOCAL_TOOLS;
export const LOCAL_TOOL_SLUGS = Object.keys(LOCAL_TOOLS) as LocalTool[];
export const ICO_LOCALES = ["en", "ru", "es", "de", "pt-BR"];
export const ICO_PT_PATH = "/pt-br/image-to-ico";

export function icoPath(locale: string) {
  return locale === "pt-BR" ? ICO_PT_PATH : `/${locale}/image-to-ico`;
}
