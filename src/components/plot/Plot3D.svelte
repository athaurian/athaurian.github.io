<script lang="ts">
import { untrack } from "svelte";
import MathText from "../MathText.svelte";

interface Surface {
  fn: (u: number, v: number) => [number, number, number];
  u: [number, number];
  v: [number, number];
  levels?: number[];
  // Drop quads whose outward normal faces away from the camera. Only valid for
  // closed surfaces with a consistent outward orientation.
  cull?: boolean;
}

let {
  surfaces,
  height = 320,
  yaw: initialYaw = -35,
  pitch: initialPitch = 24,
  segments = 24,
  caption,
}: {
  surfaces: Surface[];
  height?: number;
  yaw?: number;
  pitch?: number;
  segments?: number;
  caption?: string;
} = $props();

const width = 640;
const margin = 30;
const toRad = (degrees: number) => (degrees * Math.PI) / 180;

// The angles are starting points. Dragging and arrow keys move from there.
let yaw = $state(untrack(() => initialYaw));
let pitch = $state(untrack(() => initialPitch));
let drag: { x: number; y: number; yaw: number; pitch: number } | null = null;

type V3 = [number, number, number];
interface Quad {
  kind: "quad";
  d: string;
  fill: string;
  depth: number;
  levels: string[];
}
interface AxisSegment {
  kind: "axis";
  d: string;
  depth: number;
}
interface AxisLabel {
  kind: "label";
  x: number;
  y: number;
  text: string;
  depth: number;
}
type Drawable = Quad | AxisSegment | AxisLabel;
// Orthographic camera. Yaw turns around the vertical axis, pitch tilts it.
// The result is [screen x, screen y (up), depth into the screen].
const project = (point: V3, yawRad: number, pitchRad: number): V3 => {
  const cy = Math.cos(yawRad);
  const sy = Math.sin(yawRad);
  const cp = Math.cos(pitchRad);
  const sp = Math.sin(pitchRad);
  const x = point[0] * cy - point[1] * sy;
  const y = point[0] * sy + point[1] * cy;
  return [x, y * sp + point[2] * cp, y * cp - point[2] * sp];
};

const subtract = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const length = (vector: V3) => Math.hypot(vector[0], vector[1], vector[2]);
const fixed = (value: number) => value.toFixed(1);

