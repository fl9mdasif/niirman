/**
 * Critically damped spring: eases in, cruises and eases out towards a moving target without
 * overshooting, whatever the frame rate. `time` is roughly how long it takes to catch up.
 */
export function createSpring(time: number) {
  const omega = 2 / time;
  let value = 0;
  let velocity = 0;

  return {
    get value() {
      return value;
    },
    get velocity() {
      return velocity;
    },
    jump(to: number) {
      value = to;
      velocity = 0;
    },
    /** Advances by `dt` seconds. Returns false once it is resting on the target. */
    step(target: number, dt: number) {
      if (value === target && velocity === 0) return false;
      const x = omega * dt;
      const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
      const offset = value - target;
      const impulse = (velocity + omega * offset) * dt;
      velocity = (velocity - omega * impulse) * decay;
      value = target + (offset + impulse) * decay;
      if (Math.abs(value - target) < 0.00002 && Math.abs(velocity) < 0.0001) this.jump(target);
      return true;
    },
  };
}
