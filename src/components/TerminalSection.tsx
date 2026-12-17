import { Terminal } from "@/components/ui/terminal";
import { ImagesBadge } from "@/components/ui/images-badge";
import { MEDIA } from "@/axon/media";

export default function TerminalSection() {
  return (
    <section id="terminal" className="relative z-10 w-full px-4 pt-28 pb-32">
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-12">
        <ImagesBadge
          text={MEDIA.badge.text}
          images={MEDIA.badge.images}
          folderSize={{ width: 48, height: 36 }}
          teaserImageSize={{ width: 40, height: 28 }}
          hoverImageSize={{ width: 140, height: 108 }}
          hoverTranslateY={-110}
          hoverSpread={50}
        />
        <p className="font-mono text-[11px] uppercase tracking-[0.02em] text-white/40">
          Terminal / build log
        </p>
      </div>

      <div className="mt-8">
        <Terminal
          commands={[
            "npx shadcn@latest init",
            "npm install motion",
            "npx shadcn@latest add button card",
            "Term Deez Nuts",
          ]}
          outputs={{
            0: [
              "✔️ Preflight checks passed.",
              "✔️ Created components.json",
              "✔️ Initialized project.",
            ],
            1: ["added 1 package in 2s"],
            2: ["✔️ Done. Installed button, card."],
          }}
          typingSpeed={45}
          delayBetweenCommands={1000}
        />
      </div>
    </section>
  );
}
