import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

/**
 * Playground deck: the misc-work photos sit in a fanned stack between "the" and "playground".
 * They gather into the stack as the section scrolls in, then flick away one by one while the
 * section is pinned (over the Hold spacer). When the last photo leaves, the mini contact footer
 * underneath is revealed and the existing zoom takes over.
 * Place it absolutely over the pinned stage (inset 0), above the zoom window.
 *
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 */
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const IMG = (id: string) => "https://framerusercontent.com/images/" + id + "?scale-down-to=1024"
const DEFAULTS = [
    IMG("3V3v093ZlzC1s5aLpzXPE8dWmyw.png"),
    IMG("oLba0mnd1Cdl3ULcAjK9Zehrs.png"),
    IMG("b5AH7ZFVKm1xE6C89pPwNlPRzQ.png"),
    IMG("lzdOzbiAxnRr8oj2aL7J8P5pg.jpg"),
    IMG("LyOaRJiJRxnyfzTiMytcLfVSL24.jpg"),
    IMG("s1nQHwXO8LAMR3ZFXwlJjYDUKk.jpg"),
    IMG("y5A8JInpuoQeehQ2mN72AOgTs.jpg"),
    IMG("B1H1jCJ6s96UvtNZMYxswPCOikE.jpg"),
]
// where each photo starts as the section scrolls in (fractions of the stage from its centre)
const SCATTER = [[-0.37, -0.36, -12], [-0.14, -0.4, -8], [0.2, -0.39, 9], [0.4, -0.1, 12], [-0.42, 0.06, -10], [-0.24, 0.37, -6], [0.18, 0.38, 8], [0.39, 0.33, 11]]

