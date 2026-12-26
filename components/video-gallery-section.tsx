"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Image from "next/image"
import { ExternalLink, Play, Video as VideoIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { createClient } from "@/lib/supabase/client"
import {
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
  getYouTubeWatchUrl,
} from "@/lib/youtube"

interface GalleryVideoRow {
  id: string
  title: string
  description: string | null
  youtube_id: string
  category: string
}

interface GalleryVideo {
  id: string
  title: string
  description: string | null
  youtubeId: string
  category: string
}

function rowToVideo(row: GalleryVideoRow): GalleryVideo {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    youtubeId: row.youtube_id,
    category: row.category,
  }
}

function categoryLabel(category: string) {
  return category.charAt(0).toUpperCase() + category.slice(1)
}

export function VideoGallerySection() {
  const supabase = useMemo(() => createClient(), [])
  const [videos, setVideos] = useState<GalleryVideo[]>([])
  const [loading, setLoading] = useState(true)
  const [loadFailed, setLoadFailed] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [activeVideo, setActiveVideo] = useState<GalleryVideo | null>(null)

  const loadVideos = useCallback(async () => {
    const { data, error } = await supabase
      .from("gallery_videos")
      .select("id, title, description, youtube_id, category")
      .eq("status", "published")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })

    if (error) {
      console.error("[v0] video gallery fetch error:", error.message)
      setLoadFailed(true)
      setLoading(false)
      return
    }

    setLoadFailed(false)
    setVideos((data ?? []).map(rowToVideo))
    setLoading(false)
  }, [supabase])

  // Initial fetch + realtime subscription so admin changes appear live
  useEffect(() => {
    void loadVideos()

    const channel = supabase
      .channel("gallery_videos_public")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "gallery_videos" },
        () => {
          void loadVideos()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase, loadVideos])

  const categories = useMemo(
    () => Array.from(new Set(videos.map((video) => video.category))).sort(),
    [videos]
  )

  const activeCategory =
    selectedCategory === "all" || categories.includes(selectedCategory)
      ? selectedCategory
      : "all"

  const filteredVideos =
    activeCategory === "all"
      ? videos
      : videos.filter((video) => video.category === activeCategory)

  return (
    <section id="video-gallery" className="px-4 pb-20 pt-12 lg:pb-28 lg:pt-16">
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <div className="mb-14 text-center">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-primary">
            Video Gallery
          </p>
          <h2 className="mb-4 text-3xl font-bold tracking-tight text-foreground text-balance sm:text-4xl">
            Stories in Motion
          </h2>
          <p className="mx-auto max-w-2xl text-muted-foreground leading-relaxed">
            Live sessions, walkthroughs and moments captured on video — hosted on YouTube and
            embedded here.
          </p>
          <div className="mx-auto mt-4 h-1 w-12 rounded-full bg-primary" />
        </div>

        {/* Category Filter */}
        {categories.length > 1 && (
          <div className="mb-10 flex flex-wrap justify-center gap-2">
            <Button
              variant={activeCategory === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory("all")}
              className="transition-all duration-200"
            >
              All Videos
            </Button>
            {categories.map((category) => (
              <Button
                key={category}
                variant={activeCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                className="transition-all duration-200"
              >
                {categoryLabel(category)}
              </Button>
            ))}
          </div>
        )}

        {/* Video Grid */}
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="overflow-hidden rounded-xl border border-border bg-card"
              >
                <div className="aspect-video animate-pulse bg-muted" />
                <div className="space-y-2 p-4">
                  <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
                  <div className="h-3 w-full animate-pulse rounded bg-muted" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredVideos.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredVideos.map((video) => (
              <button
                key={video.id}
                type="button"
                onClick={() => setActiveVideo(video)}
                aria-label={`Play video: ${video.title}`}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card text-left shadow-sm transition-all duration-300 hover:border-primary/40 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-muted">
                  <Image
                    src={getYouTubeThumbnailUrl(video.youtubeId)}
                    alt=""
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    unoptimized
                  />

                  {/* Overlay + play affordance */}
                  <span className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent transition-colors duration-300 group-hover:from-black/60" />
                  <span className="absolute left-3 top-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-semibold text-foreground backdrop-blur-sm">
                    {categoryLabel(video.category)}
                  </span>
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform duration-300 group-hover:scale-110">
                      <Play className="h-6 w-6 translate-x-0.5 fill-current" />
                    </span>
                  </span>
                </div>

                <div className="flex flex-1 flex-col gap-1.5 p-4">
                  <span className="block font-semibold leading-snug text-card-foreground text-balance">
                    {video.title}
                  </span>
                  {video.description && (
                    <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                      {video.description}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <VideoIcon className="mb-4 h-14 w-14 text-muted-foreground/30" />
            <p className="text-lg font-medium text-muted-foreground">
              {loadFailed
                ? "Unable to load videos right now."
                : videos.length === 0
                  ? "No videos yet."
                  : "No videos in this category yet."}
            </p>
            <p className="mt-1 text-sm text-muted-foreground/70">
              {loadFailed
                ? "Please refresh the page and try again."
                : "Check back soon for new videos."}
            </p>
          </div>
        )}
      </div>

      {/* Player Dialog */}
      <Dialog
        open={activeVideo !== null}
        onOpenChange={(open) => {
          if (!open) setActiveVideo(null)
        }}
      >
        <DialogContent className="max-h-[92vh] gap-0 overflow-y-auto p-0 sm:max-w-4xl">
          {activeVideo && (
            <>
              <DialogHeader className="gap-1.5 p-5 pr-12 text-left sm:p-6 sm:pr-12">
                <p className="text-xs font-semibold uppercase tracking-widest text-primary">
                  {categoryLabel(activeVideo.category)}
                </p>
                <DialogTitle className="text-lg text-balance sm:text-xl">
                  {activeVideo.title}
                </DialogTitle>
                {activeVideo.description && (
                  <DialogDescription className="leading-relaxed">
                    {activeVideo.description}
                  </DialogDescription>
                )}
              </DialogHeader>

              <div className="relative aspect-video w-full overflow-hidden bg-black">
                <iframe
                  src={getYouTubeEmbedUrl(activeVideo.youtubeId, { autoplay: true })}
                  title={activeVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="absolute inset-0 h-full w-full"
                />
              </div>

              <div className="flex items-center justify-end p-4 sm:px-6">
                <Button variant="outline" size="sm" className="gap-1.5" asChild>
                  <a
                    href={getYouTubeWatchUrl(activeVideo.youtubeId)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Watch on YouTube
                  </a>
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  )
}
