"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Image from "next/image"
import { createClient } from "@/lib/supabase/client"
import { getYouTubeThumbnailUrl, parseYouTubeUrl } from "@/lib/youtube"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Loader2,
  Video as VideoIcon,
  Play,
} from "lucide-react"
import { cn } from "@/lib/utils"

const CATEGORIES = ["vlog", "travel", "tutorial", "event", "other"] as const
type Category = (typeof CATEGORIES)[number]
type Status = "draft" | "published" | "archived"

const CATEGORY_LABELS: Record<Category, string> = {
  vlog: "Vlog",
  travel: "Travel",
  tutorial: "Tutorial",
  event: "Event",
  other: "Other",
}

const STATUSES: Status[] = ["draft", "published", "archived"]

export interface GalleryVideo {
  id: string
  title: string
  description: string | null
  youtube_url: string
  youtube_id: string
  category: string
  status: string
  sort_order: number | null
  created_at: string
  updated_at?: string | null
}

interface FormState {
  youtube_url: string
  title: string
  description: string
  category: Category
  status: Status
  sort_order: string
}

const emptyForm: FormState = {
  youtube_url: "",
  title: "",
  description: "",
  category: "other",
  status: "published",
  sort_order: "0",
}

function categoryLabel(category: string) {
  return CATEGORY_LABELS[category as Category] ?? category
}

function describeError(err: unknown, fallback: string) {
  if (err && typeof err === "object") {
    if ("code" in err && (err as { code?: unknown }).code === "23505") {
      return "This YouTube video is already in your video gallery."
    }
    if ("message" in err) {
      const { message } = err as { message?: unknown }
      if (typeof message === "string" && message.trim()) return message
    }
  }
  if (err instanceof Error && err.message) return err.message
  return fallback
}

interface VideoGalleryManagerProps {
  initialVideos: GalleryVideo[]
  userId: string
}

