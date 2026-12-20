<!-- Projects page. Edit the list below. -->
<script lang="ts">
import { ArrowUpRight, ChevronDown } from "@lucide/svelte";
import { onMount } from "svelte";
import found404Icon from "./assets/projects/404found.svg?raw";
import calibreCalpdfIcon from "./assets/projects/calibre-calpdf.svg?raw";
import calpdfIcon from "./assets/projects/calpdf.svg?raw";
import clipboardPickerIcon from "./assets/projects/clipboard-picker.svg?raw";
import dotfilesIcon from "./assets/projects/dotfiles.svg?raw";
import forgeIcon from "./assets/projects/forge.svg?raw";
import grafitIcon from "./assets/projects/grafit.svg?raw";
import sessionManagerIcon from "./assets/projects/session-manager.svg?raw";
import found404Shot from "./assets/projects/shots/404found.webp";
import calibreCalpdfShot from "./assets/projects/shots/calibre-calpdf.webp";
import dotfilesShot from "./assets/projects/shots/dotfiles.webp";
import grafitShot from "./assets/projects/shots/grafit.webp";
import PageBar from "./PageBar.svelte";
import { techIcons } from "./tech-icons";

interface Project {
  label: string;
  summary: string;
  description: string;
  stack: string[];
  link: string;
  icon: string;
  shot?: string;
}

const projects: Project[] = [
  {
    label: "dotfiles",
    summary: "My entire desktop setup",
    description:
      "I've been exploring Linux since high school, and its customizability is what kept me around. I really enjoy having control over my desktop environment. This repository is a collection of my configurations, scripts, and supporting tools managed through chezmoi.",
    stack: ["chezmoi", "Sway", "i3", "Neovim"],
    link: "https://athaurian.github.io/dotfiles/",
    icon: dotfilesIcon,
    shot: dotfilesShot,
  },
  {
    label: "grafit",
    summary: "A browser-local study navigator for Fasilkom UI courses",
    description:
      "Keeping up with university coursework can be difficult when the connections between topics aren't always apparent. In Fasilkom UI, it's easy to fall behind without realizing that a topic you're struggling with depends on concepts you were supposed to learn earlier. I wanted a better way to see those connections and keep track of what I should be studying.",
    stack: ["React", "Vite", "FastAPI"],
    link: "https://athaurian.github.io/grafit/",
    icon: grafitIcon,
    shot: grafitShot,
  },
  {
    label: "404found",
    summary: "A Lost & Found web app for Fasilkom UI students",
    description:
      "I took part in RISTEK Open Class 2026 partly because I wanted to learn more about web development and get a closer look at what the organization does. 404found was my project for the program.",
    stack: ["React", "Express", "Prisma", "PostgreSQL"],
    link: "https://athaurian.github.io/404found/",
    icon: found404Icon,
    shot: found404Shot,
  },
  {
    label: "calibre-calpdf",
    summary: "A Calibre interface plugin for the calpdf toolkit",
    description:
      "Editing PDFs shouldn't require installing a heavyweight application just to make a small change. Replacing a book cover or adjusting its table of contents is a fairly ordinary task, yet the usual tools can make it feel unnecessarily involved. I wanted a more convenient way to handle these operations within Calibre.",
    stack: ["Python", "Calibre", "qpdf"],
    link: "https://github.com/athaurian/calibre-calpdf",
    icon: calibreCalpdfIcon,
    shot: calibreCalpdfShot,
  },
  {
    label: "calpdf",
    summary: "A simple PDF toolkit to run alongside Calibre",
    description:
      "A command-line PDF toolkit for inspecting, sanitizing, and repairing documents. It downloads and swaps covers, exports and rewrites bookmarks, optimizes files with qpdf, and backs up every in-place edit.",
    stack: ["Python", "qpdf"],
    link: "https://athaurian.github.io/calpdf/",
    icon: calpdfIcon,
  },
  {
    label: "forge",
    summary: "My Arch Linux package repository",
    description:
      "My Arch Linux package repository for my own tools and patched packages. Everything is GPG-signed, published to GitHub Pages automatically, and built for x86-64-v3 CPUs.",
    stack: ["Arch Linux", "pacman", "GPG"],
    link: "https://github.com/athaurian/forge",
    icon: forgeIcon,
  },
  {
    label: "session-manager",
    summary: "Save and restore a Sway or i3 desktop session",
    description:
      "Saves a Sway or i3 desktop session and restores it later, including the window layout and terminal state. My dotfiles call it on power-off so the next login can offer the session back.",
    stack: ["Python", "Sway", "i3"],
    link: "https://github.com/athaurian/session-manager",
    icon: sessionManagerIcon,
  },
  {
    label: "clipboard-picker",
    summary: "A clipboard history picker for Wayland",
    description:
      "A clipboard history picker for Wayland built around cliphist, fzf, and kitty. It previews text, binary payloads, and inline images, then copies an entry back or deletes it in place.",
    stack: ["Python", "fzf", "cliphist"],
    link: "https://github.com/athaurian/clipboard-picker",
    icon: clipboardPickerIcon,
  },
];

// The page is image-led, so projects without a screenshot are left to the GitHub link.
type ProjectWithShot = Project & { shot: string };

const visibleProjects = projects.filter((project): project is ProjectWithShot =>
  Boolean(project.shot),
);

