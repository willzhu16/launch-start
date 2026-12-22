// Timing for the animated diagrams. A diagram's story is a list of hops, one
// per tick; the components turn these ticks into CSS animation delays. Kept out
// of the components so vitest can pin the sequencing.

/**
 * Ticks in one loop. The keyframes in FlowFigure.astro give each hop a tenth of
 * the loop, so the two must change together.
 */
export const FLOW_TICKS = 10;

export interface Hop {
  from: string;
  to: string;
}

/** One entry per tick; null is a pause. */
export type Story = readonly (Hop | null)[];

/** Rejects a story whose last arrival would run past the end of the loop. */
function checkLength(story: Story): void {
  if (story.length >= FLOW_TICKS) {
    throw new Error(`A flow story has at most ${FLOW_TICKS - 1} ticks, got ${story.length}.`);
  }
}

/** Ticks at which the pulse travels from `from` to `to`. */
export function hopTicks(story: Story, from: string, to: string): number[] {
  checkLength(story);
  return story.flatMap((hop, tick) => (hop?.from === from && hop.to === to ? [tick] : []));
}

/**
 * Ticks at which `node` lights up: one tick after each hop into it, and at the
 * start of any hop that leaves it without the pulse having just arrived there.
 */
export function litTicks(story: Story, node: string): number[] {
  checkLength(story);
  return story.flatMap((hop, tick) => {
    if (!hop) return [];
    const startsHere = hop.from === node && story[tick - 1]?.to !== node;
    return [...(startsHere ? [tick] : []), ...(hop.to === node ? [tick + 1] : [])];
  });
}
