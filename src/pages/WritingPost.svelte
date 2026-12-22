<script lang="ts">
import { ArrowLeft, List, X } from "@lucide/svelte";
import { onMount, tick } from "svelte";
import PageBar from "../components/PageBar.svelte";
import { reveal } from "../lib/flash";
import { formatTitle } from "../lib/pages";
import { findPost, formatDate } from "../lib/writing";
import "katex/dist/katex.min.css";

interface TocEntry {
  id: string;
  text: string;
  depth: number;
  section: string | null;
}

// A heading counts as current once it passes this line below the viewport top.
const ACTIVE_OFFSET = 120;

let { slug }: { slug: string } = $props();
const post = $derived(findPost(slug));

let article = $state<HTMLElement>();
let tocNav = $state<HTMLElement>();
let tocList = $state<HTMLElement>();
let toggle = $state<HTMLButtonElement>();
let toc = $state<TocEntry[]>([]);
let activeId = $state<string | null>(null);
// The h2 containing the active entry, so the sidebar can show one section.
let activeSectionId = $derived.by(() => {
  const active = toc.find((entry) => entry.id === activeId);
  return active?.section ?? null;
});

interface Station {
  id: string;
  y: number;
}

// Draft, adapted from the fumadocs TOC indicator on docs.subq.ai: a dashed
// rail with one dot per entry.
let stations = $state<Station[]>([]);
const railHeight = $derived(stations.at(-1)?.y ?? 0);
const measureStations = () => {
  if (!tocList) return;
  stations = [...tocList.querySelectorAll<HTMLElement>("li")]
    .filter((row) => row.offsetParent !== null)
    .map((row) => ({
      id: decodeURIComponent(row.querySelector("a")?.hash.slice(1) ?? ""),
      y: row.offsetTop + row.offsetHeight / 2,
    }));
};
$effect(measureStations);
$effect(() => {
  const list = tocList;
  if (!list) return;
  const observer = new ResizeObserver(measureStations);
  observer.observe(list);
  return () => observer.disconnect();
});

let drawerOpen = $state(false);
// The contents entry picked by the user, kept current until the scroll lands.
let navTarget: string | null = null;

onMount(() => {
  if (post) document.title = formatTitle(post.title);
});

function closeDrawer(restoreFocus = false) {
  drawerOpen = false;
  if (!restoreFocus) return;
  // The toggle is inert while the drawer is open, so focus after the update.
  void tick().then(() => toggle?.focus());
}

function openDrawer() {
  drawerOpen = true;
  void tick().then(() => tocNav?.querySelector("a")?.focus());
}

function toggleDrawer() {
  if (drawerOpen) closeDrawer(true);
  else openDrawer();
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === "Escape" && drawerOpen) closeDrawer(true);
}

// A contents click scrolls like a footnote pair, and closes the drawer so
// the target is visible.
function flashContents(event: MouseEvent) {
  const link = event.currentTarget;
  if (!(link instanceof HTMLAnchorElement)) return;
  // Stop the default jump immediately. The shared scroll starts after the
  // drawer releases the scroll lock.
  event.preventDefault();
  closeDrawer();
  // Follow the chosen entry, not the sections the scroll passes, so the
  // indicator does not lag behind the click.
  navTarget = decodeURIComponent(link.hash.slice(1));
  activeId = navTarget;
  void tick().then(() =>
    reveal(event, link, () => {
      navTarget = null;
    }),
  );
}

