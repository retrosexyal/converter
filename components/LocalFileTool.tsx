"use client";

import { useEffect, useState, type FormEvent } from "react";
import { compressToLimit, loadImageCanvas, parsePages } from "@/lib/browserFileTools";
import { blobFromBytes, canvasToBlob, convertFilesInBrowser } from "@/lib/clientImageConverter";
import { ICO_SIZES, type IconSize } from "@/lib/favicon";
import { MAX_FILE_SIZE_MB, MAX_FILES } from "@/constants";
import type { LocalTool } from "@/lib/localTools";
import ScreenshotRedactor from "./ScreenshotRedactor";

type Tool = Exclude<LocalTool, "redact-screenshot"> | "favicon-pt";
import { buttonClass, fieldClass, imageAccept, ResultDownload, type Output } from "./LocalToolResult";

async function assemblePdf(files: File[], selection?: string): Promise<Output> {
  if (files.length > MAX_FILES || files.some((file) => file.size > MAX_FILE_SIZE_MB * 1024 * 1024)) {
    throw new Error(`Choose up to ${MAX_FILES} PDFs of up to ${MAX_FILE_SIZE_MB} MB each.`);
  }
  const { PDFDocument } = await import("pdf-lib");
  const output = await PDFDocument.create();
  for (const file of files) {
    const input = await PDFDocument.load(await file.arrayBuffer()).catch(() => {
      throw new Error(`Could not open "${file.name}". Check that it is a readable, unlocked PDF.`);
    });
    const indices = selection === undefined ? input.getPageIndices() : parsePages(selection, input.getPageCount());
    for (const page of await output.copyPages(input, indices)) output.addPage(page);
  }
  if (!output.getPageCount()) throw new Error("Select a PDF with at least one page.");
  return {
    blob: blobFromBytes(await output.save(), "application/pdf"),
    name: selection === undefined ? "merged.pdf" : "selected-pages.pdf",
  };
}

function FileToolForm({ tool }: { tool: Tool }) {
  const pt = tool === "favicon-pt";
  const merge = tool === "merge-pdf";
  const extract = tool === "extract-pdf-pages";
  const compress = tool === "compress-image-to-kb";
  const [files, setFiles] = useState<File[]>([]);
  const [sizes, setSizes] = useState<IconSize[]>([...ICO_SIZES]);
  const [transparent, setTransparent] = useState(true);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [output, setOutput] = useState<Output>();

  const previewFile = pt ? files[0] : undefined;
  useEffect(() => {
    if (!previewFile) return;
    const url = URL.createObjectURL(previewFile);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [previewFile]);

  function move(index: number, offset: number) {
    setFiles((current) => {
      const next = [...current];
      [next[index], next[index + offset]] = [next[index + offset], next[index]];
      return next;
    });
    setOutput(undefined);
  }

  async function process(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !files.length) return;
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    setOutput(undefined);
    try {
      if (merge || extract) {
        if (merge && files.length < 2) throw new Error("Choose at least two PDFs.");
        setOutput(await assemblePdf(files, extract ? String(data.get("pages")) : undefined));
      } else if (pt) {
        setOutput(await convertFilesInBrowser(files, "ico", {
          icoSizes: sizes,
          icoBackground: transparent ? undefined : "#ffffff",
        }));
      } else if (compress) {
        const blob = await compressToLimit(files[0], Number(data.get("kb")) * 1000);
        setOutput({ blob, name: "compressed.jpg" });
      } else {
        const blob = await canvasToBlob(await loadImageCanvas(files[0]), "image/png");
        setOutput({ blob, name: "photo-without-original-metadata.png" });
      }
    } catch (cause) {
      setError(pt
        ? `Não foi possível criar o favicon. Tente uma imagem JPG, PNG, WebP ou AVIF de até ${MAX_FILE_SIZE_MB} MB.`
        : cause instanceof Error && (merge || extract || /^[A-Z]/.test(cause.message))
          ? cause.message
          : "Could not process the file. Try a readable image or another browser.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <form onSubmit={process} onChange={() => setOutput(undefined)} className="my-6 max-w-2xl rounded-xl border border-neutral-200 p-5">
        <fieldset disabled={busy} className="flex flex-col gap-4">
          <label className="grid gap-2">
            {pt ? "Escolher imagem" : merge ? "Choose PDF files" : extract ? "Choose a PDF" : "Choose an image"}
            <input type="file" accept={merge || extract ? ".pdf,application/pdf" : imageAccept} multiple={merge} required
              onChange={(event) => {
                setPreview("");
                setFiles(Array.from(event.target.files ?? []));
                setError("");
              }}
            />
          </label>
          {merge && files.length > 0 && (
            <ol className="grid gap-2" aria-label="PDF order">
              {files.map((file, index) => (
                <li key={index} className="flex flex-wrap items-center gap-2">
                  <span className="break-all">{index + 1}. {file.name}</span>
                  <button type="button" className={fieldClass} disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Move ${file.name} up`}>↑</button>
                  <button type="button" className={fieldClass} disabled={index === files.length - 1} onClick={() => move(index, 1)} aria-label={`Move ${file.name} down`}>↓</button>
                </li>
              ))}
            </ol>
          )}
          {extract && <label className="grid gap-2">Pages to keep<input className={fieldClass} name="pages" placeholder="1, 3–5" required /></label>}
          {compress && <label className="grid gap-2">Maximum size in KB<input className={fieldClass} name="kb" type="number" min="1" max="25000" defaultValue="200" required /></label>}
          {pt && (
            <>
              <fieldset className="flex flex-wrap gap-4">
                <legend className="mb-2">Tamanhos no arquivo ICO</legend>
                {ICO_SIZES.map((size) => (
                  <label key={size} className="flex items-center gap-2">
                    <input type="checkbox" checked={sizes.includes(size)} onChange={(event) => setSizes(event.target.checked ? [...sizes, size].sort((a, b) => a - b) : sizes.filter((item) => item !== size))} />
                    {size} × {size}
                  </label>
                ))}
              </fieldset>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={transparent} onChange={(event) => setTransparent(event.target.checked)} />
                Manter transparência
              </label>
              {preview && (
                <div aria-label="Prévia da imagem em fundos claro e escuro" className="flex gap-2">
                  {["bg-neutral-100", "bg-neutral-900"].map((background) => (
                    <div key={background} className={`${background} grid h-20 w-20 place-items-center rounded`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={preview} alt="" className={`h-12 w-12 object-contain ${transparent ? "" : "bg-white"}`} />
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
          <button className={`${buttonClass} self-start`} type="submit" disabled={pt && sizes.length === 0}>
            {busy ? (pt ? "Processando…" : "Processing…") : pt ? "Criar favicon ICO" : merge ? "Merge PDFs" : extract ? "Extract pages" : compress ? "Compress image" : "Remove metadata"}
          </button>
        </fieldset>
        {error && <p className="mt-3" role="alert">{error}</p>}
        {output && <ResultDownload output={output} portuguese={pt} />}
      </form>
    </>
  );
}

export default function LocalFileTool({ tool }: { tool: LocalTool | "favicon-pt" }) {
  return tool === "redact-screenshot" ? <ScreenshotRedactor /> : <FileToolForm tool={tool} />;
}
