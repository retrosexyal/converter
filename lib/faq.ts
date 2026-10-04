export type FaqItem = {
  question: string;
  answer: string;
};

export const FAQ = {
  home: {
    ru: [
      {
        question: "Как работает онлайн конвертер изображений?",
        answer:
          "Вы загружаете изображение, выбираете нужный выходной формат и сразу скачиваете готовый файл. Установка программ не требуется.",
      },
      {
        question: "Какие форматы изображений поддерживаются?",
        answer:
          "PNG, JPEG, WebP и GIF читаются в совместимых браузерах. HEIC/HEIF, TIFF и AVIF зависят от браузера и операционной системы. Доступность выходного формата проверяется в форме. PDF — только выходной формат.",
      },
      {
        question: "Поддерживается ли формат HEIC (iPhone)?",
        answer:
          "HEIC читается только в браузерах и операционных системах с поддержкой этого формата. Серверного декодера нет. Если файл не открывается, экспортируйте его в JPEG в приложении Фото или другом совместимом приложении.",
      },
      {
        question: "Безопасно ли использовать сервис?",
        answer:
          "Да. Загруженные изображения используются только для конвертации и не сохраняются на сервере.",
      },
      {
        question: "Нужно ли регистрироваться?",
        answer: "Нет. Конвертация доступна бесплатно и без регистрации.",
      },
      {
        question: "Можно ли пользоваться сервисом на мобильных устройствах?",
        answer:
          "Да. Конвертер полностью адаптирован для смартфонов и планшетов.",
      },
    ],

    en: [
      {
        question: "How does the online image converter work?",
        answer:
          "You upload an image, choose the desired output format, and download the converted file instantly. No software installation required.",
      },
      {
        question: "Which image formats are supported?",
        answer:
          "PNG, JPEG, WebP and GIF can be read by compatible browsers. HEIC/HEIF, TIFF and AVIF depend on your browser and operating system. The form checks output format support. PDF is output only.",
      },
      {
        question: "Is HEIC (iPhone) format supported?",
        answer:
          "HEIC support depends on the current browser and operating system. If a browser cannot decode the file, try exporting the photo as JPEG first.",
      },
      {
        question: "Is it safe to use the service?",
        answer:
          "FormatKit is designed for browser-based conversion where supported. Files are used for the requested operation and no registration is required.",
      },
      {
        question: "Do I need to register?",
        answer:
          "No. Conversion is available for free and without registration.",
      },
      {
        question: "Can I use the service on mobile devices?",
        answer:
          "Yes. The converter is fully optimized for smartphones and tablets.",
      },
    ],
    es: [
      {
        question: "¿Cómo funciona el convertidor de imágenes online?",
        answer:
          "Subes una imagen, eliges el formato de salida deseado y descargas el archivo convertido al instante. No es necesario instalar ningún software.",
      },
      {
        question: "¿Qué formatos de imagen son compatibles?",
        answer:
          "PNG, JPEG, WebP y GIF se leen en navegadores compatibles. HEIC/HEIF, TIFF y AVIF dependen del navegador y del sistema operativo. El formulario comprueba los formatos de salida. PDF solo está disponible como salida.",
      },
      {
        question: "¿Es compatible el formato HEIC (iPhone)?",
        answer:
          "HEIC requiere un navegador y un sistema operativo compatibles. No hay decodificador en el servidor. Si el archivo no se abre, expórtalo como JPEG en una aplicación compatible.",
      },
      {
        question: "¿Es seguro utilizar el servicio?",
        answer:
          "Sí. Las imágenes subidas se utilizan únicamente para la conversión y no se almacenan en el servidor.",
      },
      {
        question: "¿Necesito registrarme?",
        answer:
          "No. La conversión está disponible de forma gratuita y sin necesidad de registro.",
      },
      {
        question: "¿Puedo usar el servicio en dispositivos móviles?",
        answer:
          "Sí. El convertidor está totalmente optimizado para smartphones y tabletas.",
      },
    ],
    de: [
      {
        question: "Wie funktioniert der Online-Bildkonverter?",
        answer:
          "Du lädst ein Bild hoch, wählst das gewünschte Ausgabeformat aus und lädst die konvertierte Datei sofort herunter. Keine Softwareinstallation erforderlich.",
      },
      {
        question: "Welche Bildformate werden unterstützt?",
        answer:
          "PNG, JPEG, WebP und GIF werden in kompatiblen Browsern gelesen. HEIC/HEIF, TIFF und AVIF hängen vom Browser und Betriebssystem ab. Das Formular prüft die Ausgabeformate. PDF ist nur ein Ausgabeformat.",
      },
      {
        question: "Wird das HEIC-Format (iPhone) unterstützt?",
        answer:
          "HEIC benötigt einen kompatiblen Browser und ein kompatibles Betriebssystem. Es gibt keinen Server-Decoder. Falls die Datei nicht geöffnet werden kann, exportiere sie in einer kompatiblen App als JPEG.",
      },
      {
        question: "Ist die Nutzung des Dienstes sicher?",
        answer:
          "Ja. Hochgeladene Bilder werden ausschließlich für die Konvertierung verwendet und nicht auf dem Server gespeichert.",
      },
      {
        question: "Muss ich mich registrieren?",
        answer:
          "Nein. Die Konvertierung ist kostenlos und ohne Registrierung möglich.",
      },
      {
        question: "Kann ich den Dienst auf mobilen Geräten nutzen?",
        answer:
          "Ja. Der Konverter ist vollständig für Smartphones und Tablets optimiert.",
      },
    ],
  },

  base: {
    ru: [
      {
        question: "Как работает онлайн конвертер изображений?",
        answer:
          "Вы загружаете изображение, выбираете выходной формат и скачиваете готовый файл. Конвертация происходит автоматически.",
      },
      {
        question: "Какие форматы изображений поддерживаются?",
        answer:
          "PNG, JPEG, WebP и GIF читаются в совместимых браузерах. HEIC/HEIF, TIFF и AVIF требуют поддержки браузером. PDF доступен только на выходе.",
      },
      {
        question: "Безопасно ли загружать изображения?",
        answer:
          "Да. Файлы используются только для конвертации и не сохраняются на сервере.",
      },
      {
        question: "Нужно ли регистрироваться?",
        answer:
          "Нет, регистрация не требуется. Конвертация доступна бесплатно.",
      },
    ],

    en: [
      {
        question: "How does the online image converter work?",
        answer:
          "You upload an image, select the desired output format, and download the converted file. The process is fully automatic.",
      },
      {
        question: "Which image formats are supported?",
        answer:
          "PNG, JPEG, WebP and GIF work in compatible browsers. HEIC/HEIF, TIFF and AVIF require browser support. PDF is output only.",
      },
      {
        question: "Is it safe to upload images?",
        answer:
          "FormatKit is designed for browser-based conversion where supported. Files are used for the requested operation and no registration is required.",
      },
      {
        question: "Do I need to sign up?",
        answer: "No registration is required. Conversion is free to use.",
      },
    ],
    es: [
      {
        question: "¿Cómo funciona el convertidor de imágenes online?",
        answer:
          "Subes una imagen, seleccionas el formato de salida deseado y descargas el archivo convertido. El proceso es completamente automático.",
      },
      {
        question: "¿Qué formatos de imagen son compatibles?",
        answer:
          "PNG, JPEG, WebP y GIF se leen en navegadores compatibles. HEIC/HEIF, TIFF y AVIF requieren compatibilidad del navegador. PDF solo está disponible como salida.",
      },
      {
        question: "¿Es seguro subir imágenes?",
        answer:
          "Sí. Los archivos se utilizan únicamente para la conversión y no se almacenan en el servidor.",
      },
      {
        question: "¿Necesito registrarme?",
        answer: "No es necesario registrarse. La conversión es gratuita.",
      },
    ],
    de: [
      {
        question: "Wie funktioniert der Online-Bildkonverter?",
        answer:
          "Du lädst ein Bild hoch, wählst das gewünschte Ausgabeformat aus und lädst die konvertierte Datei herunter. Der Vorgang läuft vollständig automatisch ab.",
      },
      {
        question: "Welche Bildformate werden unterstützt?",
        answer:
          "PNG, JPEG, WebP und GIF funktionieren in kompatiblen Browsern. HEIC/HEIF, TIFF und AVIF benötigen Browser-Unterstützung. PDF ist nur ein Ausgabeformat.",
      },
      {
        question: "Ist das Hochladen von Bildern sicher?",
        answer:
          "Ja. Die Dateien werden ausschließlich zur Konvertierung verwendet und nicht auf dem Server gespeichert.",
      },
      {
        question: "Muss ich mich registrieren?",
        answer:
          "Nein, eine Registrierung ist nicht erforderlich. Die Konvertierung ist kostenlos.",
      },
    ],
  },
} as const;
