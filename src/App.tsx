import { useState, useRef, useCallback } from "react"
import { toPng } from "html-to-image"
import { ChevronDown, Download, ImageIcon, RotateCcw, Undo2, Redo2, Upload, Video, X } from "lucide-react"
import type { TweetData } from "@/types/tweet"
import { TweetCard } from "@/components/TweetCard"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const defaultTweet: TweetData = {
  name: "SpeedyCabbage",
  handle: "Speedy_Cabbage",
  avatarUrl: "/Luffy.png",
  caption:
    "Just built a Twitter mock template generator with React + Tailwind!\n\nTry it out 🚀",
  mediaType: "image",
  mediaUrl: "/luffy_wide.png",
  replies: 42,
  retweets: 17,
  likes: 284,
  views: 14200,
  showDate: false,
  captionSize: "medium",
  liked: true,
  showReactions: true,
}

type Field = keyof TweetData

export default function App() {
  const [tweet, setTweet] = useState<TweetData>(defaultTweet)
  const cardRef = useRef<HTMLDivElement>(null)
  const avatarRef = useRef<HTMLInputElement>(null)
  const mediaRef = useRef<HTMLInputElement>(null)
  const [exporting, setExporting] = useState(false)

  function update(field: Field, value: string | number | boolean) {
    setTweet((prev) => ({ ...prev, [field]: value }))
  }

  const handleFile = useCallback(
    (field: "avatarUrl" | "mediaUrl") => (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = () => {
        update(field, reader.result as string)
      }
      reader.readAsDataURL(file)
    },
    [],
  )

  function randomize() {
    const rand = (min: number, max: number) =>
      Math.random() * (max - min) + min
    const views = Math.floor(rand(1000, 500000))
    const likeRate = rand(0.02, 0.06)
    const likes = Math.floor(views * likeRate)
    const retweets = Math.floor(likes * rand(0.08, 0.18))
    const replies = Math.floor(likes * rand(0.03, 0.08))
    setTweet((prev) => ({
      ...prev,
      views,
      likes,
      retweets,
      replies,
    }))
  }

  async function downloadPNG() {
    if (!cardRef.current) return
    setExporting(true)
    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2,
        cacheBust: true,
      })
      const link = document.createElement("a")
      link.download = "tweet-card.png"
      link.href = dataUrl
      link.click()
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-svh max-w-6xl flex-col gap-8 p-4 md:flex-row md:p-8">
      {/* Form panel */}
      <div className="w-full shrink-0 space-y-4 max-w-xl">
        <h1 className="text-xl font-bold">Tweet Builder</h1>

        {/* Author section */}
        <details className="group rounded-lg border border-input">
          <summary className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden">
            <ChevronDown className="size-4 transition-transform group-open:rotate-0 -rotate-90" />
            Author
          </summary>
          <div className="space-y-3 border-t border-input px-3 py-3">
            <FieldInput
              label="Display Name"
              type="text"
              value={tweet.name}
              placeholder="SpeedyCabbage"
              onChange={(v) => update("name", v)}
            />
            <FieldInput
              label="Handle"
              type="text"
              value={tweet.handle}
              placeholder="Speedy_Cabbage"
              onChange={(v) => update("handle", v)}
            />
            <div>
              <label className="mb-1 block text-sm font-medium">Avatar</label>
              <input
                ref={avatarRef}
                type="file"
                accept="image/*"
                onChange={handleFile("avatarUrl")}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => avatarRef.current?.click()}
                className="flex w-full items-center gap-2 rounded-lg border border-input bg-background px-3 py-2 text-sm transition-colors hover:bg-muted"
              >
                <Upload className="size-4" />
                {tweet.avatarUrl.startsWith("data:") ? "Change avatar" : "Upload avatar"}
              </button>
              {tweet.avatarUrl.startsWith("data:") && (
                <div className="mt-2 flex items-center gap-2">
                  <img
                    src={tweet.avatarUrl}
                    alt="avatar preview"
                    className="size-8 rounded-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => update("avatarUrl", defaultTweet.avatarUrl)}
                    className="text-xs text-muted-foreground underline hover:text-foreground"
                  >
                    Reset
                  </button>
                </div>
              )}
            </div>
          </div>
        </details>

        {/* Content section */}
        <details open className="group rounded-lg border border-input">
          <summary className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden">
            <ChevronDown className="size-4 transition-transform group-open:rotate-0 -rotate-90" />
            Content
          </summary>
          <div className="space-y-3 border-t border-input px-3 py-3">
            <CaptionEditor
              value={tweet.caption}
              onChange={(v) => update("caption", v)}
            />
            <div>
              <label className="mb-1 block text-sm font-medium">Caption Size</label>
              <div className="flex gap-2">
                {(["normal", "medium", "large"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => update("captionSize", s)}
                    className={cn(
                      "flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm transition-colors",
                      tweet.captionSize === s
                        ? "border-blue-500 bg-blue-500/10 text-blue-600"
                        : "border-border hover:bg-muted",
                    )}
                  >
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Media</label>
              <div className="flex gap-2">
                {(["none", "image", "video"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => update("mediaType", t)}
                    className={cn(
                      "flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm transition-colors",
                      tweet.mediaType === t
                        ? "border-blue-500 bg-blue-500/10 text-blue-600"
                        : "border-border hover:bg-muted",
                    )}
                  >
                    {t === "none" ? <X className="size-4" /> : t === "image" ? <ImageIcon className="size-4" /> : <Video className="size-4" />}
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            {tweet.mediaType !== "none" && (
              <div>
                <label className="mb-1 block text-sm font-medium">
                  {tweet.mediaType === "image" ? "Image" : "Video thumbnail"}
                </label>
                <input
                  ref={mediaRef}
                  type="file"
                  accept={tweet.mediaType === "image" ? "image/*" : "image/*,video/*"}
                  onChange={handleFile("mediaUrl")}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => mediaRef.current?.click()}
                  className="flex w-full items-center gap-2 rounded-lg border border-input bg-background px-3 py-2 text-sm transition-colors hover:bg-muted"
                >
                  <Upload className="size-4" />
                  {tweet.mediaUrl.startsWith("data:") ? "Change file" : "Upload file"}
                </button>
                {tweet.mediaUrl.startsWith("data:") && (
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">File uploaded</span>
                    <button
                      type="button"
                      onClick={() => update("mediaUrl", "")}
                      className="text-xs text-muted-foreground underline hover:text-foreground"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </details>

        {/* Engagement section */}
        <details className="group rounded-lg border border-input">
          <summary className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden">
            <ChevronDown className="size-4 transition-transform group-open:rotate-0 -rotate-90" />
            Engagement
          </summary>
          <div className="space-y-3 border-t border-input px-3 py-3">
            {(["replies", "retweets", "likes", "views"] as const).map((key) => (
              <FieldInput
                key={key}
                label={key.charAt(0).toUpperCase() + key.slice(1)}
                type="number"
                value={tweet[key]}
                onChange={(v) => update(key, v)}
              />
            ))}
          </div>
        </details>

        {/* Display options */}
        <div className="flex items-center justify-between rounded-lg border border-input px-3 py-2">
          <label className="text-sm font-medium" htmlFor="showReactions">Show reactions</label>
          <button
            id="showReactions"
            type="button"
            role="switch"
            aria-checked={tweet.showReactions}
            onClick={() => update("showReactions", !tweet.showReactions)}
            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
              tweet.showReactions ? "bg-blue-500" : "bg-input"
            }`}
          >
            <span
              className={`pointer-events-none inline-block size-4 translate-y-0 rounded-full bg-white shadow-sm ring-0 transition-transform ${
                tweet.showReactions ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </button>
        </div>
        <div className="flex items-center justify-between rounded-lg border border-input px-3 py-2">
          <label className="text-sm font-medium" htmlFor="showDate">Show date</label>
          <button
            id="showDate"
            type="button"
            role="switch"
            aria-checked={tweet.showDate}
            onClick={() => update("showDate", !tweet.showDate)}
            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
              tweet.showDate ? "bg-blue-500" : "bg-input"
            }`}
          >
            <span
              className={`pointer-events-none inline-block size-4 translate-y-0 rounded-full bg-white shadow-sm ring-0 transition-transform ${
                tweet.showDate ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        <div className="flex gap-2">
          <Button onClick={randomize} variant="outline" className="flex-1">
            Randomize
          </Button>
          <Button onClick={downloadPNG} disabled={exporting} className="flex-1">
            <Download className="size-4" />
            {exporting ? "Exporting..." : "Download PNG"}
          </Button>
        </div>
      </div>

      {/* Preview panel */}
      <div className="flex flex-1 items-start justify-center pt-4 md:pt-0">
        <div ref={cardRef} className="w-full max-w-lg [clip-path:inset(0_round_1.125rem)]">
          <TweetCard tweet={tweet} />
        </div>
      </div>
    </div>
  )
}

function CaptionEditor({
  value,
  onChange,
  placeholder = "Tweet text...",
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
}) {
  const textRef = useRef<HTMLTextAreaElement>(null)
  const [historyIdx, setHistoryIdx] = useState(0)
  const historyRef = useRef([value])
  const noHistoryRef = useRef(false)

  function pushHistory(v: string) {
    historyRef.current = historyRef.current.slice(0, historyIdx + 1)
    historyRef.current.push(v)
    if (historyRef.current.length > 50) historyRef.current.shift()
    setHistoryIdx(historyRef.current.length - 1)
  }

  function handleChange(v: string) {
    if (!noHistoryRef.current) pushHistory(v)
    noHistoryRef.current = false
    onChange(v)
  }

  function undo() {
    if (historyIdx <= 0) return
    setHistoryIdx(historyIdx - 1)
    noHistoryRef.current = true
    onChange(historyRef.current[historyIdx - 1])
  }

  function redo() {
    if (historyIdx >= historyRef.current.length - 1) return
    setHistoryIdx(historyIdx + 1)
    noHistoryRef.current = true
    onChange(historyRef.current[historyIdx + 1])
  }

  function resetFormatting() {
    handleChange(
      value
        .replace(/\*\*(.+?)\*\*/g, "$1")
        .replace(/==(.+?)==/g, "$1"),
    )
  }

  function wrap(prefix: string, suffix: string) {
    const el = textRef.current
    if (!el) return
    const start = el.selectionStart
    const end = el.selectionEnd
    const selected = value.slice(start, end)
    const before = value.slice(0, start)
    const after = value.slice(end)
    if (selected.length > 0) {
      handleChange(`${before}${prefix}${selected}${suffix}${after}`)
    } else {
      handleChange(`${before}${prefix}${suffix}${after}`)
      requestAnimationFrame(() => {
        el.focus()
        el.setSelectionRange(start + prefix.length, start + prefix.length)
      })
    }
  }

  const canUndo = historyIdx > 0
  const canRedo = historyIdx < historyRef.current.length - 1

  return (
    <div>
      <label className="mb-1 block text-sm font-medium">Caption</label>
      <div className="flex items-center gap-1 rounded-t-lg border border-input bg-muted/50 px-2 py-1.5">
        <button
          type="button"
          onClick={undo}
          disabled={!canUndo}
          className="flex size-7 items-center justify-center rounded-md text-sm hover:bg-muted-foreground/20 disabled:opacity-30"
          title="Undo"
        >
          <Undo2 className="size-4" />
        </button>
        <button
          type="button"
          onClick={redo}
          disabled={!canRedo}
          className="flex size-7 items-center justify-center rounded-md text-sm hover:bg-muted-foreground/20 disabled:opacity-30"
          title="Redo"
        >
          <Redo2 className="size-4" />
        </button>
        <span className="mx-1 h-4 w-px bg-border" />
        <button
          type="button"
          onClick={() => wrap("**", "**")}
          className="flex size-7 items-center justify-center rounded-md text-sm font-bold hover:bg-muted-foreground/20"
          title="Bold"
        >
          B
        </button>
        <button
          type="button"
          onClick={() => wrap("==", "==")}
          className="flex size-7 items-center justify-center rounded-md text-sm hover:bg-muted-foreground/20"
          title="Highlight"
        >
          <span className="px-0.5 text-xs">H</span>
        </button>
        <span className="mx-1 h-4 w-px bg-border" />
        <button
          type="button"
          onClick={resetFormatting}
          className="flex size-7 items-center justify-center rounded-md text-sm hover:bg-muted-foreground/20"
          title="Clear formatting"
        >
          <RotateCcw className="size-4" />
        </button>
      </div>
      <textarea
        ref={textRef}
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        placeholder={placeholder}
        rows={4}
        className="w-full rounded-b-lg rounded-t-none min-h-64 border border-input bg-background px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/30"
      />
    </div>
  )
}

function FieldInput({
  label,
  type,
  value,
  placeholder,
  onChange,
}: {
  label: string
  type: "text" | "number" | "textarea"
  value: string | number | boolean
  placeholder?: string
  onChange: (value: string | number | boolean) => void
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium">{label}</label>
      {type === "textarea" ? (
        <textarea
          value={value as string}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={4}
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/30"
        />
      ) : (
        <input
          type={type}
          value={value as string | number}
          onChange={(e) =>
            onChange(type === "number" ? Number(e.target.value) : e.target.value)
          }
          placeholder={placeholder}
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/30"
        />
      )}
    </div>
  )
}
