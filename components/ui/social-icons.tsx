"use client";

import { IconBrandGithub, IconBrandLinkedin, IconMail } from "@tabler/icons-react";
import type { CSSProperties, ReactNode } from "react";

export interface SocialIconItem {
  label: string;
  href: string;
  icon: ReactNode;
  accent: string;
  external?: boolean;
}

export interface SocialIconsProps {
  items?: SocialIconItem[];
  className?: string;
}

export const DEFAULT_SOCIAL_LINKS: SocialIconItem[] = [
  {
    label: "Email · ahmed.elodamy15@gmail.com",
    href: "mailto:ahmed.elodamy15@gmail.com",
    icon: <IconMail stroke={1.8} />,
    accent: "#aa88ff",
  },
  {
    label: "GitHub · ahmed15-apt",
    href: "https://github.com/ahmed15-apt",
    icon: <IconBrandGithub stroke={1.8} />,
    accent: "#dddddd",
    external: true,
  },
  {
    label: "LinkedIn · Ahmed Ibrahim Elodamy",
    href: "https://www.linkedin.com/in/ahmed-ibrahim-elodamy-86a719244",
    icon: <IconBrandLinkedin stroke={1.8} />,
    accent: "#83b9ff",
    external: true,
  },
];

export function SocialIcons({ items = DEFAULT_SOCIAL_LINKS, className = "" }: SocialIconsProps) {
  return (
    <>
      <style>{`
        .axon-social-icons{display:flex;align-items:center;gap:18px;flex-wrap:wrap}
        .axon-social-link{--social-accent:#aa88ff;position:relative;display:grid;place-items:center;width:58px;height:58px;color:#ddd;background:linear-gradient(145deg,#17171b,#080809);border:1px solid #303036;border-radius:17px;text-decoration:none;box-shadow:inset 0 1px 0 #ffffff20,0 8px 22px #0008;transform:translateY(0) scale(1);transition:transform 280ms cubic-bezier(.2,.8,.2,1),color 240ms ease,border-color 240ms ease,box-shadow 280ms ease;outline:none}
        .axon-social-link::before{content:"";position:absolute;inset:-1px;border-radius:inherit;background:radial-gradient(circle at 50% 100%,color-mix(in srgb,var(--social-accent) 30%,transparent),transparent 72%);opacity:0;transition:opacity 280ms ease;pointer-events:none}
        .axon-social-link svg{position:relative;width:25px;height:25px;z-index:1}
        .axon-social-tooltip{position:absolute;left:50%;bottom:calc(100% + 12px);z-index:3;max-width:min(260px,80vw);padding:7px 9px;border:1px solid #ffffff24;border-radius:5px;background:#0a0a0cf2;color:#e8e3f1;font:9px/1.35 "SF Mono",Menlo,Consolas,monospace;letter-spacing:.04em;text-transform:uppercase;white-space:nowrap;opacity:0;transform:translate(-50%,6px) scale(.96);transition:opacity 180ms ease,transform 220ms cubic-bezier(.2,.8,.2,1);pointer-events:none}
        .axon-social-tooltip::after{content:"";position:absolute;top:100%;left:50%;width:6px;height:6px;background:#0a0a0c;border-right:1px solid #ffffff24;border-bottom:1px solid #ffffff24;transform:translate(-50%,-3px) rotate(45deg)}
        .axon-social-link:hover,.axon-social-link:focus-visible{color:var(--social-accent);border-color:color-mix(in srgb,var(--social-accent) 75%,#303036);transform:translateY(-7px) scale(1.08);box-shadow:inset 0 1px 0 #ffffff40,0 0 24px color-mix(in srgb,var(--social-accent) 22%,transparent),0 15px 26px #000a}
        .axon-social-link:hover::before,.axon-social-link:focus-visible::before{opacity:1}
        .axon-social-link:hover .axon-social-tooltip,.axon-social-link:focus-visible .axon-social-tooltip{opacity:1;transform:translate(-50%,0) scale(1)}
        @media(max-width:520px){.axon-social-icons{gap:12px}.axon-social-link{width:52px;height:52px}.axon-social-tooltip{white-space:normal;text-align:center}}
        @media(prefers-reduced-motion:reduce){.axon-social-link,.axon-social-link::before,.axon-social-tooltip{transition:none}}
      `}</style>
      <nav className={`axon-social-icons ${className}`} aria-label="Contact and social links">
        {items.map((item) => (
          <a
            key={item.href}
            href={item.href}
            target={item.external ? "_blank" : undefined}
            rel={item.external ? "noopener noreferrer" : undefined}
            className="axon-social-link"
            style={{ "--social-accent": item.accent } as CSSProperties}
            aria-label={item.label}
          >
            {item.icon}
            <span className="axon-social-tooltip" aria-hidden="true">{item.label}</span>
          </a>
        ))}
      </nav>
    </>
  );
}

export default SocialIcons;
