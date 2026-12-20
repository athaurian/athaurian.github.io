// Paths are rewritten to the same shell at build time, so the page name is read from the URL.
import { type PageName, routes } from "./pages";

type RouteMatch = { name: PageName } | { name: "writing-post"; slug: string };

export function routeFromPath(pathname: string): RouteMatch {
  const path = pathname.replace(/\/+$/, "");

  if (path === "" || path === "/index.html") return { name: "home" };

  const match = routes.find((route) => route.path.replace(/\/+$/, "") === path);
  if (match) return { name: match.name };

  const post = path.match(/^\/writing\/([^/]+)$/);
  if (post) return { name: "writing-post", slug: decodeURIComponent(post[1]) };

  return { name: "missing" };
}
