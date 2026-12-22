// Refreshes the committed fallback snapshot. The deployed Worker refreshes
// hourly on its own. Run this when the site deploys, or when local development
// should show current data: `bun run fetch:activity`.

import { readFile, writeFile } from "node:fs/promises";
import { type ActivityData, collectActivity } from "../worker/refresh";

const snapshot = new URL("../src/lib/activity.json", import.meta.url);
const previous = await readFile(snapshot, "utf8")
  .then((text) => JSON.parse(text) as ActivityData)
  .catch(() => null);

const { data, errors } = await collectActivity({
  previous,
  token: process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN,
});
for (const error of errors) console.warn(`warning: ${error}`);

await writeFile(snapshot, `${JSON.stringify(data, null, 2)}\n`);
console.log(`activity: ${data.contributions.total} contributions, ${data.commits.length} commits`);
