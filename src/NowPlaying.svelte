<!-- Now playing line for the identity rail, fed by ListenBrainz. -->
<script lang="ts">
import { CloudOff, History, Music, Repeat } from "@lucide/svelte";
import { onMount } from "svelte";

interface AdditionalInfo {
  origin_url?: string;
  duration_ms?: number | string;
  duration?: number | string;
}

interface ListenMetadata {
  artist_name?: string;
  track_name?: string;
  additional_info?: AdditionalInfo;
}

interface Listen {
  listened_at?: number;
  track_metadata?: ListenMetadata;
}

interface PlayingNowResponse {
  payload?: {
    count?: number;
    listens?: Listen[];
  };
}

interface ListensResponse {
  payload?: {
    listens?: Listen[];
  };
}

interface Track {
  title: string;
  url: string;
  thumb: string | null;
  playedAt: number | null;
  nowPlaying: boolean;
  durationMs: number;
}

const username = "Athaurian";
const profileUrl = `https://listenbrainz.org/user/${username}/`;
const apiUrl = `https://api.listenbrainz.org/1/user/${username}`;
const pollPlayingMs = 10_000;
const pollIdleMs = 60_000;
const pollFailedMs = 30_000;
const pollMinMs = 5_000;
const relativeTime = new Intl.RelativeTimeFormat("en", { numeric: "always" });

let track = $state<Track | null>(null);
let ready = $state(false);
let failed = $state(false);
let failedThumb = $state<string | null>(null);
let onRepeat = $state(false);
let clock = $state(Date.now());
let timer: number | undefined;
let request: AbortController | null = null;
let seenAt = 0;
let rateLimitedUntil = 0;

// Use the largest elapsed unit only, so the label stays a single short state.
function timeAgo(playedAt: number, nowMs: number): string {
  const elapsed = Math.round((nowMs - playedAt * 1000) / 1000);
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31_536_000],
    ["month", 2_592_000],
    ["day", 86_400],
    ["hour", 3_600],
    ["minute", 60],
  ];

  for (const [unit, size] of units) {
    if (elapsed >= size) {
      const value = -Math.floor(elapsed / size);
      return relativeTime.format(value, unit);
    }
  }

  return "just now";
}

function statusFor(item: Track | null, nowMs: number): string {
  if (!item) return "";
  if (item.nowPlaying) return "Now playing";
  if (!item.playedAt) return "Last played";

  const elapsed = Math.round((nowMs - item.playedAt * 1000) / 1000);
  return elapsed < 60 ? "Last played" : timeAgo(item.playedAt, nowMs);
}

const status = $derived(statusFor(track, clock));

function videoId(url: string | null | undefined): string | null {
  if (!url) return null;

  try {
    const parsed = new URL(url);
    if (parsed.hostname === "youtu.be") return parsed.pathname.slice(1) || null;
    if (!/(^|\.)youtube(-nocookie)?\.com$/.test(parsed.hostname)) return null;

    const id = parsed.searchParams.get("v");
    if (id) return id;

    const path = parsed.pathname.match(/^\/(?:shorts|embed)\/([^/]+)/);
    return path ? path[1] : null;
  } catch {
    return null;
  }
}

function trackUrl(id: string | null, query: string): string {
  if (id) return `https://music.youtube.com/watch?v=${id}`;
  if (query) return `https://music.youtube.com/search?q=${encodeURIComponent(query)}`;
  return profileUrl;
}

function toTrack(listen: Listen | null | undefined, nowPlaying: boolean): Track | null {
  const meta = listen?.track_metadata;
  if (!meta?.artist_name && !meta?.track_name) return null;

  const info = meta.additional_info ?? {};
  const id = videoId(info.origin_url);
  const title = [meta.artist_name, meta.track_name].filter(Boolean).join(" - ");
  // Clients send either milliseconds or whole seconds.
  const durationMs = Number(info.duration_ms) || (Number(info.duration) || 0) * 1000;

  return {
    title,
    url: trackUrl(id, title),
    thumb: id ? `https://i.ytimg.com/vi/${id}/mqdefault.jpg` : null,
    playedAt: listen?.listened_at ?? null,
    nowPlaying,
    durationMs,
  };
}

// Keep the previous object when nothing changed so the live region stays quiet.
function sameTrack(next: Track | null): boolean {
  if (!track || !next) return false;
  return (
    track.title === next.title &&
    track.url === next.url &&
    track.thumb === next.thumb &&
    track.playedAt === next.playedAt &&
    track.nowPlaying === next.nowPlaying
  );
}

// A repeat is the same song twice in a row, about one duration apart.
function isLooping(listens: Listen[]): boolean {
  const [latest, previous] = listens;
  if (!latest?.listened_at || !previous?.listened_at) return false;

  const meta = latest.track_metadata;
  const prevMeta = previous.track_metadata;
  if (meta?.track_name !== prevMeta?.track_name || meta?.artist_name !== prevMeta?.artist_name)
    return false;

  const info = meta?.additional_info ?? {};
  const durationMs = Number(info.duration_ms) || (Number(info.duration) || 0) * 1000;
  if (!durationMs) return false;

  const gapMs = (latest.listened_at - previous.listened_at) * 1000;
  const tolerance = Math.max(10_000, durationMs * 0.1);
  if (Math.abs(gapMs - durationMs) > tolerance) return false;

  // The claim expires once the next iteration's listen is overdue.
  return Date.now() < latest.listened_at * 1000 + durationMs * 1.5;
}

