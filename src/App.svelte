<script>
  import { onMount } from 'svelte'
  import About from './About.svelte'
  import Home from './Home.svelte'
  import PageBar from './PageBar.svelte'
  import Projects from './Projects.svelte'
  import { formatTitle, pages, siteName } from './pages'
  import { routeFromPath } from './route'

  const route = routeFromPath(window.location.pathname)

  onMount(() => {
    if (route.name === 'home') {
      document.title = siteName
    } else {
      document.title = formatTitle(pages[route.name]?.title ?? pages.missing.title)
    }

    // Prefetch both wallpapers while idle so a system theme change does not pop in.
    const prefetched = []
    const prefetchWallpapers = () => {
      for (const src of ['/wallpaper-light.webp', '/wallpaper-dark.webp']) {
        const image = new Image()
        image.src = src
        prefetched.push(image)
      }
    }

    let cancelPrefetch
    if ('requestIdleCallback' in window) {
      const idleId = window.requestIdleCallback(prefetchWallpapers, { timeout: 2500 })
      cancelPrefetch = () => window.cancelIdleCallback(idleId)
    } else {
      const timeoutId = setTimeout(prefetchWallpapers, 1200)
      cancelPrefetch = () => clearTimeout(timeoutId)
    }

    return () => {
      cancelPrefetch()
      prefetched.length = 0
    }
  })
</script>

<a class="skip-link" href="#content">Skip to content</a>
<div class="backdrop" aria-hidden="true"></div>
<div class="content" class:content-wide={route.name === 'projects'}>
  {#if route.name === 'home'}
    <Home />
  {:else if route.name === 'about'}
    <About />
  {:else if route.name === 'projects'}
    <Projects />
  {:else if route.name === 'writing'}
    <main id="content" class="reader">
      <PageBar current="writing" />
      <h1>Writing</h1>
      <p class="page-note">Nothing here (yet).</p>
    </main>
  {:else}
    <main id="content" class="reader">
      <PageBar />
      <h1>Page not found</h1>
      <p class="page-note">That link doesn't point anywhere. <a href="/">Go home</a>.</p>
    </main>
  {/if}
</div>
