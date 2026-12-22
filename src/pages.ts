import { showGallery } from "./features";

export const siteName = "athaurian";
const titleSeparator = " - ";

interface Route {
  name: "about" | "projects" | "writing" | "gallery";
  path: string;
  title: string;
  description: string;
  indexNote: string;
}

export type RouteName = Route["name"];
export type PageName = RouteName | "home" | "missing";

interface PageMeta {
  title: string;
  description: string;
}

// One ordered route table feeds the router, the nav links and the page metadata.
// `path` keeps its trailing slash because that is the URL GitHub Pages serves.
const allRoutes: Route[] = [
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
  {
    name: "gallery",
    path: "/gallery/",
    title: "Gallery",
    description: "Scenery photos from Unsplash.",
    indexNote: "Scenes I like to look at.",
  },
];

export const routes = allRoutes.filter((route) => route.name !== "gallery" || showGallery);

const routePages = {} as Record<RouteName, PageMeta>;
for (const route of allRoutes) routePages[route.name] = route;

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
