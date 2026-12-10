<!-- Projects page. Edit the list below. -->
<script>
  import PageBar from './PageBar.svelte'
  import found404Icon from './assets/projects/404found.svg?raw'
  import calibreCalpdfIcon from './assets/projects/calibre-calpdf.svg?raw'
  import calpdfIcon from './assets/projects/calpdf.svg?raw'
  import clipboardPickerIcon from './assets/projects/clipboard-picker.svg?raw'
  import docsThemeIcon from './assets/projects/docs-theme.svg?raw'
  import dotfilesIcon from './assets/projects/dotfiles.svg?raw'
  import forgeIcon from './assets/projects/forge.svg?raw'
  import grafitIcon from './assets/projects/grafit.svg?raw'
  import raincordFontsIcon from './assets/projects/raincord-fonts.svg?raw'
  import sessionManagerIcon from './assets/projects/session-manager.svg?raw'
  import siteIcon from './assets/projects/athaurian-github-io.svg?raw'
  import found404Shot from './assets/projects/shots/404found.webp'
  import calibreCalpdfShot from './assets/projects/shots/calibre-calpdf.webp'
  import dotfilesShot from './assets/projects/shots/dotfiles.webp'
  import grafitShot from './assets/projects/shots/grafit.webp'

  const projects = [
    {
      label: 'dotfiles',
      description: 'My entire desktop setup',
      link: 'https://athaurian.github.io/dotfiles/',
      url: 'athaurian/dotfiles',
      icon: dotfilesIcon,
      shot: dotfilesShot,
    },
    {
      label: 'grafit',
      description: 'A browser-local study navigator for Fasilkom UI courses',
      link: 'https://athaurian.github.io/grafit/',
      url: 'athaurian/grafit',
      icon: grafitIcon,
      shot: grafitShot,
    },
    {
      label: '404found',
      description: 'A Lost & Found web app for Fasilkom UI students',
      link: 'https://athaurian.github.io/404found/',
      url: 'athaurian/404found',
      icon: found404Icon,
      shot: found404Shot,
    },
    {
      label: 'calibre-calpdf',
      description: 'A Calibre interface plugin for the calpdf toolkit',
      link: 'https://github.com/athaurian/calibre-calpdf',
      url: 'athaurian/calibre-calpdf',
      icon: calibreCalpdfIcon,
      shot: calibreCalpdfShot,
    },
    {
      label: 'calpdf',
      description: 'A simple PDF toolkit to run alongside Calibre',
      link: 'https://athaurian.github.io/calpdf/',
      url: 'athaurian/calpdf',
      icon: calpdfIcon,
    },
    {
      label: 'forge',
      description: 'My Arch Linux package repository',
      link: 'https://github.com/athaurian/forge',
      url: 'athaurian/forge',
      icon: forgeIcon,
    },
    {
      label: 'session-manager',
      description: 'Save and restore a Sway or i3 desktop session',
      link: 'https://github.com/athaurian/session-manager',
      url: 'athaurian/session-manager',
      icon: sessionManagerIcon,
    },
    {
      label: 'clipboard-picker',
      description: 'A clipboard history picker for Wayland',
      link: 'https://github.com/athaurian/clipboard-picker',
      url: 'athaurian/clipboard-picker',
      icon: clipboardPickerIcon,
    },
    {
      label: 'docs-theme',
      description: 'Shared code and config for my documentation sites',
      link: 'https://github.com/athaurian/docs-theme',
      url: 'athaurian/docs-theme',
      icon: docsThemeIcon,
    },
    {
      label: 'raincord-fonts',
      description: 'My font overrides for raincord',
      link: 'https://github.com/athaurian/raincord-fonts',
      url: 'athaurian/raincord-fonts',
      icon: raincordFontsIcon,
    },
    {
      label: 'athaurian.github.io',
      description: 'My personal site',
      link: 'https://athaurian.github.io/',
      url: 'athaurian/athaurian.github.io',
      icon: siteIcon,
    },
  ]
</script>

<main id="content" class="projects-page">
  <PageBar current="projects" />

  <header>
    <h1>Projects</h1>
    <p class="intro">Things I made for myself, and a few for other people.</p>
  </header>

  <div class="project-gallery">
    {#each projects as project, index}
      {@const id = `project-${index}`}
      <a
        class="project-card"
        href={project.link}
        target="_blank"
        rel="noreferrer"
        aria-labelledby={id}
      >
        {#if project.shot}
          <div class="project-media">
            <img src={project.shot} alt="" loading="lazy" decoding="async" />
          </div>
        {/if}
        <div class="project-body">
          <h2 id={id}>
            <span class="project-icon" aria-hidden="true">{@html project.icon}</span>
            {project.label}
          </h2>
          <p class="item-meta">{project.url}</p>
          <p class="project-description">{project.description}</p>
        </div>
      </a>
    {/each}
  </div>
</main>
