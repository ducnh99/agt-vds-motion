import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

function main(): void {
  const compositionId = process.argv[2] ?? "SolarSystemDemo";
  const frame = process.argv[3] ?? "140";
  const outputFile =
    process.argv[4] ?? `output/stills/${compositionId}-frame-${frame}.png`;

  const resolvedOut = path.resolve(process.cwd(), outputFile);
  fs.mkdirSync(path.dirname(resolvedOut), { recursive: true });

  console.log(`Rendering still frame ${frame} of ${compositionId} -> ${outputFile}`);

  const result = spawnSync(
    "npx",
    [
      "remotion",
      "still",
      "src/index.ts",
      compositionId,
      outputFile,
      `--frame=${frame}`,
    ],
    {
      stdio: "inherit",
      shell: true,
    }
  );

  process.exit(result.status ?? 1);
}

main();
