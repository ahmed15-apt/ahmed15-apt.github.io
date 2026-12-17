import React from "react";
import { createRoot } from "react-dom/client";
import { IconRocket } from "@tabler/icons-react";
import { LiquidGlass } from "@/components/ui/liquid-glass";
import LiquidGlassHeroDemo from "@/components/liquid-glass-hero-demo";
import TerminalDemo from "@/components/terminal-demo";
import { ImagesBadge } from "@/components/ui/images-badge";
import { ProjectDiagramTabs } from "@/components/project-diagram-tabs";
import FrostedGlassDockDemo from "@/components/frosted-glass-dock-demo";
import SocialIcons from "@/components/ui/social-icons";
import { DeploymentPipeline, type Stage } from "@/components/ui/deployment-pipeline";
import "./index.css";

function GlassNavigation() {
  return (
    <LiquidGlass
      tint={0.1}
      scale={32}
      bevelDepth={12}
      className="mx-auto w-full max-w-4xl rounded-full border border-white/20 shadow-[0_10px_40px_rgb(0_0_0/0.18),inset_0_1px_0_rgb(255_255_255/0.45)]"
      contentClassName="flex items-center justify-between gap-3 py-2 pr-2 pl-5"
    >
      <a href="#home" className="flex shrink-0 items-center gap-2 font-semibold text-white no-underline">
        <IconRocket className="size-5" stroke={1.75} /> DevOps
      </a>
      <nav className="hidden items-center gap-4 text-[10px] font-semibold text-white/80 sm:flex md:gap-6" aria-label="Portfolio sections">
        <a href="#about" className="text-inherit no-underline hover:text-white">About</a>
        <a href="#projects" className="text-inherit no-underline hover:text-white">Projects</a>
        <a href="#skills" className="text-inherit no-underline hover:text-white">Skills</a>
        <a href="#certificates" className="text-inherit no-underline hover:text-white">Certificates</a>
      </nav>
      <a href="#contact" className="shrink-0 rounded-full bg-white px-4 py-2 text-[10px] font-medium !text-black no-underline hover:bg-violet-100">Get in touch</a>
    </LiquidGlass>
  );
}

function mount(id: string, element: React.ReactNode) {
  const target = document.getElementById(id);
  if (target) createRoot(target).render(element);
}

mount("liquid-glass-nav-root", <GlassNavigation />);
mount("portfolio-dock-root", <FrostedGlassDockDemo />);
mount("contact-socials-root", <SocialIcons />);
mount("liquid-glass-hero-root", <LiquidGlassHeroDemo />);
mount("terminal-demo-root", <TerminalDemo />);
mount("images-badge-root", <ImagesBadge text="Gallery View" images={["assets/gallery/01-sre-agent-platform.svg", "assets/gallery/02-eks-crud-api.svg", "assets/gallery/03-aws-platform-capstone.svg"]} hoverSpread={35} hoverRotation={20} href="#p1" />);

document.querySelectorAll<HTMLElement>(".project-diagram-root").forEach((target) => {
  if (target.id === "cicd-pipeline-root") {
    const stages: Stage[] = [
      { id: "test", name: "test", summary: "pytest + ruff", status: "passed", durationMs: 11_000, preview: ["SIMULATED TEST ACTIVITY", "ANIMATION RESULT · PASSED", "PREVIEW DATA ONLY"] },
      { id: "chart", name: "chart", summary: "helm + kubeconform", status: "passed", durationMs: 6_000, preview: ["SIMULATED CHART ACTIVITY", "ANIMATION RESULT · PASSED", "PREVIEW DATA ONLY"] },
      { id: "image", name: "image", summary: "docker build", status: "passed", durationMs: 22_000, preview: ["SIMULATED IMAGE ACTIVITY", "ANIMATION RESULT · PASSED", "PREVIEW DATA ONLY"] },
    ];
    createRoot(target).render(
      <DeploymentPipeline
        stages={stages}
        runId="49870416647"
        runUrl="https://github.com/ahmed15-apt/platform-agent/actions/runs/49870416647"
        totalDuration="40s"
      />,
    );
    return;
  }
  const diagram = target.dataset.diagram;
  const title = target.closest(".project")?.querySelector("h3")?.textContent?.replace(/↗/g, "").trim() || "Project";
  if (diagram) createRoot(target).render(<ProjectDiagramTabs diagram={diagram} title={title} />);
});
