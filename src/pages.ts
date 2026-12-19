export const siteName = "athaurian";
const titleSeparator = " - ";

export interface Route {
  name: "about" | "projects" | "writing";
  path: string;
  title: string;
  description: string;
  indexNote: string;
}

export type RouteName = Route["name"];
export type PageName = RouteName | "home" | "missing";

export interface PageMeta {
  title: string;
  description: string;
}

// One ordered route table feeds the router, the nav links and the page metadata.
// `path` keeps its trailing slash because that is the URL GitHub Pages serves.
export const routes: Route[] = [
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

const routePages = {} as Record<RouteName, PageMeta>;
for (const route of routes) routePages[route.name] = route;

export const pages: Record<RouteName | "missing", PageMeta> = {
  ...routePages,
  missing: {
    title: "Page not found",
    description: "That link does not point anywhere.",
  },
};

export function formatTitle(title: string): string {
  return `${title}${titleSeparator}${siteName}`;
}
