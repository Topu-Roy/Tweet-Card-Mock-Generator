import { useEffect, useRef } from "react"
import twemoji from "@twemoji/api"

export function TwemojiText({ html }: { html: string }) {
  const spanRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = spanRef.current
    if (!el) return
    twemoji.parse(el)
  }, [html])

  return (
    <span
      ref={spanRef}
      className="[&_img.emoji]:inline [&_img.emoji]:h-[1.2em] [&_img.emoji]:w-[1.2em] [&_img.emoji]:align-[-0.2em] [&_img.emoji+img.emoji]:ml-0.5"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
