import { addPropertyControls, ControlType, RenderTarget } from "framer"
import { useReducedMotion } from "framer-motion"
import * as React from "react"
import { useEffect, useRef, useState } from "react"

/**
 * Infinite card carousel: a calm, endless row of cards that drifts sideways.
 * Drag or throw it with the cursor (or a finger); it glides, then eases back into its drift.
 * Add media (image or video) items, or connect any Framer layers as slots.
 *
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 * @framerIntrinsicWidth 1200
 * @framerIntrinsicHeight 540
 */

type Media = {
    image?: { src: string; srcSet?: string; alt?: string }
    video?: string
    alt?: string
    link?: string
    fill?: string
}

type Props = {
    items: Media[]
    slots: React.ReactNode[]
    speed: number
    direction: "left" | "right"
    gap: number
    cardWidth: number
    cardHeight: number
    radius: number
    cardFill: string
    sizing: "media" | "fixed"
    fit: "cover" | "contain"
    pauseOnHover: boolean
    hoverSpeed: number
    draggable: boolean
    fadeEdges: boolean
    fadeWidth: number
    padding: number
    style?: React.CSSProperties
}

export default function InfiniteCarousel(props: Props) {
    const {
        items = [],
        slots = [],
        speed = 70,
        direction = "left",
        gap = 20,
        cardWidth = 500,
        cardHeight = 500,
        radius = 40,
        cardFill = "#FFFFFF",
        sizing = "media",
        fit = "cover",
        pauseOnHover = true,
        hoverSpeed = 0.15,
        draggable = true,
        fadeEdges = false,
        fadeWidth = 10,
        padding = 20,
        style,
    } = props

    const isCanvas = RenderTarget.current() === RenderTarget.canvas
    const reduceMotion = useReducedMotion()
    const still = isCanvas || reduceMotion

    const wrapRef = useRef<HTMLDivElement>(null)
    const setRef = useRef<HTMLDivElement>(null)
    const trackRef = useRef<HTMLDivElement>(null)
    const targetRate = useRef(1)
    const [setWidth, setSetWidth] = useState(0)
    const [wrapWidth, setWrapWidth] = useState(0)
    const [grabbing, setGrabbing] = useState(false)
    // Natural width/height of each media item, shared by every copy so the loop never jumps
    const [aspects, setAspects] = useState<Record<number, number>>({})
    const onAspect = React.useCallback((i: number, a: number) => {
        if (!a || !isFinite(a)) return
        setAspects((prev) => (Math.abs((prev[i] || 0) - a) < 0.001 ? prev : { ...prev, [i]: a }))
    }, [])

    // Shared motion state, read by the frame loop and written by pointer handlers
    const m = useRef({
        pos: 0, // current offset in px (always kept within one set width)
        fling: 0, // extra velocity from a throw, decays back to the drift speed
        down: false,
        dragging: false,
        moved: false,
        startX: 0,
        startPos: 0,
        id: -1,
        samples: [] as { x: number; t: number }[],
    })

    // Measure one full set (cards + trailing gap) and the visible width
    useEffect(() => {
        const wrap = wrapRef.current
        const set = setRef.current
        if (!wrap || !set) return
        const measure = () => {
            setSetWidth(set.getBoundingClientRect().width)
            setWrapWidth(wrap.getBoundingClientRect().width)
        }
        measure()
        const ro = new ResizeObserver(measure)
        ro.observe(wrap)
        ro.observe(set)
        return () => ro.disconnect()
    }, [items.length, slots.length, cardWidth, cardHeight, gap, sizing])

    // One frame loop: linear drift, eased hover slow-down, drag and throw momentum
    useEffect(() => {
        const track = trackRef.current
        if (!track || !setWidth || still) return
        const dir = direction === "left" ? -1 : 1
        const s = m.current
        let raf = 0
        let last = performance.now()
        let rate = 1
        const wrapPos = (x: number) => {
            const r = x % setWidth
            return r > 0 ? r - setWidth : r
        }
        const tick = (now: number) => {
            const dt = Math.min((now - last) / 1000, 0.05)
            last = now
            rate += (targetRate.current - rate) * (1 - Math.exp(-dt * 5))
            if (!s.dragging) {
                s.fling *= Math.exp(-dt * 2.6) // friction: a throw glides, then settles into the drift
                if (Math.abs(s.fling) < 0.5) s.fling = 0
                s.pos += (speed * dir * rate + s.fling) * dt
            }
            s.pos = wrapPos(s.pos)
            track.style.transform = `translate3d(${s.pos}px,0,0)`
            raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(raf)
    }, [setWidth, speed, direction, still])

    const copies = setWidth ? Math.max(2, Math.ceil(wrapWidth / setWidth) + 1) : 2

    const onEnter = (e: React.PointerEvent) => {
        if (pauseOnHover && e.pointerType === "mouse") targetRate.current = hoverSpeed
    }
    const onLeave = (e: React.PointerEvent) => {
        if (!m.current.dragging) targetRate.current = 1
    }

    const canDrag = draggable && !still
    const onDown = (e: React.PointerEvent) => {
        if (!canDrag || (e.pointerType === "mouse" && e.button !== 0)) return
        const s = m.current
        s.down = true
        s.dragging = false
        s.moved = false
        s.id = e.pointerId
        s.startX = e.clientX
        s.startPos = s.pos
        s.samples = [{ x: e.clientX, t: performance.now() }]
    }
    const onMove = (e: React.PointerEvent) => {
        const s = m.current
        if (!s.down || e.pointerId !== s.id) return
        const dx = e.clientX - s.startX
        if (!s.dragging) {
            if (Math.abs(dx) < 5) return // small wobble is still a click
            s.dragging = true
            s.moved = true
            s.fling = 0
            s.startX = e.clientX
            s.startPos = s.pos
            wrapRef.current?.setPointerCapture(e.pointerId)
            setGrabbing(true)
            return
        }
        s.pos = s.startPos + (e.clientX - s.startX)
        const t = performance.now()
        s.samples.push({ x: e.clientX, t })
        while (s.samples.length > 2 && t - s.samples[0].t > 100) s.samples.shift()
    }
    const onUp = (e: React.PointerEvent) => {
        const s = m.current
        if (!s.down || e.pointerId !== s.id) return
        s.down = false
        if (s.dragging) {
            const a = s.samples[0]
            const b = s.samples[s.samples.length - 1]
            const dt = (performance.now() - a.t) / 1000
            let v = dt > 0 && performance.now() - b.t < 80 ? (b.x - a.x) / dt : 0
            v = Math.max(-4000, Math.min(4000, v))
            const drift = speed * (direction === "left" ? -1 : 1) * targetRate.current
            s.fling = v - drift // release at the throw speed, then ease back into the drift
            s.dragging = false
            setGrabbing(false)
            if (e.pointerType !== "mouse") targetRate.current = 1
        }
    }
    // Swallow the click that ends a drag so links don't open
    const onClickCapture = (e: React.MouseEvent) => {
        if (m.current.moved) {
            e.preventDefault()
            e.stopPropagation()
            m.current.moved = false
        }
    }

    const mask = fadeEdges
        ? `linear-gradient(90deg, transparent, #000 ${fadeWidth}%, #000 ${100 - fadeWidth}%, transparent)`
        : undefined

    const cards = slots.length
        ? slots.map((child, i) => (
              <div key={i} style={{ flex: "none", display: "flex" }}>
                  {child}
              </div>
          ))
        : (items.length ? items : PLACEHOLDERS).map((item, i) => (
              <Card
                  key={i}
                  index={i}
                  item={item}
                  width={
                      sizing === "media"
                          ? Math.round(cardHeight * (aspects[i] || urlAspect(item) || cardWidth / cardHeight))
                          : cardWidth
                  }
                  fit={sizing === "media" ? "cover" : fit}
                  onAspect={onAspect}
                  height={cardHeight}
                  radius={radius}
                  fill={item.fill || cardFill}
                  playing={!isCanvas}
              />
          ))

    return (
        <div
            ref={wrapRef}
            onPointerEnter={onEnter}
            onPointerLeave={onLeave}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onClickCapture={onClickCapture}
            onDragStart={(e) => e.preventDefault()}
            style={{
                ...style,
                position: "relative",
                overflow: still && !isCanvas ? "auto" : "hidden",
                padding: `${padding}px 0`,
                WebkitMaskImage: mask,
                maskImage: mask,
                scrollSnapType: still && !isCanvas ? "x mandatory" : undefined,
                cursor: canDrag ? (grabbing ? "grabbing" : "grab") : undefined,
                touchAction: canDrag ? "pan-y" : undefined, // vertical page scroll still works on touch
                userSelect: canDrag ? "none" : undefined,
                WebkitUserSelect: canDrag ? "none" : undefined,
            }}
        >
            <div
                ref={trackRef}
                style={{ display: "flex", width: "max-content", willChange: still ? undefined : "transform", pointerEvents: grabbing ? "none" : undefined }}
            >
                {Array.from({ length: still ? 1 : copies }, (_, c) => (
                    <div
                        key={c}
                        ref={c === 0 ? setRef : undefined}
                        aria-hidden={c > 0 ? true : undefined}
                        style={{ display: "flex", gap, paddingRight: gap, flex: "none" }}
                    >
                        {cards}
                    </div>
                ))}
            </div>
        </div>
    )
}

function Card({
    index,
    item,
    width,
    fit,
    onAspect,
    height,
    radius,
    fill,
    playing,
}: {
    index: number
    item: Media
    width: number
    fit: "cover" | "contain"
    onAspect: (i: number, a: number) => void
    height: number
    radius: number
    fill: string
    playing: boolean
}) {
    const videoRef = useRef<HTMLVideoElement>(null)

    // Only play videos that are on screen
    useEffect(() => {
        const v = videoRef.current
        if (!v || !playing) return
        const io = new IntersectionObserver(
            ([e]) => {
                if (e.isIntersecting) v.play().catch(() => {})
                else v.pause()
            },
            { rootMargin: "200px" }
        )
        io.observe(v)
        return () => io.disconnect()
    }, [item.video, playing])

    const media = item.video ? (
        <video
            ref={videoRef}
            src={item.video}
            muted
            loop
            playsInline
            preload="metadata"
            aria-label={item.alt}
            onLoadedMetadata={(e) => {
                const v = e.currentTarget
                onAspect(index, v.videoWidth / v.videoHeight)
            }}
            style={{ ...fillStyle, objectFit: fit }}
        />
    ) : item.image?.src ? (
        <img
            src={item.image.src}
            srcSet={item.image.srcSet}
            sizes={`${width}px`}
            alt={item.alt || item.image.alt || ""}
            decoding="async"
            draggable={false}
            onLoad={(e) => {
                const im = e.currentTarget
                onAspect(index, im.naturalWidth / im.naturalHeight)
            }}
            style={{ ...fillStyle, objectFit: fit }}
        />
    ) : (
        <span style={{ font: "500 15px/1.4 Inter, system-ui, sans-serif", color: "#9A9A94" }}>
            {item.alt || "Add an image or video"}
        </span>
    )

    const box: React.CSSProperties = {
        flex: "none",
        width,
        height,
        borderRadius: radius,
        overflow: "hidden",
        background: fill,
        display: "grid",
        placeItems: "center",
        position: "relative",
        scrollSnapAlign: "start",
        // keeps rounded corners crisp on Safari while the row moves
        isolation: "isolate",
    }

    return item.link ? (
        <a href={item.link} draggable={false} style={{ ...box, textDecoration: "none" }}>
            {media}
        </a>
    ) : (
        <div style={box}>{media}</div>
    )
}

const fillStyle: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block",
}

