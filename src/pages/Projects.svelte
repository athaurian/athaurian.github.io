<!-- Projects page. Edit the list below. -->
<script lang="ts">
import { ArrowUpRight, ChevronDown } from "@lucide/svelte";
import { onMount } from "svelte";
import found404Icon from "../assets/projects/404found.svg?raw";
import calibreCalpdfIcon from "../assets/projects/calibre-calpdf.svg?raw";
import dotfilesIcon from "../assets/projects/dotfiles.svg?raw";
import grafitIcon from "../assets/projects/grafit.svg?raw";
import lemmaIcon from "../assets/projects/lemma.svg?raw";
import found404Shot from "../assets/projects/shots/404found.webp";
import calibreCalpdfShot from "../assets/projects/shots/calibre-calpdf.webp";
import dotfilesDarkShot from "../assets/projects/shots/dotfiles-dark.webp";
import dotfilesShot from "../assets/projects/shots/dotfiles-light.webp";
import grafitDarkShot from "../assets/projects/shots/grafit-dark.webp";
import grafitShot from "../assets/projects/shots/grafit-light.webp";
import lemmaDarkShot from "../assets/projects/shots/lemma-dark.webp";
import lemmaShot from "../assets/projects/shots/lemma-light.webp";
import GithubMark from "../components/marks/GithubMark.svelte";
import PageBar from "../components/PageBar.svelte";
import { formatNumber, plural } from "../lib/plural";
import { techIcons } from "../lib/tech-icons";

interface Project {
  label: string;
  summary: string;
  description: string;
  stack: string[];
  link: string;
  icon: string;
  shot?: string;
  shotDark?: string;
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
    shotDark: dotfilesDarkShot,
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
    shotDark: grafitDarkShot,
  },
  {
    label: "lemma",
    summary: "A math archive of past papers and course material",
    description:
      "Lemma is an extensive collection of past papers and course materials for mathematics courses at Fasilkom UI. I created it to make the work put into studying useful beyond a single semester. Each problem is accompanied by a typeset solution, with its original wording and numbering preserved.",
    stack: ["Astro", "TypeScript", "KaTeX"],
    link: "https://athaurian.github.io/lemma/",
    icon: lemmaIcon,
    shot: lemmaShot,
    shotDark: lemmaDarkShot,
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
];

// The page is image-led, so projects without a screenshot are left to the GitHub link.
type ProjectWithShot = Project & { shot: string };

const visibleProjects = projects.filter((project): project is ProjectWithShot =>
  Boolean(project.shot),
);

// The one open card, tracked from toggle events so the popover clears the
// moment it is dismissed, whatever the CSS layer does.
let openId = $state<string | null>(null);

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

// Opening one card closes the others.
const setOpen = (id: string) => {
  for (const popover of document.querySelectorAll<HTMLElement>(".project-popover:popover-open")) {
    if (popover.id !== id) popover.hidePopover();
  }
  openId = id;
  markPlacement(id);
};

// A popover closes itself. Clear the tracked state, but never hide another
// open popover from here, or the close cascades into the popover being opened.
const syncOpen = (event: Event) => {
  const target = event.target as HTMLElement;
  const newState = (event as Event & { newState?: string }).newState;
  if (newState === "open") setOpen(target.id);
  else if (openId === target.id) openId = null;
};

const dismissOpen = () => {
  for (const popover of document.querySelectorAll<HTMLElement>(".project-popover:popover-open")) {
    popover.hidePopover();
  }
  openId = null;
  const active = document.activeElement;
  if (active instanceof HTMLElement && active.matches(".project-summary")) active.blur();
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
  };
});
</script>

<main class="projects-page">
  <PageBar current="projects" />

  <header class="projects-header">
    <h1>
      Projects
      <span class="project-count" aria-label={plural(visibleProjects.length, "project")}
        >[{formatNumber(visibleProjects.length)}]</span
      >
    </h1>
    <a
      class="projects-github-link"
      href="https://github.com/athaurian"
      target="_blank"
      rel="noreferrer"
    >
      <GithubMark size={16} />
      More of my work
    </a>
  </header>

  <hr class="projects-rule" />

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
          {#if project.shotDark}
            <img
              class="project-thumb project-thumb-light"
              src={project.shot}
              alt=""
              loading="eager"
              decoding="sync"
              fetchpriority="high"
            />
            <img
              class="project-thumb project-thumb-dark"
              src={project.shotDark}
              alt=""
              loading="eager"
              decoding="sync"
              fetchpriority="high"
            />
          {:else}
            <img
              class="project-thumb"
              src={project.shot}
              alt=""
              loading="eager"
              decoding="sync"
              fetchpriority="high"
            />
          {/if}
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

</main>
