import Image from "next/image";
import profileImg from "@/pages/msc/IMG_2117_3.jpg";
import { EMAIL } from "@/data/socials";
import { FiArrowUpRight } from "react-icons/fi";

export default function Hero() {
    return (
        <section className="min-h-[100svh] flex items-center px-6 pt-24 pb-16 md:pt-16 md:pb-0">
            <div className="max-w-5xl w-full mx-auto grid gap-12 md:grid-cols-[1fr_auto] md:gap-16 items-center">
                <div className="rise">
                    <p className="font-mono text-xs leading-4 text-fg-3 mb-6">
                        ~/uwaterloo/computer-engineering
                    </p>
                    <h1 className="text-[40px] leading-[1.05] md:text-[64px] font-medium tracking-[-0.03em] text-fg">
                        Eric Qiu
                    </h1>
                    <p className="mt-6 text-lg leading-7 md:text-xl md:leading-[30px] text-fg-2 max-w-[36rem]">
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
                    <div className="mt-10 flex flex-wrap gap-3">
                        <a href={`mailto:${EMAIL}`} className="btn btn-primary">
                            Email me
                        </a>
                        <a
                            href="/Eric_Qiu_Resume.pdf"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-secondary"
                        >
                            Resume <FiArrowUpRight size={16} className="icon text-fg-3" />
                        </a>
                    </div>
                </div>

                <figure className="rise w-full max-w-[320px] md:w-[360px] md:max-w-none">
                    <div className="rounded-2xl bg-surface p-2 shadow-[inset_0_0_0_1px_var(--line)]">
                        <Image
                            src={profileImg}
                            alt="Eric Qiu sitting at a table, smiling at the camera"
                            width={344}
                            height={344}
                            sizes="(min-width: 768px) 344px, 304px"
                            className="w-full h-auto aspect-square rounded-lg object-cover"
                            priority
                        />
                    </div>
                    <figcaption className="mt-3 px-2 flex items-center justify-between font-mono text-xs leading-4 text-fg-3">
                        <span>Waterloo, ON</span>
                        <span className="inline-flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden />
                            At Carta
                        </span>
                    </figcaption>
                </figure>
            </div>
        </section>
    );
}
