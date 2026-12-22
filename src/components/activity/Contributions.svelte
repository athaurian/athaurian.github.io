<script lang="ts">
import { onMount } from "svelte";
import type { ContributionCalendar } from "../../../worker/refresh";
import { formatNumber, plural } from "../../lib/plural";

let { contributions }: { contributions: ContributionCalendar } = $props();

let scroll = $state<HTMLElement>();

// The heatmap is wider than a phone screen, so anchor the initial scroll to
// the right edge.
onMount(() => {
  if (scroll) scroll.scrollLeft = scroll.scrollWidth;
});

// The first day may not be a Sunday, so shift it down to its weekday row.
const offset = $derived(new Date(`${contributions.days[0].date}T00:00:00Z`).getUTCDay());
const columns = $derived(Math.ceil((contributions.days.length + offset) / 7));

// The hue sweeps between the two golds across the year, and the level sets
// the intensity.
function tone(index: number): string {
  const column = Math.floor((index + offset) / 7);
  const t = columns > 1 ? column / (columns - 1) : 0;
  return `color-mix(in oklab, var(--color-logo) ${(t * 100).toFixed(1)}%, var(--color-institution))`;
}

function label(date: string, count: number): string {
  const day = new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
  return `${plural(count, "contribution")} on ${day}`;
}
</script>

<div class="contributions">
  <div class="contribution-scroll" bind:this={scroll}>
    <div
      class="contribution-grid"
      role="img"
      aria-label={`GitHub contributions in the last year: ${formatNumber(contributions.total)}`}
    >
      {#each contributions.days as day, index (day.date)}
        <span
          class="contribution-day"
          data-level={day.level}
          style:--tone={day.level > 0 ? tone(index) : null}
          style:grid-row-start={index === 0 ? offset + 1 : null}
          title={label(day.date, day.count)}
        ></span>
      {/each}
    </div>
  </div>
  <p class="contribution-total">
    {plural(contributions.total, "contribution")} in the last year
  </p>
</div>
