import { HeroConstellation } from './HeroConstellation';

/**
 * Ambient animated background shared across the entire GreatStack app shell.
 * Combines the interactive 60fps constellation mesh with soft drifting aurora orbs
 * and a subtle dot-grid texture.
 */
export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Subtle radial dot grid */}
      <div className="ambient-grid absolute inset-0 opacity-30" />

      {/* Drifting aurora orbs */}
      <div className="ambient-orb-1 absolute -left-32 -top-32 h-[420px] w-[420px] rounded-full bg-blue-600/20 blur-[120px]" />
      <div className="ambient-orb-2 absolute -right-24 top-1/4 h-[380px] w-[380px] rounded-full bg-indigo-500/15 blur-[120px]" />
      <div className="ambient-orb-3 absolute bottom-[-140px] left-1/3 h-[360px] w-[360px] rounded-full bg-emerald-500/10 blur-[130px]" />

      {/* Interactive constellation mesh across the whole screen */}
      <div className="absolute inset-0 opacity-65">
        <HeroConstellation />
      </div>
    </div>
  );
}
