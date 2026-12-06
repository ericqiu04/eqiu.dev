import SectionHeading from "./SectionHeading";
import { skillGroups } from "@/data/experiences";

const Em = ({ children }: { children: React.ReactNode }) => (
    <span className="text-fg">{children}</span>
);

export default function About() {
    return (
        <section id="about" data-unit="about" className="px-6 py-24 border-t border-line">
            <div className="max-w-5xl mx-auto grid gap-8 md:grid-cols-[200px_1fr] md:gap-12">
                <div>
                    <SectionHeading title="About" />
                </div>

                <div data-r="col" className="space-y-4 text-[17px] leading-7 text-fg-2 max-w-[40rem]">
                    <p data-b="p">
                        I&apos;m a Computer Engineering student at the <Em>University of Waterloo</Em>.
                        I work part-time as a Full Stack Engineer on the Finance Automation team
                        at <Em>Carta</Em>, after interning there, and I&apos;m returning to the same
                        team in January.
                    </p>
                    <p data-b="p">
                        Through my internships at <Em>Faire</Em>, <Em>Microart</Em>,{" "}
                        <Em>Questrade</Em> and <Em>Inossem</Em>, I&apos;ve worked across full-stack
                        and mobile development, data science and internal tooling.
                    </p>
                    <p data-b="p">
                        Outside of school and work, you&apos;ll find me reading webtoons,
                        hanging out with friends or catching up on c-dramas.
                    </p>

                    <dl className="!mt-10 border-t border-line text-sm leading-[22px]">
                        <div data-b="row" className="grid gap-1 py-4 border-b border-line sm:grid-cols-[120px_1fr] sm:gap-6">
                            <dt className="text-fg-3">Education</dt>
                            <dd className="text-fg-2">
                                <span className="text-fg">University of Waterloo</span>, Bachelor of
                                Computer Engineering, Honors
                                <span className="font-mono text-xs text-fg-3"> · Sep 2023 – Present</span>
                            </dd>
                        </div>
                        {skillGroups.map((g) => (
                            <div key={g.label} data-b="row" className="grid gap-1 py-4 border-b border-line sm:grid-cols-[120px_1fr] sm:gap-6">
                                <dt className="text-fg-3">{g.label}</dt>
                                <dd className="text-fg-2">{g.items.join(", ")}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </div>
        </section>
    );
}
