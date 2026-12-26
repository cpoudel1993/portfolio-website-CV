export const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/

export interface YouTubeVideoLink {
  id: string
  watchUrl: string
  embedUrl: string
  thumbnailUrl: string
}

function toUrl(input: string): URL | null {
  let value = input.trim()
  if (!value) return null
  if (value.startsWith('//')) value = `https:${value}`
  if (!/^[a-z][a-z\d+.-]*:\/\//i.test(value)) value = `https://${value}`

  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
    return url
  } catch {
    return null
  }
}

export function extractYouTubeId(input: string): string | null {
  const raw = input.trim()
  if (!raw) return null
  if (YOUTUBE_ID_PATTERN.test(raw)) return raw

  const url = toUrl(raw)
  if (!url) return null

  const host = url.hostname.toLowerCase().replace(/^(?:www|m|music)\./, '')
  const segments = url.pathname.split('/').filter(Boolean)

  let candidate: string | null = null

  if (host === 'youtu.be') {
    candidate = segments[0] ?? null
  } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const [first, second] = segments
    if (first === 'watch') {
      candidate = url.searchParams.get('v')
    } else if (first === 'live' || first === 'shorts' || first === 'embed' || first === 'v') {
      candidate = second ?? null
    }
  }

  if (!candidate) return null
  const id = candidate.split(/[?&#]/)[0]
  return YOUTUBE_ID_PATTERN.test(id) ? id : null
}

export function getYouTubeWatchUrl(id: string): string {
  return `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`
}

export function getYouTubeThumbnailUrl(id: string): string {
  return `https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`
}

export function getYouTubeEmbedUrl(id: string, options: { autoplay?: boolean } = {}): string {
  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
  })
  if (options.autoplay) params.set('autoplay', '1')
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?${params.toString()}`
}

export function parseYouTubeUrl(input: string): YouTubeVideoLink | null {
  const id = extractYouTubeId(input)
  if (!id) return null

  return {
    id,
    watchUrl: getYouTubeWatchUrl(id),
    embedUrl: getYouTubeEmbedUrl(id),
    thumbnailUrl: getYouTubeThumbnailUrl(id),
  }
}
