<script lang="ts">
import { onMount } from "svelte";
import About from "./About.svelte";
import Home from "./Home.svelte";
import PageBar from "./PageBar.svelte";
import Projects from "./Projects.svelte";
import { formatTitle, pages, siteName } from "./pages";
import { routeFromPath } from "./route";
import Writing from "./Writing.svelte";
import WritingPost from "./WritingPost.svelte";

const route = routeFromPath(window.location.pathname);

onMount(() => {
  const { name } = route;
  if (name === "home") {
    document.title = siteName;
  } else if (name !== "writing-post") {
    // A post sets its own title from its frontmatter.
    document.title = formatTitle(pages[name]?.title ?? pages.missing.title);
  }

  // Prefetch both wallpapers while idle so a system theme change does not pop in.
  const prefetched: HTMLImageElement[] = [];
  const prefetchWallpapers = () => {
    for (const src of ["/wallpaper-light.webp", "/wallpaper-dark.webp"]) {
      const image = new Image();
      image.src = src;
      prefetched.push(image);
    }
  };

  let cancelPrefetch: () => void;
  if ("requestIdleCallback" in window) {
    const idleId = window.requestIdleCallback(prefetchWallpapers, { timeout: 2500 });
    cancelPrefetch = () => window.cancelIdleCallback(idleId);
  } else {
    const timeoutId = setTimeout(prefetchWallpapers, 1200);
    cancelPrefetch = () => clearTimeout(timeoutId);
  }

  return () => {
    cancelPrefetch();
    prefetched.length = 0;
  };
});
</script>

<div class="watermarks" aria-hidden="true">
  <span class="watermark watermark--tl"></span>
  <span class="watermark watermark--tr"></span>
  <span class="watermark watermark--bl"></span>
  <span class="watermark watermark--br"></span>
</div>
<div class="content">
  {#if route.name === 'home'}
    <Home />
  {:else if route.name === 'about'}
    <About />
  {:else if route.name === 'projects'}
    <Projects />
  {:else if route.name === 'writing'}
    <Writing />
  {:else if route.name === 'writing-post'}
    <WritingPost slug={route.slug} />
  {:else}
    <main class="reader">
      <PageBar />
      <h1>Page not found</h1>
      <p class="page-note">That link doesn't point anywhere. <a href="/">Go home</a>.</p>
    </main>
  {/if}
</div>
