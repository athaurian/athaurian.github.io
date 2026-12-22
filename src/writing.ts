import type { Component } from "svelte";
import { isHiddenFixture } from "./fixtures";

interface WritingMeta {
  title: string;
  date: string;
  description: string;
  tags?: string[];
  draft?: boolean;
}

interface WritingPost extends WritingMeta {
  slug: string;
  component: Component;
}

interface WritingModule {
  default: Component;
  metadata: WritingMeta;
}

// Every post is a compiled Svelte component, so a post may embed components too.
const modules = import.meta.glob<WritingModule>(
  ["/src/content/writing/*.md", "/src/content/writing/fixtures/*.md"],
  { eager: true },
);

export const posts: WritingPost[] = Object.entries(modules)
  .map(([path, module]) => ({
    slug: path.slice(path.lastIndexOf("/") + 1, -".md".length),
    component: module.default,
    ...module.metadata,
  }))
  .filter((post) => !post.draft && !isHiddenFixture(post.slug))
  .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));

export function findPost(slug: string): WritingPost | undefined {
  return posts.find((post) => post.slug === slug);
}

export function formatDate(date: string): string {
  const iso = date.length === 10 ? `${date}T00:00:00Z` : date;
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
