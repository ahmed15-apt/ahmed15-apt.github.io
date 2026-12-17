"use client";

import React, { useMemo, useState, type PointerEvent, type ReactNode } from "react";

export type DockAppId = "apps" | "projects" | "about" | "resume" | "journal" | "notes" | "settings" | "contact" | (string & {});

export interface DockAppItem {
  id: DockAppId;
  label: string;
  subtitle?: string;
  accentColor?: string;
  reflectionGlow?: string;
  icon?: ReactNode;
  onClick?: () => void;
  href?: string;
  target?: string;
}

export interface DockSettings {
  magnification: number;
  influenceRadius: number;
  maxLift: number;
  reflectionOpacity: number;
  enableBounce: boolean;
}

export const DEFAULT_DOCK_SETTINGS: DockSettings = {
  magnification: 1.3,
  influenceRadius: 155,
  maxLift: 16,
  reflectionOpacity: 0.28,
  enableBounce: true,
};

export const DOCK_APPS: DockAppItem[] = [
  { id: "apps", label: "Apps", accentColor: "#aa88ff" },
  { id: "projects", label: "Projects", accentColor: "#aa88ff" },
  { id: "about", label: "About", accentColor: "#aa88ff" },
  { id: "resume", label: "Resume", accentColor: "#aa88ff" },
  { id: "journal", label: "Journal", accentColor: "#aa88ff" },
  { id: "notes", label: "Notes", accentColor: "#aa88ff" },
  { id: "settings", label: "Settings", accentColor: "#aa88ff" },
  { id: "contact", label: "Contact", accentColor: "#aa88ff" },
];

export interface IconTransform {
  scale: number;
  translateY: number;
  zIndex: number;
  intensity: number;
}

export function clampNumber(value: number, min: number, max: number) {
  return Number.isNaN(value) ? min : Math.min(max, Math.max(min, value));
}

export function clampDockSettings(partial: Partial<DockSettings>): DockSettings {
  return {
    magnification: clampNumber(partial.magnification ?? DEFAULT_DOCK_SETTINGS.magnification, 1, 1.55),
    influenceRadius: clampNumber(partial.influenceRadius ?? DEFAULT_DOCK_SETTINGS.influenceRadius, 90, 260),
    maxLift: clampNumber(partial.maxLift ?? DEFAULT_DOCK_SETTINGS.maxLift, 0, 28),
    reflectionOpacity: clampNumber(partial.reflectionOpacity ?? DEFAULT_DOCK_SETTINGS.reflectionOpacity, 0, 0.95),
    enableBounce: partial.enableBounce ?? DEFAULT_DOCK_SETTINGS.enableBounce,
  };
}

export function computeProximityIntensity(distance: number, influenceRadius: number) {
  if (influenceRadius <= 0) return 0;
  const s = Math.max(0, 1 - Math.abs(distance) / influenceRadius);
  return s * s * (3 - 2 * s);
}

export function computeDockIconTransforms({
  count,
  baseSize,
  gap,
  pointerX,
  settings,
}: {
  count: number;
  baseSize: number;
  gap: number;
  pointerX: number | null;
  settings: DockSettings;
}): IconTransform[] {
  return Array.from({ length: Math.max(0, count) }, (_, index) => {
    const distance = pointerX === null ? Infinity : pointerX - (index * (baseSize + gap) + baseSize / 2);
    const intensity = computeProximityIntensity(distance, settings.influenceRadius);
    return {
      scale: 1 + (settings.magnification - 1) * intensity,
      translateY: -settings.maxLift * intensity,
      zIndex: 3 + Math.round(10 * intensity),
      intensity,
    };
  });
}

export function writeDockIconTargets(params: {
  count: number;
  baseSize: number;
  gap: number;
  pointerX: number | null;
  settings: DockSettings;
  outScales: number[];
  outLifts: number[];
  outZIndices: number[];
}) {
  computeDockIconTransforms(params).forEach((item, index) => {
    params.outScales[index] = item.scale;
    params.outLifts[index] = item.translateY;
    params.outZIndices[index] = item.zIndex;
  });
}

