import { useEffect, useRef, useState } from "react";
import { Swarm as Engine, HudState } from "@/swarm/engine";
import { scripts, idle } from "@/swarm/scripts";

const UNIT_LABEL: Record<string, string> = {
    nav: "navigation",
    hero: "hero",
    about: "about",
    exp: "experience",
    "exp-item": "experience",
    contact: "contact",
    footer: "footer",
};

/** Agent cursors build the page on load. Off for visitors who prefer reduced motion. */
export default function Swarm() {
    const rootRef = useRef<HTMLDivElement>(null);
    const engineRef = useRef<Engine | null>(null);
    const [hud, setHud] = useState<HudState | null>(null);

    useEffect(() => {
        const root = rootRef.current;
        if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const engine = new Engine(root, scripts, idle, setHud);
        engineRef.current = engine;
        let cancelled = false;
        // measure with the real fonts, but never wait long for them
        Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 800))]).then(() => {
            if (!cancelled) engine.start();
        });
        return () => {
            cancelled = true;
            engine.destroy();
            engineRef.current = null;
        };
    }, []);

    const off = () => {
        engineRef.current?.destroy();
        engineRef.current = null;
        setHud(null);
    };

    const building = hud?.phase === "building";
    const done = hud ? hud.built >= hud.total : false;

    return (
        <>
            <div ref={rootRef} className="sw-root" aria-hidden />
            {/* room under the footer so the status chip never covers it */}
            {hud && <div className="h-14" aria-hidden />}
            {hud && (
                <div className="sw-hud">
                    {building && hud.lines.length > 0 && (
                        <ol className="sw-log" aria-hidden>
                            {hud.lines.map((l) => (
                                <li key={l.id}>
                                    <span style={{ color: l.color }}>{l.agent}</span>
                                    <span className={l.kind}>{l.text}</span>
                                </li>
                            ))}
                        </ol>
                    )}
                    <div className="sw-chip">
                        <span className={`sw-dot ${building ? "live" : ""}`} aria-hidden />
                        <span>
                            {building
                                ? `${hud.agents} agents building ${UNIT_LABEL[hud.unit] ?? "the page"}`
                                : done
                                    ? `Built by ${hud.spawned} agents`
                                    : `${hud.built} of ${hud.total} parts built`}
                        </span>
                        {building ? (
                            <button onClick={() => engineRef.current?.skip()}>Skip</button>
                        ) : (
                            <>
                                <button onClick={() => engineRef.current?.replay()}>Replay</button>
                                <button onClick={off} aria-label="Turn the swarm off">
                                    Off
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}
