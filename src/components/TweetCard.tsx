import type { TweetData } from "@/types/tweet"
import { TwemojiText } from "@/components/TwemojiText"
import { parseCaption } from "@/lib/parseCaption"
import {
  Heart,
  MessageCircle,
  Repeat2,
  Bookmark,
  Verified,
  Ellipsis,
  Play,
  Eye,
} from "lucide-react"
import { cn } from "@/lib/utils"

function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return String(n)
}

function formatTimestamp(date?: Date): string {
  const d = date ?? new Date()
  const time = d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
  const dateStr = d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
  return `${time} · ${dateStr}`
}

export function TweetCard({
  tweet,
  className,
}: {
  tweet: TweetData
  className?: string
}) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-lg rounded-2xl border bg-card p-4 text-card-foreground shadow-sm",
        className,
      )}
    >
      {/* Header */}
      <div className="flex items-start gap-3">
        <img
          src={tweet.avatarUrl}
          alt={tweet.name}
          className={`size-11 shrink-0 rounded-full object-cover ${tweet.avatarUrl.endsWith(".png") ? "bg-white" : "bg-muted"}`}
        />
        <div className="flex min-w-0 flex-1 flex-col leading-tight">
          <div className="flex items-center gap-1">
            <span className="truncate font-bold">{tweet.name}</span>
            <Verified className="size-4 shrink-0 fill-blue-500 text-white" />
          </div>
          <span className="truncate text-muted-foreground">
            @{tweet.handle}
          </span>
        </div>
        <button
          type="button"
          className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-blue-500/10 hover:text-blue-500"
        >
          <Ellipsis className="size-5" />
        </button>
      </div>

      {/* Caption */}
      <div
        className={cn(
          "mt-2 whitespace-pre-wrap wrap-break-word text-foreground/80",
          tweet.captionSize === "normal" && "text-[15px] leading-5",
          tweet.captionSize === "medium" && "text-lg leading-6",
          tweet.captionSize === "large" && "text-xl leading-7",
        )}
      >
        <TwemojiText html={parseCaption(tweet.caption)} />
      </div>

      {/* Media */}
      {tweet.mediaType !== "none" && tweet.mediaUrl && (
        <div className="relative mt-3 overflow-hidden rounded-2xl border bg-muted">
          {tweet.mediaType === "image" ? (
            <img
              src={tweet.mediaUrl}
              alt="Tweet media"
              className="h-auto w-full object-cover"
            />
          ) : (
            <div className="relative">
              <img
                src={tweet.mediaUrl}
                alt="Video thumbnail"
                className="h-auto w-full object-cover"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex size-14 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm">
                  <Play className="size-6 fill-white pl-0.5" />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Timestamp */}
      {tweet.showDate && (
        <div className="mt-3 text-sm text-muted-foreground">
          {formatTimestamp()}
        </div>
      )}

      {/* Action bar */}
      {tweet.showReactions && (
        <>
          <hr className="my-2 border-border mt-4" />
          <div className="flex justify-between text-muted-foreground">
            <button type="button" className="group flex items-center gap-1.5 rounded-full px-1 py-0.5 text-sm transition-colors hover:text-blue-500">
              <Eye className="size-5 group-hover:scale-110" />
              <span>{formatCount(tweet.views)} views</span>
            </button>
            <button type="button" className={`group flex items-center gap-1.5 rounded-full px-1 py-0.5 text-sm transition-colors`}>
              <Heart className={`size-5 group-hover:scale-110 ${tweet.liked ? "fill-red-500 text-red-500" : ""}`} />
              <span>{formatCount(tweet.likes)}</span>
            </button>
            <ActionButton icon={MessageCircle} count={tweet.replies} />
            <ActionButton icon={Repeat2} count={tweet.retweets} />
            <ActionButton icon={Bookmark} count={0} />
          </div>
        </>
      )}
    </div>
  )
}

function ActionButton({
  icon: Icon,
  count,
}: {
  icon: React.ElementType
  count: number
}) {
  return (
    <button
      type="button"
      className="group flex items-center gap-1.5 rounded-full px-1 py-0.5 text-sm transition-colors hover:text-blue-500"
    >
      <Icon className="size-5 group-hover:scale-110" />
      {count > 0 && <span>{formatCount(count)}</span>}
    </button>
  )
}
