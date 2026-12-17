"use client";

import { motion, useReducedMotion } from "motion/react";
import { IconArrowRight } from "@tabler/icons-react";
import { LiquidGlass } from "@/components/ui/liquid-glass";

const GLASS_SHADOW = "shadow-[0_10px_40px_rgb(0_0_0/0.18),inset_0_1px_0_rgb(255_255_255/0.45)]";

export default function LiquidGlassHeroDemo() {
  const reduceMotion = useReducedMotion();
  const interaction = reduceMotion ? {} : { whileHover: { scale: 1.03 }, whileTap: { scale: 0.97 } };
  return (
    <section className="relative isolate flex min-h-[44rem] w-full flex-col overflow-hidden px-4 text-white">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/30 via-transparent to-black/40" />
      <div className="mx-auto flex max-w-3xl flex-1 flex-col items-center justify-center py-20 text-center">
        <a href="#about" className="rounded-full no-underline"><LiquidGlass tint={0.12} scale={24} bevelDepth={10} aberration={2} className={GLASS_SHADOW} contentClassName="flex items-center gap-2 py-1.5 pr-3 pl-3 text-sm">
          <span className="text-white/90">Cloud / DevOps Engineer</span><IconArrowRight className="size-3.5 text-white/70"/>
        </LiquidGlass></a>
        <h1 className="mt-6 text-5xl font-semibold tracking-tight text-balance [text-shadow:0_2px_16px_rgb(0_0_0/0.25)] md:text-7xl">Ahmed Ibrahim<br/>Elodamy</h1>
        <p className="mt-5 max-w-xl text-lg text-pretty text-white/80 [text-shadow:0_1px_8px_rgb(0_0_0/0.3)]">I build the pipelines, the infrastructure as code, and the monitoring that tells you when it breaks.</p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <motion.a {...interaction} href="#projects" className="rounded-full no-underline"><LiquidGlass tint={0.2} className={GLASS_SHADOW} contentClassName="flex items-center gap-2 px-7 py-3.5 font-medium [text-shadow:0_1px_2px_rgb(0_0_0/0.25)]">Explore projects<IconArrowRight className="size-4"/></LiquidGlass></motion.a>
          <motion.a {...interaction} href="https://github.com/ahmed15-apt" target="_blank" rel="noopener noreferrer" className="rounded-full bg-white px-7 py-3.5 font-medium !text-black no-underline shadow-lg">GitHub ↗</motion.a>
        </div>
        <p className="mt-8 text-sm text-white/70">AWS · GCP · Kubernetes · Terraform · Ansible · CI/CD</p>
      </div>
    </section>
  );
}
