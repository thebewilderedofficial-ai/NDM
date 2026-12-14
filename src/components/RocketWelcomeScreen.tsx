import React, { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { ArrowRight } from "lucide-react";

interface RocketWelcomeScreenProps {
  onComplete: () => void;
  durationSeconds?: number;
}

interface Star {
  x: number;
  y: number;
  size: number;
  baseAlpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  depth: number; // 1 = far, 2 = mid, 3 = near
  tint: string;
}

interface PlumeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  maxSize: number;
  alpha: number;
  life: number;
  maxLife: number;
  warm: boolean;
}

interface EmberParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

interface ContrailPoint {
  x: number;
  y: number;
  age: number;
}

export default function RocketWelcomeScreen({
  onComplete,
  durationSeconds = 4.0,
}: RocketWelcomeScreenProps) {
  const [stage, setStage] = useState<"entering" | "active" | "exiting">("entering");
  const reducedMotionRef = useRef<boolean>(
    typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const progressTextRef = useRef<HTMLSpanElement | null>(null);
  const animFrameIdRef = useRef<number | null>(null);
  const finishedRef = useRef(false);
  const pointerRef = useRef({ targetX: 0, targetY: 0, currentX: 0, currentY: 0 });
  const exitTimerRef = useRef<number | null>(null);

  const exitDurationMs = 700;
  const flightDurationMs = Math.max(
    1200,
    Math.round(durationSeconds * 1000) - exitDurationMs
  );

  const triggerExit = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setStage("exiting");
    exitTimerRef.current = window.setTimeout(() => {
      onComplete();
    }, exitDurationMs);
  }, [onComplete]);

  // Lock body scroll while welcome curtain is mounted & wire safety fallback timer
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const activateTimer = window.setTimeout(() => {
      setStage((prev) => (prev === "entering" ? "active" : prev));
    }, 50);

    // Safety fallback if requestAnimationFrame is throttled in a background tab
    const safetyFinishTimer = window.setTimeout(() => {
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = "scaleX(1)";
      }
      if (progressTextRef.current) {
        progressTextRef.current.textContent = "100%";
      }
      triggerExit();
    }, flightDurationMs + 120);

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / (window.innerWidth || 1) - 0.5) * 2;
      const ny = (e.clientY / (window.innerHeight || 1) - 0.5) * 2;
      pointerRef.current.targetX = nx;
      pointerRef.current.targetY = ny;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(activateTimer);
      window.clearTimeout(safetyFinishTimer);
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, [flightDurationMs, triggerExit]);

  // HiDPI 60fps Orbital Launch Cinematography Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    let width = window.innerWidth || 1280;
    let height = window.innerHeight || 800;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth || 1280;
      height = window.innerHeight || 800;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // Refined multi-depth starfield (clean, restrained density)
    const starCount = Math.min(115, Math.max(55, Math.floor((width * height) / 11500)));
    const starTints = ["#ffffff", "#e2e8f0", "#bfdbfe", "#93c5fd"];
    const stars: Star[] = Array.from({ length: starCount }, () => {
      const r = Math.random();
      const depth = r < 0.2 ? 3 : r < 0.55 ? 2 : 1;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        size: depth === 3 ? 1.55 : depth === 2 ? 1.05 : 0.65,
        baseAlpha: depth === 3 ? 0.72 : depth === 2 ? 0.48 : 0.28,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.0018 + Math.random() * 0.0025,
        depth,
        tint: starTints[Math.floor(Math.random() * starTints.length)],
      };
    });

    const plumes: PlumeParticle[] = [];
    const embers: EmberParticle[] = [];
    const contrail: ContrailPoint[] = [];

    const startTime = performance.now();
    const flightDurationSec = flightDurationMs / 1000;
    const isReducedMotion = reducedMotionRef.current;

    const drawAerospaceCraft = (
      x: number,
      y: number,
      scale: number,
      thrustPower: number
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);

      // Subtle atmospheric rim halo around craft
      const halo = ctx.createRadialGradient(0, 6, 4, 0, 6, 68);
      halo.addColorStop(0, `rgba(59, 130, 246, ${0.22 + thrustPower * 0.16})`);
      halo.addColorStop(0.55, `rgba(37, 99, 235, ${0.06 + thrustPower * 0.05})`);
      halo.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 6, 68, 0, Math.PI * 2);
      ctx.fill();

      // Delta Fins (brushed gunmetal with razor cobalt edge highlight)
      // Left stabilizer
      ctx.beginPath();
      ctx.moveTo(-7.5, 16);
      ctx.lineTo(-22, 42);
      ctx.lineTo(-9, 39);
      ctx.closePath();
      const leftFinGrad = ctx.createLinearGradient(-22, 16, -8, 42);
      leftFinGrad.addColorStop(0, "#1e293b");
      leftFinGrad.addColorStop(1, "#0f172a");
      ctx.fillStyle = leftFinGrad;
      ctx.fill();
      ctx.strokeStyle = "rgba(147, 197, 253, 0.45)";
      ctx.lineWidth = 0.9;
      ctx.stroke();

      // Right stabilizer
      ctx.beginPath();
      ctx.moveTo(7.5, 16);
      ctx.lineTo(22, 42);
      ctx.lineTo(9, 39);
      ctx.closePath();
      const rightFinGrad = ctx.createLinearGradient(8, 16, 22, 42);
      rightFinGrad.addColorStop(0, "#334155");
      rightFinGrad.addColorStop(1, "#0f172a");
      ctx.fillStyle = rightFinGrad;
      ctx.fill();
      ctx.strokeStyle = "rgba(147, 197, 253, 0.3)";
      ctx.lineWidth = 0.9;
      ctx.stroke();

      // Sculpted Ogive Fuselage (brushed titanium metallic lighting)
      ctx.beginPath();
      ctx.moveTo(0, -56);
      ctx.bezierCurveTo(7.5, -36, 9.5, -8, 8.5, 38);
      ctx.lineTo(-8.5, 38);
      ctx.bezierCurveTo(-9.5, -8, -7.5, -36, 0, -56);
      ctx.closePath();

      const bodyGrad = ctx.createLinearGradient(-10, 0, 10, 0);
      bodyGrad.addColorStop(0, "#475569");
      bodyGrad.addColorStop(0.28, "#e2e8f0");
      bodyGrad.addColorStop(0.5, "#ffffff");
      bodyGrad.addColorStop(0.75, "#94a3b8");
      bodyGrad.addColorStop(1, "#1e293b");
      ctx.fillStyle = bodyGrad;
      ctx.fill();

      // Subtle nosecone heat-shield tip
      ctx.beginPath();
      ctx.moveTo(0, -56);
      ctx.bezierCurveTo(3.4, -47, 4.8, -39, 5.2, -36);
      ctx.lineTo(-5.2, -36);
      ctx.bezierCurveTo(-4.8, -39, -3.4, -47, 0, -56);
      ctx.closePath();
      ctx.fillStyle = "#0f172a";
      ctx.fill();

      // Crisp cobalt telemetry stripe & hairline panel seams
      ctx.fillStyle = "#2563eb";
      ctx.fillRect(-8.3, -12, 16.6, 2.2);

      ctx.strokeStyle = "rgba(15, 23, 42, 0.32)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(-7.8, 12);
      ctx.lineTo(7.8, 12);
      ctx.moveTo(-8.3, 28);
      ctx.lineTo(8.3, 28);
      ctx.stroke();

      // Sleek vertical specular highlight
      ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-1.2, -35);
      ctx.lineTo(-1.8, 35);
      ctx.stroke();

      // Engine bell nozzle
      ctx.beginPath();
      ctx.moveTo(-5.8, 38);
      ctx.lineTo(-7.6, 44.5);
      ctx.lineTo(7.6, 44.5);
      ctx.lineTo(5.8, 38);
      ctx.closePath();
      const bellGrad = ctx.createLinearGradient(-7.6, 38, 7.6, 38);
      bellGrad.addColorStop(0, "#1e293b");
      bellGrad.addColorStop(0.45, "#64748b");
      bellGrad.addColorStop(1, "#0f172a");
      ctx.fillStyle = bellGrad;
      ctx.fill();

      ctx.restore();
    };

    const drawMachPlume = (
      x: number,
      nozzleY: number,
      scale: number,
      thrustPower: number,
      now: number
    ) => {
      if (thrustPower <= 0.02) return;
      ctx.save();
      ctx.translate(x, nozzleY);
      ctx.scale(scale, scale);

      const flicker = 0.92 + Math.sin(now * 0.055) * 0.05 + Math.random() * 0.08;
      const plumeLen = (48 + thrustPower * 88) * flicker;
      const plumeW = (10 + thrustPower * 7) * (0.95 + Math.random() * 0.08);

      // Soft wide illumination bloom under engine
      const bloom = ctx.createRadialGradient(0, 14, 2, 0, 26, plumeLen * 1.1);
      bloom.addColorStop(0, `rgba(219, 234, 254, ${0.42 * thrustPower})`);
      bloom.addColorStop(0.28, `rgba(59, 130, 246, ${0.28 * thrustPower})`);
      bloom.addColorStop(0.6, `rgba(245, 158, 11, ${0.1 * thrustPower})`);
      bloom.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = bloom;
      ctx.beginPath();
      ctx.arc(0, 22, plumeLen * 1.1, 0, Math.PI * 2);
      ctx.fill();

      // Outer luminous exhaust cone
      ctx.beginPath();
      ctx.moveTo(-plumeW * 0.55, 0);
      ctx.quadraticCurveTo(-plumeW * 0.85, plumeLen * 0.35, 0, plumeLen);
      ctx.quadraticCurveTo(plumeW * 0.85, plumeLen * 0.35, plumeW * 0.55, 0);
      ctx.closePath();

      const outerGrad = ctx.createLinearGradient(0, 0, 0, plumeLen);
      outerGrad.addColorStop(0, "rgba(255, 255, 255, 0.96)");
      outerGrad.addColorStop(0.18, "rgba(147, 197, 253, 0.88)");
      outerGrad.addColorStop(0.5, "rgba(59, 130, 246, 0.55)");
      outerGrad.addColorStop(0.78, "rgba(251, 191, 36, 0.28)");
      outerGrad.addColorStop(1, "rgba(37, 99, 235, 0)");
      ctx.fillStyle = outerGrad;
      ctx.fill();

      // Inner white-hot core
      ctx.beginPath();
      ctx.moveTo(-plumeW * 0.26, 0);
      ctx.quadraticCurveTo(-plumeW * 0.3, plumeLen * 0.25, 0, plumeLen * 0.55);
      ctx.quadraticCurveTo(plumeW * 0.3, plumeLen * 0.25, plumeW * 0.26, 0);
      ctx.closePath();
      const coreGrad = ctx.createLinearGradient(0, 0, 0, plumeLen * 0.55);
      coreGrad.addColorStop(0, "#ffffff");
      coreGrad.addColorStop(0.65, "rgba(219, 234, 254, 0.85)");
      coreGrad.addColorStop(1, "rgba(147, 197, 253, 0)");
      ctx.fillStyle = coreGrad;
      ctx.fill();

      // 3 crisp Mach shock diamonds inside the exhaust jet
      for (let d = 0; d < 3; d++) {
        const dy = 11 + d * (12 + thrustPower * 6);
        if (dy > plumeLen * 0.65) break;
        const dw = (3.4 - d * 0.75) * (0.9 + thrustPower * 0.2);
        const dh = 5.5 - d * 1.1;
        ctx.fillStyle = `rgba(255, 255, 255, ${0.72 - d * 0.18})`;
        ctx.beginPath();
        ctx.moveTo(0, dy - dh);
        ctx.lineTo(dw, dy);
        ctx.lineTo(0, dy + dh);
        ctx.lineTo(-dw, dy);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
    };

    const render = (now: number) => {
      const elapsedSec = (now - startTime) / 1000;
      const progress = Math.min(elapsedSec / flightDurationSec, 1);

      // Update progress slider & percentage counter in exact lockstep (00% -> 100%)
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress})`;
      }
      if (progressTextRef.current) {
        const pct = Math.min(100, Math.round(progress * 100));
        progressTextRef.current.textContent = `${String(pct).padStart(2, "0")}%`;
      }

      if (progress >= 1 && !finishedRef.current) {
        triggerExit();
      }

      // Smooth pointer parallax lerp
      pointerRef.current.currentX +=
        (pointerRef.current.targetX - pointerRef.current.currentX) * 0.06;
      pointerRef.current.currentY +=
        (pointerRef.current.targetY - pointerRef.current.currentY) * 0.06;
      const px = isReducedMotion ? 0 : pointerRef.current.currentX * 14;
      const py = isReducedMotion ? 0 : pointerRef.current.currentY * 10;

      // Flight kinematics (Golden-Ratio upper stage above editorial headline)
      const isCompact = width < 640;
      const craftScale = isCompact ? 0.86 : 1.05;
      const startCraftY = height * (isCompact ? 0.34 : 0.38);

      let craftY = startCraftY;
      let speed = 0;
      let thrustPower = 0;
      let vibrationX = 0;
      let vibrationY = 0;

      if (isReducedMotion) {
        craftY = startCraftY - Math.pow(progress, 1.8) * (startCraftY + 180);
        thrustPower = 0.75 * (1 - Math.max(0, (progress - 0.85) / 0.15));
      } else if (progress < 0.16) {
        // Ignition build-up
        const p = progress / 0.16;
        thrustPower = 0.25 + p * 0.65;
        const vib = p * 1.5;
        vibrationX = (Math.random() - 0.5) * vib;
        vibrationY = (Math.random() - 0.5) * vib;
      } else {
        // Smooth accelerating climb to orbit
        const climb = (progress - 0.16) / 0.84;
        const easedClimb = Math.pow(climb, 2.55);
        const totalDistance = startCraftY + 280;
        craftY = startCraftY - easedClimb * totalDistance;
        speed = Math.pow(climb, 1.8) * 34;
        thrustPower = Math.min(1, 0.9 + climb * 0.2) * (1 - Math.max(0, (progress - 0.88) / 0.12));
        const residualVib = Math.max(0, 1.3 - climb * 2.2);
        vibrationX = (Math.random() - 0.5) * residualVib;
        vibrationY = (Math.random() - 0.5) * residualVib;
      }

      const craftX = width * 0.5 + vibrationX + px * 0.25;
      const drawCraftY = craftY + vibrationY;
      const ascentShift = Math.max(0, startCraftY - craftY);
      const spaceDepth = Math.min(1, progress * 1.15);

      // 1. DEEP OBSIDIAN-STRATOSPHERE BACKDROP
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, "#040508");
      bgGrad.addColorStop(0.55, spaceDepth > 0.6 ? "#06080f" : "#070b15");
      bgGrad.addColorStop(1, spaceDepth > 0.7 ? "#080b14" : "#0c1428");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle zenith radial depth glow (single electric cobalt hue, ultra-restrained)
      const zenithGlow = ctx.createRadialGradient(
        width * 0.5 + px * 0.4,
        height * 0.34 + py * 0.4,
        10,
        width * 0.5,
        height * 0.34,
        Math.max(width, height) * 0.62
      );
      zenithGlow.addColorStop(0, `rgba(37, 99, 235, ${0.11 * (1 - spaceDepth * 0.35)})`);
      zenithGlow.addColorStop(0.5, `rgba(29, 78, 216, ${0.04 * (1 - spaceDepth * 0.4)})`);
      zenithGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = zenithGlow;
      ctx.fillRect(0, 0, width, height);

      // 2. DEPTH STARFIELD WITH VELOCITY STREAKS
      ctx.save();
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const starSpeed = (s.depth === 3 ? 1.1 : s.depth === 2 ? 0.55 : 0.22) * (0.25 + speed * 0.85);
        if (!isReducedMotion) {
          s.y += starSpeed;
          if (s.y > height + 30) {
            s.y = -20;
            s.x = Math.random() * width;
          }
        }
        const sx = s.x + px * (s.depth * 0.22);
        const sy = s.y + py * (s.depth * 0.22);
        const twinkle =
          s.baseAlpha + Math.sin(now * s.twinkleSpeed + s.twinklePhase) * 0.18;
        ctx.globalAlpha = Math.max(0.08, Math.min(0.92, twinkle));

        if (!isReducedMotion && speed > 4.5 && s.depth >= 2) {
          const streakLen = Math.min(speed * (s.depth === 3 ? 1.55 : 0.9), 42);
          const streakGrad = ctx.createLinearGradient(sx, sy - streakLen, sx, sy);
          streakGrad.addColorStop(0, "rgba(147, 197, 253, 0)");
          streakGrad.addColorStop(1, s.tint);
          ctx.strokeStyle = streakGrad;
          ctx.lineWidth = s.size * 0.85;
          ctx.beginPath();
          ctx.moveTo(sx, sy - streakLen);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        } else {
          ctx.fillStyle = s.tint;
          ctx.beginPath();
          ctx.arc(sx, sy, s.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // 3. ARCHITECTURAL ORBITAL RINGS (razor-thin precision geometry)
      ctx.save();
      const ringCenterX = width * 0.5 + px * 0.18;
      const ringCenterY = startCraftY + ascentShift * 0.16 + py * 0.18;
      const baseRadius = Math.min(width, height) * (isCompact ? 0.34 : 0.29);
      const ringExpand = 1 + progress * 0.28;
      const ringFade = Math.max(0, 1 - progress * 0.72);

      ctx.strokeStyle = `rgba(148, 163, 184, ${0.1 * ringFade})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(ringCenterX, ringCenterY, baseRadius * ringExpand, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(59, 130, 246, ${0.14 * ringFade})`;
      ctx.setLineDash([3, 7]);
      ctx.beginPath();
      ctx.arc(ringCenterX, ringCenterY, baseRadius * 1.38 * ringExpand, -Math.PI * 0.85, -Math.PI * 0.15);
      ctx.stroke();
      ctx.setLineDash([]);

      // Subtle vertical launch axis hairline
      const axisGrad = ctx.createLinearGradient(ringCenterX, 0, ringCenterX, height * 0.75);
      axisGrad.addColorStop(0, "rgba(59, 130, 246, 0)");
      axisGrad.addColorStop(0.45, `rgba(147, 197, 253, ${0.12 * ringFade})`);
      axisGrad.addColorStop(1, "rgba(59, 130, 246, 0)");
      ctx.strokeStyle = axisGrad;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ringCenterX, 0);
      ctx.lineTo(ringCenterX, height * 0.75);
      ctx.stroke();
      ctx.restore();

      // 4. PLANETARY HORIZON LIMB (Orbital twilight arc across lower viewport)
      const horizonRadius = Math.max(width * 1.55, 1350);
      const horizonPeakY = height * (isCompact ? 0.55 : 0.58) + ascentShift * 0.42 + py * 0.35;
      const planetCenterX = width * 0.5 + px * 0.3;
      const planetCenterY = horizonPeakY + horizonRadius;

      if (horizonPeakY < height + 180) {
        ctx.save();

        // Atmospheric blue-white twilight aura hugging the upper curvature
        const limbAura = ctx.createRadialGradient(
          planetCenterX,
          planetCenterY,
          horizonRadius - 12,
          planetCenterX,
          planetCenterY,
          horizonRadius + (isCompact ? 80 : 120)
        );
        limbAura.addColorStop(0, "rgba(9, 12, 22, 1)");
        limbAura.addColorStop(0.11, "rgba(219, 234, 254, 0.58)");
        limbAura.addColorStop(0.22, "rgba(59, 130, 246, 0.38)");
        limbAura.addColorStop(0.55, "rgba(37, 99, 235, 0.1)");
        limbAura.addColorStop(1, "rgba(0, 0, 0, 0)");

        ctx.fillStyle = limbAura;
        ctx.beginPath();
        ctx.arc(planetCenterX, planetCenterY, horizonRadius + 120, Math.PI * 1.15, Math.PI * 1.85);
        ctx.fill();

        // Dark planetary body silhouette masking stars below the horizon
        const planetGrad = ctx.createLinearGradient(0, horizonPeakY, 0, height);
        planetGrad.addColorStop(0, "#090d18");
        planetGrad.addColorStop(0.28, "#05060b");
        planetGrad.addColorStop(1, "#030407");
        ctx.fillStyle = planetGrad;
        ctx.beginPath();
        ctx.arc(planetCenterX, planetCenterY, horizonRadius, 0, Math.PI * 2);
        ctx.fill();

        // Crisp 1.5px horizon rim highlight right below the launch axis
        const rimGlow = ctx.createLinearGradient(
          width * 0.15,
          horizonPeakY,
          width * 0.85,
          horizonPeakY
        );
        rimGlow.addColorStop(0, "rgba(59, 130, 246, 0)");
        rimGlow.addColorStop(0.32, "rgba(96, 165, 250, 0.45)");
        rimGlow.addColorStop(0.5, "rgba(255, 255, 255, 0.92)");
        rimGlow.addColorStop(0.68, "rgba(96, 165, 250, 0.45)");
        rimGlow.addColorStop(1, "rgba(59, 130, 246, 0)");

        ctx.strokeStyle = rimGlow;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(planetCenterX, planetCenterY, horizonRadius, Math.PI * 1.32, Math.PI * 1.68);
        ctx.stroke();

        ctx.restore();
      }

      // 5. SONIC SHOCKWAVE RING ON ACCELERATION
      if (!isReducedMotion && progress > 0.2 && progress < 0.62) {
        const ringT = (progress - 0.2) / 0.42;
        const easeRing = 1 - Math.pow(1 - ringT, 3);
        ctx.save();
        ctx.strokeStyle = `rgba(191, 219, 254, ${(1 - ringT) * 0.42})`;
        ctx.lineWidth = Math.max(0.6, (1 - ringT) * 2.2);
        ctx.beginPath();
        ctx.ellipse(
          width * 0.5,
          startCraftY + 26 + ascentShift * 0.35,
          24 + easeRing * (isCompact ? 130 : 210),
          7 + easeRing * (isCompact ? 34 : 52),
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
        ctx.restore();
      }

      // 6. LUMINOUS CONTRAIL RIBBON & VOLUMETRIC EXHAUST PARTICLES
      const nozzleY = drawCraftY + 44 * craftScale;

      if (!isReducedMotion && progress > 0.14 && progress < 0.92) {
        contrail.push({ x: craftX, y: nozzleY + 6, age: 0 });
        if (contrail.length > 44) contrail.shift();
      }

      // Render smooth glowing contrail behind ascending craft
      if (contrail.length > 1) {
        ctx.save();
        for (let i = 1; i < contrail.length; i++) {
          const prev = contrail[i - 1];
          const curr = contrail[i];
          curr.age += 0.028;
          curr.y += speed * 0.28;
          const t = i / contrail.length;
          const alpha = Math.max(0, t * 0.36 * (1 - curr.age * 0.55));
          if (alpha <= 0.005) continue;
          ctx.strokeStyle = `rgba(147, 197, 253, ${alpha})`;
          ctx.lineWidth = Math.max(1, t * 5.5 * craftScale);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Emit subtle volumetric mist & fine embers
      if (!isReducedMotion && thrustPower > 0.15 && drawCraftY > -140) {
        const plumeCount = progress < 0.26 ? 3 : 2;
        for (let i = 0; i < plumeCount; i++) {
          const spread = progress < 0.24 ? 3.2 : 1.5;
          plumes.push({
            x: craftX + (Math.random() - 0.5) * 10,
            y: nozzleY + 8 + Math.random() * 6,
            vx: (Math.random() - 0.5) * spread,
            vy: 2.2 + Math.random() * 2.8 + speed * 0.28,
            size: 8 + Math.random() * 6,
            maxSize: (progress < 0.24 ? 46 : 30) + Math.random() * 18,
            alpha: progress < 0.24 ? 0.28 : 0.18,
            life: 0,
            maxLife: 28 + Math.random() * 22,
            warm: Math.random() < 0.22 && progress < 0.35,
          });
        }

        for (let i = 0; i < 2; i++) {
          embers.push({
            x: craftX + (Math.random() - 0.5) * 8,
            y: nozzleY + 4,
            vx: (Math.random() - 0.5) * 3.4,
            vy: 4.5 + Math.random() * 5.5 + speed * 0.35,
            size: 1 + Math.random() * 1.6,
            life: 0,
            maxLife: 18 + Math.random() * 14,
            color: Math.random() < 0.65 ? "#bfdbfe" : "#fde68a",
          });
        }
      }

      // Render soft volumetric mist plumes
      ctx.save();
      for (let i = plumes.length - 1; i >= 0; i--) {
        const p = plumes[i];
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.985;
        p.size += (p.maxSize - p.size) * 0.065;
        const lifeFrac = p.life / p.maxLife;
        const curAlpha = p.alpha * (1 - lifeFrac);
        if (lifeFrac >= 1 || curAlpha <= 0.005) {
          plumes.splice(i, 1);
          continue;
        }
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        const rgb = p.warm ? "251, 191, 36" : "148, 163, 184";
        grad.addColorStop(0, `rgba(${rgb}, ${curAlpha})`);
        grad.addColorStop(0.55, `rgba(${rgb}, ${curAlpha * 0.35})`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Render fine embers
      ctx.save();
      for (let i = embers.length - 1; i >= 0; i--) {
        const em = embers[i];
        em.life++;
        em.x += em.vx;
        em.y += em.vy;
        const a = Math.max(0, 1 - em.life / em.maxLife);
        if (a <= 0.02) {
          embers.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = a;
        ctx.fillStyle = em.color;
        ctx.beginPath();
        ctx.arc(em.x, em.y, em.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 7. MACH PLUME + PRECISION AEROSPACE CRAFT
      if (drawCraftY > -220 && drawCraftY < height + 120) {
        drawMachPlume(craftX, nozzleY, craftScale, thrustPower, now);
        drawAerospaceCraft(craftX, drawCraftY, craftScale, thrustPower);
      }

      animFrameIdRef.current = requestAnimationFrame(render);
    };

    animFrameIdRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", resize);
      if (animFrameIdRef.current !== null) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
    };
  }, [flightDurationMs, triggerExit]);

  const isRevealed = stage === "active";
  const isExiting = stage === "exiting";

  const content = (
    <div
      onClick={triggerExit}
      className={`fixed inset-0 z-[999999] flex flex-col justify-between select-none overflow-hidden cursor-pointer bg-[#040508] will-change-transform transition-transform duration-[700ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
        isExiting ? "-translate-y-full" : "translate-y-0"
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Notorious Digital Media welcome launch sequence"
    >
      {/* Full-Bleed HiDPI Canvas Cinematography */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full block pointer-events-none"
      />

      {/* Subtle bottom scrim to ensure crisp 4.5:1+ headline legibility over horizon */}
      <div
        className="absolute inset-x-0 bottom-0 h-[56%] pointer-events-none bg-gradient-to-t from-[#040508] via-[#040508]/78 to-transparent"
        aria-hidden="true"
      />

      {/* Top Row: Minimal Wordmark + Accessible Skip Control */}
      <div
        className={`relative z-20 flex items-center justify-between px-5 sm:px-10 pt-5 sm:pt-8 transition-all duration-500 ${
          isRevealed
            ? "opacity-100 translate-y-0"
            : isExiting
            ? "opacity-0 -translate-y-3"
            : "opacity-0 -translate-y-2"
        }`}
      >
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <span className="w-7 h-7 rounded-lg bg-blue-600 text-white text-xs font-display font-bold inline-flex items-center justify-center shrink-0">
            N
          </span>
          <span className="text-sm sm:text-base font-display font-semibold tracking-tight text-white">
            Notorious Digital Media
          </span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            triggerExit();
          }}
          className="min-h-[40px] px-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs font-medium text-zinc-200 hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          aria-label="Skip welcome animation and enter site"
        >
          <span>Enter Site</span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
        </button>
      </div>

      {/* Lower-Center Editorial Typography Reveal */}
      <div
        className={`relative z-20 max-w-4xl mx-auto px-6 text-center mt-auto pb-8 sm:pb-12 transition-all duration-400 ${
          isExiting ? "opacity-0 -translate-y-5" : "opacity-100 translate-y-0"
        }`}
      >
        {/* Clean Unboxed Capabilities Line */}
        <div
          className={`flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs sm:text-[13px] text-zinc-400 mb-4 transition-all duration-500 delay-75 ${
            isRevealed ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
          }`}
        >
          <span>Wikipedia</span>
          <span aria-hidden="true" className="text-zinc-600">
            ·
          </span>
          <span>Press Coverage</span>
          <span aria-hidden="true" className="text-zinc-600">
            ·
          </span>
          <span>Account Recovery</span>
          <span aria-hidden="true" className="text-zinc-600">
            ·
          </span>
          <span>Web Design</span>
        </div>

        {/* Masked 2-Line Editorial Headline */}
        <h1 className="font-display font-bold tracking-tight leading-[1.08] text-white text-[clamp(2rem,5.2vw,4.15rem)]">
          <span className="block overflow-hidden pb-1">
            <span
              className={`block transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] delay-100 ${
                isRevealed ? "translate-y-0" : "translate-y-[115%]"
              }`}
            >
              Get ready to skyrocket
            </span>
          </span>
          <span className="block overflow-hidden pb-1">
            <span
              className={`block transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] delay-200 ${
                isRevealed ? "translate-y-0" : "translate-y-[115%]"
              }`}
            >
              your{" "}
              <span className="text-blue-400 drop-shadow-[0_0_28px_rgba(59,130,246,0.45)]">
                credibility.
              </span>
            </span>
          </span>
        </h1>

        <p
          className={`mt-4 text-sm sm:text-base text-zinc-400 max-w-xl mx-auto leading-relaxed transition-all duration-600 delay-300 ${
            isRevealed ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
          }`}
        >
          Helping founders, public figures, and companies earn lasting trust on Google and major press.
        </p>
      </div>

      {/* Bottom Minimal Launch Hairline & Progress Counter */}
      <div
        className={`relative z-20 px-5 sm:px-10 pb-6 sm:pb-8 transition-opacity duration-400 ${
          isRevealed ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between text-xs text-zinc-500 mb-2.5">
            <span>Click anywhere to enter</span>
            <span
              ref={progressTextRef}
              className="font-mono tabular-nums text-zinc-300 font-medium"
            >
              00%
            </span>
          </div>
          <div className="h-[2.5px] w-full bg-white/10 overflow-hidden rounded-full">
            <div
              ref={progressBarRef}
              className="h-full w-full bg-gradient-to-r from-blue-600 via-blue-500 to-blue-400 origin-left will-change-transform"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(content, document.body) : null;
}
