import { experiences, Experience } from "@/data/experiences";
import SectionHeading from "./SectionHeading";

function Figure({ figure }: { figure: NonNullable<Experience["figure"]> }) {
    return (
        <div data-b="figure" className="flex items-baseline gap-3 md:block md:text-right">
            <p data-r="value" className="text-[32px] leading-none font-medium tabular-nums tracking-[-0.02em] text-fg">
                {figure.value}
            </p>
            <p className="text-[13px] leading-5 text-fg-3 md:mt-2 md:max-w-[140px] md:ml-auto">
                {figure.label}
            </p>
        </div>
    );
}

function Stints({ stints }: { stints: NonNullable<Experience["stints"]> }) {
    return (
        <ol data-b="stints" className="rounded-xl bg-surface shadow-[inset_0_0_0_1px_var(--line)] divide-y divide-[var(--line)]">
            {stints.map((s) => (
                <li key={s.label + s.when} data-r="srow" className="h-10 px-4 flex items-center justify-between gap-4 text-sm">
                    <span className="inline-flex items-center gap-2 text-fg-2">
                        <span
                            data-r={s.current ? "dot" : undefined}
                            className={`w-1.5 h-1.5 rounded-full ${s.current ? "bg-accent" : "bg-fg-3 opacity-50"}`}
                            aria-hidden
                        />
                        {s.label}
                    </span>
                    <span className={`font-mono text-xs tabular-nums ${s.current ? "text-accent-ink" : "text-fg-3"}`}>
                        {s.when}
                    </span>
                </li>
            ))}
        </ol>
    );
}

export default function ExperienceTimeline() {
    return (
        <section id="experience" data-unit="exp" className="px-6 py-24 border-t border-line">
            <div className="max-w-5xl mx-auto grid gap-8 md:grid-cols-[200px_1fr] md:gap-12">
                <div>
                    <SectionHeading title="Experience" />
                </div>

                <ol>
                    {experiences.map((exp, i) => (
                        <li
                            key={exp.company}
                            data-unit="exp-item"
                            data-idx={i}
                            className={`grid gap-x-8 gap-y-4 py-10 md:grid-cols-[1fr_160px] ${i > 0 ? "border-t border-line" : "pt-0"}`}
                        >
                            <header>
                                <p data-b="dates" className="font-mono text-xs leading-4 tabular-nums text-fg-3">
                                    {exp.dates} · {exp.location}
                                </p>
                                <h3 data-b="company" className="mt-3 text-[22px] leading-7 font-medium text-fg">
                                    {exp.company}
                                </h3>
                                <p data-b="role" className="mt-1 text-[15px] leading-[22px] text-fg-2">
                                    {exp.role}
                                    {exp.team && <span className="text-fg-3">, {exp.team}</span>}
                                </p>
                            </header>

                            {exp.figure && (
                                <div className="md:row-span-1">
                                    <Figure figure={exp.figure} />
                                </div>
                            )}

                            <div className="md:col-span-2 space-y-5">
                                {exp.stints && <Stints stints={exp.stints} />}

                                <ul className="space-y-2 text-[15px] leading-6 text-fg-2">
                                    {exp.highlights.map((h) => (
                                        <li key={h} data-b="hl" className="grid grid-cols-[16px_1fr]">
                                            <span className="text-fg-3" aria-hidden>
                                                –
                                            </span>
                                            <span data-r="hlt">{h}</span>
                                        </li>
                                    ))}
                                </ul>

                                <p data-b="stack" className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs leading-4 text-fg-3">
                                    <span className="text-fg-2">{exp.path}</span>
                                    <span>{exp.skills.join(" · ")}</span>
                                </p>
                            </div>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
