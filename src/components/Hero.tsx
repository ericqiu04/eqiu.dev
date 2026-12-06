import Portrait from "./Portrait";
import { EMAIL } from "@/data/socials";
import { FiArrowUpRight } from "react-icons/fi";

export default function Hero() {
    return (
        <section data-unit="hero" className="min-h-[100svh] flex items-center px-6 pt-24 pb-16 md:pt-16 md:pb-0 overflow-x-clip">
            <div className="max-w-5xl w-full mx-auto grid gap-12 md:grid-cols-[1fr_auto] md:gap-16 items-center">
                <div data-r="text">
                    <p data-b="path" className="font-mono text-xs leading-4 text-fg-3 mb-6">
                        ~/uwaterloo/computer-engineering
                    </p>
                    <h1 data-b="title" className="text-[40px] leading-[1.05] md:text-[64px] font-medium tracking-[-0.03em] text-fg">
                        Eric Qiu
                    </h1>
                    <p data-b="lede" className="mt-6 text-lg leading-7 md:text-xl md:leading-[30px] text-fg-2 max-w-[36rem]">
                        Computer Engineering student at the{" "}
                        <a
                            href="https://uwaterloo.ca/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-fg hover:text-accent-ink transition-colors duration-150"
                        >
                            University of Waterloo
                        </a>
                        , working part-time on Finance Automation at Carta. I build
                        full-stack and mobile software.
                    </p>
                    <div data-r="ctas" className="mt-10 flex flex-wrap gap-3">
                        <a data-b="cta1" href={`mailto:${EMAIL}`} className="btn btn-primary">
                            Email me
                        </a>
                        <a
                            href="/Eric_Qiu_Resume.pdf"
                            target="_blank"
                            rel="noopener noreferrer"
                            data-b="cta2"
                            className="btn btn-secondary"
                        >
                            Resume <FiArrowUpRight size={16} className="icon text-fg-3" />
                        </a>
                    </div>
                </div>

                <figure data-r="figure" className="w-full max-w-[320px] md:w-[360px] md:max-w-none">
                    <div data-b="photo" className="rounded-2xl bg-surface p-2 shadow-[inset_0_0_0_1px_var(--line)]">
                        <Portrait className="block w-full h-auto aspect-square rounded-lg" />
                    </div>
                    <figcaption className="mt-3 px-2 flex items-center justify-between font-mono text-xs leading-4 text-fg-3">
                        <span data-b="place">Waterloo, ON</span>
                        <span data-b="status" className="inline-flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden />
                            At Carta
                        </span>
                    </figcaption>
                </figure>
            </div>
        </section>
    );
}
