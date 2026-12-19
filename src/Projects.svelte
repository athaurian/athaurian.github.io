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
  url: string;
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
    url: "athaurian/dotfiles",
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
    url: "athaurian/grafit",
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
    url: "athaurian/404found",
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
    url: "athaurian/calibre-calpdf",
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
    url: "athaurian/calpdf",
    icon: calpdfIcon,
  },
  {
    label: "forge",
    summary: "My Arch Linux package repository",
    description:
      "My Arch Linux package repository for my own tools and patched packages. Everything is GPG-signed, published to GitHub Pages automatically, and built for x86-64-v3 CPUs.",
    stack: ["Arch Linux", "pacman", "GPG"],
    link: "https://github.com/athaurian/forge",
    url: "athaurian/forge",
    icon: forgeIcon,
  },
  {
    label: "session-manager",
    summary: "Save and restore a Sway or i3 desktop session",
    description:
      "Saves a Sway or i3 desktop session and restores it later, including the window layout and terminal state. My dotfiles call it on power-off so the next login can offer the session back.",
    stack: ["Python", "Sway", "i3"],
    link: "https://github.com/athaurian/session-manager",
    url: "athaurian/session-manager",
    icon: sessionManagerIcon,
  },
  {
    label: "clipboard-picker",
    summary: "A clipboard history picker for Wayland",
    description:
      "A clipboard history picker for Wayland built around cliphist, fzf, and kitty. It previews text, binary payloads, and inline images, then copies an entry back or deletes it in place.",
    stack: ["Python", "fzf", "cliphist"],
    link: "https://github.com/athaurian/clipboard-picker",
    url: "athaurian/clipboard-picker",
    icon: clipboardPickerIcon,
  },
];

// The page is image-led, so projects without a screenshot are left to the GitHub link.
type ProjectWithShot = Project & { shot: string };

const visibleProjects = projects.filter((project): project is ProjectWithShot =>
  Boolean(project.shot),
);

// A popover anchored to a row stops making sense once the row scrolls away.
onMount(() => {
  const dismiss = () => {
    for (const popover of document.querySelectorAll<HTMLElement>(".project-popover:popover-open")) {
      popover.hidePopover();
    }
  };
  window.addEventListener("scroll", dismiss, { capture: true, passive: true });
  return () => window.removeEventListener("scroll", dismiss, { capture: true });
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
    <p class="intro">Things I made for myself, and a few for other people.</p>
  </header>

  <div class="project-list">
    {#each visibleProjects as project, index}
      <article class="project-row">
        <div class="project-copy">
          <h2>
            <a class="project-title" href={project.link} target="_blank" rel="noreferrer">
              <span class="project-icon" aria-hidden="true">{@html project.icon}</span>
              {project.label}
              <ArrowUpRight class="project-arrow" size={18} aria-hidden="true" />
            </a>
          </h2>
          <p class="item-meta">{project.url}</p>
          <button
            class="project-summary"
            type="button"
            popovertarget={`project-details-${index}`}
            style={`anchor-name: --project-details-${index}`}
          >
            {project.summary}
            <ChevronDown class="project-chevron" aria-hidden="true" />
            <span class="sr-only">details for {project.label}</span>
          </button>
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
          <div
            id={`project-details-${index}`}
            class="project-popover"
            popover
            style={`position-anchor: --project-details-${index}`}
          >
            <p class="project-description">{project.description}</p>
          </div>
        </div>
        <div class="project-media" aria-hidden="true">
          <img
            class="project-thumb"
            src={project.shot}
            alt=""
            loading={index < 3 ? "eager" : "lazy"}
            decoding="async"
          />
          <img class="project-preview" src={project.shot} alt="" loading="lazy" decoding="async" />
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
</main>
