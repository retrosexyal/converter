export const ICO_SIZES = [16, 32, 48] as const;
export type IconSize = (typeof ICO_SIZES)[number];

export const FAVICON_HTML = `<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48" type="image/x-icon">
<link rel="icon" href="/favicon-32x32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180">`;

/** ICO directory entries point to independently encoded PNG images. */
export function packIco(images: { size: IconSize; bytes: Uint8Array }[]) {
  if (!images.length || new Set(images.map((image) => image.size)).size !== images.length ||
    images.some(({ size, bytes }) => !ICO_SIZES.includes(size) || !bytes.length)) {
    throw new Error("Choose one or more unique icon sizes: 16, 32 or 48.");
  }
  const headerSize = 6 + images.length * 16;
  const buffer = new ArrayBuffer(headerSize + images.reduce((sum, image) => sum + image.bytes.length, 0));
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  view.setUint16(2, 1, true);
  view.setUint16(4, images.length, true);
  let offset = headerSize;
  images.forEach((image, index) => {
    const entry = 6 + index * 16;
    view.setUint8(entry, image.size);
    view.setUint8(entry + 1, image.size);
    view.setUint16(entry + 4, 1, true);
    view.setUint16(entry + 6, 32, true);
    view.setUint32(entry + 8, image.bytes.length, true);
    view.setUint32(entry + 12, offset, true);
    bytes.set(image.bytes, offset);
    offset += image.bytes.length;
  });
  return buffer;
}

export function faviconCanvas(source: HTMLCanvasElement, size: number, background?: string) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is unavailable in this browser.");
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, size, size);
  }
  const scale = Math.min(size / source.width, size / source.height);
  const width = Math.max(1, Math.round(source.width * scale));
  const height = Math.max(1, Math.round(source.height * scale));
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, Math.round((size - width) / 2), Math.round((size - height) / 2), width, height);
  return canvas;
}
