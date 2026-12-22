<!-- Link to the sharp original wallpaper for the current theme. -->
<script lang="ts">
import { Eye } from "@lucide/svelte";
import { onMount } from "svelte";

const originals = {
  light:
    "https://github.com/athaurian/athaurian.github.io/blob/main/wallpapers/background-white-plum-blossoms-watercolor-sharp.webp",
  dark: "https://github.com/athaurian/athaurian.github.io/blob/main/wallpapers/background-white-blossoms-black-sharp.webp",
} as const;

type Theme = keyof typeof originals;

let theme = $state<Theme>(document.documentElement.dataset.theme === "dark" ? "dark" : "light");

onMount(() => {
  const root = document.documentElement;
  const sync = () => {
    theme = root.dataset.theme === "dark" ? "dark" : "light";
  };
  // The theme toggle changes the attribute directly, so watch it.
  const observer = new MutationObserver(sync);
  observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  sync();
  return () => observer.disconnect();
});
</script>

<a
  class="wallpaper-link"
  href={originals[theme]}
  target="_blank"
  rel="noreferrer"
  aria-label="View the original wallpaper"
  title="View the original wallpaper"
>
  <Eye size={17} aria-hidden="true" />
</a>
