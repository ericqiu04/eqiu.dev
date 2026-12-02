import { FiMail, FiLinkedin, FiGithub, FiFileText } from "react-icons/fi";

export const EMAIL = "eqiu@uwaterloo.ca";

export const socials = [
    {
        href: `mailto:${EMAIL}`,
        icon: <FiMail size={16} className="icon" />,
        label: "Email",
        detail: EMAIL,
    },
    {
        href: "https://www.linkedin.com/in/eqiu/",
        icon: <FiLinkedin size={16} className="icon" />,
        label: "LinkedIn",
        detail: "in/eqiu",
    },
    {
        href: "https://www.github.com/ericqiu04",
        icon: <FiGithub size={16} className="icon" />,
        label: "GitHub",
        detail: "ericqiu04",
    },
    {
        href: "/Eric_Qiu_Resume.pdf",
        icon: <FiFileText size={16} className="icon" />,
        label: "Resume",
        detail: "PDF",
    },
];

export const navLinks = [
    { label: "About", href: "#about" },
    { label: "Experience", href: "#experience" },
    { label: "Contact", href: "#contact" },
];
