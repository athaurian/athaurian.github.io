<!-- Top bar for pages that stand on their own, without the identity rail. -->
<script lang="ts">
import { type RouteName, routes } from "../lib/pages";
import ThemeToggle from "./ThemeToggle.svelte";
import WallpaperLink from "./WallpaperLink.svelte";

let { current }: { current?: RouteName } = $props();
</script>

<header class="page-bar">
  <a class="page-bar-home" href="/" aria-label="athaurian, home">
    <span class="page-bar-avatar-frame">
      <img class="page-bar-avatar" src="/pfp.webp" alt="" width="40" height="40" decoding="async" />
    </span>
  </a>
  <div class="page-bar-actions">
    <nav class="site-nav" aria-label="Site">
      {#each routes as route}
        <a href={route.path} aria-current={current === route.name ? 'page' : undefined}>{route.title}</a>
      {/each}
    </nav>
    <div class="page-bar-icons">
      <WallpaperLink />
      <ThemeToggle />
    </div>
  </div>
</header>
