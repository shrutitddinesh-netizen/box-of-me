import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

// About headline: "I'm Shruti" pill, then the Product Designer lines
// from the old loader (words rise in, inline photos cycle), in dark plum with
// lavender pills sweeping in behind the highlighted words, and a short intro below.
// Everything plays once when the block scrolls into view.

const IMG = (id: string) => "https://framerusercontent.com/images/" + id + "?scale-down-to=512"
const DEFAULT_IMAGES = [
    IMG("4bO1Jsi9taZ0iJaZv8zF71p72Fw.jpg"),
    IMG("51ACsexwcgejHIWLNNQwWsx418.jpg"),
    IMG("mEWRuC4ohQIWpYNAFRedaUoljWM.jpg"),
    IMG("lzdOzbiAxnRr8oj2aL7J8P5pg.jpg"),
    IMG("LyOaRJiJRxnyfzTiMytcLfVSL24.jpg"),
    IMG("s1nQHwXO8LAMR3ZFXwlJjYDUKk.jpg"),
    IMG("y5A8JInpuoQeehQ2mN72AOgTs.jpg"),
    IMG("B1H1jCJ6s96UvtNZMYxswPCOikE.jpg"),
]
const PHOTO = "https://framerusercontent.com/images/5bY25WYsoJSxaz0YSdEVfr9Bs.png"
const CLIP = "https://framerusercontent.com/images/6hQeNraqdtkIz0aQg13UKtnwSc.png"
const MARK = "https://framerusercontent.com/images/IPqwoOcjqDjh7hR0zIg9lXflZRY.png" // the nav logo

const CSS =
    "@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap');" +
    "@import url('https://fonts.googleapis.com/css2?family=Homemade+Apple&family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,600&display=swap');" +
    "@import url('https://api.fontshare.com/v2/css?f[]=switzer@400,500,600&f[]=erode@400,500&display=swap');" +
    "@keyframes ahUp { from { opacity: 0; transform: translateY(0.35em); filter: blur(6px) } to { opacity: 1; transform: none; filter: none } }" +
    "@keyframes ahPill { from { transform: scaleX(0) } to { transform: scaleX(1) } }" +
    "@keyframes ahPop { 0% { opacity: 0; transform: scale(.4) rotate(-12deg) } 70% { opacity: 1; transform: scale(1.08) rotate(3deg) } 100% { opacity: 1; transform: scale(1) rotate(0) } }" +
    "@keyframes ahTick { from { opacity: 0; stroke-dashoffset: 10 } to { opacity: 1; stroke-dashoffset: 0 } }" +
    "@keyframes ahBar { from { transform: scaleY(0) } to { transform: scaleY(1) } }" +
    ".ah-go .ah-up { animation: ahUp 900ms cubic-bezier(.22,1,.36,1) both }" +
    ".ah-go .ah-pill-bg { animation: ahPill 650ms cubic-bezier(.65,0,.35,1) both }" +
    ".ah-go .ah-pop { animation: ahPop 700ms cubic-bezier(.34,1.56,.64,1) both }" +
    ".ah-go .ah-tick { animation: ahTick 500ms ease-out both }" +
    ".ah-go .ah-bar { animation: ahBar 700ms cubic-bezier(.22,1,.36,1) both }" +
    ".ah-wait .ah-up, .ah-wait .ah-pop, .ah-wait .ah-tick { opacity: 0 }" +
    ".ah-wait .ah-pill-bg { transform: scaleX(0) }" +
    ".ah-wait .ah-bar { transform: scaleY(0) }" +
    ".ah-cyc img { transition: opacity 140ms linear }" +
    ".ah-clip { transition: transform 260ms cubic-bezier(.34,1.56,.64,1) }" +
    ".ah-clip:hover { transform: rotate(3deg) scale(1.08) }" +
    "@media (prefers-reduced-motion: reduce) { .ah-go .ah-up, .ah-go .ah-pill-bg, .ah-go .ah-pop, .ah-go .ah-tick, .ah-go .ah-bar { animation: none } .ah-wait .ah-up, .ah-wait .ah-pop, .ah-wait .ah-tick { opacity: 1 } .ah-wait .ah-pill-bg { transform: none } .ah-wait .ah-bar { transform: none } }"

