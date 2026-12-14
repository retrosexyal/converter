/* global importScripts, createFFmpegCore */
self.onmessage = async ({ data: { file, mp4 } }) => {
  try {
    importScripts("/decoder/ffmpeg-core.js");
    const core = await createFFmpegCore({
      mainScriptUrlOrBlob: "#" + btoa(JSON.stringify({ wasmURL: "/decoder/ffmpeg-core.wasm" })),
    });
    const fs = core.FS;
    fs.mkdir("/input");
    // Read slices on demand instead of duplicating the source in WASM memory.
    fs.mount(fs.filesystems.WORKERFS, { blobs: [{ name: "video", data: file }] }, "/input");
    let last = -1;
    core.setProgress(({ progress }) => {
      const percent = Math.min(99, Math.floor(progress * 100));
      if (percent > last) self.postMessage({ percent: (last = percent) });
    });
    const output = mp4 ? "preview.mp4" : "preview.webm";
    const status = core.exec(
      "-protocol_whitelist", "file", "-i", "/input/video",
      "-map", "0:V:0", "-map", "0:a:0?", "-map_metadata", "-1",
      "-vf", "scale=w='min(1280,iw)':h='min(1280,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2",
      "-pix_fmt", "yuv420p", "-ac", "2",
      ...(mp4 ? ["-c:v", "libx264", "-preset", "ultrafast", "-crf", "25", "-c:a", "aac"]
        : ["-c:v", "libvpx", "-deadline", "realtime", "-cpu-used", "8", "-c:a", "libopus"]),
      output
    );
    if (status !== 0) throw new Error("Decoder failed");
    const bytes = fs.readFile(output);
    self.postMessage({ bytes, type: mp4 ? "video/mp4" : "video/webm" }, [bytes.buffer]);
  } catch {
    self.postMessage({ error: true });
  }
};
