import { describe, expect, it } from 'vitest';
import { FLOW_TICKS, hopTicks, litTicks, type Story } from './flow';

// Out and back, a pause, then a second story that starts somewhere else.
const story: Story = [
  { from: 'hub', to: 'ears' },
  { from: 'ears', to: 'hub' },
  null,
  { from: 'timer', to: 'hub' },
  { from: 'hub', to: 'ears' },
];

describe('hopTicks', () => {
  it('lists every tick a wire carries the pulse, in one direction only', () => {
    expect(hopTicks(story, 'hub', 'ears')).toEqual([0, 4]);
    expect(hopTicks(story, 'ears', 'hub')).toEqual([1]);
  });

  it('is empty for a wire the story never uses', () => {
    expect(hopTicks(story, 'ears', 'timer')).toEqual([]);
  });
});

describe('litTicks', () => {
  it('lights a node one tick after each hop into it', () => {
    expect(litTicks(story, 'ears')).toEqual([1, 5]);
  });

  it('lights a node that starts a story as its hop leaves', () => {
    expect(litTicks(story, 'timer')).toEqual([3]);
  });

  it('does not light a node twice when the pulse passes straight through', () => {
    expect(litTicks(story, 'hub')).toEqual([0, 2, 4]);
  });
});

describe('story length', () => {
  const hop = { from: 'a', to: 'b' };

  it('accepts a story whose last arrival still fits in the loop', () => {
    const longest = Array.from({ length: FLOW_TICKS - 1 }, () => hop);
    expect(litTicks(longest, 'b').at(-1)).toBe(FLOW_TICKS - 1);
  });

  it('throws when the last arrival would land after the loop restarts', () => {
    const tooLong = Array.from({ length: FLOW_TICKS }, () => hop);
    expect(() => hopTicks(tooLong, 'a', 'b')).toThrow(/at most 9 ticks/);
    expect(() => litTicks(tooLong, 'b')).toThrow(/at most 9 ticks/);
  });
});