export interface SpringStepResult { value: number; velocity: number; settled: boolean }

export function stepSpring(value: number, velocity: number, target: number, dtSeconds: number, options?: {
  stiffness?: number;
  damping?: number;
  valueThreshold?: number;
  velocityThreshold?: number;
}): SpringStepResult {
  const stiffness = options?.stiffness ?? 460;
  const damping = options?.damping ?? 36;
  const valueThreshold = options?.valueThreshold ?? 0.0005;
  const velocityThreshold = options?.velocityThreshold ?? 0.001;
  const subDt = Math.min(0.032, Math.max(0.001, dtSeconds)) * 0.5;
  let x = value;
  let v = velocity;
  for (let step = 0; step < 2; step += 1) {
    v += ((target - x) * stiffness - v * damping) * subDt;
    x += v * subDt;
  }
  if (Math.abs(target - x) < valueThreshold && Math.abs(v) < velocityThreshold) {
    return { value: target, velocity: 0, settled: true };
  }
  return { value: x, velocity: v, settled: false };
}

export interface GlassDockProps {
  items?: DockAppItem[];
  settings?: Partial<DockSettings>;
  activeAppId?: DockAppId | null;
  runningApps?: Set<DockAppId>;
  onSelectApp?: (id: DockAppId) => void;
  className?: string;
  showTooltips?: boolean;
  showReflections?: boolean;
  autoDemo?: boolean;
}

export const DOCK_STYLES = `
    .axon-glass-dock{position:fixed;z-index:20;bottom:20px;left:50%;transform:translateX(-50%);max-width:calc(100vw - 24px);font-family:"SF Mono",Menlo,Consolas,monospace}
    .axon-glass-dock-row{position:relative;display:flex;align-items:flex-end;gap:9px;padding:18px 15px 12px;border:1px solid rgba(255,255,255,.32);border-radius:22px;background:linear-gradient(180deg,rgba(255,255,255,.2),rgba(25,25,28,.76) 55%,rgba(8,8,9,.91));box-shadow:0 14px 36px #0009,inset 0 1px 0 #ffffff70,inset 0 -2px 5px #0008;backdrop-filter:blur(22px) saturate(1.45);-webkit-backdrop-filter:blur(22px) saturate(1.45);perspective:900px}
    .axon-dock-item{position:relative;display:grid;place-items:center;width:48px;height:48px;color:#eee;text-decoration:none;transform-origin:center bottom;transition:transform 260ms cubic-bezier(.2,.8,.2,1),filter 260ms ease;will-change:transform;outline:none}
    .axon-dock-icon{display:grid;place-items:center;width:100%;height:100%;border-radius:15px;border:1px solid #ffffff47;background:linear-gradient(145deg,#ffffff35,#27272a9c 58%,#09090bcc);color:#e8ddff;font:600 12px/1 "SF Mono",Menlo,monospace;box-shadow:inset 0 1px 1px #ffffff7a,0 5px 12px #0008;transform:translateZ(12px)}
    .axon-dock-icon svg{width:23px;height:23px;stroke:currentColor;stroke-width:1.7;fill:none;stroke-linecap:round;stroke-linejoin:round}
    .axon-dock-item:hover .axon-dock-icon,.axon-dock-item:focus-visible .axon-dock-icon{border-color:#aa88ffb5;box-shadow:inset 0 1px 1px #ffffffa0,0 0 18px #aa88ff54,0 8px 16px #0009}
    .axon-dock-label{position:absolute;left:50%;bottom:calc(100% + 13px);transform:translate(-50%,5px);opacity:0;pointer-events:none;white-space:nowrap;padding:5px 8px;border:1px solid #ffffff2e;border-radius:6px;background:#0b0b0deb;color:#eee;font-size:9px;letter-spacing:.07em;transition:opacity 160ms ease,transform 160ms ease}
    .axon-dock-item:hover .axon-dock-label,.axon-dock-item:focus-visible .axon-dock-label{opacity:1;transform:translate(-50%,0)}
    .axon-dock-reflection{position:absolute;z-index:-1;left:15px;right:15px;top:calc(100% - 4px);display:flex;justify-content:center;gap:9px;opacity:.2;transform:scaleY(-.38);transform-origin:top;filter:blur(1px);mask-image:linear-gradient(to bottom,#000,transparent 80%);pointer-events:none}
    .axon-dock-reflection span{width:48px;height:38px;border-radius:0 0 14px 14px;background:linear-gradient(#aa88ff44,transparent)}
    @media(max-width:620px){.axon-glass-dock{bottom:10px}.axon-glass-dock-row{gap:4px;padding:12px 8px 8px;border-radius:17px}.axon-dock-item{width:34px;height:34px}.axon-dock-icon{border-radius:11px;font-size:10px}.axon-dock-reflection{left:8px;right:8px;gap:4px}.axon-dock-reflection span{width:34px;height:28px}}
    @media(prefers-reduced-motion:reduce){.axon-dock-item,.axon-dock-label{transition:none}}
`;

