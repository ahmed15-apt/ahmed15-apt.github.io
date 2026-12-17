"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { useReducedMotion, useVisibilityPause } from "@/components/ui/deployment-pipeline-utils/motiq";

export type StageStatus = "queued" | "running" | "passed" | "failed" | "cancelled" | "skipped";

export interface Stage {
  id: string;
  name: string;
  summary: string;
  status: StageStatus;
  durationMs?: number;
  /** Preview text is explicitly simulated; it is not fetched from GitHub. */
  preview?: string[];
}

export interface DeploymentPipelineProps {
  stages: Stage[];
  runId: string;
  runUrl: string;
  totalDuration: string;
  label?: string;
  className?: string;
}

const statusLabels: Record<StageStatus, string> = {
  queued: "queued", running: "running", passed: "passed", failed: "failed", cancelled: "cancelled", skipped: "skipped",
};

function duration(ms: number) {
  return ms < 1000 ? `${Math.round(ms)}ms` : `${Math.round(ms / 100) / 10}s`;
}

function Glyph({ status, reduced, active }: { status: StageStatus; reduced: boolean; active: boolean }) {
  const common = { width: 16, height: 16, viewBox: "0 0 20 20", fill: "none", "aria-hidden": true as const };
  if (status === "passed") return (
    <svg {...common} className="dp-glyph" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <motion.path d="m3.5 10 4.1 4 8.8-8.5" initial={{ pathLength: reduced ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduced ? 0 : 0.65, ease: "easeOut" }} />
    </svg>
  );
  if (status === "running") return (
    <motion.svg {...common} className="dp-glyph" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" animate={active && !reduced ? { rotate: 360 } : { rotate: 0 }} transition={active && !reduced ? { duration: 1, repeat: Infinity, ease: "linear" } : { duration: 0 }}>
      <path d="M10 2.5a7.5 7.5 0 1 0 7.5 7.5" />
    </motion.svg>
  );
  if (status === "failed") return (
    <svg {...common} className="dp-glyph" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="m5 5 10 10M15 5 5 15" /></svg>
  );
  return <svg {...common} className="dp-glyph" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="10" cy="10" r="6.5" /></svg>;
}

export function DeploymentPipeline({ stages, runId, runUrl, totalDuration, label = "CI pipeline", className }: DeploymentPipelineProps) {
  const reduced = useReducedMotion();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const visible = useVisibilityPause(rootRef, 0.15);
  const [expanded, setExpanded] = React.useState<Set<string>>(() => new Set());
  const toggle = (id: string) => setExpanded((current) => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  return (
    <section ref={rootRef} aria-label={label} className={cn("dp-panel", className)}>
      <style>{`
        .dp-panel{position:relative;z-index:2;width:100%;margin:0 0 4px;padding:12px 14px;border:1px solid var(--line);background:rgba(5,5,7,.96);color:var(--text);font:10px/1.4 var(--mono);letter-spacing:.02em;text-transform:uppercase}
        .dp-header{display:flex;align-items:center;gap:8px;min-width:0;margin:0 0 8px;color:#ddd;font-size:10px;font-weight:400;white-space:nowrap}.dp-header-muted{color:var(--muted)}.dp-run-link{margin-left:auto;color:var(--accent);text-decoration:none}
        .dp-list{list-style:none;padding:0;margin:0}.dp-row{position:relative;display:grid;grid-template-columns:18px minmax(54px,.55fr) minmax(90px,1.4fr) auto 36px 40px;align-items:center;gap:8px;min-height:34px;border-top:1px solid var(--line)}
        .dp-name{color:#fff}.dp-summary{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#aaa}.dp-glyph{display:block;width:16px;height:16px;color:var(--accent)}
        .dp-pill{padding:3px 6px;border:1px solid #39333f;border-radius:2px;color:#cfc7db;font-size:9px;line-height:1.2}.dp-pill[data-status=failed]{color:#db6673;border-color:#65333a;animation:dp-fail-pulse .7s ease-out 1}.dp-pill[data-status=running]{color:var(--accent)}.dp-duration{color:var(--muted);font-variant-numeric:tabular-nums;text-align:right}
        .dp-logs{justify-self:end;padding:2px 0;border:0;background:none;color:var(--accent);font:inherit;font-size:9px;text-decoration:underline;text-underline-offset:3px;cursor:pointer}.dp-row:has(.dp-log-preview){z-index:5}
        .dp-log-preview{position:absolute;top:calc(100% + 1px);left:0;right:0;z-index:6;padding:10px 12px;border:1px solid var(--line);background:#08080a;box-shadow:0 12px 24px rgba(0,0,0,.72)}.dp-log-label{margin:0 0 8px;color:var(--muted);font-size:9px}.dp-log-lines{display:grid;gap:5px}.dp-log-line{color:#aaa;font:9px/1.4 var(--mono);opacity:0;animation:dp-log-reveal .28s ease forwards}.dp-log-line:nth-child(2){animation-delay:.16s}.dp-log-line:nth-child(3){animation-delay:.32s}
        @keyframes dp-log-reveal{from{transform:scaleX(.04);opacity:.35}to{transform:scaleX(1);opacity:1}}@keyframes dp-fail-pulse{50%{box-shadow:0 0 0 4px rgba(219,102,115,.16)}}
        @media(max-width:600px){.dp-panel{padding:11px 10px}.dp-header{gap:5px;font-size:9px}.dp-row{grid-template-columns:16px 48px minmax(0,1fr) auto 29px 36px;gap:5px}.dp-summary{font-size:9px}.dp-pill{padding-inline:4px}.dp-duration{font-size:9px}}
        @media(prefers-reduced-motion:reduce){.dp-log-line,.dp-pill[data-status=failed]{animation:none;opacity:1}.dp-log-line{transform:none}}
      `}</style>
      <h3 className="dp-header"><span>CI</span><span className="dp-header-muted">·</span><span className="dp-header-muted">LATEST RUN</span><span className="dp-header-muted">·</span><a className="dp-run-link" href={runUrl} target="_blank" rel="noopener noreferrer">{runId} ↗</a><span className="dp-header-muted">·</span><span>{totalDuration}</span></h3>
      <ol className="dp-list">
        {stages.map((stage) => {
          const isOpen = expanded.has(stage.id);
          const previewId = `dp-preview-${stage.id}`;
          return (
            <li className="dp-row" key={stage.id}>
              <Glyph status={stage.status} reduced={reduced} active={visible} />
              <span className="dp-name">{stage.name}</span>
              <span className="dp-summary" title={stage.summary}>{stage.summary}</span>
              <span className="dp-pill" data-status={stage.status}>{statusLabels[stage.status]}</span>
              <span className="dp-duration">{typeof stage.durationMs === "number" ? duration(stage.durationMs) : "—"}</span>
              <button className="dp-logs" type="button" aria-expanded={isOpen} aria-controls={previewId} onClick={() => toggle(stage.id)}>{isOpen ? "CLOSE" : "LOGS"}</button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div id={previewId} key="preview" className="dp-log-preview" role="region" aria-label={`${stage.name} animated log preview`} initial={reduced ? false : { opacity: 0, y: -3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -3 }} transition={{ duration: reduced ? 0 : 0.18 }}>
                    <p className="dp-log-label">SIMULATED LOG ANIMATION · NOT WORKFLOW OUTPUT</p>
                    <div className="dp-log-lines" aria-hidden="true">{(stage.preview ?? ["SIMULATED ACTIVITY", "ANIMATION RESULT · PASSED", "PREVIEW DATA ONLY"]).map((line, index) => <span className="dp-log-line" key={index}>{line}</span>)}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export default DeploymentPipeline;
