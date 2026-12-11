import { addPropertyControls, ControlType, RenderTarget } from "framer"
import { useReducedMotion } from "framer-motion"
import * as React from "react"
import { useEffect, useRef, useState } from "react"

/**
 * Infinite card carousel: a calm, endless row of cards that drifts sideways.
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
    pauseOnHover: boolean
    hoverSpeed: number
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
        pauseOnHover = true,
        hoverSpeed = 0.15,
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
    const animRef = useRef<Animation | null>(null)
    const targetRate = useRef(1)
    const [setWidth, setSetWidth] = useState(0)
    const [wrapWidth, setWrapWidth] = useState(0)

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
    }, [items.length, slots.length, cardWidth, gap])

    // Constant motion is linear. WAAPI runs on the compositor, so it stays smooth while the page is busy.
    useEffect(() => {
        const track = trackRef.current
        if (!track || !setWidth || still || speed <= 0) return
        const from = direction === "left" ? 0 : -setWidth
        const to = direction === "left" ? -setWidth : 0
        const anim = track.animate(
            [
                { transform: `translate3d(${from}px,0,0)` },
                { transform: `translate3d(${to}px,0,0)` },
            ],
            { duration: (setWidth / speed) * 1000, iterations: Infinity, easing: "linear" }
        )
        animRef.current = anim
        // Ease the speed toward its target instead of stopping dead on hover
        let raf = 0
        let last = performance.now()
        let rate = 1
        const tick = (now: number) => {
            const dt = Math.min((now - last) / 1000, 0.1)
            last = now
            const next = rate + (targetRate.current - rate) * (1 - Math.exp(-dt * 5))
            if (Math.abs(next - rate) > 0.0005) {
                rate = next
                anim.playbackRate = rate
            }
            raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
        return () => {
            cancelAnimationFrame(raf)
            anim.cancel()
            animRef.current = null
        }
    }, [setWidth, speed, direction, still])

    const copies = setWidth ? Math.max(2, Math.ceil(wrapWidth / setWidth) + 1) : 2

    const onEnter = (e: React.PointerEvent) => {
        if (pauseOnHover && e.pointerType === "mouse") targetRate.current = hoverSpeed
    }
    const onLeave = () => {
        targetRate.current = 1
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
                  item={item}
                  width={cardWidth}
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
            style={{
                ...style,
                position: "relative",
                overflow: still && !isCanvas ? "auto" : "hidden",
                padding: `${padding}px 0`,
                WebkitMaskImage: mask,
                maskImage: mask,
                scrollSnapType: still && !isCanvas ? "x mandatory" : undefined,
            }}
        >
            <div
                ref={trackRef}
                style={{ display: "flex", width: "max-content", willChange: still ? undefined : "transform" }}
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
    item,
    width,
    height,
    radius,
    fill,
    playing,
}: {
    item: Media
    width: number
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
            style={fillStyle}
        />
    ) : item.image?.src ? (
        <img
            src={item.image.src}
            srcSet={item.image.srcSet}
            sizes={`${width}px`}
            alt={item.alt || item.image.alt || ""}
            loading="lazy"
            draggable={false}
            style={fillStyle}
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
        <a href={item.link} style={{ ...box, textDecoration: "none" }}>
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
    cardWidth: { type: ControlType.Number, title: "Card width", min: 120, max: 1200, step: 10, defaultValue: 500 },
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
