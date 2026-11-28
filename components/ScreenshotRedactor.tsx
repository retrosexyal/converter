"use client";

import { useRef, useState, type FormEvent, type PointerEvent } from "react";
import { loadImageCanvas } from "@/lib/browserFileTools";
import { canvasToBlob } from "@/lib/clientImageConverter";
import { buttonClass, fieldClass, imageAccept, ResultDownload, type Output } from "./LocalToolResult";

type Point = { x: number; y: number };
type Rectangle = Point & { width: number; height: number };

function getPoint(event: PointerEvent<HTMLElement>): Point {
  const bounds = event.currentTarget.getBoundingClientRect();
  return {
    x: Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)),
    y: Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height)),
  };
}

function rectangle(start: Point, end: Point): Rectangle {
  return {
    x: Math.min(start.x, end.x), y: Math.min(start.y, end.y),
    width: Math.abs(start.x - end.x), height: Math.abs(start.y - end.y),
  };
}

export default function ScreenshotRedactor() {
  const image = useRef<HTMLCanvasElement>(null);
  const start = useRef<Point | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [draft, setDraft] = useState<Rectangle>();
  const [boxes, setBoxes] = useState<Rectangle[]>([]);
  const [output, setOutput] = useState<Output>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function open(file?: File) {
    setBoxes([]);
    setDraft(undefined);
    start.current = null;
    setLoaded(false);
    setOutput(undefined);
    setError("");
    if (!file) return;
    setBusy(true);
    try {
      const source = await loadImageCanvas(file);
      const target = image.current;
      if (!target) return;
      target.width = source.width;
      target.height = source.height;
      const context = target.getContext("2d");
      if (!context) throw new Error("Canvas unavailable");
      context.drawImage(source, 0, 0);
      setLoaded(true);
    } catch {
      setError("Could not open this image. Try a supported image under 25 MB and 24 megapixels.");
    } finally {
      setBusy(false);
    }
  }

  function addBox(box: Rectangle) {
    if (box.width <= 0 || box.height <= 0) return;
    setBoxes((current) => [...current, box]);
    setOutput(undefined);
    setError("");
  }

  function addByCoordinates(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const x = Number(form.get("left")) / 100;
    const y = Number(form.get("top")) / 100;
    addBox({
      x, y,
      width: Math.min(Number(form.get("width")) / 100, 1 - x),
      height: Math.min(Number(form.get("height")) / 100, 1 - y),
    });
  }

  async function save() {
    const source = image.current;
    if (!source || !boxes.length || busy) return;
    setBusy(true);
    setError("");
    setOutput(undefined);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = source.width;
      canvas.height = source.height;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas unavailable");
      context.drawImage(source, 0, 0);
      context.fillStyle = "#000";
      for (const box of boxes) {
        const x = Math.floor(box.x * canvas.width);
        const y = Math.floor(box.y * canvas.height);
        const right = Math.ceil((box.x + box.width) * canvas.width);
        const bottom = Math.ceil((box.y + box.height) * canvas.height);
        context.fillRect(x, y, right - x, bottom - y);
      }
      setOutput({ blob: await canvasToBlob(canvas, "image/png"), name: "redacted-screenshot.png" });
    } catch {
      setError("Could not export the redacted PNG.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="my-6 grid gap-4 rounded-xl border border-neutral-200 p-5">
      <label className="grid gap-2">
        Choose a screenshot
        <input type="file" accept={imageAccept} disabled={busy} onChange={(event) => void open(event.target.files?.[0])} />
      </label>
      {loaded && <p>Drag over the details to cover them. Check every edge before exporting.</p>}
      <div hidden={!loaded}>
        <div className="relative inline-block max-w-full touch-none select-none align-top"
          onPointerDown={(event) => {
            if (busy || !event.isPrimary || event.button !== 0) return;
            start.current = getPoint(event);
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            if (start.current && event.isPrimary) setDraft(rectangle(start.current, getPoint(event)));
          }}
          onPointerUp={(event) => {
            if (!start.current || !event.isPrimary) return;
            addBox(rectangle(start.current, getPoint(event)));
            start.current = null;
            setDraft(undefined);
          }}
          onLostPointerCapture={() => {
            start.current = null;
            setDraft(undefined);
          }}
        >
          <canvas ref={image} aria-label="Screenshot preview" className="block h-auto max-w-full" />
          {[...boxes, ...(draft ? [draft] : [])].map((box, index) => (
            <span key={index} aria-hidden="true" className="pointer-events-none absolute bg-black" style={{
              left: `${box.x * 100}%`, top: `${box.y * 100}%`,
              width: `${box.width * 100}%`, height: `${box.height * 100}%`,
            }} />
          ))}
        </div>
      </div>
      {loaded && (
        <>
          <details>
            <summary className="cursor-pointer">Enter rectangle coordinates</summary>
            <form onSubmit={addByCoordinates} className="mt-3">
              <fieldset disabled={busy} className="flex flex-wrap items-end gap-2">
                {(["left", "top", "width", "height"] as const).map((field) => (
                  <label key={field} className="grid gap-1 capitalize">
                    {field} %
                    <input className={`${fieldClass} w-24`} name={field} type="number" min={field === "left" || field === "top" ? 0 : 0.1} max={field === "left" || field === "top" ? 99.9 : 100} step="0.1" defaultValue={field === "left" || field === "top" ? 0 : 20} required />
                  </label>
                ))}
                <button className={buttonClass} type="submit">Add rectangle</button>
              </fieldset>
            </form>
          </details>
          <div className="flex flex-wrap items-center gap-3">
            <button className={fieldClass} type="button" disabled={busy || !boxes.length} onClick={() => {
              setBoxes((current) => current.slice(0, -1));
              setOutput(undefined);
            }}>Undo last rectangle</button>
            <button className={buttonClass} type="button" disabled={busy || !boxes.length} onClick={save}>Create redacted PNG</button>
          </div>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      {output && <ResultDownload output={output} />}
    </div>
  );
}
