import { FiArrowUpRight } from "react-icons/fi";
import { socials } from "@/data/socials";
import SectionHeading from "./SectionHeading";

export default function Contact() {
    return (
        <>
            <section id="contact" data-unit="contact" className="px-6 py-24 border-t border-line">
                <div className="max-w-5xl mx-auto grid gap-8 md:grid-cols-[200px_1fr] md:gap-12">
                    <div>
                        <SectionHeading title="Contact" />
                    </div>

                    <div data-r="col" className="max-w-[40rem]">
                        <p data-b="p" className="text-[17px] leading-7 text-fg-2">
                            I&apos;m open to chatting about new opportunities and interesting
                            projects, or just saying hello. Email is the fastest way to reach me.
                        </p>

                        <ul className="mt-8 border-t border-line">
                            {socials.map((s) => {
                                const external = !s.href.startsWith("mailto:");
                                return (
                                    <li key={s.label} data-b="row" className="border-b border-line">
                                        <a
                                            href={s.href}
                                            {...(external && { target: "_blank", rel: "noopener noreferrer" })}
                                            className="group h-12 px-2 -mx-2 rounded-lg flex items-center gap-3 hover:bg-raised transition-colors duration-150"
                                        >
                                            <span data-r="icon" className="w-4 text-fg-3 group-hover:text-fg-2 transition-colors duration-150">
                                                {s.icon}
                                            </span>
                                            <span className="text-[15px] text-fg">{s.label}</span>
                                            <span data-r="detail" className="ml-auto font-mono text-xs text-fg-3">
                                                {s.detail}
                                            </span>
                                            <FiArrowUpRight
                                                size={16}
                                                className="icon text-fg-3 group-hover:text-accent-ink transition-colors duration-150"
                                            />
                                        </a>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </div>
            </section>

            <footer data-unit="footer" className="px-6 border-t border-line">
                <div className="max-w-5xl mx-auto h-16 flex items-center justify-between font-mono text-xs text-fg-3">
                    <span data-b="copy">© {new Date().getFullYear()} Eric Qiu</span>
                    <span data-b="path">~/eqiu.dev</span>
                </div>
            </footer>
        </>
    );
}