// The post body is markdown compiled to Svelte, so the DOM is ready after mount.
$effect(() => {
  const element = article;
  if (!element) return;
  const headings = [...element.querySelectorAll<HTMLElement>("h2, h3")].filter(
    (heading) => heading.id,
  );
  for (const heading of headings) {
    if (heading.querySelector(".heading-anchor")) continue;
    const body = document.createElement("span");
    body.className = "flash-text";
    body.append(...heading.childNodes);
    heading.append(body);
    const anchor = document.createElement("a");
    anchor.className = "heading-anchor";
    anchor.href = `#${heading.id}`;
    anchor.setAttribute("aria-label", "Link to this section");
    anchor.textContent = "#";
    heading.append(anchor);
  }
  let section: string | null = null;
  toc = headings.map((heading) => {
    const depth = Number(heading.tagName.slice(1));
    if (depth === 2) section = heading.id;
    return {
      id: heading.id,
      text: (heading.querySelector(".flash-text")?.textContent ?? "").trim(),
      depth,
      section,
    };
  });
  // Wrap the footnote text in the shared text wrapper, so the flash hugs the
  // text instead of painting the whole line of the list item.
  for (const item of element.querySelectorAll(".footnotes li")) {
    const paragraph = item.querySelector("p");
    if (!paragraph || paragraph.querySelector(".flash-text")) continue;
    const body = document.createElement("span");
    body.className = "flash-text";
    body.append(...paragraph.childNodes);
    paragraph.append(body);
  }
  // Footnote pairs follow their in-page link through the shared reveal, which
  // flashes the link at once and the destination on arrival.
  const onFootnoteClick = (event: MouseEvent) => {
    const link =
      event.target instanceof Element
        ? event.target.closest('a[role="doc-noteref"], a[role="doc-backlink"]')
        : null;
    if (!(link instanceof HTMLAnchorElement)) return;
    reveal(event, link);
  };
  element.addEventListener("click", onFootnoteClick);

  // Mark the section at the top of the viewport in the contents.
  let frame = 0;
  const updateActive = () => {
    frame = 0;
    // The chosen entry stays current until the scroll reaches it.
    if (navTarget) return;
    let current: string | null = null;
    for (const heading of headings) {
      if (heading.getBoundingClientRect().top > ACTIVE_OFFSET) break;
      current = heading.id;
    }
    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (atBottom) current = headings.at(-1)?.id ?? current;
    activeId = current;
  };
  const onScroll = () => {
    if (frame) return;
    frame = window.requestAnimationFrame(updateActive);
  };
  updateActive();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  // A real scroll input takes over from the chosen entry.
  const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);
  const releaseNav = (event: Event) => {
    if (event instanceof KeyboardEvent && !SCROLL_KEYS.has(event.key)) return;
    navTarget = null;
  };
  window.addEventListener("wheel", releaseNav, { passive: true });
  window.addEventListener("touchmove", releaseNav, { passive: true });
  window.addEventListener("keydown", releaseNav);

  // The drawer is a small-screen control: close it once the sidebar appears.
  const desktop = window.matchMedia("(min-width: 64rem)");
  const onViewportChange = () => {
    if (desktop.matches) closeDrawer();
  };
  desktop.addEventListener("change", onViewportChange);

  return () => {
    window.cancelAnimationFrame(frame);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    window.removeEventListener("wheel", releaseNav);
    window.removeEventListener("touchmove", releaseNav);
    window.removeEventListener("keydown", releaseNav);
    desktop.removeEventListener("change", onViewportChange);
    element.removeEventListener("click", onFootnoteClick);
  };
});

// Keep the page behind the drawer from scrolling.
$effect(() => {
  document.documentElement.classList.toggle("toc-open", drawerOpen);
  return () => document.documentElement.classList.remove("toc-open");
});
</script>

<svelte:window onkeydown={onKeydown} />

<main class="reader writing-post">
  <PageBar current="writing" />
  {#if post}
    {@const Content = post.component}
    <div class="post-layout">
      <div class="post-main" inert={drawerOpen}>
        <header class="writing-header">
          <h1>{post.title}</h1>
          <p class="writing-meta">
            <time datetime={post.date}>{formatDate(post.date)}</time>
            {#if post.tags?.length}
              <span class="meta-divider" aria-hidden="true"></span>
              <span>{post.tags.join(", ")}</span>
            {/if}
          </p>
        </header>
        <article class="prose writing-prose" bind:this={article}>
          <Content />
        </article>
        <p class="writing-back">
          <a href="/writing/"><ArrowLeft size={16} aria-hidden="true" /> All writing</a>
        </p>
      </div>
      {#if toc.length > 1}
        <button
          bind:this={toggle}
          class="toc-toggle"
          type="button"
          aria-expanded={drawerOpen}
          aria-controls="post-toc"
          aria-label={drawerOpen ? "Close contents" : "Contents"}
          onclick={toggleDrawer}
        >
          {#if drawerOpen}
            <X size={18} aria-hidden="true" />
          {:else}
            <List size={18} aria-hidden="true" />
          {/if}
        </button>
        <button
          class="toc-overlay"
          class:toc-overlay--open={drawerOpen}
          type="button"
          tabindex="-1"
          aria-label="Close contents"
          onclick={() => closeDrawer(true)}
        ></button>
        <nav
          id="post-toc"
          class="post-toc"
          class:post-toc--open={drawerOpen}
          aria-label="Contents"
          bind:this={tocNav}
        >
          <div class="toc-head">
            <p>Contents</p>
          </div>
          <div class="toc-list" bind:this={tocList}>
            {#if stations.length > 1}
              <span class="toc-rail" aria-hidden="true" style:height={`${railHeight}px`}></span>
              {#each stations as station}
                <span
                  class="toc-stop"
                  class:toc-stop--current={station.id === activeId}
                  aria-hidden="true"
                  style:top={`${station.y}px`}
                ></span>
              {/each}
            {/if}
            <ol>
              {#each toc as entry}
                <li
                  data-depth={entry.depth}
                  class:toc-entry--in-section={entry.section === activeSectionId}
                >
                  <a
                    href={"#" + entry.id}
                    onclick={flashContents}
                    aria-current={activeId === entry.id ? "location" : undefined}
                  >
                    <span class="flash-text">{entry.text}</span>
                  </a>
                </li>
              {/each}
            </ol>
          </div>
        </nav>
      {/if}
    </div>
  {:else}
    <h1>Page not found</h1>
    <p class="page-note">No post matches this address. <a href="/writing/">Back to Writing</a>.</p>
  {/if}
</main>
