<!-- GitHub activity on the About page: the heatmap and the recent commits. -->
<script lang="ts">
import { onMount } from "svelte";
import { fetchActivity, initialActivity } from "../../lib/activity";
import Contributions from "./Contributions.svelte";
import RecentCommits from "./RecentCommits.svelte";

let data = $state(initialActivity);

onMount(() => {
  let active = true;
  fetchActivity().then((fresh) => {
    if (active && fresh) data = fresh;
  });
  return () => {
    active = false;
  };
});
</script>

<div class="activity">
  <Contributions contributions={data.contributions} />
  <RecentCommits commits={data.commits} />
</div>