function useTick(ms: number) {
    const [t, setT] = React.useState(0)
    React.useEffect(() => {
        const id = setInterval(() => setT((v) => v + 1), ms)
        return () => clearInterval(id)
    }, [ms])
    return t
}

function Cycler({ images, offset, tick, rot = 0 }: { images: string[]; offset: number; tick: number; rot?: number }) {
    const n = images.length || 1
    const i = (tick + offset) % n
    return (
        <span
            className="ah-cyc"
            style={{
                display: "inline-block",
                position: "relative",
                width: "1.08em",
                height: "0.7em",
                margin: "0 0.14em",
                verticalAlign: "0.02em",
                borderRadius: "0.1em",
                overflow: "hidden",
                transform: `rotate(${rot}deg)`,
                boxShadow: "0 0.04em 0.14em rgba(43,27,61,0.16)",
                background: "rgba(43,27,61,0.06)",
            }}
        >
            {images.map((src, k) => (
                <img key={k} src={src} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: k === i ? 1 : 0 }} />
            ))}
        </span>
    )
}

// Shruti's photo with the binder clip — no ring, no bobbing.
function PhotoClip({ src }: { src: string }) {
    return (
        <span className="ah-clip" style={{ display: "inline-block", position: "relative", width: "0.74em", height: "0.86em", margin: "-0.14em 0.14em -0.1em", verticalAlign: "-0.06em", transform: "rotate(-4deg)" }}>
            <img src={src} alt="Shruti" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", borderRadius: "0.1em", boxShadow: "0 0.06em 0.18em rgba(43,27,61,0.22)" }} />
            <img src={CLIP} alt="" draggable={false} style={{ position: "absolute", width: "0.42em", height: "0.42em", left: "50%", top: "-0.26em", transform: "translateX(-30%) rotate(8deg)", objectFit: "contain", filter: "drop-shadow(0 0.02em 0.03em rgba(0,0,0,0.25))" }} />
        </span>
    )
}

function Smiley({ color }: { color: string }) {
    return (
        <svg viewBox="0 0 40 40" style={{ width: "0.62em", height: "0.62em", margin: "0 0.12em", verticalAlign: "0.02em", overflow: "visible" }}>
            <circle cx="20" cy="20" r="17.5" fill="none" stroke={color} strokeWidth="2.4" />
            <circle cx="14" cy="16" r="2" fill={color} />
            <circle cx="26" cy="16" r="2" fill={color} />
            <path d="M12 23.5c2.2 3.6 5 5.2 8 5.2s5.8-1.6 8-5.2" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
    )
}

function Clover({ color }: { color: string }) {
    return (
        <svg viewBox="0 0 24 24" style={{ width: "1em", height: "1em", flexShrink: 0 }} aria-hidden>
            <g fill={color}>
                <circle cx="12" cy="6.6" r="4.6" />
                <circle cx="12" cy="17.4" r="4.6" />
                <circle cx="6.6" cy="12" r="4.6" />
                <circle cx="17.4" cy="12" r="4.6" />
            </g>
        </svg>
    )
}

/**
 * @framerSupportedLayoutWidth any-prefer-auto
 * @framerSupportedLayoutHeight auto
 */
