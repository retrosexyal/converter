"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/dictionary";
import { faviconCanvas, FAVICON_HTML, ICO_SIZES, type IconSize } from "@/lib/favicon";

export type FaviconSettings = { sizes: IconSize[]; transparent: boolean; background: string; package: boolean };

const COPY = {
  en: { title: "Favicon settings", sizes: "Sizes inside the ICO file", transparent: "Keep transparent background", background: "Icon background", package: "Download website package (ZIP)", contents: "Includes ICO (16, 32, 48 px), PNG icons, Apple Touch icon (180 px), HTML tags and installation instructions. Package always includes all three ICO sizes.", preview: "Preview of the first image on light and dark backgrounds", error: "Preview unavailable. Try a PNG, JPG or WebP image.", install: "Install on your website", instructions: "For a single ICO, rename the download to favicon.ico and place it at your site's public root. For the ZIP, extract the icons there and paste these tags into the page head. For a site hosted in a subdirectory, adjust the paths. A cached icon may need a browser refresh.", sizeHint: "Small icons work best with a simple logo. Non-square images are fitted without cropping. Transparency is preserved, not created: a white background in a JPG stays white." },
  ru: { title: "Настройки favicon", sizes: "Размеры внутри ICO", transparent: "Сохранить прозрачный фон", background: "Фон иконки", package: "Скачать комплект для сайта (ZIP)", contents: "ICO (16, 32, 48 px), PNG, Apple Touch icon (180 px), HTML-теги и инструкция. Комплект всегда содержит все три размера ICO.", preview: "Первое изображение на светлом и тёмном фоне", error: "Предпросмотр недоступен. Попробуйте PNG, JPG или WebP.", install: "Установка на сайт", instructions: "Одиночный ICO переименуйте в favicon.ico и поместите в публичный корень сайта. Из ZIP извлеките туда иконки и вставьте эти теги в head страницы. Для сайта в подпапке измените пути. Если видна старая иконка, обновите кеш браузера.", sizeHint: "Для маленькой иконки лучше простой логотип. Пропорции сохраняются без обрезки. Прозрачность сохраняется, но не создаётся: белый фон JPG останется белым." },
  es: { title: "Opciones de favicon", sizes: "Tamaños dentro del ICO", transparent: "Mantener fondo transparente", background: "Fondo del icono", package: "Descargar paquete web (ZIP)", contents: "ICO (16, 32, 48 px), PNG, Apple Touch icon (180 px), etiquetas HTML e instrucciones. El paquete incluye los tres tamaños ICO.", preview: "Primera imagen sobre fondos claro y oscuro", error: "Vista previa no disponible. Prueba PNG, JPG o WebP.", install: "Instalar en tu sitio", instructions: "Renombra el ICO a favicon.ico y colócalo en la raíz pública. Para el ZIP, extrae los iconos allí y pega estas etiquetas en el head. Ajusta las rutas si el sitio está en una subcarpeta. Actualiza la caché si aparece el icono anterior.", sizeHint: "Usa un logotipo simple. Las proporciones se mantienen sin recortar. Se conserva la transparencia existente; no se elimina el fondo blanco de un JPG." },
  de: { title: "Favicon-Einstellungen", sizes: "Größen in der ICO-Datei", transparent: "Transparenten Hintergrund erhalten", background: "Symbolhintergrund", package: "Website-Paket herunterladen (ZIP)", contents: "ICO (16, 32, 48 px), PNG, Apple Touch Icon (180 px), HTML und Anleitung. Das Paket enthält immer alle drei ICO-Größen.", preview: "Erstes Bild auf hellem und dunklem Hintergrund", error: "Vorschau nicht verfügbar. Versuche PNG, JPG oder WebP.", install: "Auf der Website installieren", instructions: "Benenne die ICO-Datei in favicon.ico um und lege sie im öffentlichen Stammverzeichnis ab. Entpacke das ZIP dort und füge diese Tags im head ein. Passe die Pfade für Unterverzeichnisse an. Leere bei Bedarf den Browser-Cache.", sizeHint: "Verwende ein einfaches Logo. Das Seitenverhältnis bleibt ohne Zuschnitt erhalten. Vorhandene Transparenz bleibt erhalten; ein weißer JPG-Hintergrund wird nicht entfernt." },
};

