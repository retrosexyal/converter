import type { NextConfig } from "next";
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";

// Keep the decoder on our origin and outside the initial JS bundle.
const core = dirname(require.resolve("@ffmpeg/core"));
mkdirSync("public/decoder", { recursive: true });
for (const file of ["ffmpeg-core.js", "ffmpeg-core.wasm"]) {
  copyFileSync(join(core, file), join("public/decoder", file));
}

const nextConfig: NextConfig = {
  output: "export",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
