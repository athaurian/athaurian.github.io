<div align="center">
<img src="public/favicon.svg" alt="athaurian.github.io monogram" width="128">

# athaurian.github.io

</div>

Hi. This is my personal site, built with Vite and Svelte. The site is published at
[athaurian.github.io](https://athaurian.github.io).

## Development

Requires Node.js `22.12+` and Bun for dependency management.

```bash
bun install
bun run dev      # start local dev server
bun run check    # type and accessibility checks
bun run build    # build static output into dist/
bun run preview  # preview the production build locally
```

## Editing content

- **Home page index:** Edit the `index` array in `src/Home.svelte`.
- **Projects:** Edit the list in `src/Projects.svelte`.
- **About page:** Edit the copy in `src/About.svelte`.
- **Tool lists:** Edit `src/tools.js`.
- **Social links:** Edit `src/Identity.svelte`.
- **Document-page navigation:** Edit `src/PageBar.svelte`.
- **Page titles and descriptions:** Edit `src/pages.js`. The app and the build share it.
- **Listening status line:** Edit the `username` constant in `src/NowPlaying.svelte`.
- **Site wallpapers:** See [Wallpapers](#wallpapers).

### Wallpapers

| Asset                         | Role                                                         |
| :---------------------------- | :----------------------------------------------------------- |
| `public/wallpaper-light.webp` | Light-theme background with a 16 px blur baked in.           |
| `public/wallpaper-dark.webp`  | Dark-theme background with a 26 px blur baked in.            |
| `wallpapers/`                 | Sharp originals of the two backgrounds.                      |

- **Change a background:** Regenerate its blurred derivative in `public/`.
- **Add an original:** Place the file in `wallpapers/`.
- **Wallpaper themes:** The watercolor original is the light theme, the black one is the dark theme.

## Routes

| Route        | Renders                          |
| :----------- | :------------------------------- |
| `/`          | `src/Home.svelte`                |
| `/about/`    | `src/About.svelte`               |
| `/projects/` | `src/Projects.svelte`            |
| `/writing/`  | Placeholder in `src/App.svelte`  |
| Other paths  | 404 fallback in `src/App.svelte` |

- **Build:** `vite.config.ts` emits the route shells, `404.html`, and `sitemap.xml` into `dist/`.
- **Development:** The dev server falls back to `index.html` for all routes, so no build is needed while editing.

## Deployment

Pushing to `main` (or triggering the workflow manually with `workflow_dispatch`) runs `.github/workflows/deploy.yml`, which builds `dist/` and publishes it to GitHub Pages.

## License

MIT
