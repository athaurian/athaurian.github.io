<script lang="ts">
import katex from "katex";
import "katex/dist/katex.min.css";
import { katexOptions } from "../lib/markdown";

let { text }: { text: string } = $props();

interface Part {
  math: boolean;
  value: string;
}

// Frontmatter is not Markdown, so descriptions write math as plain $...$.
const parts = $derived.by((): Part[] => {
  const result: Part[] = [];
  let last = 0;
  for (const match of text.matchAll(/\$([^$]+)\$/g)) {
    if (match.index > last) result.push({ math: false, value: text.slice(last, match.index) });
    result.push({ math: true, value: match[1] });
    last = match.index + match[0].length;
  }
  if (last < text.length) result.push({ math: false, value: text.slice(last) });
  return result;
});

const render = (value: string) => katex.renderToString(value, katexOptions);
</script>

{#each parts as part}
  {#if part.math}
    <span class="math math-inline" translate="no">{@html render(part.value)}</span>
  {:else}
    {part.value}
  {/if}
{/each}
