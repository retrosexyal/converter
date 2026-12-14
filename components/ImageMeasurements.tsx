"use client";

import { useRef, useState } from "react";
import type { Locale } from "@/dictionary";
import { resizeCopy } from "@/lib/resizePresets";
import FilePicker from "./FilePicker";
import { fieldClass, imageAccept } from "./LocalToolResult";

const labels = {
  en: {
    check: "Check image dimensions", calculator: "Aspect ratio calculator",
    width: "Original width", height: "Original height", target: "New width",
    result: "New dimensions", use: "Use these dimensions", error: "Could not read the image.",
    invalid: "Enter whole numbers between 1 and 100,000.",
  },
  ru: {
    check: "Узнать размер фото в пикселях", calculator: "Калькулятор пропорций",
    width: "Исходная ширина", height: "Исходная высота", target: "Новая ширина",
    result: "Новый размер", use: "Подставить размеры в калькулятор", error: "Не удалось прочитать изображение.",
    invalid: "Введите целые числа от 1 до 100 000.",
  },
  es: {
    check: "Consultar las dimensiones de una imagen", calculator: "Calculadora de proporciones",
    width: "Ancho original", height: "Alto original", target: "Nuevo ancho",
    result: "Nuevas dimensiones", use: "Usar estas dimensiones", error: "No se pudo leer la imagen.",
    invalid: "Introduce números enteros entre 1 y 100 000.",
  },
  de: {
    check: "Bildmaße prüfen", calculator: "Seitenverhältnis berechnen",
    width: "Originalbreite", height: "Originalhöhe", target: "Neue Breite",
    result: "Neue Maße", use: "Bildmaße übernehmen", error: "Das Bild konnte nicht gelesen werden.",
    invalid: "Ganze Zahlen zwischen 1 und 100.000 eingeben.",
  },
};

function ratio(width: number, height: number) {
  let a = width;
  let b = height;
  while (b) [a, b] = [b, a % b];
  return `${width / a}:${height / a}`;
}

export default function ImageMeasurements({ locale, width = 1920, height = 1080 }: {
  locale: Locale;
  width?: number;
  height?: number;
}) {
  const copy = labels[locale];
  const request = useRef(0);
  const calculator = useRef<HTMLDetailsElement>(null);
  const [photo, setPhoto] = useState<{ width: number; height: number }>();
  const [failed, setFailed] = useState(false);
  const [values, setValues] = useState({
    width: String(width), height: String(height), target: String(Math.max(1, Math.round(width / 2))),
  });

  async function inspect(file?: File) {
    const id = ++request.current;
    setPhoto(undefined);
    setFailed(false);
    if (!file) return;
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      if (!image.naturalWidth || !image.naturalHeight) throw new Error();
      if (request.current === id) setPhoto({ width: image.naturalWidth, height: image.naturalHeight });
    } catch {
      if (request.current === id) setFailed(true);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  const originalWidth = Number(values.width);
  const originalHeight = Number(values.height);
  const target = Number(values.target);
  const valid = [originalWidth, originalHeight, target].every(
    (value) => Number.isInteger(value) && value >= 1 && value <= 100000,
  );
  const scaledHeight = Math.max(1, Math.round(originalHeight * target / originalWidth));

  return (
    <div className="not-prose my-5 grid gap-3">
      <details className="rounded-xl border border-neutral-400 p-4">
        <summary className="cursor-pointer font-semibold">{copy.check}</summary>
        <div className="mt-4 grid gap-3">
          <FilePicker label={resizeCopy[locale].file} accept={imageAccept}
            onChange={(event) => void inspect(event.target.files?.[0])} />
          {failed && <span role="alert">{copy.error}</span>}
          {photo && (
            <div className="flex flex-wrap items-center gap-3">
              <output>{photo.width} × {photo.height} px · {ratio(photo.width, photo.height)}</output>
              <button type="button" className="underline" onClick={() => {
                setValues({ ...values, width: String(photo.width), height: String(photo.height) });
                if (calculator.current) calculator.current.open = true;
              }}>{copy.use}</button>
            </div>
          )}
        </div>
      </details>
      <details ref={calculator} className="rounded-xl border border-neutral-400 p-4">
        <summary className="cursor-pointer font-semibold">{copy.calculator}</summary>
        <div className="my-4 grid gap-3 sm:grid-cols-3">
          {(["width", "height", "target"] as const).map((field) => (
            <label key={field} className="grid min-w-0 gap-1">
              {copy[field]} (px)
              <input type="number" min="1" max="100000" step="1" className={`${fieldClass} min-w-0`}
                value={values[field]} onChange={(event) => setValues({ ...values, [field]: event.target.value })} />
            </label>
          ))}
        </div>
        <output>{valid ? `${copy.result} · ${target} × ${scaledHeight} px · ${ratio(originalWidth, originalHeight)}` : copy.invalid}</output>
      </details>
    </div>
  );
}
