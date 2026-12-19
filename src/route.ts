// Paths are rewritten to the same shell at build time, so the page name is read from the URL.
import { type PageName, routes } from "./pages";

export interface RouteMatch {
  name: PageName;
}

export function routeFromPath(pathname: string): RouteMatch {
  const path = pathname.replace(/\/+$/, "");

  if (path === "" || path === "/index.html") return { name: "home" };

  const match = routes.find((route) => route.path.replace(/\/+$/, "") === path);
  return { name: match?.name ?? "missing" };
}
