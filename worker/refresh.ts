// Collects the GitHub activity shown on the About page. Runs in the hourly
// Worker cron and in scripts/fetch-activity.ts, which writes the fallback
// snapshot the site ships with.

const GITHUB_USER = "athaurian";
const SITE_REPO = `${GITHUB_USER}/athaurian.github.io`;
const CONTRIBUTIONS_URL = `https://github.com/users/${GITHUB_USER}/contributions`;
const GRAPHQL_URL = "https://api.github.com/graphql";
const USER_AGENT = "athaurian.github.io activity";

export interface ContributionDay {
  date: string;
  count: number;
  level: number;
}

export interface ContributionCalendar {
  total: number;
  days: ContributionDay[];
}

export interface CommitEntry {
  repo: string;
  sha: string;
  message: string;
  date: string;
  additions: number;
  deletions: number;
  files: number;
  url: string;
}

export interface ActivityData {
  updatedAt: string;
  contributions: ContributionCalendar;
  commits: CommitEntry[];
}

// GitHub renders one <td data-date data-level> per calendar day and a matching
// <tool-tip for="..."> with the exact count.
export function parseContributions(html: string): ContributionCalendar {
  const counts = new Map<string, number>();
  for (const [, id, value] of html.matchAll(
    /<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contributions?/g,
  )) {
    counts.set(id, value === "No" ? 0 : Number(value.replaceAll(",", "")));
  }

  const days: ContributionDay[] = [];
  for (const [tag] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]*"[^>]*>/g)) {
    const date = /\bdata-date="([^"]+)"/.exec(tag)?.[1];
    const id = /\bid="([^"]+)"/.exec(tag)?.[1];
    const level = Number(/\bdata-level="(\d)"/.exec(tag)?.[1] ?? 0);
    if (date) days.push({ date, count: id ? (counts.get(id) ?? 0) : 0, level });
  }

  if (days.length === 0) throw new Error("contributions: no days parsed");
  days.sort((a, b) => (a.date < b.date ? -1 : 1));
  return { total: days.reduce((sum, day) => sum + day.count, 0), days };
}

export async function collectContributions(): Promise<ContributionCalendar> {
  const response = await fetch(CONTRIBUTIONS_URL, { headers: { "User-Agent": USER_AGENT } });
  if (!response.ok) throw new Error(`contributions: HTTP ${response.status}`);
  return parseContributions(await response.text());
}

// Recent commits on the default branch of each recently pushed public
// repository. Private repositories are excluded from the public site.
const COMMITS_QUERY = `query ($login: String!, $count: Int!) {
  user(login: $login) {
    repositories(first: 14, privacy: PUBLIC, ownerAffiliations: OWNER, orderBy: { field: PUSHED_AT, direction: DESC }) {
      nodes {
        nameWithOwner
        defaultBranchRef {
          target {
            ... on Commit {
              history(first: $count) {
                nodes {
                  oid
                  messageHeadline
                  committedDate
                  additions
                  deletions
                  changedFiles
                  url
                }
              }
            }
          }
        }
      }
    }
  }
}`;

interface CommitNode {
  oid: string;
  messageHeadline: string;
  committedDate: string;
  additions: number;
  deletions: number;
  changedFiles: number;
  url: string;
}

interface CommitsResponse {
  data?: {
    user?: {
      repositories?: {
        nodes?: Array<{
          nameWithOwner?: string;
          defaultBranchRef?: { target?: { history?: { nodes?: CommitNode[] } } } | null;
        }>;
      };
    };
  };
  errors?: Array<{ message?: string }>;
}

export async function collectCommits(token: string, count = 5): Promise<CommitEntry[]> {
  const response = await fetch(GRAPHQL_URL, {
    method: "POST",
    headers: {
      Authorization: `bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": USER_AGENT,
    },
    body: JSON.stringify({ query: COMMITS_QUERY, variables: { login: GITHUB_USER, count } }),
  });
  if (!response.ok) throw new Error(`commits: HTTP ${response.status}`);

  const payload = (await response.json()) as CommitsResponse;
  const message = payload.errors?.[0]?.message;
  if (message) throw new Error(`commits: ${message}`);

  const commits: CommitEntry[] = [];
  for (const repo of payload.data?.user?.repositories?.nodes ?? []) {
    if (!repo.nameWithOwner || repo.nameWithOwner === SITE_REPO) continue;
    for (const node of repo.defaultBranchRef?.target?.history?.nodes ?? []) {
      commits.push({
        repo: repo.nameWithOwner,
        sha: node.oid,
        message: node.messageHeadline,
        date: node.committedDate,
        additions: node.additions,
        deletions: node.deletions,
        files: node.changedFiles,
        url: node.url,
      });
    }
  }

  commits.sort((a, b) => b.date.localeCompare(a.date));
  return commits.slice(0, count);
}

export interface ActivityResult {
  data: ActivityData;
  errors: string[];
}

// Refreshes both halves independently: a failed source keeps its previous
// value instead of blanking the section.
export async function collectActivity(options: {
  previous?: ActivityData | null;
  token?: string;
}): Promise<ActivityResult> {
  const { previous, token } = options;
  const [calendar, commits] = await Promise.allSettled([
    collectContributions(),
    token ? collectCommits(token) : Promise.reject(new Error("commits: GITHUB_TOKEN is not set")),
  ]);

  const errors: string[] = [];
  if (calendar.status === "rejected") errors.push(String(calendar.reason));
  if (commits.status === "rejected") errors.push(String(commits.reason));

  const contributions = calendar.status === "fulfilled" ? calendar.value : previous?.contributions;
  const recent = commits.status === "fulfilled" ? commits.value : previous?.commits;
  if (!contributions) throw new Error(errors.join("; ") || "activity: no data");

  return {
    data: {
      updatedAt: new Date().toISOString(),
      contributions,
      commits: recent ?? [],
    },
    errors,
  };
}