// The one open card, tracked from toggle events so the highlight, dim, and
// inert lockout clear the moment it is dismissed, whatever the CSS layer does.
let openId = $state<string | null>(null);

const syncInert = (id: string | null) => {
  const trigger = id
    ? document.querySelector<HTMLElement>(`.project-summary[popovertarget="${id}"]`)
    : null;
  for (const el of document.querySelectorAll<HTMLElement>("a, button")) {
    if (el === trigger || el.closest(".project-popover")) continue;
    el.inert = Boolean(id);
  }
};

// Mark whether the popover ended up above its trigger, so the origin and
// shadow can follow the placement.
const markPlacement = (id: string) => {
  const popover = document.getElementById(id);
  const trigger = document.querySelector<HTMLElement>(`.project-summary[popovertarget="${id}"]`);
  if (!popover || !trigger) return;
  const p = popover.getBoundingClientRect();
  const s = trigger.getBoundingClientRect();
  popover.classList.toggle("is-above", p.bottom <= s.top);
};

// Single entry point for the open state. The highlight, the dim, and the
// inert lockout all derive from it.
const setOpen = (next: string | null) => {
  for (const popover of document.querySelectorAll<HTMLElement>(".project-popover:popover-open")) {
    if (popover.id !== next) popover.hidePopover();
  }
  if (next === null) {
    const active = document.activeElement;
    if (active instanceof HTMLElement && active.matches(".project-summary")) active.blur();
  }
  openId = next;
  syncInert(next);
  if (next) markPlacement(next);
};

const syncOpen = (event: Event) => {
  const target = event.target as HTMLElement;
  const newState = (event as Event & { newState?: string }).newState;
  if (newState === "open") setOpen(target.id);
  else if (openId === target.id) setOpen(null);
};

const dismissOpen = () => setOpen(null);

// The dim overlay closes the card on click, like the native backdrop would.
const dismissOnClick = (node: HTMLElement) => {
  node.addEventListener("click", dismissOpen);
  return { destroy: () => node.removeEventListener("click", dismissOpen) };
};

onMount(() => {
  // A popover anchored to a row stops making sense once the row scrolls away.
  const onScroll = () => dismissOpen();
  // Any press outside the card and its trigger dismisses it, whatever the
  // native toggle events do.
  const onPointerDown = (event: PointerEvent) => {
    const target = event.target;
    if (!openId || !(target instanceof Element)) return;
    if (target.closest(".project-popover") || target.closest(".project-summary")) return;
    dismissOpen();
  };
  window.addEventListener("scroll", onScroll, { capture: true, passive: true });
  document.addEventListener("pointerdown", onPointerDown, true);
  return () => {
    window.removeEventListener("scroll", onScroll, { capture: true });
    document.removeEventListener("pointerdown", onPointerDown, true);
    syncInert(null);
  };
});
</script>

<main class="projects-page">
  <PageBar current="projects" />

  <header>
    <h1>
      Projects
      <span class="project-count" aria-label={`${visibleProjects.length} projects`}
        >[{visibleProjects.length}]</span
      >
    </h1>
  </header>

  <div class="project-list">
    {#each visibleProjects as project, index}
      <article class="project-card">
        <a
          class="project-media"
          href={project.link}
          target="_blank"
          rel="noreferrer"
          aria-label={`Open ${project.label}`}
        >
          <img
            class="project-thumb"
            src={project.shot}
            alt=""
            loading={index < 3 ? "eager" : "lazy"}
            decoding="async"
          />
          <span class="project-media-arrow" aria-hidden="true">
            <ArrowUpRight size={16} />
          </span>
        </a>
        <div class="project-copy">
          <h2>
            <a class="project-title" href={project.link} target="_blank" rel="noreferrer">
              <span class="project-icon" aria-hidden="true">{@html project.icon}</span>
              {project.label}
              <ArrowUpRight class="project-arrow" size={18} aria-hidden="true" />
            </a>
          </h2>
          <button
            class="project-summary"
            type="button"
            popovertarget={`project-details-${index}`}
            class:is-open={openId === `project-details-${index}`}
            style={`anchor-name: --project-details-${index}`}
          >
            {project.summary}
            <ChevronDown class="project-chevron" aria-hidden="true" />
            <span class="sr-only">details for {project.label}</span>
          </button>
          <div
            id={`project-details-${index}`}
            class="project-popover"
            popover
            ontoggle={syncOpen}
            style={`position-anchor: --project-details-${index}`}
          >
            <p class="project-description">{project.description}</p>
            <p class="project-stack">
              {#each project.stack as tech}
                <span class="project-tech">
                  {#if techIcons[tech]}
                    <span class="project-tech-icon" aria-hidden="true">{@html techIcons[tech]}</span>
                  {/if}
                  {tech}
                </span>
              {/each}
            </p>
          </div>
        </div>
      </article>
    {/each}
  </div>

  <footer class="projects-more">
    <a class="projects-more-link" href="https://github.com/athaurian" target="_blank" rel="noreferrer">
      ...see more on my GitHub
      <ArrowUpRight size={16} aria-hidden="true" />
    </a>
  </footer>

  <div class="project-dim" class:visible={openId !== null} aria-hidden="true" use:dismissOnClick
  ></div>
</main>
