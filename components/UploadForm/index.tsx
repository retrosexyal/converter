"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import ResultModal from "../ResultModal";
import { DICTIONARY } from "@/dictionary";
import { OutFormat, UploadFormProps } from "./models";
import { convertFilesInBrowser, supportsBrowserOutput } from "@/lib/clientImageConverter";
import { UPLOAD_COPY } from "@/lib/uploadCopy";
import FaviconOptions, { type FaviconSettings } from "../FaviconOptions";
import {
  ALLOWED_IN,
  ALLOWED_IN_EXT,
  ALLOWED_IN_MIME,
  MAX_FILE_SIZE_MB,
  MAX_FILES,
  ALLOWED_OUT_FORMAT,
} from "@/constants";

const QUALITY_FORMATS = new Set(["jpeg", "webp", "avif"]);
const FLATTENED_FORMATS = new Set(["jpeg", "gif", "tiff"]);

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;

  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unit = units[0];

  for (let i = 1; i < units.length && value >= 1024; i += 1) {
    value /= 1024;
    unit = units[i];
  }

  return `${value.toFixed(value >= 10 ? 0 : 1)} ${unit}`;
}

function detectInputLabel(file: File | null) {
  if (!file) return null;
  const t = (file.type || "").toLowerCase();
  if (t === "image/png") return "PNG";
  if (t === "image/jpeg") return "JPEG";
  if (t === "image/webp") return "WebP";
  if (t === "image/avif") return "AVIF";
  if (t === "image/heic" || t === "image/heif") return "HEIC";
  if (t === "image/tiff") return "TIFF";
  if (t === "image/gif") return "GIF";
  if (t === "image/x-icon" || t === "image/vnd.microsoft.icon") return "ICO";

  const name = file.name.toLowerCase();
  if (name.endsWith(".png")) return "PNG";
  if (name.endsWith(".jpg") || name.endsWith(".jpeg")) return "JPEG";
  if (name.endsWith(".webp")) return "WebP";
  if (name.endsWith(".avif")) return "AVIF";
  if (name.endsWith(".heic") || name.endsWith(".heif")) return "HEIC";
  if (name.endsWith(".tif") || name.endsWith(".tiff")) return "TIFF";
  if (name.endsWith(".gif")) return "GIF";
  if (name.endsWith(".ico")) return "ICO";

  return "Unknown";
}

