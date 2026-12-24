'use client';

import { useEffect, useRef } from 'react';
import { useTheme } from '@/context/ThemeContext';

export default function CursorAnimation() {
  const canvasRef = useRef(null);
  const { isDark } = useTheme();
  const isDarkRef = useRef(isDark);

  useEffect(() => {
    isDarkRef.current = isDark;
  }, [isDark]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouchOnly =
      window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    if (prefersReduced || isTouchOnly) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const pointer = { x: -200, y: -200, active: false };
    const smoothPointer = { x: -200, y: -200 };

    // Shared effect pools
    const darkTrail = [];     // Neon comet points (Dark mode)
    const darkSparks = [];    // Floating glowing fireflies (Dark mode)
    const inkDrops = [];      // Ink brush droplets (Light mode)
    const rings = [];         // Shockwave / watercolor ink rings (both modes)

    let lastSpawn = 0;
    let lastInkPos = null;
    let tick = 0;

    const darkColors = ['#22c55e', '#ef4444', '#fbbf24', '#4ade80', '#f87171'];
    const lightColors = ['#dc2626', '#16a34a', '#191919', '#15803d', '#b91c1c'];

    const spawnDarkBurst = (x, y, count = 14) => {
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const speed = 1.6 + Math.random() * 2.8;
        darkSparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 1.8 + Math.random() * 2.6,
          life: 1,
          decay: 0.009 + Math.random() * 0.007,
          color: darkColors[i % darkColors.length],
        });
      }
      rings.push({
        x,
        y,
        radius: 6,
        maxRadius: 82,
        speed: 1.5,
        life: 1,
        decay: 0.014,
        width: 2.2,
        color: tick % 2 === 0 ? '#22c55e' : '#ef4444',
        glow: true,
      });
    };

    const spawnLightBurst = (x, y) => {
      for (let i = 0; i < 8; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.7 + Math.random() * 1.8;
        inkDrops.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.4,
          radius: 2 + Math.random() * 3.5,
          life: 1,
          decay: 0.009 + Math.random() * 0.007,
          color: lightColors[i % lightColors.length],
        });
      }
      rings.push({
        x,
        y,
        radius: 5,
        maxRadius: 68,
        speed: 1.0,
        life: 1,
        decay: 0.013,
        width: 1.4,
        color: tick % 2 === 0 ? '#dc2626' : '#16a34a',
        glow: false,
      });
      rings.push({
        x,
        y,
        radius: 2,
        maxRadius: 44,
        speed: 0.72,
        life: 0.9,
        decay: 0.014,
        width: 1.0,
        color: '#191919',
        glow: false,
      });
    };

    const handleMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;

      if (smoothPointer.x < -100) {
        smoothPointer.x = e.clientX;
        smoothPointer.y = e.clientY;
      }

      const now = performance.now();

      if (isDarkRef.current) {
        // DARK MODE: Neon comet ribbon + glowing firefly sparks
        darkTrail.push({
          x: e.clientX,
          y: e.clientY,
          life: 1,
          color: darkColors[tick % darkColors.length],
        });
        if (darkTrail.length > 48) darkTrail.shift();

        if (now - lastSpawn > 32) {
          lastSpawn = now;
          const angle = Math.random() * Math.PI * 2;
          const speed = 0.25 + Math.random() * 0.85;
          darkSparks.push({
            x: e.clientX + (Math.random() - 0.5) * 8,
            y: e.clientY + (Math.random() - 0.5) * 8,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 0.35,
            radius: 1.6 + Math.random() * 2.4,
            life: 1,
            decay: 0.01 + Math.random() * 0.007,
            color: darkColors[(tick++) % darkColors.length],
          });
          if (darkSparks.length > 90) darkSparks.shift();
        }
      } else {
        // LIGHT MODE: Editorial ink droplet trail & gentle concentric ink ripples
        if (now - lastSpawn > 24) {
          lastSpawn = now;
          const dist = lastInkPos
            ? Math.hypot(e.clientX - lastInkPos.x, e.clientY - lastInkPos.y)
            : 100;

          if (dist > 6) {
            inkDrops.push({
              x: e.clientX + (Math.random() - 0.5) * 4,
              y: e.clientY + (Math.random() - 0.5) * 4,
              vx: (Math.random() - 0.5) * 0.35,
              vy: 0.08 + Math.random() * 0.22,
              radius: Math.min(5.2, 2 + dist * 0.06),
              life: 0.92,
              decay: 0.009 + Math.random() * 0.005,
              color: lightColors[(tick++) % lightColors.length],
            });
            if (inkDrops.length > 85) inkDrops.shift();

            if (dist > 28 && rings.length < 16) {
              rings.push({
                x: e.clientX,
                y: e.clientY,
                radius: 4,
                maxRadius: 36,
                speed: 0.55,
                life: 0.78,
                decay: 0.014,
                width: 1,
                color: tick % 2 === 0 ? '#dc2626' : '#16a34a',
                glow: false,
              });
            }
            lastInkPos = { x: e.clientX, y: e.clientY };
          }
        }
      }
    };

    const handleDown = (e) => {
      if (isDarkRef.current) {
        spawnDarkBurst(e.clientX, e.clientY, 14);
      } else {
        spawnLightBurst(e.clientX, e.clientY);
      }
      tick += 1;
    };

    const handleLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleDown, { passive: true });
    window.addEventListener('pointerleave', handleLeave);

    let frameId;
    const render = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      // Smoothly lerp pointer for spotlight / cursor ring
      smoothPointer.x += (pointer.x - smoothPointer.x) * 0.16;
      smoothPointer.y += (pointer.y - smoothPointer.y) * 0.16;

      if (isDarkRef.current) {
        // --- DARK MODE: Soft glowing aura + neon comet ribbon + firefly sparks ---
        if (pointer.active) {
          const grad = ctx.createRadialGradient(
            smoothPointer.x,
            smoothPointer.y,
            2,
            smoothPointer.x,
            smoothPointer.y,
            115
          );
          grad.addColorStop(0, 'rgba(34, 197, 94, 0.16)');
          grad.addColorStop(0.5, 'rgba(239, 68, 68, 0.08)');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(smoothPointer.x, smoothPointer.y, 115, 0, Math.PI * 2);
          ctx.fill();
        }

        // Tapered neon comet ribbon
        for (let i = 1; i < darkTrail.length; i += 1) {
          const prev = darkTrail[i - 1];
          const curr = darkTrail[i];
          curr.life -= 0.016;
          const t = i / darkTrail.length;
          if (curr.life <= 0) continue;

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          const strokeGrad = ctx.createLinearGradient(prev.x, prev.y, curr.x, curr.y);
          strokeGrad.addColorStop(0, '#ef4444');
          strokeGrad.addColorStop(1, '#22c55e');
          ctx.strokeStyle = strokeGrad;
          ctx.globalAlpha = curr.life * t * 0.78;
          ctx.lineWidth = Math.max(0.8, t * 5.2);
          ctx.lineCap = 'round';
          ctx.shadowBlur = 12;
          ctx.shadowColor = '#22c55e';
          ctx.stroke();
          ctx.restore();
        }
        while (darkTrail.length && darkTrail[0].life <= 0) {
          darkTrail.shift();
        }

        // Luminous floating firefly sparks
        for (let i = darkSparks.length - 1; i >= 0; i -= 1) {
          const s = darkSparks[i];
          s.x += s.vx;
          s.y += s.vy;
          s.vx *= 0.96;
          s.vy *= 0.96;
          s.life -= s.decay;
          if (s.life <= 0) {
            darkSparks.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius * s.life, 0, Math.PI * 2);
          ctx.fillStyle = s.color;
          ctx.globalAlpha = s.life * 0.92;
          ctx.shadowBlur = 14;
          ctx.shadowColor = s.color;
          ctx.fill();
          ctx.restore();
        }
      } else {
        // --- LIGHT MODE: Subtle trailing ink halo + crisp fountain-pen droplets ---
        if (pointer.active) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(smoothPointer.x, smoothPointer.y, 14, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(25, 25, 25, 0.22)';
          ctx.lineWidth = 1.1;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(smoothPointer.x, smoothPointer.y, 2.2, 0, Math.PI * 2);
          ctx.fillStyle = '#dc2626';
          ctx.fill();
          ctx.restore();
        }

        // Soft ink droplets with slight gravity
        for (let i = inkDrops.length - 1; i >= 0; i -= 1) {
          const d = inkDrops[i];
          d.x += d.vx;
          d.y += d.vy;
          d.vy += 0.015;
          d.vx *= 0.97;
          d.life -= d.decay;
          if (d.life <= 0) {
            inkDrops.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.radius * (0.45 + d.life * 0.55), 0, Math.PI * 2);
          ctx.fillStyle = d.color;
          ctx.globalAlpha = d.life * 0.55;
          ctx.fill();
          ctx.restore();
        }
      }

      // Shared expanding rings (glowing shockwave in dark, crisp ink ripple in light)
      for (let i = rings.length - 1; i >= 0; i -= 1) {
        const r = rings[i];
        r.radius += r.speed;
        r.life -= r.decay;
        if (r.life <= 0 || r.radius >= r.maxRadius) {
          rings.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = r.life * (r.glow ? 0.72 : 0.45);
        ctx.lineWidth = r.width;
        if (r.glow) {
          ctx.shadowBlur = 14;
          ctx.shadowColor = r.color;
        }
        ctx.stroke();
        ctx.restore();
      }

      // Clear opposite-mode trails quickly when user toggles themes
      if (isDarkRef.current && inkDrops.length) inkDrops.length = 0;
      if (!isDarkRef.current && darkTrail.length) darkTrail.length = 0;
      if (!isDarkRef.current && darkSparks.length) darkSparks.length = 0;

      frameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerleave', handleLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-screen w-screen"
    />
  );
}
