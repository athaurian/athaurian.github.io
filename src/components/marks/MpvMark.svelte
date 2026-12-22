<script lang="ts">
import IconShell from "../IconShell.svelte";

let { size = 17 }: { size?: number } = $props();
</script>

<IconShell {size} viewBox="0 0 64 64">
  <path fill-rule="evenodd" d="M4.05,32 A27.95,27.95 0 1,0 59.95,32 A27.95,27.95 0 1,0 4.05,32 Z M28.374316,26.3468 L28.374316,37.797 L37.590396,31.9323 Z" />
</IconShell>
