// @ts-check
// Paths are rewritten to the same shell at build time, so the page name is read from the URL.
import { routes } from "./pages";

/** @param {string} pathname */
export function routeFromPath(pathname) {
  const path = pathname.replace(/\/+$/, "");

  if (path === "" || path === "/index.html") return { name: "home" };

  const match = routes.find((route) => route.path.replace(/\/+$/, "") === path);
  return { name: match?.name ?? "missing" };
}
