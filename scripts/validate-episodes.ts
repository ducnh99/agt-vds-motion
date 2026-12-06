import fs from "node:fs";
import path from "node:path";
import { EpisodeSchema } from "../src/types/episode";

const episodesDir = path.resolve(process.cwd(), "episodes");

function validateAllEpisodes(): void {
  if (!fs.existsSync(episodesDir)) {
    console.error(`Episodes directory not found: ${episodesDir}`);
    process.exit(1);
  }

  const files = fs
    .readdirSync(episodesDir)
    .filter((file) => file.endsWith(".json"));

  if (files.length === 0) {
    console.log("No episode JSON files found in episodes/.");
    return;
  }

  let hasError = false;

  for (const file of files) {
    const filePath = path.join(episodesDir, file);
    try {
      const raw = fs.readFileSync(filePath, "utf-8");
      const data = JSON.parse(raw);
      const result = EpisodeSchema.safeParse(data);
      if (!result.success) {
        hasError = true;
        console.error(`[FAIL] ${file}`);
        for (const issue of result.error.issues) {
          console.error(`  - ${issue.path.join(".")}: ${issue.message}`);
        }
      } else {
        const ep = result.data;
        console.log(
          `[OK] ${file} (id=${ep.id}, ${ep.scenes.length} scenes, ${ep.durationInFrames} frames @ ${ep.fps}fps)`
        );
      }
    } catch (error) {
      hasError = true;
      console.error(`[FAIL] ${file}: ${(error as Error).message}`);
    }
  }

  if (hasError) {
    process.exit(1);
  }
}

validateAllEpisodes();
