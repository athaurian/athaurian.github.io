<!-- Now playing line for the identity rail, fed by ListenBrainz. -->
<script>
  import { onMount } from 'svelte'
  import { CloudOff, History, Music } from '@lucide/svelte'

  const username = 'Athaurian'
  const profileUrl = `https://listenbrainz.org/user/${username}/`
  const apiUrl = `https://api.listenbrainz.org/1/user/${username}`
  const pollPlayingMs = 10_000
  const pollIdleMs = 60_000
  const pollFailedMs = 30_000
  const pollMinMs = 5_000
  const relativeTime = new Intl.RelativeTimeFormat('en', { numeric: 'always' })

  let track = $state(null)
  let ready = $state(false)
  let failed = $state(false)
  let thumbFailed = $state(false)
  let clock = $state(Date.now())
  let timer
  let request
  let seenAt = 0
  let rateLimitedUntil = 0

  // Use the largest elapsed unit only, so the label stays a single short state.
  function timeAgo(playedAt, nowMs) {
    const elapsed = Math.round((nowMs - playedAt * 1000) / 1000)
    const units = [
      ['year', 31_536_000],
      ['month', 2_592_000],
      ['day', 86_400],
      ['hour', 3_600],
      ['minute', 60],
    ]

    for (const [unit, size] of units) {
      if (elapsed >= size) {
        const value = -Math.floor(elapsed / size)
        return relativeTime.format(value, unit)
      }
    }

    return 'just now'
  }

  function statusFor(item, nowMs) {
    if (!item) return ''
    if (item.nowPlaying) return 'Now playing'
    if (!item.playedAt) return 'Last played'

    const elapsed = Math.round((nowMs - item.playedAt * 1000) / 1000)
    return elapsed < 60 ? 'Last played' : timeAgo(item.playedAt, nowMs)
  }

  const status = $derived(statusFor(track, clock))

  function videoId(url) {
    if (!url) return null

    try {
      const parsed = new URL(url)
      if (parsed.hostname === 'youtu.be') return parsed.pathname.slice(1) || null
      if (!/(^|\.)youtube(-nocookie)?\.com$/.test(parsed.hostname)) return null

      const id = parsed.searchParams.get('v')
      if (id) return id

      const path = parsed.pathname.match(/^\/(?:shorts|embed)\/([^/]+)/)
      return path ? path[1] : null
    } catch {
      return null
    }
  }

  function trackUrl(id, query) {
    if (id) return `https://music.youtube.com/watch?v=${id}`
    if (query) return `https://music.youtube.com/search?q=${encodeURIComponent(query)}`
    return profileUrl
  }

  function toTrack(listen, nowPlaying) {
    const meta = listen?.track_metadata
    if (!meta?.artist_name && !meta?.track_name) return null

    const id = videoId(meta.additional_info?.origin_url)
    const query = [meta.artist_name, meta.track_name].filter(Boolean).join(' ')
    const title = [meta.artist_name, meta.track_name].filter(Boolean).join(' - ')
    const durationMs = Number(meta.additional_info?.duration_ms) || 0

    return {
      title,
      url: trackUrl(id, query),
      thumb: id ? `https://i.ytimg.com/vi/${id}/mqdefault.jpg` : null,
      playedAt: listen.listened_at ?? null,
      nowPlaying,
      durationMs,
    }
  }

  // Keep the previous object when nothing changed so the live region stays quiet.
  function sameTrack(next) {
    return (
      track &&
      next &&
      track.title === next.title &&
      track.url === next.url &&
      track.thumb === next.thumb &&
      track.playedAt === next.playedAt &&
      track.nowPlaying === next.nowPlaying
    )
  }

  function setTrack(next) {
    if (sameTrack(next)) return
    // Estimate when the current track ends from the first sighting, not each poll.
    seenAt = next?.nowPlaying ? Date.now() : 0
    track = next
    thumbFailed = false
  }

  async function fetchJson(path, signal) {
    const response = await fetch(`${apiUrl}${path}`, { signal })
    if (response.status === 429) {
      rateLimitedUntil = Date.now() + 60_000
      throw new Error('ListenBrainz rate limit reached')
    }
    if (!response.ok) throw new Error(`ListenBrainz returned ${response.status}`)

    // These headers are readable only when ListenBrainz exposes them to this origin.
    const remaining = response.headers.get('X-RateLimit-Remaining')
    const resetIn = Number(response.headers.get('X-RateLimit-Reset-In'))
    if (remaining === '0' && resetIn > 0) rateLimitedUntil = Date.now() + resetIn * 1000

    return response.json()
  }

  async function refresh() {
    request?.abort()
    const controller = new AbortController()
    request = controller

    try {
      const playingNow = await fetchJson('/playing-now', controller.signal)
      const current = playingNow?.payload?.listens?.[0]

      if (playingNow?.payload?.count > 0) {
        const next = toTrack(current, true)
        setTrack(next)
        failed = next === null
        return
      }

      const recent = await fetchJson('/listens?count=1', controller.signal)
      setTrack(toTrack(recent?.payload?.listens?.[0], false))
      failed = false
    } catch (error) {
      if (error?.name === 'AbortError') return
      failed = true
    } finally {
      if (request === controller) {
        ready = true
        clock = Date.now()
        scheduleNext()
      }
    }
  }

  // Poll fast while a track is playing, slowly when idle, and right after its expected end.
  function nextDelay() {
    const now = Date.now()
    if (rateLimitedUntil > now) return rateLimitedUntil - now
    if (failed) return pollFailedMs
    if (!track?.nowPlaying) return pollIdleMs

    if (track.durationMs && seenAt) {
      const untilEnd = seenAt + track.durationMs - now
      if (untilEnd < pollPlayingMs) return Math.max(pollMinMs, untilEnd + 2_000)
    }

    return pollPlayingMs
  }

  function scheduleNext() {
    window.clearTimeout(timer)
    timer = window.setTimeout(() => {
      if (!document.hidden) refresh()
    }, nextDelay())
  }

  onMount(() => {
    refresh()

    const onVisibility = () => {
      if (document.hidden) {
        window.clearTimeout(timer)
      } else {
        refresh()
      }
    }

    const onPageShow = (event) => {
      if (event.persisted) refresh()
    }

    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('focus', refresh)
    window.addEventListener('online', refresh)
    window.addEventListener('pageshow', onPageShow)

    return () => {
      window.clearTimeout(timer)
      request?.abort()
      request = null
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('focus', refresh)
      window.removeEventListener('online', refresh)
      window.removeEventListener('pageshow', onPageShow)
    }
  })
</script>

<div class="now-playing" aria-live="polite" aria-busy={!ready}>
  <div class="now-playing-inner">
    {#if track?.thumb && !thumbFailed}
      <img
        class="now-playing-thumb"
        src={track.thumb}
        alt=""
        width="36"
        height="36"
        onerror={() => (thumbFailed = true)}
        onload={(event) => {
          const image = event.currentTarget
          if (image.naturalWidth === 120 && image.naturalHeight === 90) thumbFailed = true
        }}
      />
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
