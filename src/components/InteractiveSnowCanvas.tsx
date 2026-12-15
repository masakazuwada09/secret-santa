import React, { useEffect, useRef } from 'react';

interface Snowflake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  wobblePhase: number;
  wobbleSpeed: number;
  rotation: number;
  spin: number;
  spriteIdx: number;
  isBurst?: boolean;
  life?: number;
  maxLife?: number;
}

interface InteractiveSnowCanvasProps {
  containerRef: React.RefObject<HTMLElement | null>;
}

function buildSnowflakeSprite(
  rgb: string,
  variant: number
): HTMLCanvasElement {
  const dim = 64;
  const half = dim / 2;
  const sprite = document.createElement('canvas');
  sprite.width = dim;
  sprite.height = dim;
  const sctx = sprite.getContext('2d');
  if (!sctx) return sprite;

  sctx.translate(half, half);
  sctx.strokeStyle = `rgb(${rgb})`;
  sctx.fillStyle = `rgb(${rgb})`;
  sctx.lineCap = 'round';
  sctx.lineJoin = 'round';

  const armLen = variant === 2 ? 23 : 26;
  sctx.lineWidth = variant === 1 ? 2.4 : 2.1;

  for (let a = 0; a < 6; a++) {
    sctx.save();
    sctx.rotate((Math.PI / 3) * a);

    // Main crystal spine
    sctx.beginPath();
    sctx.moveTo(0, 0);
    sctx.lineTo(0, -armLen);
    sctx.stroke();

    // Outer chevron branches
    const b1Y = -armLen * 0.68;
    const b1Len = variant === 2 ? 8.5 : 7.5;
    sctx.beginPath();
    sctx.moveTo(0, b1Y);
    sctx.lineTo(-b1Len * 0.72, b1Y - b1Len * 0.72);
    sctx.moveTo(0, b1Y);
    sctx.lineTo(b1Len * 0.72, b1Y - b1Len * 0.72);
    sctx.stroke();

    // Inner chevron branches
    if (variant !== 2) {
      const b2Y = -armLen * 0.38;
      const b2Len = 6;
      sctx.beginPath();
      sctx.moveTo(0, b2Y);
      sctx.lineTo(-b2Len * 0.78, b2Y - b2Len * 0.68);
      sctx.moveTo(0, b2Y);
      sctx.lineTo(b2Len * 0.78, b2Y - b2Len * 0.68);
      sctx.stroke();
    } else {
      // Hexagonal mid-plate notches for crystal variety
      const hexY = -armLen * 0.36;
      sctx.beginPath();
      sctx.moveTo(-4.5, hexY);
      sctx.lineTo(0, hexY - 3.5);
      sctx.lineTo(4.5, hexY);
      sctx.stroke();
    }

    sctx.restore();
  }

  // Crisp tiny hexagonal star core
  sctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i;
    const px = Math.cos(angle) * 3.2;
    const py = Math.sin(angle) * 3.2;
    if (i === 0) sctx.moveTo(px, py);
    else sctx.lineTo(px, py);
  }
  sctx.closePath();
  sctx.fill();

  return sprite;
}

