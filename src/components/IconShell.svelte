<!-- Shared decorative SVG wrapper for the brand marks. -->
<script lang="ts">
import type { Snippet } from "svelte";

let { size, viewBox, children }: { size?: number; viewBox: string; children?: Snippet } = $props();
</script>

<svg
  width={size}
  height={size}
  viewBox={viewBox}
  fill="currentColor"
  aria-hidden="true"
  focusable="false"
>
  {@render children?.()}
</svg>
