import type { Locale } from "@/dictionary";

const presets = [
  [16, 16, "Favicon"], [32, 32, "Favicon"], [48, 48, "Favicon"],
  [180, 180, "Apple Touch Icon"], [192, 192, "PWA"], [512, 512, "PWA"],
  [256, 256, "Avatar"], [400, 400, "Avatar"], [800, 800, "Avatar"],
  [1080, 1080, "Instagram"], [1080, 1350, "Instagram"], [1080, 1920, "Stories"],
  [1000, 1500, "Pinterest"], [1280, 720, "YouTube"], [2560, 1440, "YouTube"],
  [1200, 630, "Open Graph"], [1200, 675, "16:9"], [1500, 500, "3:1"],
  [1920, 1080, "Full HD"], [2560, 1600, "16:10"], [3840, 2160, "4K"],
  [1366, 768, "HD"], [1600, 900, "HD+"], [3440, 1440, "UltraWide"],
  [1440, 2560, "QHD"], [2160, 3840, "4K"],
  [640, 480, "4:3"], [800, 600, "4:3"], [1200, 800, "3:2"],
  [600, 900, "2:3"],
] as const;

export const RESIZE_PRESETS = presets.map(([width, height, use]) => ({
  width, height, use, slug: `resize-image-to-${width}x${height}`,
}));

export const resizeCopy = {
  en: {
    catalog: "Resize images by pixel dimensions", title: "Resize image to",
    description: "Choose a photo and download a PNG at the exact dimensions. Your file stays in your browser.",
    file: "Choose a JPG, PNG, WebP or AVIF image", mode: "Fit inside or fill the frame",
    fit: "Fit with transparent padding", fill: "Fill and crop the edges",
    download: "Download PNG", error: "Could not resize this image. Try another file.",
    busy: "Resizing…", tips: "Choosing a resize mode",
    help: "Both modes preserve the original proportions. Fit keeps the whole image and can leave transparent space. Fill covers the whole frame and can cut off the edges. Enlarging a small photo cannot recover lost detail.",
    avatar: "Avatar", stories: "Stories",
  },
  ru: {
    catalog: "Изменить размер изображения в пикселях", title: "Изменить размер изображения до",
    description: "Выберите изображение и скачайте PNG точного размера. Файл обрабатывается в вашем браузере.",
    file: "Выберите изображение JPG, PNG, WebP или AVIF", mode: "Способ подгонки",
    fit: "Вписать с прозрачными полями", fill: "Заполнить с обрезкой краёв",
    download: "Скачать PNG", error: "Не удалось изменить размер. Попробуйте другой файл.",
    busy: "Изменяем размер…", tips: "Как выбрать способ подгонки",
    help: "Оба режима сохраняют пропорции исходного изображения. Вписывание сохраняет весь кадр и может добавить прозрачные поля. Заполнение занимает всю область и может обрезать края. Увеличение маленького фото не восстанавливает детали.",
    avatar: "Аватар", stories: "Истории",
  },
  es: {
    catalog: "Cambiar el tamaño de imágenes en píxeles", title: "Cambiar el tamaño de imagen a",
    description: "Elige una imagen y descarga un PNG con las dimensiones exactas. Tu archivo se procesa en el navegador.",
    file: "Elige una imagen JPG, PNG, WebP o AVIF", mode: "Método de ajuste",
    fit: "Ajustar con márgenes transparentes", fill: "Rellenar y recortar los bordes",
    download: "Descargar PNG", error: "No se pudo cambiar el tamaño. Prueba con otro archivo.",
    busy: "Cambiando el tamaño…", tips: "Cómo elegir el método de ajuste",
    help: "Ambos modos mantienen las proporciones originales. Ajustar conserva toda la imagen y puede dejar márgenes transparentes. Rellenar ocupa todo el marco y puede recortar los bordes. Ampliar una foto pequeña no recupera los detalles perdidos.",
    avatar: "Avatar", stories: "Historias",
  },
  de: {
    catalog: "Bildgröße in Pixeln ändern", title: "Bildgröße ändern auf",
    description: "Wähle ein Bild und lade eine PNG-Datei mit exakten Maßen herunter. Deine Datei wird im Browser verarbeitet.",
    file: "JPG-, PNG-, WebP- oder AVIF-Bild auswählen", mode: "Anpassungsmethode",
    fit: "Mit transparenten Rändern einpassen", fill: "Rahmen füllen und Ränder beschneiden",
    download: "PNG herunterladen", error: "Die Bildgröße konnte nicht geändert werden. Versuche eine andere Datei.",
    busy: "Bildgröße wird geändert…", tips: "Die passende Methode wählen",
    help: "Beide Modi behalten die ursprünglichen Proportionen bei. Beim Einpassen bleibt das ganze Bild sichtbar und es können transparente Ränder entstehen. Beim Ausfüllen können Bildränder abgeschnitten werden. Das Vergrößern eines kleinen Fotos stellt verlorene Details nicht wieder her.",
    avatar: "Profilbild", stories: "Stories",
  },
} satisfies Record<Locale, Record<string, string>>;

export type ResizePreset = (typeof RESIZE_PRESETS)[number];

export function resizeLabel(preset: ResizePreset, locale: Locale) {
  const copy = resizeCopy[locale];
  const use = preset.use === "Avatar" ? copy.avatar : preset.use === "Stories" ? copy.stories : preset.use;
  return `${preset.width} × ${preset.height} px · ${use}`;
}
