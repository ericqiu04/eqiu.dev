// Edit this array to update your experiences. Newest first.

export interface Stint {
    label: string;
    when: string;
    current?: boolean;
}

export interface Experience {
    company: string;
    role: string;
    team?: string;
    dates: string;
    location: string;
    path: string; // shown in mono, e.g. ~/carta/finance-automation
    highlights: string[];
    skills: string[];
    figure?: { value: string; label: string }; // one headline number for the role
    stints?: Stint[]; // several terms at the same company, newest first
}

export const experiences: Experience[] = [
    {
        company: "Carta",
        role: "Full Stack Engineer",
        team: "Finance Automation",
        dates: "May 2026 – Present",
        location: "Waterloo, ON",
        path: "~/carta/finance-automation",
        highlights: [
            "Built a retention console for Customer Success to defer charges, apply discounts and cancel add-ons, with a manager approval flow that applies changes server-side, alerts in Slack and logs every action",
            "Built FinBot, an LLM Slack assistant that answers billing-ops questions for the finance team, with read-only Snowflake, Datadog, Sentry and GitHub tools, Jira ticket creation and a Google Doc knowledge base",
            "Extended a CDC-based audit trail to every user-driven subscription model, so each change is attributed to a user in Snowflake, with PII columns excluded",
            "Migrated legacy Django pages to React and shadcn micro-frontends with Playwright e2e tests",
        ],
        skills: ["React", "Python", "Django", "Snowflake", "Kubernetes"],
        stints: [
            { label: "Intern, returning", when: "Jan 2027" },
            { label: "Part-time", when: "Present", current: true },
            { label: "Intern", when: "May – Aug 2026" },
        ],
    },
    {
        company: "Faire",
        role: "Software Engineer Intern",
        team: "Cart & Product",
        dates: "Sep – Dec 2025",
        location: "Toronto, ON",
        path: "~/faire/cart-and-product",
        highlights: [
            "Led the redesign of the Shopping Cart with multi-user collaboration, and built a currency formatter that standardized price display across 20+ screens",
            "Rebuilt the Brand Cart screen in Jetpack Compose with leaner state management and fewer re-renders",
            "Built an ExoPlayer2 video player for the Product Details page, shipped to 100% of Android users",
        ],
        skills: ["Kotlin", "Jetpack Compose", "ExoPlayer"],
        figure: { value: "43%", label: "faster Brand Cart load" },
    },
    {
        company: "Microart Services",
        role: "Software Engineer Intern",
        team: "BLE",
        dates: "Jan – Apr 2025",
        location: "Toronto, ON",
        path: "~/microart/ble",
        highlights: [
            "Built a mobile app that monitors wine bottle temperatures across 5+ Bluetooth Low Energy sensors in the background and alerts users at serving temperature",
            "Moved device setup into onboarding, cutting setup time by 20% and raising first-try connections by 30%",
            "Built a Swift Live Activity widget for lock screen temperature monitoring, integrated with the React Native app",
        ],
        skills: ["React Native", "Swift", "BLE"],
        figure: { value: "90%", label: "faster BLE connection" },
    },
    {
        company: "Questrade",
        role: "Data Science Intern",
        team: "Customer Data & Analytics",
        dates: "May – Aug 2024",
        location: "Toronto, ON",
        path: "~/questrade/customer-data-analytics",
        highlights: [
            "Wrote Python scripts that flag risky stocks by volatility and sector, streamlining monthly portfolio analysis",
            "Redesigned the client onboarding flow with a simpler layout and fewer steps",
        ],
        skills: ["Python", "SQL", "Power BI"],
        figure: { value: "25%", label: "more user acquisition" },
    },
    {
        company: "Inossem",
        role: "Software Engineer Intern",
        team: "Warehouse Management",
        dates: "May – Aug 2023",
        location: "Toronto, ON",
        path: "~/inossem/warehouse-management",
        highlights: [
            "Built a React Native and TypeScript app for inventory lookup, raising warehouse productivity by 25%",
            "Built a Product Transfer Request page so staff can request inventory moves between locations",
        ],
        skills: ["TypeScript", "React Native"],
        figure: { value: "40%", label: "less manual reallocation time" },
    },
];

export const skillGroups = [
    { label: "Languages", items: ["Python", "TypeScript", "JavaScript", "Kotlin", "SQL", "C/C++", "Swift"] },
    { label: "Frameworks", items: ["Django", "React", "shadcn", "React Native", "Jetpack Compose", "Next.js", "Tailwind", "Pandas", "gRPC"] },
    { label: "Tools", items: ["Docker", "Kubernetes", "Terraform", "PostgreSQL", "Snowflake", "dbt", "Kafka", "Datadog", "Playwright"] },
];
