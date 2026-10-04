import type { Locale } from "@/dictionary";

export const UPLOAD_COPY = {
  ru: {
    quality: "Качество", background: "Фон для прозрачных пикселей", selected: "Выбрано файлов", total: "всего",
    zip: "Несколько результатов скачиваются в ZIP-архиве.",
    limits: (count: number, size: number) => `До ${count} файлов, не больше ${size} МБ каждый.`,
    tooMany: (count: number) => `Можно выбрать не больше ${count} файлов.`,
    unsupportedOutput: "Этот браузер не поддерживает выбранный выходной формат. На главной можно выбрать PNG, JPEG или другой доступный формат.",
    decoding: "Чтение HEIC/HEIF и TIFF зависит от браузера и операционной системы. Если файл не открывается, экспортируйте исходник в JPEG или PNG в приложении, которое его читает. AVIF на выходе доступен только при поддержке браузером.",
  },
  en: {
    quality: "Quality", background: "Background for transparent pixels", selected: "Files selected", total: "total",
    zip: "Multiple results download as a ZIP archive.",
    limits: (count: number, size: number) => `Up to ${count} files, ${size} MB per file.`,
    tooMany: (count: number) => `Choose no more than ${count} files.`,
    unsupportedOutput: "This browser cannot export the selected format. Choose PNG, JPEG or another available format on the home page.",
    decoding: "Reading HEIC/HEIF and TIFF depends on your browser and operating system. If a file cannot be opened, export the original as JPEG or PNG in an app that can read it. AVIF output requires browser support.",
  },
  es: {
    quality: "Calidad", background: "Fondo para píxeles transparentes", selected: "Archivos seleccionados", total: "en total",
    zip: "Varios resultados se descargan como un archivo ZIP.",
    limits: (count: number, size: number) => `Hasta ${count} archivos, ${size} MB por archivo.`,
    tooMany: (count: number) => `Elige como máximo ${count} archivos.`,
    unsupportedOutput: "Este navegador no puede exportar el formato seleccionado. Elige PNG, JPEG u otro formato disponible en la página principal.",
    decoding: "La lectura de HEIC/HEIF y TIFF depende del navegador y del sistema operativo. Si no se abre el archivo, exporta el original como JPEG o PNG en una aplicación compatible. La salida AVIF requiere compatibilidad del navegador.",
  },
  de: {
    quality: "Qualität", background: "Hintergrund für transparente Pixel", selected: "Ausgewählte Dateien", total: "insgesamt",
    zip: "Mehrere Ergebnisse werden als ZIP-Archiv heruntergeladen.",
    limits: (count: number, size: number) => `Bis zu ${count} Dateien, ${size} MB pro Datei.`,
    tooMany: (count: number) => `Wähle höchstens ${count} Dateien.`,
    unsupportedOutput: "Dieser Browser kann das gewählte Format nicht exportieren. Wähle PNG, JPEG oder ein anderes verfügbares Format auf der Startseite.",
    decoding: "Das Lesen von HEIC/HEIF und TIFF hängt vom Browser und Betriebssystem ab. Wenn sich eine Datei nicht öffnen lässt, exportiere das Original in einer kompatiblen App als JPEG oder PNG. Die AVIF-Ausgabe benötigt Browser-Unterstützung.",
  },
} satisfies Record<Locale, unknown>;
