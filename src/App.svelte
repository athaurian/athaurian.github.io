<script lang="ts">
import { onMount } from "svelte";
import PageBar from "./components/PageBar.svelte";
import { formatTitle, pages, siteName } from "./lib/pages";
import { warmPageAssets } from "./lib/preload";
import { routeFromPath } from "./lib/route";
import About from "./pages/About.svelte";
import Gallery from "./pages/Gallery.svelte";
import Home from "./pages/Home.svelte";
import Projects from "./pages/Projects.svelte";
import Writing from "./pages/Writing.svelte";
import WritingPost from "./pages/WritingPost.svelte";

const route = routeFromPath(window.location.pathname);

onMount(() => {
  const { name } = route;
  if (name === "home") {
    document.title = siteName;
  } else if (name !== "writing-post") {
    // A post sets its own title from its frontmatter.
    document.title = formatTitle(pages[name]?.title ?? pages.missing.title);
  }

  // Warm the wallpapers and the other routes' images while idle, so a theme
  // change or a navigation paints at once.
  const prefetched: HTMLImageElement[] = [];
  const prefetchAssets = () => {
    for (const src of ["/wallpaper-light.webp", "/wallpaper-dark.webp"]) {
      const image = new Image();
      image.src = src;
      prefetched.push(image);
    }
    prefetched.push(...warmPageAssets());
  };

  let cancelPrefetch: () => void;
  if ("requestIdleCallback" in window) {
    const idleId = window.requestIdleCallback(prefetchAssets, { timeout: 2500 });
    cancelPrefetch = () => window.cancelIdleCallback(idleId);
  } else {
    const timeoutId = setTimeout(prefetchAssets, 1200);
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
  {:else if route.name === 'gallery'}
    <Gallery />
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
