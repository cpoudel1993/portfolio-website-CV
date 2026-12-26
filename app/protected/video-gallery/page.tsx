import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import {
  VideoGalleryManager,
  type GalleryVideo,
} from "@/components/dashboard/video-gallery-manager"

export const dynamic = "force-dynamic"

export default async function AdminVideoGalleryPage() {
  const supabase = await createClient()

  const { data: userData, error: userError } = await supabase.auth.getUser()
  if (userError || !userData?.user) {
    redirect("/auth/login?next=/protected/video-gallery")
  }

  const { data: videos, error } = await supabase
    .from("gallery_videos")
    .select(
      "id, title, description, youtube_url, youtube_id, category, status, sort_order, created_at, updated_at"
    )
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false })

  if (error) {
    console.error("[v0] admin video gallery fetch error:", error.message)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Video Gallery</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Add YouTube videos by link. Published videos appear in the Videos tab of the public
          gallery.
        </p>
      </div>

      <VideoGalleryManager
        initialVideos={(videos ?? []) as GalleryVideo[]}
        userId={userData.user.id}
      />
    </div>
  )
}