export const InteractiveSnowCanvas: React.FC<InteractiveSnowCanvasProps> = ({
  containerRef,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = containerRef.current;
    if (!canvas || !host) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = host.clientWidth || window.innerWidth;
    let height = host.clientHeight || 640;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const nextWidth = host.clientWidth || window.innerWidth;
      const nextHeight = host.clientHeight || 640;
      if (nextWidth <= 0 || nextHeight <= 0) return;
      const targetW = Math.floor(nextWidth * dpr);
      const targetH = Math.floor(nextHeight * dpr);
      if (
        nextWidth === width &&
        nextHeight === height &&
        canvas.width === targetW &&
        canvas.height === targetH
      ) {
        return;
      }
      width = nextWidth;
      height = nextHeight;
      canvas.width = targetW;
      canvas.height = targetH;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Pre-render crisp 6-arm crystalline snowflake sprites
    const sprites = [
      buildSnowflakeSprite('250, 245, 235', 0),
      buildSnowflakeSprite('250, 245, 235', 1),
      buildSnowflakeSprite('250, 245, 235', 2),
      buildSnowflakeSprite('233, 216, 166', 0),
    ];

    const computeTargetFlakeCount = (w: number, h: number) => {
      if (prefersReducedMotion) return Math.min(80, Math.max(32, Math.round((w * h) / 28000)));
      return Math.min(260, Math.max(95, Math.round((w * h) / 11500)));
    };

    const makeFlake = (w: number, h: number): Snowflake => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 14,
      vy: 18 + Math.random() * 30,
      size: 7 + Math.random() * 11,
      alpha: 0.34 + Math.random() * 0.56,
      wobblePhase: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.9 + Math.random() * 1.4,
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 1.15,
      spriteIdx: Math.random() < 0.16 ? 3 : Math.floor(Math.random() * 3),
    });

    const flakeCount = computeTargetFlakeCount(width, height);
    const flakes: Snowflake[] = Array.from({ length: flakeCount }, () =>
      makeFlake(width, height)
    );

    const pointer = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      active: false,
      lastTime: performance.now(),
    };

    let globalWind = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      const now = performance.now();
      const dt = Math.max((now - pointer.lastTime) / 1000, 0.008);

      if (pointer.active) {
        pointer.vx = Math.max(-220, Math.min(220, (nx - pointer.x) / dt));
        pointer.vy = Math.max(-220, Math.min(220, (ny - pointer.y) / dt));
        globalWind = Math.max(-65, Math.min(65, (nx / width - 0.5) * 80));
      }
      pointer.x = nx;
      pointer.y = ny;
      pointer.active = true;
      pointer.lastTime = now;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      pointer.vx = 0;
      pointer.vy = 0;
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      const rect = host.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;

      // Spawn a tactile radial snowflake crystal burst where clicked
      for (let i = 0; i < 18; i++) {
        const angle = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.35;
        const speed = 45 + Math.random() * 115;
        flakes.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 18,
          size: 9 + Math.random() * 10,
          alpha: 0.92,
          wobblePhase: Math.random() * Math.PI * 2,
          wobbleSpeed: 2.2,
          rotation: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 3.2,
          spriteIdx: i % 3 === 0 ? 3 : i % 3,
          isBurst: true,
          life: 0,
          maxLife: 1.4 + Math.random() * 0.9,
        });
      }

      // Cap total array length cleanly
      const maxTotal = flakeCount + 90;
      if (flakes.length > maxTotal) {
        flakes.splice(flakeCount, flakes.length - maxTotal);
      }
    };

    host.addEventListener('pointermove', handlePointerMove);
    host.addEventListener('pointerleave', handlePointerLeave);
    host.addEventListener('pointerdown', handlePointerDown);

    let resizeRafId = 0;
    const resizeObserver = new ResizeObserver(() => {
      cancelAnimationFrame(resizeRafId);
      resizeRafId = requestAnimationFrame(resize);
    });
    resizeObserver.observe(host);

    let rafId = 0;
    let lastFrame = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastFrame) / 1000, 0.05);
      lastFrame = now;

      ctx.clearRect(0, 0, width, height);

      // Gentle decay of wind & pointer velocity
      globalWind *= Math.pow(0.45, dt);
      pointer.vx *= Math.pow(0.15, dt);
      pointer.vy *= Math.pow(0.15, dt);

      const speedScale = prefersReducedMotion ? 0.25 : 1;

      for (let i = flakes.length - 1; i >= 0; i--) {
        const f = flakes[i];
        f.wobblePhase += f.wobbleSpeed * dt * speedScale;
        f.rotation += (f.spin + f.vx * 0.014) * dt * speedScale;

        if (f.isBurst) {
          f.life = (f.life || 0) + dt;
          if (f.life >= (f.maxLife || 1.6)) {
            flakes.splice(i, 1);
            continue;
          }
          f.vx *= Math.pow(0.28, dt);
          f.vy += 38 * dt;
          f.x += f.vx * dt;
          f.y += f.vy * dt;
        } else {
          // Cursor swirl & repulsion radius
          if (pointer.active && !prefersReducedMotion) {
            const dx = f.x - pointer.x;
            const dy = f.y - pointer.y;
            const distSq = dx * dx + dy * dy;
            const radiusInfluence = 135;
            if (distSq < radiusInfluence * radiusInfluence && distSq > 1) {
              const dist = Math.sqrt(distSq);
              const strength = 1 - dist / radiusInfluence;
              const nx = dx / dist;
              const ny = dy / dist;
              // Repel outward + inherit subtle swirl from pointer movement
              f.vx += (nx * 185 + pointer.vx * 0.22) * strength * dt;
              f.vy += (ny * 125 + pointer.vy * 0.14) * strength * dt;
            }
          }

          // Relax horizontal & vertical velocity back toward natural snowfall
          f.vx += (globalWind - f.vx) * Math.min(1, 1.8 * dt);
          const targetVy = (17 + f.size * 1.9) * speedScale;
          f.vy += (targetVy - f.vy) * Math.min(1, 2.2 * dt);

          f.x += (f.vx + Math.sin(f.wobblePhase) * 14 * speedScale) * dt;
          f.y += f.vy * dt;

          // Wrap seamlessly around hero bounds
          if (f.y > height + 16) {
            f.y = -16;
            f.x = Math.random() * width;
          }
          if (f.x < -16) f.x = width + 16;
          if (f.x > width + 16) f.x = -16;
        }

        const fade = f.isBurst
          ? Math.max(0, 1 - (f.life || 0) / (f.maxLife || 1))
          : 1;
        const alpha = f.alpha * fade;
        const sprite = sprites[f.spriteIdx];
        const half = f.size / 2;

        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rotation);
        ctx.globalAlpha = alpha;
        ctx.drawImage(sprite, -half, -half, f.size, f.size);
        ctx.restore();
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(resizeRafId);
      resizeObserver.disconnect();
      host.removeEventListener('pointermove', handlePointerMove);
      host.removeEventListener('pointerleave', handlePointerLeave);
      host.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [containerRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1] h-full w-full"
    />
  );
};
