"use client"

import { useEffect, useState } from "react"
import { Camera, Play } from "lucide-react"
import { GallerySection } from "@/components/gallery-section"
import { VideoGallerySection } from "@/components/video-gallery-section"
import { cn } from "@/lib/utils"

type GalleryView = "photos" | "videos"

const views: { value: GalleryView; label: string; icon: typeof Camera }[] = [
  { value: "photos", label: "Photos", icon: Camera },
  { value: "videos", label: "Videos", icon: Play },
]

function viewFromHash(hash: string): GalleryView | null {
  if (hash === "#videos" || hash === "#video-gallery") return "videos"
  if (hash === "#photos" || hash === "#gallery") return "photos"
  return null
}

export function GalleryTabs() {
  const [view, setView] = useState<GalleryView>("photos")

  // The navigation links to /gallery#videos, so follow hash changes too.
  useEffect(() => {
    const syncFromHash = () => {
      const next = viewFromHash(window.location.hash)
      if (next) setView(next)
    }

    syncFromHash()
    window.addEventListener("hashchange", syncFromHash)
    return () => window.removeEventListener("hashchange", syncFromHash)
  }, [])

  function selectView(next: GalleryView) {
    setView(next)
    window.history.replaceState(
      null,
      "",
      next === "videos" ? "#videos" : window.location.pathname
    )
  }

  return (
    <>
      <div className="px-4 pt-6">
        <div
          role="group"
          aria-label="Gallery media"
          className="mx-auto flex w-fit items-center gap-1 rounded-full border border-border bg-card p-1 shadow-sm"
        >
          {views.map((item) => {
            const Icon = item.icon
            const active = view === item.value
            return (
              <button
                key={item.value}
                type="button"
                aria-pressed={active}
                onClick={() => selectView(item.value)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            )
          })}
        </div>
      </div>

      {view === "photos" ? <GallerySection /> : <VideoGallerySection />}
    </>
  )
}