export default function AboutHeadline(props) {
    const {
        color = "#2B1B3D",
        pill = "#E8DAFF",
        accent = "#E7A3C9",
        fontSize = 68,
        name = "Shruti",
        line1a = "Product",
        line1b = "Designer",
        line2a = "crafting",
        line2b = "design solutions",
        line3a = "and",
        line3b = "visual stories",
        body = "Turning complex ideas into simple, intuitive experiences at the intersection of design and AI. Think of us as partners in crime, making the complicated feel effortless.",
        interval = 900,
        photo,
        avatar,
        style,
    } = props
    const images: string[] = props.images && props.images.length ? props.images.map((x: any) => x?.src || x) : DEFAULT_IMAGES
    const photoSrc = photo?.src || photo || PHOTO
    const avatarSrc = avatar?.src || avatar || photoSrc
    const markSrc = props.mark?.src || props.mark || MARK
    const tick = useTick(interval)
    const ref = React.useRef<HTMLDivElement>(null)
    const [go, setGo] = React.useState(false)

    React.useEffect(() => {
        const el = ref.current
        if (!el || typeof IntersectionObserver === "undefined") { setGo(true); return }
        const io = new IntersectionObserver((es) => {
            if (es.some((e) => e.isIntersecting)) { setGo(true); io.disconnect() }
        }, { threshold: 0.25 })
        io.observe(el)
        return () => io.disconnect()
    }, [])

    const d = (ms: number) => ({ animationDelay: ms + "ms" })
    const up = (text: string, ms: number, italic = false) => (
        <span className="ah-up" style={{ display: "inline-block", fontStyle: italic ? "italic" : "normal", ...d(ms) }}>{text}</span>
    )
    const pilled = (text: string, ms: number) => (
        <span style={{ position: "relative", display: "inline-block", padding: "0 0.16em", margin: "0 0.02em" }}>
            <span className="ah-pill-bg" aria-hidden style={{ position: "absolute", left: 0, right: 0, top: "0.14em", bottom: "0.02em", borderRadius: "999px", background: pill, transformOrigin: "0 50%", ...d(ms + 260) }} />
            <span className="ah-up" style={{ position: "relative", display: "inline-block", ...d(ms) }}>{text}</span>
        </span>
    )
    const inline = (node: React.ReactNode, ms: number) => (
        <span className="ah-up" style={{ display: "inline-block", fontSize: "1.5em", lineHeight: 1, margin: "0 0.08em", verticalAlign: "-0.12em", ...d(ms) }}>{node}</span>
    )

    return (
        <div ref={ref} className={go ? "ah-go" : "ah-wait"} style={{ ...style, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: fontSize * 0.42, color }}>
            <style>{CSS}</style>

            {/* I'm Shruti pill */}
            <div className="ah-pop" style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: fontSize * 0.16, padding: `${fontSize * 0.1}px ${fontSize * 0.12}px ${fontSize * 0.1}px ${fontSize * 0.3}px`, borderRadius: 999, border: `2px solid ${accent}`, background: "rgba(255,255,255,0.55)", boxShadow: "0 6px 24px rgba(231,163,201,0.18)", fontSize: fontSize * 0.62, lineHeight: 1, ...d(0) }}>
                <img src={markSrc} alt="" draggable={false} style={{ width: "0.82em", height: "0.82em", objectFit: "contain", flexShrink: 0 }} />
                <span style={{ fontFamily: '"Bricolage Grotesque", "Helvetica Neue", Helvetica, Arial, sans-serif', fontWeight: 600, letterSpacing: "-0.02em" }}>I'm</span>
                <span style={{ fontFamily: '"Homemade Apple", cursive', fontSize: "0.9em", lineHeight: 1.5, letterSpacing: 0, textTransform: "lowercase", marginTop: "0.12em", marginLeft: "0.12em", marginRight: "0.08em" }}>{name}</span>
                <img src={avatarSrc} alt="" draggable={false} style={{ width: "1.5em", height: "1.5em", borderRadius: "50%", objectFit: "cover", border: `2px solid ${accent}`, background: "#fff" }} />
                <svg viewBox="0 0 30 30" aria-hidden style={{ position: "absolute", right: "-0.55em", top: "-0.62em", width: "0.9em", height: "0.9em", overflow: "visible" }}>
                    {[["4 22 9 16", 0], ["12 18 14 9", 1], ["19 21 26 14", 2]].map(([pts, k]: any) => (
                        <polyline key={k} className="ah-tick" points={pts} fill="none" stroke={accent} strokeWidth="2.6" strokeLinecap="round" strokeDasharray="10" style={d(520 + k * 90)} />
                    ))}
                </svg>
            </div>

            {/* the loader headline */}
            <h2 style={{ margin: 0, fontFamily: '"Homemade Apple", cursive', fontWeight: 400, fontSize: fontSize * 0.62, lineHeight: 1.75, letterSpacing: 0, color }}>
                <span style={{ display: "block", whiteSpace: "nowrap" }}>
                    {up(line1a, 120)}
                    {inline(<Cycler images={images} offset={0} tick={tick} rot={-3} />, 200)}
                    {up(line1b, 280)}
                </span>
                <span style={{ display: "block", whiteSpace: "nowrap" }}>
                    {pilled(line2a, 360)}
                    {inline(<PhotoClip src={photoSrc} />, 440)}
                    {up(line2b, 520)}
                </span>
                <span style={{ display: "block", whiteSpace: "nowrap" }}>
                    {up(line3a, 600)}
                    {inline(<Cycler images={images} offset={5} tick={tick} rot={2} />, 680)}
                    {pilled(line3b, 760)}
                    {inline(<Smiley color={color} />, 880)}
                </span>
            </h2>

            {/* intro */}
            <div style={{ position: "relative", paddingLeft: fontSize * 0.36, maxWidth: fontSize * 9.4, marginTop: fontSize * 0.06 }}>
                <span className="ah-bar" aria-hidden style={{ position: "absolute", left: 0, top: 4, bottom: 4, width: 3, borderRadius: 3, background: accent, transformOrigin: "50% 0", ...d(900) }} />
                <p className="ah-up" style={{ margin: 0, fontFamily: '"Bricolage Grotesque", "Helvetica Neue", Arial, sans-serif', fontWeight: 400, fontSize: Math.max(16, fontSize * 0.29), lineHeight: 1.5, letterSpacing: "-0.01em", color, opacity: 0.86, ...d(980) }}>
                    {body}
                </p>
            </div>
        </div>
    )
}

