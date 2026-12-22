<!-- Home: the identity rail and the site index. -->
<script lang="ts">
import { Camera, FolderGit2, PenLine, UserRound } from "@lucide/svelte";
import Identity from "../components/Identity.svelte";
import { routes } from "../lib/pages";

const icons = { about: UserRound, projects: FolderGit2, writing: PenLine, gallery: Camera };
</script>

<main class="split home">
  <Identity />

  <div class="home-banner" aria-hidden="true"></div>

  <div class="links">
    <nav class="page-index" aria-label="Site">
      {#each routes as page}
        {@const Icon = icons[page.name]}
        <a href={page.path}>
          <span class="index-title">
            <Icon size={18} />
            {page.title}
          </span>
          <span class="index-note">{page.indexNote}</span>
        </a>
      {/each}
    </nav>
  </div>
</main>
