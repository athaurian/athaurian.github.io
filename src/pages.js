// @ts-check
export const siteName = "athaurian";
const titleSeparator = " - ";

// One ordered route table feeds the router, the nav links and the page metadata.
// `path` keeps its trailing slash because that is the URL GitHub Pages serves.
export const routes = [
  {
    name: "about",
    path: "/about/",
    title: "About",
    description: "Who athaurian is, what he builds, and how this site is put together.",
    indexNote: "What did you expect?",
  },
  {
    name: "projects",
    path: "/projects/",
    title: "Projects",
    description: "Things athaurian has built, mostly for his own use.",
    indexNote: "A collection of projects I've made, mostly for my own use.",
  },
  {
    name: "writing",
    path: "/writing/",
    title: "Writing",
    description: "Writing by athaurian.",
    indexNote: "Notes and longer pieces.",
  },
];

export const pages = {
  ...Object.fromEntries(routes.map((route) => [route.name, route])),
  missing: {
    title: "Page not found",
    description: "That link does not point anywhere.",
  },
};

/** @param {string} title */
export function formatTitle(title) {
  return `${title}${titleSeparator}${siteName}`;
}
