import { useEffect, useRef, useState } from "react";
import { createAxon, type AxonHandle } from "@/axon/scene";
import { MATCAP } from "@/axon/matcap";
import { MEDIA } from "@/axon/media";
import GlassNav from "@/components/GlassNav";
import Hero from "@/components/Hero";
import TerminalPanel from "@/components/TerminalPanel";
import { ImagesBadge } from "@/components/ui/images-badge";
import DashboardPanel from "@/components/DashboardPanel";
import { AxonBrand, AxonCards, AxonCounter, AxonTags, AxonText } from "@/components/AxonSection";

function pointBudget() {
  const raw = new URLSearchParams(window.location.search).get("points");
  const asked = raw ? Number(raw) : NaN;
  if (Number.isFinite(asked) && asked >= 4096) {
    return Math.min(262144, Math.round(asked));
  }
  const small = window.matchMedia("(max-width: 760px)").matches;
  return small ? 16384 : 262144;
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    let handle: AxonHandle | null = null;

    createAxon(canvas, { points: pointBudget(), matcapUrl: MATCAP })
      .then((h) => {
        if (cancelled) {
          h.dispose();
          return;
        }
        handle = h;
      })
      .catch(() => {
        if (!cancelled) setWebglFailed(true);
      });

    return () => {
      cancelled = true;
      handle?.dispose();
    };
  }, []);

  return (
    <div className="screen relative h-[100svh] w-full overflow-hidden">
      {webglFailed ? (
        <div className="page-fallback" aria-hidden />
      ) : (
        <canvas id="bg-canvas" ref={canvasRef} aria-hidden />
      )}

      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[1] bg-[radial-gradient(125%_95%_at_50%_45%,transparent_30%,rgb(0_0_0/0.62)_100%)]"
      />

      <GlassNav />

      <div className="screen-inner relative z-10 flex h-full flex-col px-6 pt-[84px] pb-6">
        <div className="flex shrink-0 items-start justify-between">
          <AxonBrand />
          <AxonCounter />
        </div>

        <div className="main-grid mt-5 grid min-h-0 flex-1 grid-cols-[288px_minmax(0,1fr)_384px] gap-6">
          <aside className="left-rail flex min-h-0 flex-col">
            <AxonTags />
            <div className="mt-6 flex min-h-0 flex-1 flex-col">
              <AxonCards />
            </div>
          </aside>

          <section className="center-col flex min-h-0 flex-col items-center justify-between gap-6">
            <Hero />
            <TerminalPanel />
          </section>

          <aside className="right-rail flex min-h-0 flex-col items-end gap-4">
            <ImagesBadge
              className="shrink-0"
              text={MEDIA.badge.text}
              images={MEDIA.badge.images}
              folderSize={{ width: 48, height: 36 }}
              teaserImageSize={{ width: 40, height: 28 }}
              hoverImageSize={{ width: 140, height: 108 }}
              hoverTranslateY={-110}
              hoverSpread={50}
            />
            <DashboardPanel />
            <div className="axon-text-panel flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-[16px] border border-white/10 bg-black/45 p-4 backdrop-blur-md">
              <AxonText />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