export function DockStyleTag() {
  return <style>{DOCK_STYLES}</style>;
}

export const DockIconGraphic = React.memo(function DockIconGraphic({ id }: { id: DockAppId }) {
  return <span className="axon-dock-icon" aria-hidden="true">{String(id).slice(0, 2).toUpperCase()}</span>;
});

export function GlassDock({
  items = DOCK_APPS,
  settings,
  activeAppId = null,
  runningApps,
  onSelectApp,
  className = "",
  showTooltips = true,
  showReflections = true,
}: GlassDockProps) {
  const resolvedSettings = useMemo(() => clampDockSettings(settings ?? {}), [settings]);
  const [pointerX, setPointerX] = useState<number | null>(null);
  const transforms = useMemo(() => computeDockIconTransforms({
    count: items.length,
    baseSize: 48,
    gap: 9,
    pointerX,
    settings: resolvedSettings,
  }), [items.length, pointerX, resolvedSettings]);

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    setPointerX(event.clientX - rect.left - 15);
  };

  return (
    <>
      <DockStyleTag />
      <nav className={`axon-glass-dock ${className}`} aria-label="Portfolio shortcuts">
        <div className="axon-glass-dock-row" onPointerMove={handlePointerMove} onPointerLeave={() => setPointerX(null)}>
          {showReflections && <div className="axon-dock-reflection" aria-hidden="true" style={{ opacity: resolvedSettings.reflectionOpacity }}>{items.map((item) => <span key={item.id} />)}</div>}
          {items.map((item, index) => {
            const transform = transforms[index];
            const style: React.CSSProperties = {
              color: item.accentColor ?? "#aa88ff",
              zIndex: transform.zIndex,
              transform: `translateY(${transform.translateY}px) scale(${transform.scale})`,
            };
            const content = <><span className="axon-dock-icon" aria-hidden="true">{item.icon ?? item.label.slice(0, 2).toUpperCase()}</span>{showTooltips && <span className="axon-dock-label">{item.subtitle ?? item.label}</span>}</>;
            const click = () => { item.onClick?.(); onSelectApp?.(item.id); };
            return item.href ? (
              <a key={item.id} href={item.href} target={item.target} rel={item.target === "_blank" ? "noopener noreferrer" : undefined} aria-label={item.label} aria-current={activeAppId === item.id ? "page" : undefined} data-running={runningApps?.has(item.id) ? "true" : "false"} className="axon-dock-item" style={style} onClick={click}>{content}</a>
            ) : (
              <button key={item.id} type="button" aria-label={item.label} aria-pressed={activeAppId === item.id} className="axon-dock-item" style={style} onClick={click}>{content}</button>
            );
          })}
        </div>
      </nav>
    </>
  );
}

export default GlassDock;