AboutHeadline.defaultProps = { fontSize: 68 }

addPropertyControls(AboutHeadline, {
    name: { type: ControlType.String, title: "Name", defaultValue: "Shruti" },
    line1a: { type: ControlType.String, title: "Line 1a", defaultValue: "Product" },
    line1b: { type: ControlType.String, title: "Line 1b", defaultValue: "Designer" },
    line2a: { type: ControlType.String, title: "Line 2 pill", defaultValue: "crafting" },
    line2b: { type: ControlType.String, title: "Line 2b", defaultValue: "design solutions" },
    line3a: { type: ControlType.String, title: "Line 3a", defaultValue: "and" },
    line3b: { type: ControlType.String, title: "Line 3 pill", defaultValue: "visual stories" },
    body: { type: ControlType.String, title: "Intro", displayTextArea: true, defaultValue: "Turning complex ideas into simple, intuitive experiences at the intersection of design and AI. Think of us as partners in crime, making the complicated feel effortless." },
    fontSize: { type: ControlType.Number, title: "Size", defaultValue: 68, min: 24, max: 140, unit: "px" },
    color: { type: ControlType.Color, title: "Text", defaultValue: "#2B1B3D" },
    pill: { type: ControlType.Color, title: "Pill", defaultValue: "#E8DAFF" },
    accent: { type: ControlType.Color, title: "Accent", defaultValue: "#E7A3C9" },
    photo: { type: ControlType.ResponsiveImage, title: "Photo" },
    avatar: { type: ControlType.ResponsiveImage, title: "Avatar" },
    mark: { type: ControlType.ResponsiveImage, title: "Logo mark" },
    images: { type: ControlType.Array, title: "Cycling photos", control: { type: ControlType.ResponsiveImage } },
    interval: { type: ControlType.Number, title: "Cycle (ms)", defaultValue: 900, min: 300, max: 3000, step: 50 },
})
