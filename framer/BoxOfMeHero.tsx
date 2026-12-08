import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

/**
 * A Box of Me — interactive 3D room hero, hosted on GitHub Pages.
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 */
export default function BoxOfMeHero(props: { url: string; style?: React.CSSProperties }) {
    const { url, style } = props
    return (
        <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background: "#fbfaf7", ...style }}>
            <iframe
                src={url}
                aria-label="A Box of Me — Shruti Dinesh"
                loading="eager"
                allow="autoplay; camera"
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0, display: "block" }}
            />
        </div>
    )
}

BoxOfMeHero.defaultProps = { url: "https://shrutitddinesh-netizen.github.io/box-of-me/" }

addPropertyControls(BoxOfMeHero, {
    url: { type: ControlType.String, title: "Page URL", defaultValue: "https://shrutitddinesh-netizen.github.io/box-of-me/" },
})
