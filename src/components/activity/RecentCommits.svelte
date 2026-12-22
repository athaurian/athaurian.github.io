<script lang="ts">
import { Clock, File as FileIcon } from "@lucide/svelte";
import type { CommitEntry } from "../../../worker/refresh";
import { githubUser } from "../../lib/activity";
import { formatNumber, plural } from "../../lib/plural";

let { commits }: { commits: CommitEntry[] } = $props();

// The rail runs from the first marker to the last, so its insets follow the
// item heights as they change between breakpoints.
function rail(node: HTMLElement) {
  const update = () => {
    const items = [...node.children] as HTMLElement[];
    const first = items[0];
    const last = items.at(-1);
    if (!first || !last) return;
    const listRect = node.getBoundingClientRect();
    const firstRect = first.getBoundingClientRect();
    const lastRect = last.getBoundingClientRect();
    node.style.setProperty(
      "--rail-top",
      `${firstRect.top - listRect.top + firstRect.height / 2}px`,
    );
    node.style.setProperty(
      "--rail-bottom",
      `${listRect.bottom - lastRect.bottom + lastRect.height / 2}px`,
    );
  };
  update();
  const observer = new ResizeObserver(update);
  observer.observe(node);
  for (const child of node.children) observer.observe(child);
  return { destroy: () => observer.disconnect() };
}

// The owner prefix only adds information for repositories that are not mine.
function repoTitle(repo: string): string {
  const [owner, name] = repo.split("/");
  return owner === githubUser ? (name ?? repo) : repo;
}

// Compact relative time, keeping the largest two units: 2h14m, 3d5h, 4mo3d.
function ago(date: string): string {
  const seconds = Math.max(0, (Date.now() - new Date(date).getTime()) / 1000);
  const minutes = Math.floor(seconds / 60);
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    const rest = minutes % 60;
    return `${hours}h${rest ? `${rest}m` : ""} ago`;
  }
  const days = Math.floor(hours / 24);
  if (days < 30) {
    const rest = hours % 24;
    return `${days}d${rest ? `${rest}h` : ""} ago`;
  }
  if (days < 365) {
    const months = Math.floor(days / 30);
    const rest = days % 30;
    return `${months}mo${rest ? `${rest}d` : ""} ago`;
  }
  const years = Math.floor(days / 365);
  const restMonths = Math.floor((days % 365) / 30);
  return `${years}y${restMonths ? `${restMonths}mo` : ""} ago`;
}

function exact(date: string): string {
  return new Date(date).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
}
</script>

{#if commits.length}
  <section class="recent-commits" aria-labelledby="recent-commits-title">
    <h3 class="commit-heading" id="recent-commits-title">Recent commits</h3>
    <ol class="commit-list" use:rail>
      {#each commits as commit (commit.sha)}
        <li class="commit-item">
          <a class="commit-message" href={commit.url} title={commit.message}>{commit.message}</a>
          <span class="commit-stats">
            <span class="commit-repo" title={commit.repo}>{repoTitle(commit.repo)}</span>
            {#if commit.additions}
              <span class="commit-add">+{formatNumber(commit.additions)}</span>
            {/if}
            {#if commit.deletions}
              <span class="commit-del">−{formatNumber(commit.deletions)}</span>
            {/if}
            <span class="commit-files">
              <FileIcon size={12} aria-hidden="true" />
              <span aria-hidden="true">{formatNumber(commit.files)}</span>
              <span class="sr-only">{plural(commit.files, "file")}</span>
            </span>
            <span class="commit-time">
              <Clock size={12} aria-hidden="true" />
              <time datetime={commit.date} title={exact(commit.date)}>{ago(commit.date)}</time>
            </span>
          </span>
        </li>
      {/each}
    </ol>
  </section>
{/if}
