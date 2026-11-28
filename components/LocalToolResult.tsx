"use client";

import { useEffect, useRef } from "react";

export type Output = { blob: Blob; name: string };

export const imageAccept = "image/jpeg,image/png,image/webp,image/avif";

export const fieldClass = "tool-field rounded border border-neutral-400 p-2";
export const buttonClass = "rounded bg-neutral-900 px-4 py-2 text-white disabled:opacity-60";

export function ResultDownload({ output, portuguese = false }: {
  output: Output;
  portuguese?: boolean;
}) {
  const link = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const anchor = link.current;
    if (!anchor) return;
    const nextUrl = URL.createObjectURL(output.blob);
    anchor.href = nextUrl;
    return () => URL.revokeObjectURL(nextUrl);
  }, [output]);

  const size = new Intl.NumberFormat(portuguese ? "pt-BR" : "en", { maximumFractionDigits: 2 })
    .format(output.blob.size / 1000);
  return (
    <p className="mt-4" role="status">
      <a className="underline" ref={link} download={output.name}>
        {portuguese ? "Baixar arquivo" : "Download file"}
      </a>
      {" · "}{size} KB
    </p>
  );
}

