"use client";

import { useEffect, useRef, useState } from "react";
import { player } from "@/lib/player";

export default function VideoPlayer({ locale, title, intro }: {
  locale: keyof typeof player;
  title?: string;
  intro?: string;
}) {
  const t = player[locale];
  const [file, setFile] = useState<File>();
  const [mode, setMode] = useState<"native" | "prepare" | "ready" | "error">("native");
  const [percent, setPercent] = useState(0);
  const [preview, setPreview] = useState<Blob>();
  const video = useRef<HTMLVideoElement>(null);

  function select(next?: File) {
    setPreview(undefined);
    setFile(next);
    setMode("native");
    setPercent(0);
  }

  useEffect(() => {
    const element = video.current;
    if (!file || !element || mode === "error") return;
    let url = "";
    let worker: Worker | undefined;
    const show = (blob: Blob) => {
      url = URL.createObjectURL(blob);
      element.src = url;
    }
    if (mode === "native") show(file);
    if (preview) show(preview);
    if (mode === "prepare") {
      try {
        worker = new Worker("/player-worker.js");
        worker.onerror = () => setMode("error");
        worker.onmessage = ({ data }) => {
          if (data.error) setMode("error");
          else if (data.bytes) {
            setPreview(new Blob([data.bytes], { type: data.type }));
            setMode("ready");
          } else setPercent(data.percent);
        };
        worker.postMessage({ file, mp4: !!element.canPlayType('video/mp4; codecs="avc1.42E01E, mp4a.40.2"') });
      } catch {
        queueMicrotask(() => setMode("error"));
      }
    }
    return () => {
      worker?.terminate();
      element.removeAttribute("src");
      element.load();
      if (url) URL.revokeObjectURL(url);
    };
  }, [file, mode, preview]);

  const fallback = () => setMode(mode === "native" ? "prepare" : "error");
  return (
    <section className="mx-auto flex max-w-4xl flex-col gap-5"
      onDragOver={e => e.preventDefault()}
      onDrop={e => {
        e.preventDefault();
        if (e.dataTransfer.files.length) select(e.dataTransfer.files[0]);
      }}>
      <h1 className="text-3xl font-semibold">{title ?? t.title}</h1>
      <p>{intro ?? t.intro}</p>
      <label className={`flex cursor-pointer flex-wrap items-center justify-center gap-3 rounded-xl border-2 border-dashed focus-within:ring-2 ${file ? "p-3" : "py-20"}`}>
        <input type="file" className="sr-only" accept="video/*,.mov,.mkv,.avi"
          onChange={e => {
            if (e.target.files?.length) select(e.target.files[0]);
            e.target.value = "";
          }} />
        <span className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white">{t.open}</span>
        <span>{t.drop}</span>
      </label>
      {file && <>
        <div className="flex items-center justify-between gap-4">
          <strong className="truncate">{file.name}</strong>
          <button className="underline" onClick={() => select()}>{t.close}</button>
        </div>
        {mode === "error" ? <p role="alert">{t.error}</p> : <>
          {mode === "prepare" && <div role="status">{t.prepare} · {percent}%
            <progress className="block w-full" max="100" value={percent} />
          </div>}
          <video key={mode} hidden={mode === "prepare"} ref={video} controls playsInline preload="auto"
            className="max-h-[70vh] w-full rounded-xl bg-black"
            onError={fallback}
            onLoadedMetadata={e => { if (!e.currentTarget.videoWidth) fallback(); }} />
          {mode === "native" && <button className="self-start underline" onClick={fallback}>{t.retry}</button>}
        </>}
      </>}
      <p className="text-sm opacity-80">{t.hint}</p>
    </section>
  );
}