function setTrack(next: Track | null) {
  if (sameTrack(next)) return;
  // Keep the cover when the same song arrives from a source without a video id.
  if (next && !next.thumb && track?.thumb && next.title === track.title) {
    next.thumb = track.thumb;
  }
  // Estimate when the current track ends from the first sighting, not each poll.
  seenAt = next?.nowPlaying ? Date.now() : 0;
  track = next;
}

async function fetchJson<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(`${apiUrl}${path}`, { signal });
  if (response.status === 429) {
    rateLimitedUntil = Date.now() + 60_000;
    throw new Error("ListenBrainz rate limit reached");
  }
  if (!response.ok) throw new Error(`ListenBrainz returned ${response.status}`);

  // These headers are readable only when ListenBrainz exposes them to this origin.
  const remaining = response.headers.get("X-RateLimit-Remaining");
  const resetIn = Number(response.headers.get("X-RateLimit-Reset-In"));
  if (remaining === "0" && resetIn > 0) rateLimitedUntil = Date.now() + resetIn * 1000;

  return response.json();
}

async function refresh(): Promise<void> {
  request?.abort();
  const controller = new AbortController();
  request = controller;
  // An aborted request can still resolve. Only the latest one may write state.
  const stale = () => request !== controller || controller.signal.aborted;

  try {
    const playingNow = await fetchJson<PlayingNowResponse>("/playing-now", controller.signal);
    if (stale()) return;
    const current = playingNow?.payload?.listens?.[0];

    if ((playingNow?.payload?.count ?? 0) > 0) {
      const next = toTrack(current, true);
      if (next) {
        setTrack(next);
        onRepeat = false;
        failed = false;
        return;
      }
      // Unusable now-playing metadata falls through to the listen history.
    }

    const recent = await fetchJson<ListensResponse>("/listens?count=2", controller.signal);
    if (stale()) return;
    const listens = recent?.payload?.listens ?? [];
    setTrack(toTrack(listens[0], false));
    onRepeat = isLooping(listens);
    failed = false;
  } catch (error) {
    if (stale() || (error instanceof Error && error.name === "AbortError")) return;
    // Keep the last known track. A failed poll means stale data, not unavailable data.
    failed = true;
  } finally {
    if (!stale()) {
      ready = true;
      clock = Date.now();
      scheduleNext();
    }
  }
}

// Poll fast while a track is playing, slowly when idle, and right after its expected end.
function nextDelay(): number {
  const now = Date.now();
  if (rateLimitedUntil > now) return rateLimitedUntil - now;
  if (failed) return pollFailedMs;
  // A loop is active listening, so keep the short cadence to catch the next iteration.
  if (onRepeat) return pollPlayingMs;
  if (!track?.nowPlaying) return pollIdleMs;

  if (track.durationMs && seenAt) {
    const untilEnd = seenAt + track.durationMs - now;
    if (untilEnd < pollPlayingMs) return Math.max(pollMinMs, untilEnd + 2_000);
  }

  return pollPlayingMs;
}

function scheduleNext() {
  window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    if (!document.hidden) refresh();
  }, nextDelay());
}

onMount(() => {
  refresh();

  const onVisibility = () => {
    if (document.hidden) {
      window.clearTimeout(timer);
    } else {
      refresh();
    }
  };

  const onPageShow = (event: PageTransitionEvent) => {
    if (event.persisted) refresh();
  };

  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("focus", refresh);
  window.addEventListener("online", refresh);
  window.addEventListener("pageshow", onPageShow);

  return () => {
    window.clearTimeout(timer);
    request?.abort();
    request = null;
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("focus", refresh);
    window.removeEventListener("online", refresh);
    window.removeEventListener("pageshow", onPageShow);
  };
});
</script>

<div class="now-playing" aria-live="polite" aria-busy={!ready}>
  <div class="now-playing-inner">
    {#if track?.thumb && track.thumb !== failedThumb}
      {@const thumb = track.thumb}
      {#key thumb}
        <img
          class="now-playing-thumb"
          src={thumb}
          alt=""
          width="36"
          height="36"
          onerror={() => (failedThumb = thumb)}
          onload={(event) => {
            const image = event.currentTarget as HTMLImageElement
            if (image.naturalWidth === 120 && image.naturalHeight === 90) failedThumb = thumb
          }}
        />
      {/key}
    {:else if failed && !track}
      <span class="now-playing-icon" aria-hidden="true"><CloudOff size={20} /></span>
    {:else}
      <span class="now-playing-icon" aria-hidden="true"><Music size={20} /></span>
    {/if}
    <p>
      {#if track}
        <span class="now-playing-label">
          {#if track.nowPlaying}
            Now playing
          {:else if onRepeat}
            <Repeat size={14} aria-hidden="true" />
            <span aria-hidden="true">On repeat</span>
            <span class="sr-only">Playing on repeat</span>
          {:else}
            <History size={14} aria-hidden="true" />
            <span aria-hidden="true">{status}</span>
            <span class="sr-only">Last played</span>
          {/if}
        </span>
        <a href={track.url} target="_blank" rel="noreferrer" title={track.title}>
          {track.title}
        </a>
      {:else if failed}
        <span class="now-playing-label">Music</span>
        <span class="now-playing-time">Listening status unavailable</span>
      {:else if ready}
        <span class="now-playing-label">Music</span>
        <span class="now-playing-time">Not listening right now</span>
      {:else}
        <span class="now-playing-label">Music</span>
        <span class="now-playing-time">Loading...</span>
      {/if}
    </p>
  </div>
</div>
