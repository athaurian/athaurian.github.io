<!-- GitHub activity on the About page: the heatmap and the recent commits. -->
<script lang="ts">
import { onMount } from "svelte";
import { fetchActivity, initialActivity } from "../../lib/activity";
import { activityFixtures } from "../../lib/fixtures";
import Contributions from "./Contributions.svelte";
import RecentCommits from "./RecentCommits.svelte";

// The dev preview shows the fixture instead of the live feed.
const previewCommits = import.meta.env.DEV ? activityFixtures : null;

let data = $state(initialActivity);

onMount(() => {
  if (previewCommits) return;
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
  <RecentCommits commits={previewCommits ?? data.commits} />
</div>
