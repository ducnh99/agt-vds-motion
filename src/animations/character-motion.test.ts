import { describe, expect, it } from 'vitest';
import { actingTime, smoothGesture, solveArm, eyelidClosure } from './character-motion';

describe('character acting geometry', () => {
  it('keeps bone lengths for both reachable and unreachable targets', () => {
    const shoulder = { x: 20, y: 40 };
    for (const target of [{ x: 90, y: 130 }, { x: 1000, y: 40 }, shoulder, { x: -800, y: -300 }]) {
      const { elbow, hand } = solveArm(shoulder, target);
      expect(Math.hypot(elbow.x - shoulder.x, elbow.y - shoulder.y)).toBeCloseTo(82, 5);
      expect(Math.hypot(hand.x - elbow.x, hand.y - elbow.y)).toBeCloseTo(78, 5);
      expect(Number.isFinite(hand.x + hand.y)).toBe(true);
    }
  });
  it('quantizes acting consistently at 24 and 30fps while leaving smooth time intact', () => {
    expect(actingTime(10, 30, 'smooth')).toBeCloseTo(1 / 3);
    expect(actingTime(10, 30, 'cel')).toBeCloseTo(actingTime(8, 24, 'cel'));
    expect(actingTime(1, 24, 'cel')).toBe(0);
    expect(actingTime(2, 24, 'cel')).toBeCloseTo(1 / 12);
    expect(actingTime(-1, 30, 'cel')).toBe(0);
  });
  it('holds before/after a gesture and limits blink closure', () => {
    expect(smoothGesture(0, 2, 4)).toBe(0);
    expect(smoothGesture(3, 2, 4)).toBe(.5);
    expect(smoothGesture(8, 2, 4)).toBe(1);
    expect(eyelidClosure(2.6)).toBeCloseTo(1);
    expect(eyelidClosure(0)).toBe(0);
  });
});
