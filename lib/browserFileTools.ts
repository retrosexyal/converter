import { canvasFromImage, canvasToBlob, decodeImage } from "@/lib/clientImageConverter";
import { MAX_FILE_SIZE_MB } from "@/constants";

export async function loadImageCanvas(file: File, background?: string) {
  if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
    throw new Error(`Choose an image under ${MAX_FILE_SIZE_MB} MB.`);
  }
  const decoded = await decodeImage(file);
  if (decoded.width * decoded.height > 24_000_000) {
    decoded.close?.();
    throw new Error("Choose an image under 24 megapixels.");
  }
  return canvasFromImage(decoded, background);
}

export async function compressToLimit(file: File, maxBytes: number) {
  let canvas = await loadImageCanvas(file, "#ffffff");

  while (true) {
    const highQuality = await canvasToBlob(canvas, "image/jpeg", 0.95);
    if (highQuality.size <= maxBytes) return highQuality;

    const lowQuality = await canvasToBlob(canvas, "image/jpeg", 0.35);
    if (lowQuality.size <= maxBytes) {
      let best = lowQuality;
      let low = 0.35;
      let high = 0.95;
      for (let step = 0; step < 7; step++) {
        const quality = (low + high) / 2;
        const candidate = await canvasToBlob(canvas, "image/jpeg", quality);
        if (candidate.size <= maxBytes) {
          best = candidate;
          low = quality;
        } else {
          high = quality;
        }
      }
      return best;
    }

    if (Math.max(canvas.width, canvas.height) <= 32) {
      throw new Error("This image cannot fit within the selected limit.");
    }
    const smaller = document.createElement("canvas");
    smaller.width = Math.max(1, Math.floor(canvas.width * 0.7));
    smaller.height = Math.max(1, Math.floor(canvas.height * 0.7));
    const context = smaller.getContext("2d");
    if (!context) throw new Error("Image resizing is unavailable in this browser.");
    context.imageSmoothingQuality = "high";
    context.drawImage(canvas, 0, 0, smaller.width, smaller.height);
    canvas = smaller;
  }
}

export function parsePages(value: string, total: number) {
  const pages = new Set<number>();
  for (const part of value.split(",")) {
    const match = part.trim().match(/^(\d+)(?:\s*[-–]\s*(\d+))?$/);
    if (!match) throw new Error("Enter page numbers or ranges like 1, 3–5.");

    const first = Number(match[1]);
    const last = Number(match[2] ?? first);
    if (first < 1 || last < first || last > total) {
      throw new Error(`Select pages between 1 and ${total}.`);
    }
    for (let page = first; page <= last; page++) pages.add(page - 1);
  }
  return [...pages];
}
