<script lang="ts">
import PageBar from "../components/PageBar.svelte";
import { galleryPhotos } from "../lib/gallery";
import { formatNumber, plural } from "../lib/plural";
</script>

<main class="gallery-page">
  <PageBar current="gallery" />

  <header class="gallery-header">
    <h1>
      Gallery
      <span class="gallery-count" aria-label={plural(galleryPhotos.length, "photo")}
        >[{formatNumber(galleryPhotos.length)}]</span
      >
    </h1>
    <p class="gallery-intro">
      Scenery photos from <a href="https://unsplash.com/" target="_blank" rel="noreferrer">Unsplash</a
      >.
    </p>
  </header>

  <hr class="gallery-rule" />

  <div class="gallery-collage">
    {#each galleryPhotos as photo, index}
      <figure class="gallery-item">
        <img
          class="gallery-image"
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          loading={index < 3 ? "eager" : "lazy"}
          decoding="async"
        />
        <figcaption class="gallery-caption">
          <span class="gallery-label">{photo.label}</span>
          <span class="gallery-index" aria-hidden="true"
            >{String(index + 1).padStart(2, "0")}</span
          >
        </figcaption>
      </figure>
    {/each}
  </div>
</main>
