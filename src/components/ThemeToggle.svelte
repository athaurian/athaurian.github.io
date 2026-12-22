<script lang="ts">
import { onMount, tick } from "svelte";

// Material's theme-light-dark pair, the same icons the docs theme uses.
const moonIcon =
  "M12 18c-.89 0-1.74-.2-2.5-.55C11.56 16.5 13 14.42 13 12s-1.44-4.5-3.5-5.45C10.26 6.2 11.11 6 12 6a6 6 0 0 1 6 6 6 6 0 0 1-6 6m8-9.31V4h-4.69L12 .69 8.69 4H4v4.69L.69 12 4 15.31V20h4.69L12 23.31 15.31 20H20v-4.69L23.31 12z";
const sunIcon =
  "M12 8a4 4 0 0 0-4 4 4 4 0 0 0 4 4 4 4 0 0 0 4-4 4 4 0 0 0-4-4m0 10a6 6 0 0 1-6-6 6 6 0 0 1 6-6 6 6 0 0 1 6 6 6 6 0 0 1-6 6m8-9.31V4h-4.69L12 .69 8.69 4H4v4.69L.69 12 4 15.31V20h4.69L12 23.31 15.31 20H20v-4.69L23.31 12z";

type Theme = "light" | "dark";

const readStoredTheme = (): Theme | null => {
  try {
    const value = localStorage.getItem("theme");
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
};

let theme = $state<Theme>(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
let transitionId = 0;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const icon = $derived(theme === "dark" ? moonIcon : sunIcon);
const label = $derived(theme === "dark" ? "Switch to light theme" : "Switch to dark theme");

const applyTheme = (next: Theme) => {
  document.documentElement.dataset.theme = next;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute(
      "content",
      getComputedStyle(document.documentElement).getPropertyValue("--color-bg").trim(),
    );
  }
  theme = next;
  return tick();
};

const toggle = () => {
  const next: Theme = theme === "dark" ? "light" : "dark";

  try {
    localStorage.setItem("theme", next);
  } catch {
    // Ignore storage failures so the theme still switches.
  }

  if (!document.startViewTransition || reducedMotion.matches) {
    applyTheme(next);
    return;
  }

  const root = document.documentElement;
  const id = ++transitionId;
  root.classList.add("theme-switching");

  const finish = () => {
    if (id !== transitionId) return;
    root.classList.remove("theme-switching");
  };

  try {
    const transition = document.startViewTransition(() => applyTheme(next));
    transition.finished.then(finish, finish);
  } catch {
    finish();
    applyTheme(next);
  }
};

onMount(() => {
  // Keep the icon in sync with the inline script when the system theme changes
  // and the visitor has not made a choice.
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const followSystemTheme = (event: MediaQueryListEvent) => {
    if (readStoredTheme()) return;
    applyTheme(event.matches ? "dark" : "light");
  };
  media.addEventListener("change", followSystemTheme);
  return () => media.removeEventListener("change", followSystemTheme);
});
</script>

<button
  class="theme-toggle"
  type="button"
  onclick={toggle}
  aria-label={label}
  title={label}
>
  <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d={icon} />
  </svg>
</button>
