import { motion, useReducedMotion } from "motion/react";

/**
 * Adapted from the MotionSites "Roomly" dashboard reference: a dark glass
 * dashboard for a video-meeting app - segmented Dashboard/Rooms control, a
 * "meeting is about to start" toast, a grid of room tiles with avatar stacks
 * and counts, one ghost "Create a room" tile, a mini chart tile, and a
 * participant dock. Rebuilt here as one glass panel in the page's right rail
 * so it sits on top of the particle field instead of replacing it.
 */

const AVATAR_GRADIENTS = [
  "linear-gradient(140deg,#f7b267,#c96f2c)",
  "linear-gradient(140deg,#7dd3fc,#2563eb)",
  "linear-gradient(140deg,#c4b5fd,#6d28d9)",
  "linear-gradient(140deg,#86efac,#15803d)",
  "linear-gradient(140deg,#fda4af,#be123c)",
  "linear-gradient(140deg,#fde68a,#b45309)",
];

function Avatar({ seed, className = "" }: { seed: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={`block rounded-full ring-1 ring-black/50 ${className}`}
      style={{ background: AVATAR_GRADIENTS[seed % AVATAR_GRADIENTS.length] }}
    />
  );
}

function Stack({ seeds, more }: { seeds: number[]; more?: number }) {
  return (
    <div className="flex items-center gap-1">
      <div className="flex -space-x-1.5">
        {seeds.map((s) => (
          <Avatar key={s} seed={s} className="size-5" />
        ))}
      </div>
      {more ? (
        <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] leading-none text-white/70">
          {more}
        </span>
      ) : null}
    </div>
  );
}

const BARS = [40, 62, 34, 78, 52, 88, 44, 66, 30, 72, 58, 84, 38, 60, 48, 74];

function MiniChart() {
  const reduce = useReducedMotion();
  return (
    <div className="flex h-7 items-end gap-[3px]">
      {BARS.map((h, i) => (
        <motion.span
          key={i}
          className="w-[3px] flex-1 rounded-[1px] bg-white/70"
          style={{ height: `${h}%` }}
          animate={reduce ? undefined : { scaleY: [0.55, 1, 0.75, 1] }}
          transition={{
            duration: 3.6,
            times: [0, 0.35, 0.6, 1],
            repeat: Infinity,
            repeatType: "mirror",
            delay: i * 0.08,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

function Tile({
  title,
  subtitle,
  children,
  badge,
  ghost,
}: {
  title?: string;
  subtitle?: string;
  children?: React.ReactNode;
  badge?: string;
  ghost?: boolean;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 10, scale: 0.98 },
        show: { opacity: 1, y: 0, scale: 1 },
      }}
      whileHover={{ y: -2 }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className={
        ghost
          ? "relative flex h-[112px] flex-col items-center justify-center overflow-hidden rounded-[14px] border border-dashed border-white/15 text-center"
          : "relative h-[112px] overflow-hidden rounded-[14px] border border-white/10 bg-gradient-to-b from-white/[0.07] to-white/[0.02] p-2.5 shadow-[inset_0_1px_0_rgb(255_255_255/0.08)]"
      }
    >
      {ghost ? (
        <div className="flex flex-col items-center gap-1.5">
          <span className="flex size-6 items-center justify-center rounded-full border border-white/20 text-white/70">
            +
          </span>
          <span className="text-[10px] uppercase tracking-[0.02em] text-white/45">
            Create a room
          </span>
        </div>
      ) : (
        <>
          <div className="line-clamp-2 pr-4 text-[10.5px] leading-[1.2] font-semibold text-white">
            {title}
          </div>
          {subtitle ? (
            <div className="mt-1 line-clamp-2 text-[9.5px] leading-[1.2] text-white/45">{subtitle}</div>
          ) : null}
          {children}
          {badge ? (
            <span className="absolute right-2 bottom-2 rounded-full bg-white/10 px-1.5 py-0.5 text-[9px] leading-none text-white/70">
              {badge}
            </span>
          ) : null}
        </>
      )}
    </motion.div>
  );
}

export default function DashboardPanel() {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={reduce ? undefined : "hidden"}
      animate={reduce ? undefined : "show"}
      variants={{ show: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } } }}
      className="dash-panel w-full shrink-0 rounded-[20px] border border-white/10 bg-black/35 p-3 shadow-[0_24px_70px_rgb(0_0_0/0.55)] backdrop-blur-xl"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-0.5 rounded-full border border-white/10 bg-white/[0.06] p-0.5">
          <span className="rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.02em] text-white/55">
            Dashboard
          </span>
          <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.02em] text-neutral-900">
            Rooms
          </span>
        </div>
        <span className="flex size-7 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-[11px] text-white/60">
          ⌕
        </span>
      </div>

      <motion.div
        variants={{ hidden: { opacity: 0, y: -6 }, show: { opacity: 1, y: 0 } }}
        className="mt-2.5 flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1.5"
      >
        <span className="relative flex size-1.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
        </span>
        <span className="truncate text-[9px] uppercase tracking-[0.02em] text-white/70">
          Meeting is about to start
        </span>
        <span className="ml-auto shrink-0 rounded-full bg-white/10 px-1.5 py-0.5 text-[9px] leading-none text-white/70">
          +23
        </span>
      </motion.div>

      <div className="mt-2.5 grid grid-cols-2 gap-2.5">
        <Tile title="Subscription Growth Experiments" subtitle="Sprint Retrospective" badge="9">
          <div className="absolute bottom-2 left-2.5">
            <Stack seeds={[0, 1, 2]} />
          </div>
        </Tile>

        <Tile title="Weekly Insights" badge="60">
          <div className="mt-2">
            <MiniChart />
          </div>
        </Tile>

        <Tile title="Product Strategy 2023" subtitle="No upcoming meetings" badge="32">
          <div className="absolute bottom-2 left-2.5">
            <Stack seeds={[3]} />
          </div>
        </Tile>

        <Tile ghost />
      </div>

      <motion.div
        variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}
        className="mt-2.5 flex items-center justify-between gap-2"
      >
        <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.06] px-1.5 py-1">
          <div className="flex -space-x-1.5">
            <Avatar seed={4} className="size-5" />
            <Avatar seed={5} className="size-5" />
            <Avatar seed={1} className="size-5" />
          </div>
          <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] leading-none text-white/70">
            +17
          </span>
        </div>
        <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.06] px-2 py-1 text-[10px] uppercase tracking-[0.02em] text-white/60">
          Chat
          <span className="mx-1 h-3 w-px bg-white/15" />
          Mic
        </div>
      </motion.div>
    </motion.div>
  );
}
