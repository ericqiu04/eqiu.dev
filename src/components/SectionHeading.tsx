export default function SectionHeading({ title }: { title: string }) {
    return (
        <h2 className="text-xl leading-7 font-medium text-fg md:sticky md:top-24">
            {title}
        </h2>
    );
}