export default function UploadForm({
  locale = "ru",
  defaultFormat = "webp",
  hideFormatSelect = false,
  title,
  faviconPackage = false,
}: UploadFormProps) {
  const copy = UPLOAD_COPY[locale];
  const {
    uploadForm: {
      blockTitle,
      subtitle,
      privacyBadge,
      dragTitle,
      dragHint,
      removeFile,
      outputFormatLabel,
      errors,
      info,
      buttons,
    },
  } = DICTIONARY[locale];

  const inputRef = useRef<HTMLInputElement | null>(null);

  const [files, setFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const [format, setFormat] = useState<string>(defaultFormat);
  const [quality, setQuality] = useState(85);
  const [backgroundColor, setBackgroundColor] = useState("#ffffff");
  const [favicon, setFavicon] = useState<FaviconSettings>({ sizes: [16, 32, 48], transparent: true, background: "#ffffff", package: faviconPackage });
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [downloadName, setDownloadName] = useState<string>("");

  const [showModal, setShowModal] = useState(false);
  const [supportedOutputs, setSupportedOutputs] = useState<Set<string> | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all(ALLOWED_OUT_FORMAT.map(async (output) => ({ output, supported: await supportsBrowserOutput(output) })))
      .then((results) => {
        if (active) setSupportedOutputs(new Set(results.filter((result) => result.supported).map((result) => result.output)));
      });
    return () => { active = false; };
  }, []);

  const accept = useMemo(() => ALLOWED_IN.join(","), []);

  useEffect(() => setFormat(defaultFormat), [defaultFormat]);

  const firstFile = files[0] ?? null;
  const totalSize = files.reduce((sum, file) => sum + file.size, 0);
  const showQuality = QUALITY_FORMATS.has(format);
  const showBackground = FLATTENED_FORMATS.has(format);
  const formats: Record<string, string> = {};
  files.forEach((newFile) => {
    const label = detectInputLabel(newFile);

    if (label) {
      formats[label] = label;
    }
  });

  function pickFile() {
    inputRef.current?.click();
  }

  function setFilesSafe(list: File[]) {
    setError(null);
    setResultBlob(null);

    if (list.length > MAX_FILES) {
      setError(copy.tooMany(MAX_FILES));
      return;
    }

    const ok: File[] = [];

    for (const f of list) {
      const typeOk = ALLOWED_IN_MIME.has((f.type || "").toLowerCase());
      const ext = f.name.split(".").pop()?.toLowerCase() || "";
      const extOk = ALLOWED_IN_EXT.has(ext);

      if (!typeOk && !extOk) continue;
      if (f.size > MAX_FILE_SIZE_MB * 1024 * 1024) continue;

      ok.push(f);
    }

    if (!ok.length) {
      setError(errors.unsupported);
      return;
    }

    setFiles(ok);
  }

  async function onConvert() {
    setError(null);
    if (supportedOutputs && !supportedOutputs.has(format)) {
      setError(copy.unsupportedOutput);
      return;
    }
    if (!files.length) {
      setError(errors.noFile);
      return;
    }

    setLoading(true);

    try {
      const result = await convertFilesInBrowser(files, format, {
        quality: quality / 100,
        backgroundColor,
        icoSizes: favicon.sizes,
        icoBackground: favicon.transparent ? undefined : favicon.background,
        faviconPackage: favicon.package,
      });

      setDownloadName(result.name);
      setResultBlob(result.blob);
      setShowModal(true);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : errors.unknown);
    } finally {
      setLoading(false);
    }
  }

  function download() {
    if (!resultBlob) return;

    const url = URL.createObjectURL(resultBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = downloadName;
    a.click();
    URL.revokeObjectURL(url);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    setFilesSafe(Array.from(e.dataTransfer.files || []));
  }

  return (
    <div className="border rounded p-5 flex flex-col gap-4">
      <h2 className="text-lg font-semibold">{title ?? blockTitle}</h2>
      <p className="text-sm text-neutral-600">{subtitle}</p>

      <div className="rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-950">
        <div className="font-medium">{privacyBadge.title}</div>
        <div className="text-xs">{privacyBadge.text}</div>
      </div>

      <div
        className={`rounded border-2 border-dashed p-6 cursor-pointer select-none ${
          isDragging ? "bg-neutral-50 border-neutral-400" : "border-neutral-200"
        }`}
        onClick={pickFile}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            pickFile();
          }
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple
          className="hidden"
          onChange={(e) => setFilesSafe(Array.from(e.target.files || []))}
        />

        {!files.length ? (
          <div className="text-center">
            <div className="text-sm font-medium">{dragTitle}</div>
            <div className="text-xs text-neutral-600">{dragHint}</div>
          </div>
        ) : (
          <div className="text-sm">
            <div className="font-medium">{copy.selected}: {files.length}</div>
            {firstFile && (
              <div className="text-xs text-neutral-600">
                {info.inputFormat}:{" "}
                {Object.keys(formats).map((label, ind) => (
                  <span className="font-medium" key={label}>
                    {ind === 0 ? "" : ", "}
                    {label}
                  </span>
                ))}
              </div>
            )}
            <div className="mt-1 text-xs text-neutral-600">
              {info.size}: {formatBytes(totalSize)}
              {files.length > 1 ? ` ${copy.total}` : ""}
            </div>
            {files.length > 1 && (
              <div className="mt-1 text-xs text-neutral-600">
                {copy.zip}
              </div>
            )}
            <button
              type="button"
              className="text-xs underline mt-2"
              onClick={(e) => {
                e.stopPropagation();
                setFiles([]);
              }}
            >
              {removeFile}
            </button>
          </div>
        )}
      </div>

      {!hideFormatSelect && (
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium">{outputFormatLabel}</label>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as OutFormat)}
            className="border rounded px-3 py-2 text-sm"
          >
            {[
              { val: "webp", label: "WebP" },
              { val: "jpeg", label: "JPEG" },
              { val: "png", label: "PNG" },
              { val: "avif", label: "AVIF" },
              { val: "tiff", label: "TIFF" },
              { val: "gif", label: "GIF (static)" },
              { val: "ico", label: "Favicon (ICO)" },
              { val: "pdf", label: "PDF" },
            ].map(({ val, label }) => (
              <option key={val} value={val} disabled={supportedOutputs !== null && !supportedOutputs.has(val)}>
                {label}
              </option>
            ))}
          </select>
        </div>
      )}

      {hideFormatSelect && (
        <div className="text-sm text-neutral-700">
          {outputFormatLabel}{" "}
          <span className="font-semibold">{format.toUpperCase()}</span>
        </div>
      )}

      {format === "ico" && <FaviconOptions file={firstFile} locale={locale} settings={favicon} onChange={setFavicon} />}

      {(showQuality || showBackground) && (
        <div className="grid gap-4 rounded border border-neutral-200 p-3 md:grid-cols-2">
          {showQuality && (
            <label className="flex flex-col gap-2 text-sm">
              <span className="font-medium">{copy.quality}: {quality}%</span>
              <input
                type="range"
                min="10"
                max="100"
                step="5"
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
              />
            </label>
          )}

          {showBackground && (
            <label className="flex flex-col gap-2 text-sm">
              <span className="font-medium">
                {copy.background}
              </span>
              <input
                type="color"
                value={backgroundColor}
                onChange={(e) => setBackgroundColor(e.target.value)}
                className="h-10 w-16 cursor-pointer rounded border bg-white p-1"
              />
            </label>
          )}
        </div>
      )}

      <div className="text-xs text-neutral-500">
        {copy.limits(MAX_FILES, MAX_FILE_SIZE_MB)}
      </div>

      <p className="text-xs text-neutral-600">{copy.decoding}</p>
      {supportedOutputs && !supportedOutputs.has(format) && (
        <p role="status" className="rounded border p-3 text-sm">{copy.unsupportedOutput}</p>
      )}

      {loading && (
        <div className="w-full h-2 bg-neutral-200 rounded overflow-hidden">
          <div className="h-full w-1/3 bg-black animate-pulse" />
        </div>
      )}

      {error && (
        <div className="text-sm text-red-600 border border-red-200 bg-red-50 rounded p-3">
          {error}
        </div>
      )}

      <button
        disabled={loading || supportedOutputs === null || !supportedOutputs.has(format)}
        onClick={onConvert}
        className="rounded bg-black text-white px-4 py-2 text-sm disabled:opacity-60"
      >
        {loading ? buttons.converting : buttons.convert}
      </button>

      <ResultModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onDownload={download}
        locale={locale}
        resultName={downloadName}
        resultSize={resultBlob?.size}
      />
    </div>
  );
}
