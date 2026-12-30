import {forwardRef, useEffect, useImperativeHandle, useRef} from 'react';

export type DustHandle = {
  /** Sparks fly upwards unless given another heading, in radians. */
  burst: (x: number, y: number, spread: number, heading?: number) => void;
};

type Mote = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  /** Milliseconds a spark lives for. Drifting dust has no limit. */
  life?: number;
  age: number;
};

const between = (low: number, high: number) =>
  low + Math.random() * (high - low);

function drawGlow() {
  const glow = document.createElement('canvas');
  glow.width = glow.height = 32;
  const context = glow.getContext('2d');
  if (context) {
    const fill = context.createRadialGradient(16, 16, 0, 16, 16, 16);
    fill.addColorStop(0, 'rgba(255, 244, 214, 1)');
    fill.addColorStop(0.22, 'rgba(242, 217, 154, 0.75)');
    fill.addColorStop(1, 'rgba(214, 179, 106, 0)');
    context.fillStyle = fill;
    context.fillRect(0, 0, 32, 32);
  }
  return glow;
}

/**
 * Drifting gold dust, plus sparks on request. The loop stops whenever the canvas
 * is off screen, the tab is hidden or there is nothing left to draw.
 */
export const Dust = forwardRef<DustHandle, {className: string; count?: number}>(
  function Dust({className, count = 0}, ref) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const emit = useRef<DustHandle['burst']>(() => {});
    useImperativeHandle(
      ref,
      () => ({burst: (...origin) => emit.current(...origin)}),
      [],
    );

    useEffect(() => {
      const canvas = canvasRef.current;
      const context = canvas?.getContext('2d');
      if (!canvas || !context) return;

      const glow = drawGlow();
      const ratio = Math.min(window.devicePixelRatio, 1.5);
      const pointer = {x: -1000, y: -1000};
      const motes: Mote[] = [];
      let width = 0;
      let height = 0;
      let frame = 0;
      let last = 0;
      let visible = false;

      // One pixel over, because the canvas is rounded up to whole device pixels.
      const wipe = () => context.clearRect(0, 0, width + 1, height + 1);

      const draw = (now: number) => {
        const step = Math.min((now - last) / 16.7, 3);
        last = now;
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        wipe();
        context.globalCompositeOperation = 'lighter';

        for (let index = motes.length - 1; index >= 0; index--) {
          const mote = motes[index];
          let alpha: number;
          mote.age += step * 16.7;

          if (mote.life) {
            if (mote.age > mote.life) {
              motes.splice(index, 1);
              continue;
            }
            mote.vx *= 0.975 ** step;
            mote.vy = mote.vy * 0.975 ** step + 0.018 * step;
            alpha = (1 - mote.age / mote.life) ** 1.4;
          } else {
            const near = Math.hypot(mote.x - pointer.x, mote.y - pointer.y);
            if (near < 130 && near > 0) {
              mote.x += ((mote.x - pointer.x) / near) * (1 - near / 130) * step;
              mote.y += ((mote.y - pointer.y) / near) * (1 - near / 130) * step;
            }
            mote.x += Math.sin(now * 0.00035 + mote.phase) * 0.14 * step;
            if (mote.y < -10) {
              mote.y = height + 10;
              mote.x = between(0, width);
            }
            const twinkle = 0.5 + 0.5 * Math.sin(now * 0.0011 + mote.phase * 3);
            alpha = 0.14 + twinkle * 0.5 + (near < 130 ? 0.3 : 0);
          }

          mote.x += mote.vx * step;
          mote.y += mote.vy * step;
          const reach = mote.size * 7;
          context.globalAlpha = Math.min(alpha, 1);
          context.drawImage(
            glow,
            mote.x - reach / 2,
            mote.y - reach / 2,
            reach,
            reach,
          );
        }

        if (motes.length) frame = requestAnimationFrame(draw);
        else {
          frame = 0;
          wipe();
        }
      };

      const run = () => {
        if (visible && !document.hidden && motes.length) {
          if (!frame) {
            last = performance.now();
            frame = requestAnimationFrame(draw);
          }
        } else {
          cancelAnimationFrame(frame);
          frame = 0;
        }
      };

      const resize = () => {
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
      };
      resize();

      for (let index = 0; index < count; index++) {
        const depth = Math.random();
        motes.push({
          x: between(0, width),
          y: between(0, height),
          vx: 0,
          vy: -between(0.05, 0.14) - depth * 0.12,
          size: 0.7 + depth * 1.5,
          phase: between(0, Math.PI * 2),
          age: 0,
        });
      }

      emit.current = (x, y, spread, heading = -Math.PI / 2) => {
        for (let index = 0; index < 64; index++) {
          const offset = between(-1, 1);
          const angle = heading + offset * 0.9 + between(-0.35, 0.35);
          const speed = between(1.4, 7.5);
          motes.push({
            x: x + offset * spread,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: between(0.8, 2.6),
            phase: 0,
            life: between(900, 2600),
            age: 0,
          });
        }
        run();
      };

      const watch = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        run();
      });
      const measure = new ResizeObserver(resize);
      const track = (event: PointerEvent) => {
        const box = canvas.getBoundingClientRect();
        pointer.x = event.clientX - box.left;
        pointer.y = event.clientY - box.top;
      };
      const follows =
        count > 0 &&
        window.matchMedia('(hover: hover) and (pointer: fine)').matches;

      watch.observe(canvas);
      measure.observe(canvas);
      document.addEventListener('visibilitychange', run);
      if (follows)
        window.addEventListener('pointermove', track, {passive: true});

      return () => {
        cancelAnimationFrame(frame);
        watch.disconnect();
        measure.disconnect();
        document.removeEventListener('visibilitychange', run);
        window.removeEventListener('pointermove', track);
        emit.current = () => {};
      };
    }, [count]);

    return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
  },
);

/** A soft pool of candlelight that trails the cursor on devices that have one. */
export function Lantern() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (
      !node ||
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches
    )
      return;
    const target = {x: 0, y: 0};
    const place = {x: 0, y: 0};
    let frame = 0;
    let idle = 0;

    const follow = () => {
      place.x += (target.x - place.x) * 0.13;
      place.y += (target.y - place.y) * 0.13;
      node.style.transform = `translate3d(${place.x}px, ${place.y}px, 0)`;
      const distance =
        Math.abs(target.x - place.x) + Math.abs(target.y - place.y);
      frame = distance > 0.5 ? requestAnimationFrame(follow) : 0;
    };
    const move = (event: PointerEvent) => {
      target.x = event.clientX;
      target.y = event.clientY;
      if (!node.dataset.lit) {
        Object.assign(place, target);
        node.dataset.lit = 'true';
      }
      if (!frame) frame = requestAnimationFrame(follow);
      window.clearTimeout(idle);
      idle = window.setTimeout(() => delete node.dataset.lit, 1200);
    };

    window.addEventListener('pointermove', move, {passive: true});
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(idle);
      window.removeEventListener('pointermove', move);
    };
  }, []);

  return <div ref={ref} className="ac-lantern" aria-hidden="true" />;
}
