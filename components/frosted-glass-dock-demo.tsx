"use client";

import type { ReactNode } from "react";
import GlassDock, { type DockAppItem } from "@/components/ui/3d-frosted-glass-dock";

function Glyph({ name }: { name: string }) {
  const shared = { viewBox: "0 0 24 24", role: "presentation" as const };
  const paths: Record<string, ReactNode> = {
    about: <><circle cx="12" cy="8" r="3.4" /><path d="M5 20c.7-3.5 3-5.3 7-5.3s6.3 1.8 7 5.3" /></>,
    projects: <><path d="M3.5 7.5h6l2 2h9v8.8a1.7 1.7 0 0 1-1.7 1.7H5.2a1.7 1.7 0 0 1-1.7-1.7z" /><path d="M3.5 7.5V5.8A1.8 1.8 0 0 1 5.3 4h4l2.2 2h7.2" /></>,
    skills: <><path d="M5 6h14M5 12h14M5 18h14" /><circle cx="9" cy="6" r="1.5" /><circle cx="15" cy="12" r="1.5" /><circle cx="11" cy="18" r="1.5" /></>,
    certificates: <><circle cx="12" cy="9" r="5.5" /><path d="m8.8 14-1 6 4.2-2.3 4.2 2.3-1-6" /><path d="m10 9 1.4 1.4 2.8-3" /></>,
    gmail: <><rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="m4.5 7 7.5 6 7.5-6" /></>,
    github: <text x="12" y="16" textAnchor="middle" stroke="none" fill="currentColor" fontFamily="Arial,sans-serif" fontWeight="700" fontSize="11">GH</text>,
    linkedin: <text x="12" y="16" textAnchor="middle" stroke="none" fill="currentColor" fontFamily="Arial,sans-serif" fontWeight="700" fontSize="14">in</text>,
  };
  return <svg {...shared}>{paths[name]}</svg>;
}

const shortcuts: DockAppItem[] = [
  { id: "about", label: "About", href: "#about", icon: <Glyph name="about" />, accentColor: "#aa88ff" },
  { id: "projects", label: "Projects", href: "#projects", icon: <Glyph name="projects" />, accentColor: "#aa88ff" },
  { id: "skills", label: "Skills", href: "#skills", icon: <Glyph name="skills" />, accentColor: "#aa88ff" },
  { id: "certificates", label: "Certificates", href: "#certificates", icon: <Glyph name="certificates" />, accentColor: "#aa88ff" },
  { id: "gmail", label: "Gmail", subtitle: "Send an email", href: "mailto:ahmed.elodamy15@gmail.com", icon: <Glyph name="gmail" />, accentColor: "#f3a0aa" },
  { id: "github", label: "GitHub", subtitle: "Open GitHub profile", href: "https://github.com/ahmed15-apt", target: "_blank", icon: <Glyph name="github" />, accentColor: "#eeeeee" },
  { id: "linkedin", label: "LinkedIn", subtitle: "Open LinkedIn profile", href: "https://www.linkedin.com/in/ahmed-ibrahim-elodamy-86a719244", target: "_blank", icon: <Glyph name="linkedin" />, accentColor: "#89b9ff" },
];

export default function FrostedGlassDockDemo() {
  return <GlassDock items={shortcuts} showTooltips />;
}
