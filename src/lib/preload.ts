// Images that other routes render. They are warmed while the browser is idle
// so a navigation paints at once instead of waiting on the network.
const projectShots = import.meta.glob<string>("../assets/projects/shots/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

const bannerWallpapers = ["/wallpaper-light-banner.webp", "/wallpaper-dark-banner.webp"];

// The caller keeps the elements so the browser does not drop the requests.
export function warmPageAssets(): HTMLImageElement[] {
  return [...Object.values(projectShots), ...bannerWallpapers].map((src) => {
    const image = new Image();
    image.src = src;
    return image;
  });
}
