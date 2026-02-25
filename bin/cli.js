#!/usr/bin/env node

import { execFileSync } from "node:child_process";
import { basename, extname } from "node:path";

const args = process.argv.slice(2);

if (args.length === 0 || args.includes("--help") || args.includes("-h")) {
  console.log(`Usage: vcp <input> [output-basename]

Compress a video to MP4 (H.264) and WebM (VP9).

Examples:
  vcp hero.mov
  vcp hero.mov hero

Outputs:
  hero-compressed.mp4
  hero-compressed.webm`);
  process.exit(args.length === 0 ? 1 : 0);
}

const input = args[0];
const base = args[1] ?? basename(input, extname(input));
const mp4 = `${base}-compressed.mp4`;
const webm = `${base}-compressed.webm`;

const scale =
  "scale='min(1920,iw)':'min(1080,ih)':force_original_aspect_ratio=decrease";

console.log(`Input:  ${input}`);
console.log(`Output: ${mp4}`);
console.log(`Output: ${webm}\n`);

console.log("=== MP4 (H.264) ===");
execFileSync(
  "ffmpeg",
  [
    "-i", input,
    "-c:v", "libx264", "-preset", "medium", "-crf", "23",
    "-vf", scale,
    "-c:a", "aac", "-b:a", "128k",
    mp4,
  ],
  { stdio: "inherit" },
);
console.log("MP4 complete.\n");

console.log("=== WebM (VP9) ===");
execFileSync(
  "ffmpeg",
  [
    "-i", input,
    "-c:v", "libvpx-vp9", "-crf", "30", "-b:v", "0", "-preset", "medium",
    "-row-mt", "1",
    "-vf", scale,
    "-c:a", "libopus", "-b:a", "96k",
    webm,
  ],
  { stdio: "inherit" },
);
console.log("WebM complete.\n");

console.log("All done.");