const geometry = $derived.by(() => {
  const yawRad = toRad(yaw);
  const pitchRad = toRad(pitch);

  const grids = surfaces.map((surface) => {
    const rows: (V3 | null)[][] = [];
    for (let i = 0; i <= segments; i++) {
      const u = surface.u[0] + ((surface.u[1] - surface.u[0]) * i) / segments;
      const row: (V3 | null)[] = [];
      for (let j = 0; j <= segments; j++) {
        const v = surface.v[0] + ((surface.v[1] - surface.v[0]) * j) / segments;
        const point = surface.fn(u, v);
        row.push(point.every((value) => Number.isFinite(value)) ? point : null);
      }
      rows.push(row);
    }
    return { surface, rows };
  });

  // Normalize the data box so the camera works in comparable units.
  const min: V3 = [Infinity, Infinity, Infinity];
  const max: V3 = [-Infinity, -Infinity, -Infinity];
  for (const { rows } of grids) {
    for (const row of rows) {
      for (const point of row) {
        if (!point) continue;
        for (let k = 0; k < 3; k++) {
          min[k] = Math.min(min[k], point[k]);
          max[k] = Math.max(max[k], point[k]);
        }
      }
    }
  }
  if (!Number.isFinite(min[0])) return { items: [] as Drawable[] };

  const center: V3 = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2];
  const half = Math.max((max[0] - min[0]) / 2, (max[1] - min[1]) / 2, (max[2] - min[2]) / 2) || 1;
  const normalize = (point: V3): V3 => [
    (point[0] - center[0]) / half,
    (point[1] - center[1]) / half,
    (point[2] - center[2]) / half,
  ];

  // Project everything, then fit the result into the canvas.
  const projected = grids.map(({ surface, rows }) => ({
    surface,
    rows: rows.map((row) =>
      row.map((point) =>
        point ? { screen: project(normalize(point), yawRad, pitchRad), z: point[2] } : null,
      ),
    ),
  }));

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  const include = (point: V3) => {
    minX = Math.min(minX, point[0]);
    maxX = Math.max(maxX, point[0]);
    minY = Math.min(minY, point[1]);
    maxY = Math.max(maxY, point[1]);
  };
  for (const { rows } of projected) {
    for (const row of rows) {
      for (const point of row) {
        if (point) include(point.screen);
      }
    }
  }
  const axisEnds: V3[] = [
    [1.25, 0, 0],
    [-1.25, 0, 0],
    [0, 1.25, 0],
    [0, -1.25, 0],
    [0, 0, 1.25],
    [0, 0, -1.25],
  ];
  for (const end of axisEnds) include(project(end, yawRad, pitchRad));

  const scale = Math.min(
    (width - 2 * margin) / (maxX - minX),
    (height - 2 * margin) / (maxY - minY),
  );
  const offsetX = width / 2 - (scale * (minX + maxX)) / 2;
  const offsetY = height / 2 + (scale * (minY + maxY)) / 2;
  const toScreen = (point: V3): [number, number] => [
    offsetX + scale * point[0],
    offsetY - scale * point[1],
  ];

  // Light from the upper left, slightly in front of the viewer.
  const light: V3 = [-0.35, 0.7, -0.6];
  const lightLength = length(light);

  const items: Drawable[] = [];
  for (const { surface, rows } of projected) {
    for (let i = 0; i < segments; i++) {
      for (let j = 0; j < segments; j++) {
        const corners = [rows[i][j], rows[i + 1][j], rows[i + 1][j + 1], rows[i][j + 1]];
        if (corners.some((corner) => !corner)) continue;
        const [p0, p1, p2, p3] = corners as NonNullable<(typeof corners)[number]>[];
        const depth = (p0.screen[2] + p1.screen[2] + p2.screen[2] + p3.screen[2]) / 4;
        const normal = cross(subtract(p1.screen, p0.screen), subtract(p3.screen, p0.screen));
        const normalLength = length(normal);
        // The projection flips handedness, so a front-facing quad of an
        // outward-oriented surface has a positive normal depth. Cull only when
        // the caller opted in.
        if (surface.cull && normalLength > 0 && normal[2] < 0) continue;
        const intensity =
          normalLength === 0
            ? 0.5
            : Math.abs(
                (normal[0] * light[0] + normal[1] * light[1] + normal[2] * light[2]) /
                  (normalLength * lightLength),
              );
        const screen = [p0, p1, p2, p3].map((corner) => toScreen(corner.screen));
        const d = `M ${screen.map((point) => `${fixed(point[0])} ${fixed(point[1])}`).join(" L ")} Z`;

        // Iso-z level curves, drawn on the cell that they cross.
        const levels: string[] = [];
        for (const level of surface.levels ?? []) {
          const crossings: [number, number][] = [];
          for (let edge = 0; edge < 4; edge++) {
            const a = corners[edge] as NonNullable<(typeof corners)[number]>;
            const b = corners[(edge + 1) % 4] as NonNullable<(typeof corners)[number]>;
            const za = a.z - level;
            const zb = b.z - level;
            if (za * zb > 0 || (za === 0 && zb === 0)) continue;
            const t = za === zb ? 0.5 : za / (za - zb);
            const sa = toScreen(a.screen);
            const sb = toScreen(b.screen);
            crossings.push([sa[0] + (sb[0] - sa[0]) * t, sa[1] + (sb[1] - sa[1]) * t]);
          }
          if (crossings.length >= 2) {
            levels.push(
              `M ${fixed(crossings[0][0])} ${fixed(crossings[0][1])} L ${fixed(crossings[1][0])} ${fixed(crossings[1][1])}`,
            );
          }
        }

        const shade = Math.round(15 + 45 * intensity);
        items.push({
          kind: "quad",
          d,
          fill: `color-mix(in srgb, var(--color-logo) ${shade}%, var(--color-bg))`,
          depth,
          levels,
        });
      }
    }
  }

  const axisSegments = 12;
  for (const { end, label } of [
    { end: [1.25, 0, 0], label: "x" },
    { end: [0, 1.25, 0], label: "y" },
    { end: [0, 0, 1.25], label: "z" },
  ] as { end: V3; label: string }[]) {
    const tipProjected = project(end, yawRad, pitchRad);
    const tip = toScreen(tipProjected);
    const tail = toScreen(project([-end[0], -end[1], -end[2]] as V3, yawRad, pitchRad));
    // Push the label out along the axis, so it clears the line at any angle.
    const dx = tip[0] - tail[0];
    const dy = tip[1] - tail[1];
    const span = Math.hypot(dx, dy) || 1;
    items.push({
      kind: "label",
      x: tip[0] + (dx / span) * 12,
      y: tip[1] + (dy / span) * 12 + 4,
      text: label,
      // Sorted with the quads: a nearer surface paints over the label.
      depth: tipProjected[2],
    });
    // Each axis is split into segments and depth-sorted with the quads, so a
    // surface hides the axis behind it but not the part in front of it.
    for (let index = 0; index < axisSegments; index++) {
      const from = project(
        end.map((value) => value * ((2 * index) / axisSegments - 1)) as V3,
        yawRad,
        pitchRad,
      );
      const to = project(
        end.map((value) => value * ((2 * (index + 1)) / axisSegments - 1)) as V3,
        yawRad,
        pitchRad,
      );
      const a = toScreen(from);
      const b = toScreen(to);
      items.push({
        kind: "axis",
        d: `M ${fixed(a[0])} ${fixed(a[1])} L ${fixed(b[0])} ${fixed(b[1])}`,
        depth: (from[2] + to[2]) / 2,
      });
    }
  }

  items.sort((a, b) => b.depth - a.depth);
  return { items };
});

