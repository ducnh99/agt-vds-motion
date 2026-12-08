export type Point2D = { x: number; y: number };
export type IllustrationMotion = 'smooth' | 'cel';

/** Quantize only the acting, leaving cameras and audio on the full timeline. */
export function actingTime(frame: number, fps: number, mode: IllustrationMotion, celFps = 12): number {
  const seconds = Math.max(0, frame) / Math.max(1, fps);
  const rate = Math.max(1, Math.min(fps, celFps));
  return mode === 'cel' ? Math.floor(seconds * rate + 1e-7) / rate : seconds;
}

export function smoothGesture(time: number, start: number, end: number): number {
  const p = Math.max(0, Math.min(1, (time - start) / Math.max(0.001, end - start)));
  return p * p * (3 - 2 * p);
}

/** An authored blink pair with unequal spacing, not continual eyelid flutter. */
export function eyelidClosure(seconds: number, offset = 0): number {
  const t = ((seconds + offset) % 6.7 + 6.7) % 6.7;
  return Math.max(...[2.6, 5.8].map(center => Math.max(0, 1 - Math.abs(t - center) / 0.11)));
}

/** Clamp unreachable targets, retaining actual upper/forearm lengths. */
export function solveArm(shoulder: Point2D, target: Point2D, upper = 82, lower = 78, bend: 1 | -1 = 1) {
  const dx = target.x - shoulder.x, dy = target.y - shoulder.y;
  const requested = Math.hypot(dx, dy);
  const distance = Math.max(Math.abs(upper - lower) + 0.01, Math.min(upper + lower - 0.01, requested));
  const angle = requested < 1e-6 ? Math.PI / 2 : Math.atan2(dy, dx);
  const cosine = Math.max(-1, Math.min(1, (upper * upper + distance * distance - lower * lower) / (2 * upper * distance)));
  const elbowAngle = angle + bend * Math.acos(cosine);
  return {
    elbow: { x: shoulder.x + Math.cos(elbowAngle) * upper, y: shoulder.y + Math.sin(elbowAngle) * upper },
    hand: { x: shoulder.x + Math.cos(angle) * distance, y: shoulder.y + Math.sin(angle) * distance },
  };
}
