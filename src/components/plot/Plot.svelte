<script lang="ts">
import MathText from "../MathText.svelte";

interface Curve {
  fn: (x: number) => number;
  label?: string;
  dash?: boolean;
}

interface Point {
  x: number;
  y: number;
  label?: string;
  open?: boolean;
}

interface Asymptote {
  x?: number;
  y?: number;
  label?: string;
}

let {
  series,
  domain,
  range,
  points = [],
  asymptotes = [],
  height = 260,
  caption,
}: {
  series: Curve[];
  domain: [number, number];
  range?: [number, number];
  points?: Point[];
  asymptotes?: Asymptote[];
  height?: number;
  caption?: string;
} = $props();

const width = 640;
const margin = { top: 16, right: 20, bottom: 30, left: 44 };
const plotWidth = width - margin.left - margin.right;
const plotHeight = $derived(height - margin.top - margin.bottom);
const uid = $props.id();

const x0 = $derived(domain[0]);
const x1 = $derived(domain[1]);

function niceStep(span: number): number {
  const rough = span / 6;
  const power = 10 ** Math.floor(Math.log10(rough));
  const scaled = rough / power;
  const step = scaled >= 5 ? 5 : scaled >= 2 ? 2 : 1;
  return step * power;
}

function ticks(from: number, to: number): number[] {
  const step = niceStep(to - from);
  const start = Math.ceil(from / step) * step;
  const values: number[] = [];
  for (let value = start; value <= to + step / 1000; value += step) {
    values.push(Math.abs(value) < step / 1000 ? 0 : Number(value.toFixed(6)));
  }
  return values;
}

const drawing = $derived.by(() => {
  const sampleCount = 1200;
  const sampled = series.map((curve) => {
    const values: { x: number; y: number }[] = [];
    for (let index = 0; index <= sampleCount; index++) {
      const x = x0 + ((x1 - x0) * index) / sampleCount;
      const y = curve.fn(x);
      values.push({ x, y: Number.isFinite(y) ? y : Number.NaN });
    }
    return values;
  });

  let y0: number;
  let y1: number;
  if (range) {
    [y0, y1] = range;
  } else {
    const finite = sampled
      .flat()
      .map((point) => point.y)
      .filter(Number.isFinite);
    if (finite.length === 0) {
      // Nothing plottable, fall back to a unit range instead of producing NaN.
      y0 = -1;
      y1 = 1;
    } else {
      const low = Math.max(Math.min(...finite), -8);
      const high = Math.min(Math.max(...finite), 8);
      const pad = (high - low || 1) * 0.08;
      y0 = low - pad;
      y1 = high + pad;
    }
  }

  const sx = (x: number) => margin.left + ((x - x0) / (x1 - x0)) * plotWidth;
  const sy = (y: number) => margin.top + ((y1 - y) / (y1 - y0)) * plotHeight;

  const curves = sampled.map((values) => {
    let path = "";
    let previous: number | undefined;
    for (const point of values) {
      if (!Number.isFinite(point.y)) {
        previous = undefined;
        continue;
      }
      const px = sx(point.x);
      const py = sy(point.y);
      // A jump larger than the canvas is a pole, not a line.
      if (previous === undefined || Math.abs(py - previous) > plotHeight) {
        path += `M${px.toFixed(1)} ${py.toFixed(1)}`;
      } else {
        path += `L${px.toFixed(1)} ${py.toFixed(1)}`;
      }
      previous = py;
    }
    return path;
  });

  return { y0, y1, sx, sy, curves, xTicks: ticks(x0, x1), yTicks: ticks(y0, y1) };
});

const summary = $derived(
  [
    series
      .map((curve) => curve.label)
      .filter(Boolean)
      .join(", "),
    asymptotes.length ? "with asymptotes marked" : "",
  ]
    .filter(Boolean)
    .join(" "),
);
</script>

<figure class="plot">
  <svg viewBox="0 0 {width} {height}" role="img" aria-label={summary || "Function plot"}>
    <defs>
      <clipPath id={uid}>
        <rect x={margin.left} y={margin.top} width={plotWidth} height={plotHeight} />
      </clipPath>
    </defs>
    <g class="plot-grid">
      {#each drawing.xTicks as tick}
        <line
          x1={drawing.sx(tick)}
          x2={drawing.sx(tick)}
          y1={margin.top}
          y2={margin.top + plotHeight}
        />
        <text x={drawing.sx(tick)} y={margin.top + plotHeight + 16} text-anchor="middle">{tick}</text>
      {/each}
      {#each drawing.yTicks as tick}
        <line
          x1={margin.left}
          x2={margin.left + plotWidth}
          y1={drawing.sy(tick)}
          y2={drawing.sy(tick)}
        />
        <text x={margin.left - 8} y={drawing.sy(tick) + 3} text-anchor="end">{tick}</text>
      {/each}
    </g>
    <g class="plot-axes">
      {#if drawing.y0 <= 0 && drawing.y1 >= 0}
        <line
          x1={margin.left}
          x2={margin.left + plotWidth}
          y1={drawing.sy(0)}
          y2={drawing.sy(0)}
        />
      {/if}
      {#if x0 <= 0 && x1 >= 0}
        <line
          x1={drawing.sx(0)}
          x2={drawing.sx(0)}
          y1={margin.top}
          y2={margin.top + plotHeight}
        />
      {/if}
    </g>
    <g clip-path="url(#{uid})">
      {#each drawing.curves as path, index}
        <path d={path} class="plot-curve" class:dashed={series[index].dash} />
      {/each}
      {#each asymptotes as line}
        {#if line.x !== undefined}
          <line
            class="plot-asymptote"
            x1={drawing.sx(line.x)}
            x2={drawing.sx(line.x)}
            y1={margin.top}
            y2={margin.top + plotHeight}
          />
        {/if}
        {#if line.y !== undefined}
          <line
            class="plot-asymptote"
            x1={margin.left}
            x2={margin.left + plotWidth}
            y1={drawing.sy(line.y)}
            y2={drawing.sy(line.y)}
          />
        {/if}
      {/each}
    </g>
    {#each points as point}
      {#if point.y >= drawing.y0 && point.y <= drawing.y1}
        <circle
          class="plot-point"
          class:open={point.open}
          cx={drawing.sx(point.x)}
          cy={drawing.sy(point.y)}
          r={4}
        />
        {#if point.label}
          <text class="plot-label" x={drawing.sx(point.x) + 8} y={drawing.sy(point.y) - 8}
            >{point.label}</text
          >
        {/if}
      {/if}
    {/each}
    {#each asymptotes as line}
      {#if line.label && line.x !== undefined}
        <text class="plot-label" x={drawing.sx(line.x) + 6} y={margin.top + 12}>{line.label}</text>
      {/if}
    {/each}
  </svg>
  {#if series.some((curve) => curve.label)}
    <ul class="plot-legend">
      {#each series as curve}
        {#if curve.label}
          <li>
            <span class="plot-swatch" class:dashed={curve.dash}></span>
            <MathText text={curve.label} />
          </li>
        {/if}
      {/each}
    </ul>
  {/if}
  {#if caption}
    <figcaption><MathText text={caption} /></figcaption>
  {/if}
</figure>