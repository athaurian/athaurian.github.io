// Activity data shown on the About page: the committed snapshot renders
// immediately, then the deployed Worker's JSON replaces it when it responds.
import type { ActivityData } from "../../worker/refresh";
import snapshot from "./activity.json";

// Deployed Worker that refreshes the activity JSON hourly.
const endpoint = "https://athaurian-activity.h-athaurrahman-cloudflare.workers.dev/activity.json";

// The account the activity belongs to. Repository titles omit this owner.
export const githubUser = "athaurian";

export const initialActivity = snapshot as ActivityData;

export async function fetchActivity(timeout = 5000): Promise<ActivityData | null> {
  try {
    const response = await fetch(endpoint, { signal: AbortSignal.timeout(timeout) });
    if (!response.ok) return null;
    const data = (await response.json()) as ActivityData;
    return data?.contributions?.days?.length ? data : null;
  } catch {
    return null;
  }
}