export default function PlaygroundDeck(props) {
    const { scale = 0.14, sectionId = "playground", holdId = "playground-hold", radius = 4, brackets = true, bracketColor = "#3d3d3d", offsetY = 0, style } = props
    const imgs: string[] = props.images && props.images.length ? props.images.map((x: any) => x?.src || x) : DEFAULTS
    const ref = React.useRef<HTMLDivElement>(null)
    const cards = React.useRef<(HTMLDivElement | null)[]>([])
    const brk = React.useRef<HTMLDivElement>(null)
    const [size, setSize] = React.useState({ w: 1440, h: 900 })
    const isCanvas = RenderTarget.current() === RenderTarget.canvas

    React.useEffect(() => {
        const el = ref.current
        if (!el) return
        const ro = new ResizeObserver(() => setSize({ w: el.clientWidth || 1440, h: el.clientHeight || 900 }))
        ro.observe(el)
        return () => ro.disconnect()
    }, [])

    React.useEffect(() => {
        if (isCanvas) return
        let raf = 0
        const n = imgs.length
        const update = () => {
            raf = 0
            const sec = document.getElementById(sectionId), hold = document.getElementById(holdId)
            if (!sec) return
            const vh = window.innerHeight
            const top = sec.getBoundingClientRect().top
            // e: 0 when the section enters from below, 1 when it pins
            const e = ease(clamp(1 - top / vh))
            // k: how many cards have left, driven by scrolling through the hold spacer
            const holdLen = hold ? hold.offsetHeight : vh * 2.4
            const k = clamp(-top / (holdLen * 0.92)) * n
            const W = size.w, H = size.h, cw = W * scale, ch = H * scale
            if (brk.current) {
                const after = -top - holdLen
                const bo = e * (1 - clamp(after / (vh * 0.35)))
                brk.current.style.opacity = String(bo)
                brk.current.style.transform = "scale(" + (1 + (1 - e) * 0.15) + ")"
            }
            cards.current.forEach((c, i) => {
                if (!c) return
                const d = i - k
                const side = i % 2 ? 1 : -1
                const [sx, sy, sr] = SCATTER[i % SCATTER.length]
                // resting place in the fan
                const depth = Math.max(0, Math.min(d, 4))
                let x = depth * side * cw * 0.05, y = -depth * ch * 0.03, r = depth * side * 3, o = d > 4.5 ? 0 : 1, s = 1 - depth * 0.035
                // gather from the scatter on the way in
                const g = 1 - e
                x += g * sx * W; y += g * sy * H; r += g * sr; s += g * 0.25
                if (d < 0) {
                    const t = ease(clamp(-d))
                    x -= t * cw * 1.6; y -= t * ch * 0.9; r -= t * 24; o = 1 - t
                }
                c.style.transform = "translate(-50%,-50%) translate(" + x + "px," + y + "px) rotate(" + r + "deg) scale(" + s + ")"
                c.style.opacity = String(o)
                c.style.zIndex = String(d < 0 ? 100 + i : 50 - i)
                c.style.visibility = o <= 0.01 ? "hidden" : "visible"
            })
        }
        const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
        update()
        window.addEventListener("scroll", onScroll, { passive: true })
        window.addEventListener("resize", onScroll)
        return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf) }
    }, [size.w, size.h, scale, imgs.length, sectionId, holdId, isCanvas])

    const cw = size.w * scale, ch = size.h * scale
    return (
        <div ref={ref} style={{ ...style, position: "relative", width: "100%", height: "100%", pointerEvents: "none" }}>
            <div style={{ position: "absolute", inset: 0, transform: "translateY(" + offsetY + "px)" }}>
            {brackets && (
                <div ref={brk} aria-hidden style={{ position: "absolute", inset: 0, opacity: isCanvas ? 1 : 0 }}>
                    <style>{"@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400&display=swap');"}</style>
                    {["(", ")"].map((b, j) => {
                        const fs = Math.max(48, ch * 0.46), off = cw / 2 + Math.max(36, cw * 0.24)
                        return (
                            <span key={j} style={{ position: "absolute", top: "50%", left: j ? "calc(50% + " + off + "px)" : undefined, right: j ? undefined : "calc(50% + " + off + "px)",
                                transform: "translateY(-56%)", fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 400, fontSize: fs, lineHeight: 1, color: bracketColor,
                                fontVariationSettings: "'opsz' 96" }}>{b}</span>
                        )
                    })}
                </div>
            )}
            {imgs.map((src, i) => {
                const d = i, side = i % 2 ? 1 : -1, depth = Math.min(d, 4)
                const rest = "translate(-50%,-50%) translate(" + depth * side * cw * 0.05 + "px," + -depth * ch * 0.03 + "px) rotate(" + depth * side * 3 + "deg) scale(" + (1 - depth * 0.035) + ")"
                return (
                    <div key={i} ref={(el) => { cards.current[i] = el }}
                        style={{ position: "absolute", left: "50%", top: "50%", width: cw, height: ch, borderRadius: radius, overflow: "hidden", background: "#fff",
                            boxShadow: "0 10px 24px rgba(43,27,61,.22), 0 1px 3px rgba(43,27,61,.18)", transform: rest, zIndex: 50 - i, opacity: i > 4 ? 0 : 1, willChange: "transform" }}>
                        <img src={src} alt="" draggable={false} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                    </div>
                )
            })}
            </div>
        </div>
    )
}

addPropertyControls(PlaygroundDeck, {
    images: { type: ControlType.Array, title: "Photos", control: { type: ControlType.ResponsiveImage } },
    scale: { type: ControlType.Number, title: "Card size", defaultValue: 0.14, min: 0.05, max: 0.5, step: 0.01, description: "Match the zoom window's starting scale" },
    radius: { type: ControlType.Number, title: "Radius", defaultValue: 4, min: 0, max: 24 },
    brackets: { type: ControlType.Boolean, title: "Brackets", defaultValue: true },
    offsetY: { type: ControlType.Number, title: "Offset Y", defaultValue: 0, min: -300, max: 300, unit: "px" },
    bracketColor: { type: ControlType.Color, title: "Bracket colour", defaultValue: "#3d3d3d" },
    sectionId: { type: ControlType.String, title: "Section id", defaultValue: "playground" },
    holdId: { type: ControlType.String, title: "Hold id", defaultValue: "playground-hold" },
})
