import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { IconRocket } from "@tabler/icons-react";
import { LiquidGlass } from "@/components/ui/liquid-glass";

const LINKS = ["Product", "Pricing", "Changelog", "Docs"];

const GLASS_SHADOW =
  "shadow-[0_10px_40px_rgb(0_0_0/0.18),inset_0_1px_0_rgb(255_255_255/0.45)]";

/**
 * The glass bar is the page chrome, so it stays fixed. It tucks away while you
 * scroll down (so the AXON section keeps its own top edge) and comes back the
 * moment you scroll up.
 */
export default function GlassNav() {
  const reduceMotion = useReducedMotion();
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    lastY.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const goingDown = y > lastY.current;
      if (y < 80) setHidden(false);
      else if (goingDown) setHidden(true);
      else if (y < lastY.current - 6) setHidden(false);
      lastY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const interaction = reduceMotion
    ? {}
    : { whileHover: { scale: 1.03 }, whileTap: { scale: 0.97 } };

  return (
    <header className="glass-nav" data-hidden={hidden}>
      <LiquidGlass
        tint={0.1}
        scale={32}
        bevelDepth={12}
        className={`hero-sans mx-auto w-full max-w-4xl text-white ${GLASS_SHADOW}`}
        contentClassName="flex items-center justify-between py-2 pr-2 pl-5"
      >
        <a href="#top" className="flex items-center gap-2 font-semibold">
          <IconRocket className="size-5" stroke={1.75} />
          Orbit
        </a>
        <nav className="hidden items-center gap-7 text-sm text-white/80 md:flex">
          {LINKS.map((link) => (
            <a key={link} href="#" className="hover:text-white">
              {link}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a
            href="#"
            className="hidden px-3 text-sm text-white/80 hover:text-white sm:block"
          >
            Sign in
          </a>
          <motion.a
            {...interaction}
            href="#"
            className="rounded-full bg-white px-4 py-2 text-sm font-medium text-neutral-900"
          >
            Start free
          </motion.a>
        </div>
      </LiquidGlass>
    </header>
  );
}
