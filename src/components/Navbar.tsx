import { useState, useEffect } from "react";
import { navLinks } from "@/data/socials";
import { useTheme } from "@/context/ThemeContext";
import { FiSun, FiMoon, FiMenu, FiX } from "react-icons/fi";

export default function Navbar() {
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const { theme, toggle } = useTheme();

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener("scroll", onScroll);
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    useEffect(() => {
        const onResize = () => {
            if (window.innerWidth >= 768) setMenuOpen(false);
        };
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
    }, []);

    const solid = scrolled || menuOpen;
    const ThemeIcon = theme === "dark" ? FiSun : FiMoon;

    return (
        <nav
            data-unit="nav"
            className={`fixed top-0 inset-x-0 z-50 border-b transition-colors duration-150 ${solid ? "bg-bg border-line" : "bg-transparent border-transparent"
                }`}
        >
            <div className="px-6"><div data-r="bar" className="max-w-5xl mx-auto h-16 flex items-center justify-between">
                <a href="#" data-b="logo" className="text-base font-medium text-fg">
                    Eric Qiu
                </a>

                <div className="flex items-center gap-1">
                    <div className="hidden md:flex items-center gap-1 mr-2">
                        {navLinks.map((l) => (
                            <a
                                key={l.href}
                                href={l.href}
                                data-b="link"
                                className="h-8 px-3 inline-flex items-center rounded-lg text-sm text-fg-2 hover:text-fg hover:bg-raised transition-colors duration-150"
                            >
                                {l.label}
                            </a>
                        ))}
                    </div>
                    <button
                        onClick={toggle}
                        aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
                        data-b="theme"
                        className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-fg-2 hover:text-fg hover:bg-raised transition-colors duration-150"
                    >
                        <ThemeIcon size={16} className="icon" />
                    </button>
                    <button
                        data-b="menu"
                        className="md:hidden w-8 h-8 rounded-lg inline-flex items-center justify-center text-fg-2 hover:text-fg hover:bg-raised transition-colors duration-150"
                        onClick={() => setMenuOpen((v) => !v)}
                        aria-label="Menu"
                        aria-expanded={menuOpen}
                    >
                        {menuOpen ? <FiX size={16} className="icon" /> : <FiMenu size={16} className="icon" />}
                    </button>
                </div>
            </div></div>

            {menuOpen && (
                <div className="md:hidden border-t border-line px-4 py-2">
                    {navLinks.map((l) => (
                        <a
                            key={l.href}
                            href={l.href}
                            onClick={() => setMenuOpen(false)}
                            className="flex h-11 items-center px-2 rounded-lg text-[15px] text-fg-2 hover:text-fg hover:bg-raised transition-colors duration-150"
                        >
                            {l.label}
                        </a>
                    ))}
                </div>
            )}
        </nav>
    );
}
