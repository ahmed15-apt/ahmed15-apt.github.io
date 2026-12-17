import { motion, useReducedMotion } from "motion/react";
import { IconArrowRight } from "@tabler/icons-react";
import { LiquidGlass } from "@/components/ui/liquid-glass";

const GLASS_SHADOW =
  "shadow-[0_10px_40px_rgb(0_0_0/0.18),inset_0_1px_0_rgb(255_255_255/0.45)]";

/**
 * Liquid Glass Hero. The Aceternity demo sits on a stock photo; here the photo
 * is replaced by the live AXON particle field, so the glass has the particle
 * cloud to refract. Type scale, glass parts and copy are the source layout.
 */
export default function Hero() {
  const reduceMotion = useReducedMotion();
  const interaction = reduceMotion
    ? {}
    : { whileHover: { scale: 1.03 }, whileTap: { scale: 0.97 } };

  return (
    <div className="hero-sans relative flex min-h-0 w-full flex-1 flex-col items-center justify-center text-center text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(72%_62%_at_50%_50%,rgb(0_0_0/0.8),rgb(0_0_0/0.45)_58%,transparent_82%)]"
      />

      <a href="#" className="rounded-full">
        <LiquidGlass
          tint={0.12}
          scale={24}
          bevelDepth={10}
          aberration={2}
          className={GLASS_SHADOW}
          contentClassName="flex items-center gap-2 py-1.5 pr-3 pl-1.5 text-sm"
        >
          <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-neutral-900">
            New
          </span>
          <span className="text-white/90">Launch week is live</span>
          <IconArrowRight className="size-3.5 text-white/70" />
        </LiquidGlass>
      </a>

      <h1 className="mt-5 text-4xl font-semibold tracking-tight text-balance [text-shadow:0_2px_16px_rgb(0_0_0/0.45)] sm:text-5xl xl:text-6xl">
        Ship your product into orbit.
      </h1>
      <p className="mt-4 max-w-lg text-base text-pretty text-white/80 [text-shadow:0_1px_8px_rgb(0_0_0/0.5)] sm:text-lg">
        Orbit plans, builds and launches your releases in one place, so your
        team spends less time on process and more time on the product.
      </p>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <motion.button {...interaction} className="rounded-full">
          <LiquidGlass
            tint={0.2}
            className={GLASS_SHADOW}
            contentClassName="flex items-center gap-2 px-6 py-3 font-medium [text-shadow:0_1px_2px_rgb(0_0_0/0.25)]"
          >
            Book a demo
            <IconArrowRight className="size-4" />
          </LiquidGlass>
        </motion.button>
        <motion.button
          {...interaction}
          className="rounded-full bg-white px-6 py-3 font-medium text-neutral-900 shadow-lg"
        >
          Start for free
        </motion.button>
      </div>

      <p className="mt-6 text-sm text-white/70">
        Free for teams up to 5. No credit card needed.
      </p>
    </div>
  );
}
