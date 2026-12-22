// Demo posts that exercise the Writing pipeline (math, plots, tables).
// Set to true to list them in the index and build their pages again.
const showWritingFixtures = false;

// Slugs of the demo posts under src/content/writing/fixtures.
const writingFixtures = new Set([
  "improper-integrals-and-series",
  "long-headings",
  "math-in-tables-and-descriptions",
  "surfaces-in-three-dimensions",
]);

export function isHiddenFixture(slug: string): boolean {
  return !showWritingFixtures && writingFixtures.has(slug);
}
