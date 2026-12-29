export interface Spin {
  /** Radians. Every half turn shows a full face, because both sides carry the emblem. */
  yaw: number;
  speed: number;
}

/** After a drag the emblem coasts, then a spring brings the nearest face to the front. */
export function coast(spin: Spin, dt: number) {
  const home = Math.round((spin.yaw + spin.speed * 0.25) / Math.PI) * Math.PI;
  spin.speed += ((home - spin.yaw) * 14 - spin.speed * 4.2) * dt;
  spin.yaw += spin.speed * dt;
}
