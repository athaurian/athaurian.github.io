import type { CommitEntry } from "../../worker/refresh";

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();

// Sample commits for the dev preview: one commit per project, including two
// external repositories with long owner and repository names.
export const activityFixtures: CommitEntry[] = [
  {
    repo: "athaurian/athaurian.github.io",
    sha: "9f2c4e1a7b3d5f8e0a1c2b4d6e8f0a2c4b6d8e0f",
    message: "fix(activity): align the commit rail with its markers",
    date: minutesAgo(12),
    additions: 18,
    deletions: 6,
    files: 2,
    url: "https://github.com/athaurian/athaurian.github.io",
  },
  {
    repo: "athaurian/grafit",
    sha: "4b8d2f6a0c1e3b5d7f9a1c3e5b7d9f0a2c4e6b8d",
    message: "feat(plot): round the curve between stations",
    date: minutesAgo(252),
    additions: 64,
    deletions: 12,
    files: 5,
    url: "https://github.com/athaurian/grafit",
  },
  {
    repo: "sveltejs/svelte",
    sha: "8a2b4c6d0e1f3a5b7c9d1e3f5a7b9c0d2e4f6a8b",
    message: "fix(types): narrow transition events on mount",
    date: minutesAgo(360),
    additions: 22,
    deletions: 11,
    files: 3,
    url: "https://github.com/sveltejs/svelte",
  },
  {
    repo: "athaurian/lemma",
    sha: "e1a3c5f7b9d0e2a4c6f8b0d2e4a6c8f0b2d4e6a8",
    message: "refactor(parser): fold inline math into the tokenizer",
    date: minutesAgo(3180),
    additions: 131,
    deletions: 44,
    files: 9,
    url: "https://github.com/athaurian/lemma",
  },
  {
    repo: "a-really-long-organization-name/an-extremely-long-repository-name",
    sha: "2c4e6a8b0d1f3a5c7e9b1d3f5a7c9e0b2d4f6a8c",
    message: "feat(api): add the streaming response helper",
    date: minutesAgo(11520),
    additions: 5,
    deletions: 2,
    files: 1,
    url: "https://github.com/a-really-long-organization-name/an-extremely-long-repository-name",
  },
  {
    repo: "athaurian/forge",
    sha: "3f170090b26f89073278f01da645af0864ff765f",
    message: "fix(packages): make pkgver fallbacks reachable",
    date: minutesAgo(136800),
    additions: 12,
    deletions: 6,
    files: 2,
    url: "https://github.com/athaurian/forge",
  },
  {
    repo: "athaurian/dotfiles",
    sha: "c7e9a1b3d5f7e9a1c3b5d7f9e1a3c5b7d9f1e3a5",
    message: "chore(sway): tune idle and lock timeouts",
    date: minutesAgo(568800),
    additions: 9,
    deletions: 9,
    files: 4,
    url: "https://github.com/athaurian/dotfiles",
  },
];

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