function onpointerdown(event: PointerEvent) {
  if (event.button !== 0) return;
  drag = { x: event.clientX, y: event.clientY, yaw, pitch };
  (event.currentTarget as Element).setPointerCapture(event.pointerId);
}

function onpointermove(event: PointerEvent) {
  if (!drag) return;
  yaw = drag.yaw + (event.clientX - drag.x) * 0.4;
  pitch = Math.max(-85, Math.min(85, drag.pitch + (event.clientY - drag.y) * 0.4));
}

function onpointerup(event: PointerEvent) {
  if (!drag) return;
  drag = null;
  (event.currentTarget as Element).releasePointerCapture(event.pointerId);
}

function onkeydown(event: KeyboardEvent) {
  const step = event.shiftKey ? 15 : 5;
  if (event.key === "ArrowLeft") yaw -= step;
  else if (event.key === "ArrowRight") yaw += step;
  else if (event.key === "ArrowUp") pitch = Math.min(85, pitch + step);
  else if (event.key === "ArrowDown") pitch = Math.max(-85, pitch - step);
  else return;
  event.preventDefault();
}
</script>

<figure class="plot3d">
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <div
    class="plot3d-stage"
    role="application"
    aria-label={caption ?? "Rotatable three-dimensional surface plot"}
    tabindex="0"
    onpointerdown={onpointerdown}
    onpointermove={onpointermove}
    onpointerup={onpointerup}
    onpointercancel={onpointerup}
    onkeydown={onkeydown}
  >
    <svg viewBox="0 0 {width} {height}" aria-hidden="true">
      {#each geometry.items as item}
        {#if item.kind === "axis"}
          <path class="plot3d-axis" d={item.d} />
        {:else if item.kind === "label"}
          <text class="plot3d-label" x={item.x} y={item.y} text-anchor="middle">{item.text}</text>
        {:else}
          <path class="plot3d-quad" d={item.d} style="fill: {item.fill};" />
          {#each item.levels as level}
            <path class="plot3d-level" d={level} />
          {/each}
        {/if}
      {/each}
    </svg>
  </div>
  {#if caption}
    <figcaption><MathText text={caption} /></figcaption>
  {/if}
</figure>