import type { FaqItem } from "@/lib/faq";

export const FOCUSED_TOOLS: Record<string, { h1: string; intro: string; faqs: FaqItem[] }> = {
  "image-to-ico": {
    h1: "Convert an image to a transparent, multi-size ICO",
    intro: "Create a favicon from a PNG, JPG or WebP image without uploading it. Choose 16, 32 and 48 pixel sizes inside one ICO, keep existing transparency, and check the result against light and dark backgrounds.",
    faqs: [
      { question: "Can I convert a transparent PNG to ICO?", answer: "Yes. Keep the transparent background option enabled to preserve alpha transparency. Non-square images fit inside the square icon without cropping. This does not remove an existing white or colored background." },
      { question: "Which sizes are inside the ICO file?", answer: "By default, 16x16, 32x32 and 48x48. You can select individual sizes. The website ZIP always includes all three. Each ICO entry uses a PNG-compressed 32-bit image, intended for modern browsers and systems rather than legacy BMP-only icon readers." },
      { question: "Why does a JPG favicon still have a white background?", answer: "JPEG has no alpha transparency. Converting it to ICO keeps its background. Use a transparent PNG source if you need a transparent favicon." },
      { question: "Can I convert several logos at once?", answer: "Yes. Select up to 20 images, each up to 25 MB. Each image becomes its own ICO in the ZIP; images are not merged into one icon. With website package enabled, each source gets a separate package inside the batch ZIP." },
    ],
  },
  "webp-to-png": {
    h1: "Batch convert WebP to PNG with transparent backgrounds",
    intro: "Convert up to 20 WebP images, each up to 25 MB, to PNG in your browser. Keep their original pixel dimensions and existing transparency. One image downloads as PNG; multiple images download as separate PNG files in one ZIP.",
    faqs: [
      { question: "Does WebP to PNG preserve transparency?", answer: "Yes, alpha transparency is preserved when the browser decodes it. No background color is added. An opaque source remains opaque: this converter does not remove backgrounds." },
      { question: "Why is the PNG bigger than the WebP?", answer: "PNG uses lossless compression and can be larger than WebP. It preserves the decoded pixels but cannot restore details previously lost to WebP compression. Keep WebP if your goal is a smaller website image." },
      { question: "Can I convert animated WebP to animated PNG?", answer: "No. This tool exports a single static frame, not an animated PNG. Use a dedicated animation tool to preserve motion." },
      { question: "What happens to metadata and file names?", answer: "The converter keeps the base file name and changes the extension to .png. Duplicate names in a batch receive numeric suffixes. Canvas export does not preserve EXIF metadata or the original embedded color profile." },
    ],
  },
};