// Framer asset URLs often carry ?width=&height= — use them so cards have the right shape before media loads
function urlAspect(item: Media): number {
    const u = item.video || item.image?.src || ""
    const w = /[?&]width=(\d+)/.exec(u)
    const h = /[?&]height=(\d+)/.exec(u)
    return w && h ? +w[1] / +h[1] : 0
}

const PLACEHOLDERS: Media[] = [
    { alt: "Card 1", fill: "#FFFFFF" },
    { alt: "Card 2", fill: "#EEF0FF" },
    { alt: "Card 3", fill: "#111111" },
    { alt: "Card 4", fill: "#FFFFFF" },
    { alt: "Card 5", fill: "#F3ECE6" },
]

addPropertyControls(InfiniteCarousel, {
    items: {
        type: ControlType.Array,
        title: "Media",
        maxCount: 20,
        control: {
            type: ControlType.Object,
            controls: {
                image: { type: ControlType.ResponsiveImage, title: "Image" },
                video: { type: ControlType.File, title: "Video", allowedFileTypes: ["mp4", "webm", "mov"] },
                alt: { type: ControlType.String, title: "Alt text" },
                link: { type: ControlType.Link, title: "Link" },
                fill: { type: ControlType.Color, title: "Fill", optional: true },
            },
        },
    },
    slots: {
        type: ControlType.Array,
        title: "Layers",
        description: "Optional. Connect your own frames instead of media.",
        control: { type: ControlType.ComponentInstance },
    },
    speed: { type: ControlType.Number, title: "Speed", min: 0, max: 400, step: 5, unit: "px/s", defaultValue: 70 },
    direction: {
        type: ControlType.Enum,
        title: "Direction",
        options: ["left", "right"],
        optionTitles: ["Left", "Right"],
        displaySegmentedControl: true,
        defaultValue: "left",
    },
    draggable: { type: ControlType.Boolean, title: "Drag to scroll", defaultValue: true },
    pauseOnHover: { type: ControlType.Boolean, title: "Slow on hover", defaultValue: true },
    hoverSpeed: {
        type: ControlType.Number,
        title: "Hover speed",
        min: 0,
        max: 1,
        step: 0.05,
        defaultValue: 0.15,
        hidden: (p: Props) => !p.pauseOnHover,
    },
    sizing: {
        type: ControlType.Enum,
        title: "Card size",
        options: ["media", "fixed"],
        optionTitles: ["Fit media", "Fixed"],
        displaySegmentedControl: true,
        defaultValue: "media",
        description: "Fit media: each card takes its image or video's own shape at the card height, so nothing is cropped.",
    },
    fit: {
        type: ControlType.Enum,
        title: "Fit",
        options: ["cover", "contain"],
        optionTitles: ["Fill", "Fit"],
        displaySegmentedControl: true,
        defaultValue: "cover",
        hidden: (p: Props) => p.sizing !== "fixed",
    },
    cardWidth: {
        type: ControlType.Number,
        title: "Card width",
        min: 120,
        max: 1200,
        step: 10,
        defaultValue: 500,
        hidden: (p: Props) => p.sizing !== "fixed",
    },
    cardHeight: { type: ControlType.Number, title: "Card height", min: 120, max: 1200, step: 10, defaultValue: 500 },
    radius: { type: ControlType.Number, title: "Radius", min: 0, max: 120, defaultValue: 40 },
    gap: { type: ControlType.Number, title: "Gap", min: 0, max: 120, defaultValue: 20 },
    cardFill: { type: ControlType.Color, title: "Card fill", defaultValue: "#FFFFFF" },
    padding: { type: ControlType.Number, title: "Padding Y", min: 0, max: 200, defaultValue: 20 },
    fadeEdges: { type: ControlType.Boolean, title: "Fade edges", defaultValue: false },
    fadeWidth: {
        type: ControlType.Number,
        title: "Fade width",
        min: 0,
        max: 40,
        unit: "%",
        defaultValue: 10,
        hidden: (p: Props) => !p.fadeEdges,
    },
})
