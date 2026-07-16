export interface TweetData {
  name: string
  handle: string
  avatarUrl: string
  caption: string
  mediaType: "none" | "image" | "video"
  mediaUrl: string
  replies: number
  retweets: number
  likes: number
  views: number
  showDate: boolean
  captionSize: "normal" | "medium" | "large"
  liked: boolean
  showReactions: boolean
}
