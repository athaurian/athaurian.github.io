<!-- Types the name on mount, then blinks the cursor. -->
<script lang="ts">
import { onMount } from "svelte";

let { pseudonym }: { pseudonym: string } = $props();

let typed = $state("");
const done = $derived(typed === pseudonym);

onMount(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduced.matches) {
    typed = pseudonym;
    return;
  }
  let i = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const tick = () => {
    i++;
    typed = pseudonym.slice(0, i);
    if (i < pseudonym.length) timer = setTimeout(tick, 40 + Math.random() * 160);
  };
  timer = setTimeout(tick, 300);
  return () => clearTimeout(timer);
});
</script>

<h1 id="home-title" class="site-name" aria-label={pseudonym}>{typed}<span class="cursor" class:blink={done} aria-hidden="true">_</span></h1>

<style>
  .cursor {
    margin-left: var(--space-1);
    color: var(--color-text-secondary);
  }
  .cursor.blink {
    animation: cursor-blink 1.1s steps(1, end) infinite;
  }
  @keyframes cursor-blink {
    0%, 48% { opacity: 1; }
    49%, 100% { opacity: 0; }
  }
  @media (prefers-reduced-motion: reduce) {
    .cursor.blink { animation: none; }
  }
</style>
