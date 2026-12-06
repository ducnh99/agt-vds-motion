import fs from "node:fs";
import path from "node:path";
import { EpisodeSchema } from "../src/types/episode";

function formatSrtTime(sec: number): string {
  const ms = Math.round(sec * 1000);
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1000);
  const rem = ms % 1000;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(rem).padStart(3, "0")}`;
}

function main(): void {
  const epArg = process.argv[2] ?? "episodes/episode-002-socotra-v3.json";
  const extraArg = process.argv.find((a) => a.startsWith("--extra="))?.slice("--extra=".length);
  const finaleArg = process.argv.find((a) => a.startsWith("--finale="))?.slice("--finale=".length);
  const outNameArg = process.argv.find((a) => a.startsWith("--out-prefix="))?.slice("--out-prefix=".length) ?? "v3";

  const extraFrames = extraArg ? Number.parseInt(extraArg, 10) : 48;
  const finaleFrames = finaleArg ? Number.parseInt(finaleArg, 10) : 60;

  const epPath = path.resolve(process.cwd(), epArg);
  const ep = EpisodeSchema.parse(JSON.parse(fs.readFileSync(epPath, "utf-8")));

  let shift = 0;
  const sceneShiftMap = new Map<string, number>();

  for (let i = 0; i < ep.scenes.length; i++) {
    const s = ep.scenes[i];
    sceneShiftMap.set(s.id, shift);
    s.startFrame += shift;
    const extra = i === ep.scenes.length - 1 ? finaleFrames : extraFrames;
    s.durationInFrames += extra;
    shift += extra;

    if (s.explanatoryAnimation) {
      s.explanatoryAnimation.durationSec = Math.round((s.durationInFrames / ep.fps) * 100) / 100;
    }
  }
  ep.durationInFrames += shift;

  for (const seg of ep.narration.segments) {
    seg.startFrame += sceneShiftMap.get(seg.sceneId) ?? 0;
  }
  for (const a of ep.audio) {
    const sceneId = a.id.replace(/^vo-/, "");
    a.startFrame += sceneShiftMap.get(sceneId) ?? 0;
  }
  for (const sub of ep.subtitles) {
    const match = ep.scenes.find((s) => sub.id.startsWith(`${s.id}-`));
    const delta = match ? (sceneShiftMap.get(match.id) ?? 0) : 0;
    sub.startFrame += delta;
    sub.endFrame += delta;
  }

  const validated = EpisodeSchema.parse(ep);
  fs.writeFileSync(epPath, JSON.stringify(validated, null, 2), "utf-8");

  const outDir = path.resolve(process.cwd(), path.dirname(validated.renderConfig.outputFile));
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, `episode-${outNameArg}.json`), JSON.stringify(validated, null, 2), "utf-8");

  const srtLines = validated.subtitles
    .map(
      (sub, idx) =>
        `${idx + 1}\n${formatSrtTime(sub.startFrame / validated.fps)} --> ${formatSrtTime(sub.endFrame / validated.fps)}\n${sub.text}\n`
    )
    .join("\n");

  const audioDir = path.resolve(process.cwd(), `public/audio/${validated.id}`);
  fs.mkdirSync(audioDir, { recursive: true });
  fs.writeFileSync(path.join(audioDir, `${validated.id}.srt`), srtLines, "utf-8");
  fs.writeFileSync(path.join(audioDir, `${validated.id}.subtitles.json`), JSON.stringify(validated.subtitles, null, 2), "utf-8");
  fs.writeFileSync(path.join(outDir, `${validated.id}.srt`), srtLines, "utf-8");
  fs.writeFileSync(path.join(outDir, `${validated.id}.subtitles.json`), JSON.stringify(validated.subtitles, null, 2), "utf-8");

  console.log(`[OK] Synced ${validated.id} -> ${validated.durationInFrames} frames (${(validated.durationInFrames / validated.fps).toFixed(2)}s)`);
}

main();