export default function FaviconOptions({ file, locale, settings, onChange }: {
  file: File | null; locale: Locale; settings: FaviconSettings; onChange: (settings: FaviconSettings) => void;
}) {
  const copy = COPY[locale];
  const preview = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    const container = preview.current;
    if (!container) return;
    container.replaceChildren();
    if (!file) return;
    let active = true;
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.src = url;
    image.decode().then(() => {
      if (!active) return;
      setError(false);
      const source = document.createElement("canvas");
      source.width = image.naturalWidth;
      source.height = image.naturalHeight;
      const ctx = source.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");
      ctx.drawImage(image, 0, 0);
      for (const size of ICO_SIZES) {
        const group = document.createElement("div");
        const label = document.createElement("p");
        label.textContent = `${size} × ${size}`;
        label.className = "mb-2 text-xs";
        group.append(label);
        const row = document.createElement("div");
        row.className = "flex gap-2";
        for (const background of ["#ffffff", "#171717"]) {
          const frame = document.createElement("div");
          frame.className = "flex h-16 w-16 items-center justify-center rounded border border-neutral-300";
          frame.style.backgroundColor = background;
          frame.append(faviconCanvas(source, size, settings.transparent ? undefined : settings.background));
          row.append(frame);
        }
        group.append(row);
        container.append(group);
      }
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; URL.revokeObjectURL(url); };
  }, [file, settings.transparent, settings.background]);

  return (
    <fieldset className="flex min-w-0 flex-col gap-4 rounded border border-neutral-200 p-4">
      <legend className="px-1 font-semibold">{copy.title}</legend>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={settings.package} onChange={(e) => onChange({ ...settings, package: e.target.checked })} />
        {copy.package}
      </label>
      {settings.package ? <p className="text-sm text-neutral-600">{copy.contents}</p> : (
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <span>{copy.sizes}</span>
          {ICO_SIZES.map((size) => (
            <label key={size} className="flex items-center gap-2">
              <input type="checkbox" checked={settings.sizes.includes(size)}
                disabled={settings.sizes.length === 1 && settings.sizes.includes(size)}
                onChange={(e) => onChange({ ...settings, sizes: e.target.checked ? [...settings.sizes, size].sort((a, b) => a - b) : settings.sizes.filter((value) => value !== size) })} />
              {size} × {size}
            </label>
          ))}
        </div>
      )}
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={settings.transparent} onChange={(e) => onChange({ ...settings, transparent: e.target.checked })} />
        {copy.transparent}
      </label>
      {!settings.transparent && <label className="flex items-center gap-3 text-sm">{copy.background}
        <input type="color" value={settings.background} onChange={(e) => onChange({ ...settings, background: e.target.value })} />
      </label>}
      <p className="text-sm text-neutral-600">{copy.sizeHint}</p>
      {file && <p className="text-sm font-medium">{copy.preview}</p>}
      <div ref={preview} className="flex flex-wrap gap-4" role="img" aria-label={copy.preview} />
      {file && error && <p role="status" className="text-sm text-red-700">{copy.error}</p>}
      <details className="text-sm">
        <summary className="cursor-pointer font-medium">{copy.install}</summary>
        <p className="my-3">{copy.instructions}</p>
        <pre className="overflow-x-auto rounded bg-neutral-100 p-3 text-xs"><code>{settings.package ? FAVICON_HTML : '<link rel="icon" href="/favicon.ico" type="image/x-icon">'}</code></pre>
      </details>
    </fieldset>
  );
}