export function VideoGalleryManager({ initialVideos, userId }: VideoGalleryManagerProps) {
  const [videos, setVideos] = useState<GalleryVideo[]>(initialVideos)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [filterStatus, setFilterStatus] = useState<"all" | Status>("all")
  const [filterCategory, setFilterCategory] = useState<"all" | Category>("all")
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const supabase = useMemo(() => createClient(), [])

  const loadVideos = useCallback(async () => {
    const { data, error: fetchError } = await supabase
      .from("gallery_videos")
      .select(
        "id, title, description, youtube_url, youtube_id, category, status, sort_order, created_at, updated_at"
      )
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })

    if (fetchError) {
      console.error("[v0] video gallery admin fetch error:", fetchError.message)
      return
    }
    setVideos((data ?? []) as GalleryVideo[])
  }, [supabase])

  // Keep the list fresh across tabs and after external changes
  useEffect(() => {
    void loadVideos()

    const channel = supabase
      .channel("gallery_videos_admin")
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

  const parsedPreview = useMemo(() => parseYouTubeUrl(form.youtube_url), [form.youtube_url])

  const filteredVideos = videos.filter((video) => {
    if (filterStatus !== "all" && video.status !== filterStatus) return false
    if (filterCategory !== "all" && video.category !== filterCategory) return false
    return true
  })

  const counts = {
    total: videos.length,
    published: videos.filter((video) => video.status === "published").length,
    draft: videos.filter((video) => video.status === "draft").length,
  }

  function openCreate() {
    setEditingId(null)
    setForm(emptyForm)
    setError(null)
    setDialogOpen(true)
  }

  function openEdit(video: GalleryVideo) {
    setEditingId(video.id)
    setForm({
      youtube_url: video.youtube_url,
      title: video.title,
      description: video.description ?? "",
      category: CATEGORIES.includes(video.category as Category)
        ? (video.category as Category)
        : "other",
      status: STATUSES.includes(video.status as Status) ? (video.status as Status) : "draft",
      sort_order: String(video.sort_order ?? 0),
    })
    setError(null)
    setDialogOpen(true)
  }

  async function handleSave() {
    setError(null)

    const title = form.title.trim()
    const parsed = parseYouTubeUrl(form.youtube_url)

    if (!form.youtube_url.trim()) {
      setError("Paste a YouTube link.")
      return
    }
    if (!parsed) {
      setError(
        "That link isn't a recognized YouTube video. Use a youtube.com/watch, youtu.be, youtube.com/live, /shorts or /embed link."
      )
      return
    }
    if (!title) {
      setError("Title is required.")
      return
    }

    setIsSaving(true)
    try {
      const payload = {
        title,
        description: form.description.trim() || null,
        youtube_url: parsed.watchUrl,
        youtube_id: parsed.id,
        category: form.category,
        status: form.status,
        sort_order: Number.parseInt(form.sort_order || "0", 10) || 0,
      }

      if (editingId) {
        const { error: updateError } = await supabase
          .from("gallery_videos")
          .update(payload)
          .eq("id", editingId)
        if (updateError) throw updateError
      } else {
        const { error: insertError } = await supabase
          .from("gallery_videos")
          .insert({ ...payload, user_id: userId })
        if (insertError) throw insertError
      }

      setDialogOpen(false)
      setEditingId(null)
      setForm(emptyForm)
      await loadVideos()
    } catch (err) {
      console.error("[v0] video save error", err)
      setError(describeError(err, "Failed to save video."))
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete(id: string) {
    setIsDeleting(true)
    setError(null)
    try {
      const { error: deleteError } = await supabase
        .from("gallery_videos")
        .delete()
        .eq("id", id)
      if (deleteError) throw deleteError
      await loadVideos()
    } catch (err) {
      console.error("[v0] video delete error", err)
      setError(describeError(err, "Failed to delete video."))
    } finally {
      setConfirmDeleteId(null)
      setIsDeleting(false)
    }
  }

  async function toggleStatus(video: GalleryVideo) {
    const next: Status = video.status === "published" ? "draft" : "published"
    setError(null)
    const { error: updateError } = await supabase
      .from("gallery_videos")
      .update({ status: next })
      .eq("id", video.id)
    if (updateError) {
      console.error("[v0] toggle video status error", updateError)
      setError(updateError.message)
      return
    }
    await loadVideos()
  }

  return (
    <div className="space-y-6">
      {/* Stats + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <div>
            <p className="text-muted-foreground">Total</p>
            <p className="font-semibold text-foreground">{counts.total}</p>
          </div>
          <div className="h-8 w-px bg-border" />
          <div>
            <p className="text-muted-foreground">Published</p>
            <p className="font-semibold text-emerald-600 dark:text-emerald-400">
              {counts.published}
            </p>
          </div>
          <div className="h-8 w-px bg-border" />
          <div>
            <p className="text-muted-foreground">Draft</p>
            <p className="font-semibold text-amber-600 dark:text-amber-400">
              {counts.draft}
            </p>
          </div>
        </div>

        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Video
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <Label className="text-sm text-muted-foreground">Status</Label>
          <Select
            value={filterStatus}
            onValueChange={(v) => setFilterStatus(v as "all" | Status)}
          >
            <SelectTrigger className="h-9 w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="published">Published</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <Label className="text-sm text-muted-foreground">Category</Label>
          <Select
            value={filterCategory}
            onValueChange={(v) => setFilterCategory(v as "all" | Category)}
          >
            <SelectTrigger className="h-9 w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Inline error (from delete/toggle) */}
      {error && !dialogOpen && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Video Grid */}
      {filteredVideos.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-20 text-center">
          <VideoIcon className="mb-3 h-12 w-12 text-muted-foreground/40" />
          <p className="font-medium text-foreground">No videos match these filters</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try adjusting filters or add a YouTube video by link.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {filteredVideos.map((video) => (
            <div
              key={video.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="relative aspect-video bg-muted">
                <Image
                  src={getYouTubeThumbnailUrl(video.youtube_id)}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                  unoptimized
                />
                <span
                  className={cn(
                    "absolute left-2 top-2 rounded-full px-2 py-0.5 text-xs font-medium backdrop-blur-sm",
                    video.status === "published"
                      ? "bg-emerald-500/90 text-white"
                      : video.status === "draft"
                        ? "bg-amber-500/90 text-white"
                        : "bg-zinc-500/90 text-white"
                  )}
                >
                  {video.status}
                </span>
              </div>

              <div className="flex flex-1 flex-col gap-1 p-3">
                <h3 className="truncate text-sm font-semibold text-foreground">
                  {video.title}
                </h3>
                <p className="truncate font-mono text-xs text-muted-foreground">
                  youtu.be/{video.youtube_id}
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <span className="rounded-md bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
                    {categoryLabel(video.category)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    #{video.sort_order ?? 0}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 border-t border-border p-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex-1 gap-1.5"
                  onClick={() => toggleStatus(video)}
                  aria-label={
                    video.status === "published"
                      ? `Unpublish ${video.title}`
                      : `Publish ${video.title}`
                  }
                  title={
                    video.status === "published"
                      ? "Unpublish (set to draft)"
                      : "Publish"
                  }
                >
                  {video.status === "published" ? (
                    <>
                      <EyeOff className="h-4 w-4" /> Unpublish
                    </>
                  ) : (
                    <>
                      <Eye className="h-4 w-4" /> Publish
                    </>
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => openEdit(video)}
                  aria-label={`Edit ${video.title}`}
                  title="Edit"
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => setConfirmDeleteId(video.id)}
                  aria-label={`Delete ${video.title}`}
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Dialog */}
      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) setEditingId(null)
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Video" : "Add Video"}</DialogTitle>
            <DialogDescription>
              Paste a YouTube link and add its details. Published videos appear in the public
              video gallery.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* YouTube URL */}
            <div className="grid gap-1.5">
              <Label htmlFor="video_url">YouTube link *</Label>
              <Input
                id="video_url"
                type="url"
                inputMode="url"
                autoComplete="off"
                value={form.youtube_url}
                onChange={(e) => setForm((f) => ({ ...f, youtube_url: e.target.value }))}
                placeholder="https://www.youtube.com/live/kf6LgAjKYic?si=..."
              />
              <p className="text-xs leading-relaxed text-muted-foreground">
                Paste any YouTube link — watch, youtu.be, /live/, /shorts/ or /embed/. Query
                parameters like ?si= are removed automatically.
              </p>
            </div>

            {/* Live URL Preview */}
            {form.youtube_url.trim() && (
              <div className="overflow-hidden rounded-lg border border-border bg-muted/40">
                {parsedPreview ? (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="relative aspect-video w-full shrink-0 overflow-hidden bg-black sm:w-56">
                      <Image
                        src={getYouTubeThumbnailUrl(parsedPreview.id)}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="224px"
                        unoptimized
                      />
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md">
                          <Play className="h-4 w-4 translate-x-0.5 fill-current" />
                        </span>
                      </span>
                    </div>
                    <div className="min-w-0 px-3 pb-3 sm:pb-0 sm:pr-4">
                      <p className="text-sm font-medium text-foreground">Video detected</p>
                      <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
                        ID: {parsedPreview.id}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        This video will be embedded in the public gallery. Check the thumbnail to
                        confirm it&apos;s the right one.
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="px-3 py-2.5 text-sm text-destructive">
                    Not a recognized YouTube video link yet. Try a watch, youtu.be, /live/,
                    /shorts/ or /embed/ link.
                  </p>
                )}
              </div>
            )}

            {/* Title */}
            <div className="grid gap-1.5">
              <Label htmlFor="video_title">Title *</Label>
              <Input
                id="video_title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Live session: Building my portfolio"
                maxLength={160}
              />
            </div>

            {/* Description */}
            <div className="grid gap-1.5">
              <Label htmlFor="video_description">Description</Label>
              <Textarea
                id="video_description"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Optional short summary shown with the video"
                rows={3}
                maxLength={1000}
              />
            </div>

            {/* Category + Status + Sort */}
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="grid gap-1.5">
                <Label htmlFor="video_category">Category</Label>
                <Select
                  value={form.category}
                  onValueChange={(v) => setForm((f) => ({ ...f, category: v as Category }))}
                >
                  <SelectTrigger id="video_category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {CATEGORY_LABELS[c]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="video_status">Status</Label>
                <Select
                  value={form.status}
                  onValueChange={(v) => setForm((f) => ({ ...f, status: v as Status }))}
                >
                  <SelectTrigger id="video_status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="video_sort">Sort Order</Label>
                <Input
                  id="video_sort"
                  type="number"
                  value={form.sort_order}
                  onChange={(e) => setForm((f) => ({ ...f, sort_order: e.target.value }))}
                  placeholder="0"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving} className="gap-2">
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingId ? "Save changes" : "Add video"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog
        open={!!confirmDeleteId}
        onOpenChange={(open) => !open && setConfirmDeleteId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this video?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the video from your gallery and stops embedding it on the public
              site. The original YouTube video is not affected. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => confirmDeleteId && handleDelete(confirmDeleteId)}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
