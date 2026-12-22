<!-- About page. Edit the copy below. -->
<script lang="ts">
import Activity from "../components/activity/Activity.svelte";
import UiMark from "../components/marks/UiMark.svelte";
import PageBar from "../components/PageBar.svelte";
import { stackGroups } from "../lib/tools.ts";

const updated = new Date(`${__BUILD_DATE__}T00:00:00Z`).toLocaleDateString("en-US", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});
</script>

<main class="reader">
  <PageBar current="about" />

  <header>
    <h1>About</h1>
    <p class="intro">
      Hi, I'm <strong>Ilham</strong>, and I'm a CS undergraduate @ <span
        class="institution"
        ><UiMark /> Universitas Indonesia</span
      >. You can also call me <strong>Ian</strong> in person. (I'm perfectly fine
      with either.)
    </p>
    <p class="intro">
      I go by
      <img
        class="intro-avatar"
        src="/pfp.webp"
        alt=""
        width="40"
        height="40"
        decoding="async"
      />
      <strong>athaurian</strong> online, which is the username I use consistently
      across platforms. I've been fortunate that it's available pretty much
      everywhere.
    </p>
    <p class="intro">
      Most of what I make is for my own use. I like to think that the process
      says something about me.
    </p>
  </header>

  <div class="prose">
    <p>
      When I'm not studying, I'm usually listening to music or reading during my
      commute, partly so I don't go insane.
    </p>
    <h2>Hobbies</h2>
    <p>
      I like playing the piano without any particular goal (and only when I have
      the time), running short distances just to get moving after hours of
      sitting, and reading fiction almost at random.
    </p>
    <p>HMU if we have anything in common. :D</p>
    <h2>My stuff</h2>
    <p>
      I've collected my projects on the <a href="/projects/">Projects page</a> (duh).
      The most complex thing I've built so far is my
      <a href="https://github.com/athaurian/dotfiles">desktop setup</a>, and it's
      still very much a work in progress. It took ages to get right, and it's
      been worth every minute.
    </p>

    <h2>Activity</h2>
    <Activity />

    <h2>Tech</h2>
    <div class="stack">
      {#each stackGroups as group}
        {@const id = `stack-${group.label.toLowerCase()}`}
        {@const isDesktop = group.label === 'Desktop'}
        <section
          class="stack-group"
          class:stack-group-wide={isDesktop}
          aria-labelledby={id}
        >
          <h3 id={id}>{group.label}</h3>
          <ul class="stack-list" class:item-grid={isDesktop}>
            {#each group.items as item}
              {@const Icon = item.icon}
              <li>
                {#if item.link}
                  <a href={item.link} target="_blank" rel="noreferrer">
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </a>
                {:else}
                  <Icon size={18} />
                  <span>{item.label}</span>
                {/if}
              </li>
            {/each}
          </ul>
        </section>
      {/each}
    </div>

    <h2>Colophon</h2>
    <dl class="colophon">
      <dt>Repository</dt>
      <dd>
        <a href="https://github.com/athaurian/athaurian.github.io">athaurian.github.io</a>
      </dd>
      <dt>Updated</dt>
      <dd><time datetime={__BUILD_DATE__}>{updated}</time></dd>
      <dt>Built with</dt>
      <dd>Svelte / Vite / GitHub Pages</dd>
      <dt>Typefaces</dt>
      <dd>Geist / Geist Mono / Merriweather</dd>
    </dl>

    <hr />
    <p class="sign-off">
      Thanks for stopping by. If you're also at UI, say hello!
    </p>
  </div>
</main>
