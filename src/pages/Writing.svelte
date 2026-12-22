<script lang="ts">
import MathText from "../components/MathText.svelte";
import PageBar from "../components/PageBar.svelte";
import { formatDate, posts } from "../lib/writing";
</script>

<main class="reader writing-page">
  <PageBar current="writing" />
  <header>
    <h1>Writing</h1>
  </header>
  {#if posts.length}
    <ul class="writing-list">
      {#each posts as post}
        <li class="writing-item">
          <a href={"/writing/" + post.slug + "/"}>
            <span class="writing-title">{post.title}</span>
            <span class="writing-meta"
              ><time datetime={post.date}>{formatDate(post.date)}</time>{#if post.tags?.length}
                <span class="meta-divider" aria-hidden="true"></span>
                <span>{post.tags.join(", ")}</span>
              {/if}</span
            >
            <span class="writing-summary"><MathText text={post.description} /></span>
          </a>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="page-note">Nothing here (yet).</p>
  {/if}
</main>