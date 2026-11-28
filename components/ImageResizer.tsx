"use client";

import { useState, type FormEvent } from "react";
import type { Locale } from "@/dictionary";
import { resizeCopy } from "@/lib/resizePresets";

export default function ImageResizer({ width, height, locale }: {
  width: number;
  height: number;
  locale: Locale;
}) {
  const copy = resizeCopy[locale];
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function resize(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const values = new FormData(event.currentTarget);
    const file = values.get("image");
    if (!(file instanceof File) || file.size === 0) return;

    setBusy(true);
    setError(false);
    const source = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = source;
      await image.decode();
      const fit = values.get("mode") === "fit";
      const scale = (fit ? Math.min : Math.max)(width / image.naturalWidth, height / image.naturalHeight);
      const scaledWidth = image.naturalWidth * scale;
      const scaledHeight = image.naturalHeight * scale;

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas unavailable");
      context.imageSmoothingQuality = "high";
      context.drawImage(image, (width - scaledWidth) / 2, (height - scaledHeight) / 2, scaledWidth, scaledHeight);

      const output = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!output) throw new Error("PNG export failed");
      const download = URL.createObjectURL(output);
      const link = document.createElement("a");
      link.href = download;
      link.download = `formatkit-${width}x${height}.png`;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(download), 30_000);
    } catch {
      setError(true);
    } finally {
      URL.revokeObjectURL(source);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={resize} aria-busy={busy} className="my-6 flex max-w-xl flex-col gap-4 rounded-xl border border-neutral-200 p-5">
      <fieldset disabled={busy} className="flex flex-col gap-4">
        <label className="flex flex-col gap-2">
          {copy.file}
          <input name="image" type="file" accept="image/jpeg,image/png,image/webp,image/avif" required />
        </label>
        <label className="flex flex-col gap-2">
          {copy.mode}
          <select name="mode" className="rounded border border-neutral-300 p-2">
            <option value="fit">{copy.fit}</option>
            <option value="fill">{copy.fill}</option>
          </select>
        </label>
        <button type="submit" className="self-start rounded bg-neutral-900 px-4 py-2 text-white disabled:opacity-60">
          {busy ? copy.busy : copy.download}
        </button>
      </fieldset>
      {error && <p role="alert">{copy.error}</p>}
    </form>
  );
}
